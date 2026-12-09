'use client';

import { AlertTriangle, Loader2, Lock, LockOpen } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';

import { TrustReconAdjustmentsPanel } from '@/components/agent/trust/trust-recon-adjustments-panel';
import { TrustRecordBankBalancePanel } from '@/components/agent/trust/trust-record-bank-balance-panel';
import {
  TrustLoadError,
  TrustLoading,
  TrustPanel,
  TrustPill,
  TrustReasonDialog,
  TrustStat,
} from '@/components/agent/trust/trust-ui';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  TRUST_RECONCILIATION_COPY as COPY,
  TRUST_RECONCILIATION_SUMMARY_COPY as SUMMARY_COPY,
  TRUST_RECONCILIATION_STATUS,
  TRUST_RECONCILIATION_STATUS_LABEL,
  TRUST_RECONCILIATION_STATUS_TONE,
  TRUST_RECONCILIATION_UPKEEP_COPY as UPKEEP_COPY,
} from '@/constants/trust';
import {
  TRUST_RECONCILIATION_PHASE5_COPY as PHASE5_COPY,
  TRUST_TRANSIT_KIND_LABEL,
} from '@/constants/trust-bank-workspace';
import { useTrustOverview } from '@/hooks/use-trust-overview';
import { useDebouncedValue, useTrustResource } from '@/hooks/use-trust-resource';
import {
  fetchTrustBankBalances,
  fetchTrustReconciliationFigures,
  fetchTrustReconciliationMonths,
  lockTrustReconciliationMonth,
  recordTrustBankBalance,
  revokeTrustReconciliationLock,
  type TrustBankBalance,
  type TrustOverview,
  type TrustReconciliationFigures,
  type TrustReconciliationItem,
  type TrustReconciliationMonth,
} from '@/lib/crossub-api/agent-trust-client';
import {
  centsToDollarsInput,
  formatCents,
  formatTrustDate,
  parseDollarsToCents,
  trustTodayKey,
} from '@/lib/trust-accounting';
import { cn, formatDate } from '@/lib/utils';
import { apiErrorMessage } from '@/lib/utils/api-error-message';
import { trustReconciliationBanner } from '@/utils/trust-overview';
import { trustFolioBalancesCents, trustMonthAsAtKey } from '@/utils/trust-reconciliation';

/**
 * The trust account as it stands today (Daniel's Reconciliation design, 08/12/2026, section 2).
 * These four cards never follow the month picked below: the cash book and ledger balances are
 * every posting to date, the bank balance is the latest one saved, and the last reconciled period
 * is the latest locked month with the closing balance it was locked on.
 */
function ReconciliationSummary({
  overview,
  latestBalance,
  lastClosingCents,
}: {
  overview: TrustOverview;
  latestBalance: TrustBankBalance | null;
  lastClosingCents: number | null;
}) {
  const banner = trustReconciliationBanner(overview);
  const today = formatTrustDate(trustTodayKey());
  const lastLocked = overview.reconciliation.lastLockedLabel;
  return (
    <div className="space-y-3">
      {banner ? (
        <p className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-800 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          {banner}
        </p>
      ) : null}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <TrustStat
          label={SUMMARY_COPY.cashBookBalance}
          value={formatCents(overview.cashBookBalanceCents)}
          hint={SUMMARY_COPY.asAt(today)}
        />
        <TrustStat
          label={SUMMARY_COPY.ledgerBalance}
          value={formatCents(overview.ledgerBalanceCents)}
          hint={SUMMARY_COPY.asAt(today)}
        />
        <TrustStat
          label={SUMMARY_COPY.latestBankBalance}
          value={latestBalance ? formatCents(latestBalance.balanceCents) : SUMMARY_COPY.notEntered}
          hint={latestBalance ? SUMMARY_COPY.statementDate(formatTrustDate(latestBalance.date)) : undefined}
        />
        <TrustStat
          label={SUMMARY_COPY.lastReconciled}
          value={lastLocked ?? SUMMARY_COPY.noneYet}
          hint={lastLocked && lastClosingCents != null ? SUMMARY_COPY.closingBalance(formatCents(lastClosingCents)) : undefined}
        />
      </div>
    </div>
  );
}

/** Reconciliation: the account's position today on top, then each month's three-way check and closing. */
export function TrustReconciliationTab({
  agencyId,
  bankAccountId,
}: {
  agencyId: string;
  bankAccountId: string;
}) {
  const overview = useTrustOverview(agencyId, bankAccountId);
  const [changes, setChanges] = useState(0);
  const latestBalance = useTrustResource(`${agencyId}:${bankAccountId}:latest-balance:${changes}`, () =>
    fetchTrustBankBalances(agencyId, bankAccountId),
  ).data?.rows[0];
  const lastLockedMonth = overview.data?.reconciliation.lastLockedMonth ?? null;
  const lastLocked = useTrustResource(
    lastLockedMonth ? `${agencyId}:${bankAccountId}:last-locked:${lastLockedMonth}:${changes}` : null,
    () => fetchTrustReconciliationFigures(agencyId, bankAccountId, lastLockedMonth as string),
  ).data;

  return (
    <div className="space-y-4">
      {overview.data ? (
        <ReconciliationSummary
          overview={overview.data}
          latestBalance={latestBalance ?? null}
          lastClosingCents={lastLocked && lastLocked.month === lastLockedMonth ? lastLocked.cashBook.closingCents : null}
        />
      ) : null}
      <MonthEndView
        agencyId={agencyId}
        bankAccountId={bankAccountId}
        onChanged={() => {
          overview.reload();
          setChanges((n) => n + 1);
        }}
      />
    </div>
  );
}

function MonthEndView({
  agencyId,
  bankAccountId,
  onChanged: onFiguresChanged,
}: {
  agencyId: string;
  bankAccountId: string;
  onChanged: () => void;
}) {
  const months = useTrustResource(`${agencyId}:${bankAccountId}`, () =>
    fetchTrustReconciliationMonths(agencyId, bankAccountId),
  );
  const [pickedMonth, setPickedMonth] = useState<string | null>(null);
  const [changes, setChanges] = useState(0);
  const onChanged = () => {
    months.reload();
    setChanges((n) => n + 1);
    onFiguresChanged();
  };

  if (!months.data) {
    return months.error ? (
      <TrustLoadError error={months.error} onRetry={months.reload} />
    ) : (
      <TrustLoading />
    );
  }

  const list = months.data.months;
  const month = pickedMonth ?? months.data.monthToLock?.month ?? list[0]?.month ?? null;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
        <TrustPanel title={COPY.months}>
          {months.data.monthToLock ? (
            <p className="text-muted-foreground mb-2 text-xs">
              {COPY.monthToLock(months.data.monthToLock.label)}
            </p>
          ) : null}
          {list.length === 0 ? (
            <p className="text-muted-foreground text-sm">{COPY.noMonths}</p>
          ) : (
            <ul className="-mx-2 space-y-0.5">
              {list.map((m) => (
                <li key={m.month}>
                  <button
                    type="button"
                    onClick={() => setPickedMonth(m.month)}
                    className={cn(
                      'flex w-full items-start justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-sm',
                      m.month === month ? 'bg-primary/10 text-primary' : 'hover:bg-secondary/60',
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block font-medium">{m.label}</span>
                      <span className="text-muted-foreground block text-xs font-normal">
                        {m.lockedAt
                          ? COPY.monthReconciledOn(formatDate(m.lockedAt))
                          : m.isCurrentMonth
                            ? COPY.monthCurrent
                            : COPY.monthAwaiting}
                      </span>
                    </span>
                    <TrustPill className={TRUST_RECONCILIATION_STATUS_TONE[m.status]}>
                      {TRUST_RECONCILIATION_STATUS_LABEL[m.status]}
                    </TrustPill>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </TrustPanel>

        {month ? (
          <MonthFigures
            key={`${month}:${changes}`}
            agencyId={agencyId}
            bankAccountId={bankAccountId}
            month={month}
            monthInfo={list.find((m) => m.month === month) ?? null}
            onChanged={onChanged}
          />
        ) : null}
      </div>
      <TrustReconAdjustmentsPanel
        agencyId={agencyId}
        bankAccountId={bankAccountId}
        refreshKey={changes}
        onChanged={onChanged}
      />
    </div>
  );
}

/** PRD phase 5 (D162, D164): the receipts and withdrawals not yet matched to the bank, with transit tags. */
function UnmatchedItems({ title, items }: { title: string; items: readonly TrustReconciliationItem[] }) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-1">
      <p className="text-muted-foreground text-xs font-medium">{title}</p>
      <ul className="divide-y text-sm">
        {items.map((item) => (
          <li key={item.transactionId} className="flex items-start justify-between gap-3 py-1.5">
            <div className="min-w-0">
              <p>
                #{item.auditNumber} {item.description}
              </p>
              <p className="text-muted-foreground text-xs">
                {formatTrustDate(item.dateKey)}
                {item.partyName ? ` · ${item.partyName}` : ''}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {item.transitKind ? (
                <TrustPill className="bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  {TRUST_TRANSIT_KIND_LABEL[item.transitKind]}
                </TrustPill>
              ) : null}
              <span className="tabular-nums">{formatCents(item.amountCents)}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: ReactNode; strong?: boolean }) {
  return (
    <div className={cn('flex justify-between gap-3 py-1', strong && 'border-t pt-2 font-semibold')}>
      <dt className={strong ? undefined : 'text-muted-foreground'}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

function MonthFigures({
  agencyId,
  bankAccountId,
  month,
  monthInfo,
  onChanged,
}: {
  agencyId: string;
  bankAccountId: string;
  month: string;
  monthInfo: TrustReconciliationMonth | null;
  onChanged: () => void;
}) {
  const [revoking, setRevoking] = useState(false);
  // The statement date and balance are the agent's alone (Daniel 25/11/2026): they open on the
  // last balance recorded in this month, blank when there is none, and never move to today.
  const lastRecorded = useTrustResource(`${agencyId}:${bankAccountId}:${month}:last-recorded`, () =>
    fetchTrustBankBalances(
      agencyId,
      bankAccountId,
      monthInfo ? { from: monthInfo.periodStart, to: monthInfo.periodEnd } : {},
    ),
  ).data?.rows[0];
  // null until the agent touches the field; the last recorded value shows meanwhile.
  const [dateEdit, setDateEdit] = useState<string | null>(null);
  const [balanceEdit, setBalanceEdit] = useState<string | null>(null);
  const balanceDate = dateEdit ?? lastRecorded?.date ?? '';
  const balanceInput = balanceEdit ?? centsToDollarsInput(lastRecorded?.balanceCents);
  const typedCents = parseDollarsToCents(useDebouncedValue(balanceInput), true);
  // Daniel 08/12/2026: the figures always compare the balance typed here with the cash book on the
  // statement date. The date stays inside the month being looked at (its last day, or today).
  const dateWindow = monthInfo ? { min: monthInfo.periodStart, max: trustMonthAsAtKey(monthInfo) } : null;
  const asAt =
    dateWindow && balanceDate >= dateWindow.min && balanceDate <= dateWindow.max ? balanceDate : undefined;
  const figures = useTrustResource(`${agencyId}:${bankAccountId}:${month}:${asAt ?? ''}:${typedCents ?? ''}`, () =>
    fetchTrustReconciliationFigures(agencyId, bankAccountId, month, {
      asAt,
      statementBalanceCents: typedCents ?? undefined,
    }),
  );
  const [recording, setRecording] = useState(false);
  const [lockOpen, setLockOpen] = useState(false);
  const [lockNote, setLockNote] = useState('');
  const [locking, setLocking] = useState(false);

  const data = figures.data;
  if (!data) {
    return figures.error ? (
      <TrustLoadError error={figures.error} onRetry={figures.reload} />
    ) : (
      <TrustLoading />
    );
  }

  const open = data.status === TRUST_RECONCILIATION_STATUS.OPEN;
  const statementCents = typedCents ?? data.recordedBalanceCents ?? null;
  // A month is locked on its last day's balance.
  const atMonthEnd = monthInfo != null && balanceDate === monthInfo.periodEnd;

  async function onRecord() {
    if (!balanceDate) {
      toast.error(COPY.dateRequired);
      return;
    }
    const cents = parseDollarsToCents(balanceInput, true);
    if (cents == null) {
      toast.error(COPY.balanceInvalid);
      return;
    }
    setRecording(true);
    try {
      await recordTrustBankBalance(agencyId, bankAccountId, balanceDate, { balanceCents: cents });
      toast.success(COPY.recorded);
      figures.reload();
      onChanged();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setRecording(false);
    }
  }

  async function onLock(current: TrustReconciliationFigures) {
    if (statementCents == null) {
      toast.error(COPY.balanceInvalid);
      return;
    }
    setLocking(true);
    try {
      await lockTrustReconciliationMonth(agencyId, bankAccountId, month, {
        bankStatementBalanceCents: statementCents,
        note: lockNote.trim() || undefined,
      });
      toast.success(COPY.locked(current.label));
      setLockOpen(false);
      setBalanceEdit(null);
      figures.reload();
      onChanged();
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setLocking(false);
    }
  }

  const { bank, cashBook, folios, result } = data;

  return (
    <div className={cn('space-y-4', figures.loading && 'opacity-70')}>
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border bg-card p-4">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-lg font-semibold">{data.label}</p>
            <TrustPill className={TRUST_RECONCILIATION_STATUS_TONE[data.status]}>
              {TRUST_RECONCILIATION_STATUS_LABEL[data.status]}
            </TrustPill>
          </div>
          <p className="text-muted-foreground text-xs">
            {data.lockedAt
              ? COPY.lockedBy(data.lockedByName, formatDate(data.lockedAt))
              : COPY.asAt(formatTrustDate(data.asAt))}
          </p>
          {data.lockBlockerLabel && open ? (
            <p className="mt-1 text-xs text-amber-600">{data.lockBlockerLabel}</p>
          ) : open && data.canLock && !atMonthEnd ? (
            <p className="text-muted-foreground mt-1 text-xs">{COPY.lockNeedsMonthEnd}</p>
          ) : null}
        </div>
        {open ? (
          <Button
            type="button"
            disabled={!data.canLock || !atMonthEnd || statementCents == null || locking}
            onClick={() => setLockOpen(true)}
          >
            <Lock className="size-4" />
            {COPY.lock}
          </Button>
        ) : monthInfo?.canRevoke && monthInfo.lockId ? (
          <Button type="button" variant="outline" onClick={() => setRevoking(true)}>
            <LockOpen className="size-4" />
            {UPKEEP_COPY.revoke}
          </Button>
        ) : null}
      </div>

      {revoking && monthInfo?.lockId ? (
        <TrustReasonDialog
          title={UPKEEP_COPY.revokeTitle(data.label)}
          description={UPKEEP_COPY.revokeDescription}
          reasonLabel={UPKEEP_COPY.reason}
          reasonRequired={UPKEEP_COPY.reasonRequired}
          submitLabel={UPKEEP_COPY.revokeSubmit}
          cancelLabel={UPKEEP_COPY.cancel}
          destructive
          onSubmit={async (reason) => {
            await revokeTrustReconciliationLock(agencyId, monthInfo.lockId as string, { reason });
            toast.success(UPKEEP_COPY.revoked(data.label));
            onChanged();
          }}
          onClose={() => setRevoking(false)}
        />
      ) : null}

      {open ? (
        <TrustRecordBankBalancePanel
          agencyId={agencyId}
          bankAccountId={bankAccountId}
          date={balanceDate}
          minDate={dateWindow?.min}
          maxDate={dateWindow?.max}
          onDateChange={setDateEdit}
          balanceInput={balanceInput}
          onBalanceInputChange={setBalanceEdit}
          typedCents={typedCents}
          placeholderCents={bank.suggestedStatementBalanceCents}
          recording={recording}
          onRecord={() => void onRecord()}
        />
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <TrustPanel title={COPY.bank}>
          <dl className="text-sm">
            <Row label={COPY.statementBalance} value={formatCents(bank.statementBalanceCents ?? statementCents)} />
            <Row label={COPY.unpresentedDeposits} value={formatCents(bank.unreconciledDepositsCents)} />
            {/* D164: informational subtypes, already inside the line above. */}
            {bank.cashNotBankedCents !== 0 ? (
              <Row label={`  ${PHASE5_COPY.ofWhichCash}`} value={formatCents(bank.cashNotBankedCents)} />
            ) : null}
            <Row
              label={COPY.unpresentedWithdrawals}
              value={formatCents(bank.unreconciledWithdrawalsCents)}
            />
            {bank.withdrawalsNotProcessedCents !== 0 ? (
              <Row label={`  ${PHASE5_COPY.ofWhichNotProcessed}`} value={formatCents(bank.withdrawalsNotProcessedCents)} />
            ) : null}
            <Row label={PHASE5_COPY.adjustments} value={formatCents(bank.adjustmentsCents)} />
            <Row label={COPY.reconciledBalance} value={formatCents(bank.reconciledBalanceCents)} strong />
          </dl>
        </TrustPanel>
        <TrustPanel title={COPY.cashBook}>
          <dl className="text-sm">
            <Row label={COPY.broughtForward} value={formatCents(cashBook.broughtForwardCents)} />
            <Row label={COPY.receipts(cashBook.receiptsCount)} value={formatCents(cashBook.receiptsCents)} />
            <Row
              label={COPY.withdrawals(cashBook.withdrawalsCount)}
              value={formatCents(cashBook.withdrawalsCents)}
            />
            <Row label={COPY.closing} value={formatCents(cashBook.closingCents)} strong />
          </dl>
        </TrustPanel>
        <TrustPanel title={COPY.ledgers}>
          <dl className="text-sm">
            <Row label={COPY.folios} value={formatCents(trustFolioBalancesCents(folios))} />
            {/* D136: the opening balance not on a ledger counts on the ledger side. */}
            <Row label={COPY.openingUnallocated} value={formatCents(folios.openingUnallocatedCents)} />
            <Row label={COPY.ledgerTotal} value={formatCents(folios.totalCents)} strong />
          </dl>
        </TrustPanel>
      </div>

      <TrustPanel title={COPY.threeWay}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <dl className="grid min-w-64 flex-1 gap-x-8 text-sm sm:grid-cols-2">
            <Row
              label={COPY.bankVsCashBook}
              value={result.bankVsCashBookCents == null ? '—' : formatCents(result.bankVsCashBookCents)}
            />
            <Row label={COPY.cashBookVsFolios} value={formatCents(result.cashBookVsFoliosCents)} />
          </dl>
          <p
            className={cn(
              'text-sm font-semibold',
              result.isReconciled == null
                ? 'text-muted-foreground font-normal'
                : result.isReconciled
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-destructive',
            )}
          >
            {result.isReconciled == null
              ? COPY.enterBalance
              : result.isReconciled
                ? COPY.reconciled
                : COPY.outBy(formatCents(result.bankVsCashBookCents ?? result.cashBookVsFoliosCents))}
          </p>
        </div>
      </TrustPanel>

      <TrustPanel title={PHASE5_COPY.unreconciledItems}>
        {bank.unreconciledDeposits.length + bank.unreconciledWithdrawals.length === 0 ? (
          <p className="text-muted-foreground text-sm">{PHASE5_COPY.noItems}</p>
        ) : (
          <div className="space-y-3">
            <UnmatchedItems title={PHASE5_COPY.deposits} items={bank.unreconciledDeposits} />
            <UnmatchedItems title={PHASE5_COPY.withdrawals} items={bank.unreconciledWithdrawals} />
          </div>
        )}
      </TrustPanel>

      <Dialog
        open={lockOpen}
        onOpenChange={(next) => {
          if (!next && !locking) setLockOpen(false);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{COPY.lockTitle(data.label)}</DialogTitle>
            <DialogDescription>{COPY.lockBody}</DialogDescription>
          </DialogHeader>
          <dl className="text-sm">
            <Row label={COPY.statementBalance} value={formatCents(statementCents)} />
          </dl>
          <div className="space-y-1.5">
            <Label htmlFor="trust-lock-note">{COPY.lockNote}</Label>
            <Input
              id="trust-lock-note"
              value={lockNote}
              disabled={locking}
              onChange={(e) => setLockNote(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={locking} onClick={() => setLockOpen(false)}>
              {COPY.cancel}
            </Button>
            <Button type="button" disabled={locking} onClick={() => void onLock(data)}>
              {locking ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
              {COPY.lock}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
