'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  Briefcase,
  Calendar,
  ChevronRight,
  Plus,
  User,
  Wrench,
} from 'lucide-react';

import { PropertyProfileActionsMenu } from '@/components/agent/property-profile/property-profile-actions-menu';
import { PropertyProfileIncludedUsage } from '@/components/agent/property-profile/property-profile-included-usage';
import { PropertyProfilePhoto } from '@/components/agent/property-profile/property-profile-photo';
import { PropertyProfileDetails } from '@/components/agent/property-profile-details';
import { AddTenancyDialog } from '@/components/agent/property-tenancies/add-tenancy-dialog';
import { PropertyTenanciesSection } from '@/components/agent/property-tenancies/property-tenancies-section';
import { SelfManagedAgencyCard } from '@/components/agent/property-tenancies/self-managed-agency-card';
import { SelfManagedOverviewCards } from '@/components/agent/property-tenancies/self-managed-overview-cards';
import { TenancyOverviewGate } from '@/components/agent/property-tenancies/tenancy-overview-gate';
import { useAgentData } from '@/components/providers/agent-data-provider';
import { PROPERTY_JOBS_COPY } from '@/constants/agent-copy-variant';
import { useAgentCopyVariant } from '@/hooks/use-agent-copy-variant';
import { usePropertyTenancyOverview } from '@/hooks/use-property-tenancy-overview';
import {
  buildCrosHandlingJobs,
  buildPropertyProfileMetrics,
  filterNeedAttentionActions,
  isPropertyOccupancyVacant,
  leaseOccupancyLabel,
  propertyProfileSectionsForAccess,
  type PropertyProfileSection,
} from '@/lib/property-profile-v2-data';
import {
  propertyJobDisplaySubtext,
  propertyJobDisplayTitle,
} from '@/lib/property-job-rows';
import {
  buildPropertyProfileTasks,
  countPropertyProfileTabTasks,
} from '@/lib/property-profile-tasks';
import { usePropertyOverviewSync } from '@/lib/use-property-overview-sync';
import { filterTenancyRentReviews, isPropertyVacant } from '@/lib/property-leasing';
import {
  isPropertyInspectionOnly,
  isPropertySelfManaged,
  propertyServiceLabel,
  resolvePropertyPortalLevel,
} from '@/lib/portal-service-level';
import {
  deriveLeaseTermLabel,
  formatProfileLeaseStatus,
  recordedBondAmount,
  resolveBondOverviewDisplay,
  resolveCurrentRent,
  resolveLeaseDates,
} from '@/lib/property-overview';
import { householdTenantsFromOverview } from '@/lib/property-parties';
import { parseTenancyArchiveSnapshots } from '@/lib/property-archive';
import { CurrentTenancyTitle } from '@/components/agent/current-tenancy-title';
import { TenancyPagerControls } from '@/components/agent/tenancy-pager-controls';
import { resolveCurrentTenancyRefs } from '@/lib/tenancy-references';
import { buildTenancyViewPages, wrapTenancyPageIndex } from '@/lib/tenancy-view-pages';
import { ADD_TENANCY_QUERY_PARAM, ADD_TENANCY_QUERY_VALUE } from '@/constants/add-property';
import { PROPERTY_APPROVAL_STATUS } from '@/constants/api-enums';
import { Button } from '@/components/ui/button';
import { PROPERTY_RENT_PERIOD } from '@/constants/property-profile-edit';
import { RENT_PERIOD_SUFFIX, TENANCY_SECTION_COPY } from '@/constants/property-tenancies';
import { rentAmountForPeriod } from '@/utils/property-tenancy-overview';
import {
  summarisePropertyTenancy,
  type PropertyTenancySummary,
} from '@/utils/property-tenancy-summary';
import type {
  AgentDocument,
  ArchivedEndLeasingCase,
  ArchivedLeasingCycle,
  ArchivedRentReview,
  Inspection,
  LeasingCycle,
  LeasingRecord,
  MaintenanceRequest,
  Property,
  PropertyAccounting,
  PropertyNeedAction,
  RentReviewCase,
  TenantSelectionCase,
  TribunalCase,
  VacatingCase,
} from '@/lib/types';
import type { RentReviewDecision } from '@/lib/rent-review';
import type { PropertyWorkflowActionId } from '@/lib/property-workflow-actions';
import { usePropertyIncludedUsage } from '@/lib/use-property-included-usage';
import { cn, formatCurrency, formatDate } from '@/lib/utils';

import '@/components/agent/property-profile/property-profile-v2.css';

function ProfileCard({
  title,
  subtitle,
  icon: Icon,
  count,
  headerExtra,
  children,
  footer,
  className,
  bodyClassName,
}: {
  title: ReactNode;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
  headerExtra?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn(
        'property-profile-v2__card v2-dashboard__card flex min-h-0 flex-col overflow-hidden rounded-2xl border',
        className,
      )}
    >
      <header className="flex items-start justify-between gap-2 border-b px-4 py-3">
        <div className="flex min-w-0 items-start gap-2">
          <span className="bg-primary/10 text-primary mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg">
            <Icon className="size-4" />
          </span>
          <div className="min-w-0">
            <h3 className="flex min-w-0 items-center gap-1 text-sm font-semibold">
              {title}
              {count != null ? ` (${count})` : ''}
            </h3>
            {subtitle ? (
              <p className="text-muted-foreground mt-0.5 truncate text-xs">{subtitle}</p>
            ) : null}
          </div>
        </div>
        {headerExtra}
      </header>
      <div className={cn('flex-1 p-4', bodyClassName)}>{children}</div>
      {footer ? <footer className="border-t px-4 py-3">{footer}</footer> : null}
    </section>
  );
}

function DetailRow({ label, value, valueClassName }: { label: string; value: ReactNode; valueClassName?: string }) {
  return (
    <div className="grid grid-cols-1 items-baseline gap-0.5 border-b border-border/40 py-1.5 text-sm last:border-b-0 sm:col-span-2 sm:grid-cols-subgrid sm:gap-x-4">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn('min-w-0 text-left font-medium', valueClassName)}>{value}</span>
    </div>
  );
}

function OverviewGrid({
  property,
  propertyId,
  currentLease,
  sync,
  accounting,
  needActions,
  maintenance,
  inspections,
  rentReviews,
  rentReviewDecisions,
  leasingCycles,
  tenantSelections,
  vacatingCases,
  tribunalCases,
  onViewTasks,
  onNeedActionClick,
  showTenancyCard = true,
  tenancy,
  onAddTenancy,
}: {
  property: Property;
  propertyId: string;
  currentLease?: LeasingRecord;
  sync: ReturnType<typeof usePropertyOverviewSync>;
  accounting?: PropertyAccounting | null;
  needActions: PropertyNeedAction[];
  maintenance: MaintenanceRequest[];
  inspections: Inspection[];
  rentReviews: RentReviewCase[];
  rentReviewDecisions: Record<string, RentReviewDecision | null>;
  leasingCycles: LeasingCycle[];
  tenantSelections: TenantSelectionCase[];
  vacatingCases: VacatingCase[];
  tribunalCases: TribunalCase[];
  onViewTasks: () => void;
  onNeedActionClick: (href: string) => void;
  /** False on Self-Manage, where the Tenancy details card replaces this summary. */
  showTenancyCard?: boolean;
  /** The tenancy as the admin Property page shows it; null only when that read failed. */
  tenancy: PropertyTenancySummary | null;
  /** Present where the agent may add a tenancy by hand on this card (Full Service, Legacy). */
  onAddTenancy?: () => void;
}) {
  const jobsCopy = PROPERTY_JOBS_COPY[useAgentCopyVariant(property.agencyId, property.serviceLevel)];
  const isVacant = tenancy
    ? tenancy.vacant
    : isPropertyVacant(property, currentLease ? [currentLease] : []);
  const { start: leaseStart, end: leaseEnd } = tenancy
    ? { start: tenancy.leaseStartDate, end: tenancy.leaseEndDate }
    : resolveLeaseDates(property, currentLease);
  const currentRent = resolveCurrentRent(property, currentLease);
  const financialRent = tenancy?.rentWeekly ?? sync.financial?.currentRentWeekly;
  const rentPeriod = property.rentPeriod ?? PROPERTY_RENT_PERIOD.WEEKLY;
  const registryRent = sync.record?.rentWeekly ?? property.rentWeekly;
  const displayRent =
    financialRent != null && financialRent > 0
      ? financialRent
      : registryRent != null && registryRent > 0
        ? registryRent
        : currentRent;
  const bondAmount = recordedBondAmount(
    tenancy?.bondAmount,
    sync.financial?.bondAmount,
    sync.record?.bondAmount,
    property.bondAmount,
    sync.bond?.amount,
  );
  const bond = resolveBondOverviewDisplay(bondAmount, sync.bond, Boolean(leasingCycles[0]?.id));
  const leaseStatus = formatProfileLeaseStatus(
    property,
    tenancy
      ? tenancy.leaseEndDate
      : (sync.overview?.leaseEndDate ?? sync.record?.leaseEndDate ?? leaseEnd ?? property.leaseEnd),
    tenancy?.leaseTermType ?? sync.overview?.leaseTermType,
  );
  const leaseTermLabel = isVacant
    ? null
    : deriveLeaseTermLabel(leaseEnd, {
        termType: tenancy?.leaseTermType ?? sync.overview?.leaseTermType,
      });
  const nextRentReview = tenancy
    ? tenancy.nextRentReviewDate
    : (sync.overview?.nextRentReviewDate ??
      sync.record?.nextRentReviewAt ??
      property.nextRentReview);
  const tenantName = sync.tenantContact?.name ?? sync.record?.tenantName ?? property.tenantName;
  const household = tenancy
    ? tenancy.tenants
    : householdTenantsFromOverview({
        isVacant,
        record: sync.record,
        tenantContact: sync.tenantContact,
        property,
        contacts: sync.tenantContacts,
      });
  const archives = tenancy
    ? tenancy.previousTenancies
    : parseTenancyArchiveSnapshots(property.registryDraft);
  const tenancyPages = buildTenancyViewPages({
    household,
    archives,
    fallback: !tenancy && tenantName ? { name: tenantName } : undefined,
  });
  const currentTenants = tenancyPages.filter((page) => page.kind === 'current');
  const previousPages = tenancyPages.filter((page) => page.kind === 'previous');
  const tenancyOverviewCount = 1 + previousPages.length;
  const [tenancyPageIndex, setTenancyPageIndex] = useState(0);
  useEffect(() => {
    setTenancyPageIndex(0);
  }, [propertyId]);
  useEffect(() => {
    if (tenancyPageIndex >= tenancyOverviewCount) setTenancyPageIndex(0);
  }, [tenancyPageIndex, tenancyOverviewCount]);
  const viewingPrevious = tenancyPageIndex > 0;
  const activePrevious = viewingPrevious ? previousPages[tenancyPageIndex - 1] : undefined;
  const archive = activePrevious?.archive;
  const tenancyRefs = resolveCurrentTenancyRefs({
    tenants: household,
    leaseId: currentLease?.id,
    propertyId,
  });
  const currentTenancyTitle = (
    <CurrentTenancyTitle
      vacant={isVacant}
      primaryRef={tenancyRefs.primary}
      others={tenancyRefs.others}
    />
  );
  const previousSubtitle = archive?.vacateDate ? `Vacated ${formatDate(archive.vacateDate)}` : undefined;
  const previousLeaseStart = archive?.leaseStartDate;
  const previousLeaseEnd = archive?.leaseEndDate;
  const crosJobs = buildCrosHandlingJobs({
    propertyId,
    property,
    maintenance,
    inspections,
    rentReviews,
    rentReviewDecisions,
    leasingCycles,
    tenantSelections,
    vacatingCases,
    tribunalCases,
    accounting,
    currentLease,
  });
  const attention = filterNeedAttentionActions(needActions);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {showTenancyCard ? (
      <ProfileCard
        title={viewingPrevious ? 'Previous Tenancy' : currentTenancyTitle}
        subtitle={viewingPrevious ? previousSubtitle : undefined}
        icon={User}
        headerExtra={
          <div className="flex shrink-0 items-center gap-2">
            {onAddTenancy ? (
              <Button type="button" size="sm" variant="outline" onClick={onAddTenancy}>
                <Plus className="size-3.5" />
                {TENANCY_SECTION_COPY.ADD_TENANCY}
              </Button>
            ) : null}
            <TenancyPagerControls
              index={tenancyPageIndex}
              count={tenancyOverviewCount}
              onPrev={() =>
                setTenancyPageIndex((index) =>
                  wrapTenancyPageIndex(index, tenancyOverviewCount, -1),
                )
              }
              onNext={() =>
                setTenancyPageIndex((index) =>
                  wrapTenancyPageIndex(index, tenancyOverviewCount, 1),
                )
              }
            />
          </div>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-[max-content_minmax(0,1fr)]">
          {viewingPrevious ? (
            <DetailRow
              label="Previous Tenant"
              value={activePrevious?.name || '—'}
            />
          ) : isVacant || currentTenants.length === 0 ? (
            <DetailRow label="Tenant" value="Vacant" />
          ) : (
            currentTenants.map((tenant, index) => (
              <DetailRow
                key={tenant.id}
                label={currentTenants.length > 1 ? `Tenant ${index + 1}` : 'Tenant'}
                value={tenant.name}
              />
            ))
          )}
          <DetailRow
            label="Lease Period"
            value={
              viewingPrevious
                ? previousLeaseStart && previousLeaseEnd
                  ? `${formatDate(previousLeaseStart)} – ${formatDate(previousLeaseEnd)}`
                  : previousLeaseStart || previousLeaseEnd
                    ? formatDate(previousLeaseStart || previousLeaseEnd || '')
                    : '—'
                : leaseStart && leaseEnd
                  ? `${formatDate(leaseStart)} – ${formatDate(leaseEnd)}`
                  : leaseStatus
            }
          />
          {!viewingPrevious && leaseTermLabel ? (
            <DetailRow label="Lease Type" value={leaseTermLabel} />
          ) : null}
          <DetailRow
            label="Rent"
            value={
              viewingPrevious
                ? '—'
                : displayRent != null && displayRent > 0
                  ? `${formatCurrency(rentAmountForPeriod(displayRent, rentPeriod))} ${RENT_PERIOD_SUFFIX[rentPeriod]}`
                  : '—'
            }
          />
          <DetailRow
            label="Rent Review"
            value={viewingPrevious || !nextRentReview ? '—' : formatDate(nextRentReview)}
          />
          <DetailRow
            label="Bond"
            value={
              viewingPrevious
                ? archive?.bondAmount != null
                  ? formatCurrency(archive.bondAmount)
                  : '—'
                : bond.amountLabel !== '—'
                  ? `${bond.amountLabel}${bond.bondIdLabel !== '—' ? ' (Held)' : ''}`
                  : '—'
            }
          />
        </div>
      </ProfileCard>
      ) : null}

      <ProfileCard
        title={jobsCopy.heading}
        icon={Briefcase}
        count={crosJobs.length}
        bodyClassName="p-0"
        footer={
          crosJobs.length > 0 ? (
            <button
              type="button"
              onClick={onViewTasks}
              className="text-primary flex w-full items-center justify-center gap-1 text-sm font-semibold"
            >
              View All Tasks
              <ChevronRight className="size-4" />
            </button>
          ) : null
        }
      >
        {crosJobs.length === 0 ? (
          <p className="text-muted-foreground px-4 py-4 text-sm">{jobsCopy.empty}</p>
        ) : (
          <ul className="divide-y divide-border/50">
            {crosJobs.map((job) => (
              <li key={job.id} className="px-4 py-3">
                <div className="flex items-start gap-2">
                  <span className="bg-primary/10 text-primary mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg">
                    {job.kind === 'maintenance' ? (
                      <Wrench className="size-4" />
                    ) : job.kind === 'inspection' ? (
                      <Calendar className="size-4" />
                    ) : (
                      <Briefcase className="size-4" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold">
                        {propertyJobDisplayTitle(job)}
                      </p>
                      <span className="bg-primary/12 text-primary rounded-full px-2 py-0.5 text-[11px] font-semibold">
                        {job.status}
                      </span>
                    </div>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      {propertyJobDisplaySubtext(job)}
                    </p>
                    <p className="text-muted-foreground mt-1 text-[11px]">No Action Required</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </ProfileCard>

      <ProfileCard
        title="Needs Your Attention"
        icon={AlertCircle}
        count={attention.length}
        className={attention.length > 0 ? 'property-profile-v2__attention' : undefined}
      >
        {attention.length === 0 ? (
          <p className="text-muted-foreground text-sm">Nothing needs your approval right now.</p>
        ) : (
          <ul className="space-y-3">
            {attention.slice(0, 3).map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNeedActionClick(item.href)}
                  className="property-profile-v2__attention w-full rounded-xl border p-3 text-left transition hover:opacity-90"
                >
                  <div className="flex items-start gap-2.5">
                    <Wrench className="text-rose-600 mt-0.5 size-4 shrink-0 dark:text-rose-400" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{item.label}</p>
                      <p className="text-muted-foreground mt-0.5 text-xs">{item.propertyAddress}</p>
                      <span className="mt-2 inline-block rounded-full bg-amber-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                        Approval Required
                      </span>
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </ProfileCard>
    </div>
  );
}

export function PropertyProfileV2({
  property,
  propertyId,
  section,
  onSectionChange,
  needActions,
  currentLease,
  inspections,
  propertyDocs,
  leasingCycles,
  tenantSelections,
  vacatingCases,
  rentReviews,
  rentReviewDecisions,
  maintenance,
  tribunalCases,
  accounting,
  onViewBondLodgement,
  onRefresh,
  onNeedActionNavigate,
  onCustomWorkflowAction,
  onPhotoUpdated,
  tasksPanel,
  financialsPanel,
  documentsPanel,
  archivePanel,
  activitiesPanel,
  banners,
  deletedLeasingCycles = [],
  deletedEndLeasingCases = [],
  deletedRentReviews = [],
}: {
  property: Property;
  propertyId: string;
  section: PropertyProfileSection;
  onSectionChange: (section: PropertyProfileSection) => void;
  needActions: PropertyNeedAction[];
  currentLease?: LeasingRecord;
  inspections: Inspection[];
  propertyDocs: AgentDocument[];
  leasingCycles: LeasingCycle[];
  tenantSelections: TenantSelectionCase[];
  vacatingCases: VacatingCase[];
  rentReviews: RentReviewCase[];
  rentReviewDecisions: Record<string, RentReviewDecision | null>;
  maintenance: MaintenanceRequest[];
  tribunalCases: TribunalCase[];
  accounting?: PropertyAccounting | null;
  onViewBondLodgement?: () => void;
  onRefresh?: () => void;
  onNeedActionNavigate: (href: string) => void;
  onCustomWorkflowAction?: (actionId: PropertyWorkflowActionId) => boolean;
  onPhotoUpdated?: (url: string) => void;
  tasksPanel: ReactNode;
  financialsPanel: ReactNode;
  documentsPanel: ReactNode;
  archivePanel: ReactNode;
  activitiesPanel: ReactNode;
  banners?: ReactNode;
  deletedLeasingCycles?: ArchivedLeasingCycle[];
  deletedEndLeasingCases?: ArchivedEndLeasingCase[];
  deletedRentReviews?: ArchivedRentReview[];
}) {
  const { agencies, portalAccessReady } = useAgentData();
  const activeCycle = leasingCycles[0];
  // Self-Manage is the API's per-property answer (a live management override counts), the same
  // rule the tenancy writes enforce. The agency we already have is used until that answer
  // arrives, so the previous overview does not paint for the round trip.
  const tenancyOverview = usePropertyTenancyOverview(propertyId);
  const isSelfManaged = tenancyOverview.settled
    ? tenancyOverview.selfManaged
    : portalAccessReady && isPropertySelfManaged(agencies, property.agencyId, property.serviceLevel);
  const inspectionOnly = isPropertyInspectionOnly(
    agencies,
    property.agencyId,
    property.serviceLevel,
  );
  const propertyHasFullManagement = portalAccessReady && !inspectionOnly;
  const overviewReady = tenancyOverview.settled || (portalAccessReady && !isSelfManaged);
  // Full management uses the same Property, Tenancy, Owner and Agency cards as Self-Manage.
  // Inspection-only keeps the shorter overview. A failed tenancy read falls back to that
  // shorter overview instead of spinning.
  const portalOverviewRecord = !inspectionOnly ? tenancyOverview.record : null;
  const portalOverviewPending = !inspectionOnly && !tenancyOverview.settled;
  const refreshTenancies = () => {
    tenancyOverview.reload();
    onRefresh?.();
  };

  // Wait for the agencies: until they load, access reads false and a link to Financials (a Cros
  // arrears button) would always bounce to Overview.
  useEffect(() => {
    if (portalAccessReady && section === 'financials' && !propertyHasFullManagement) {
      onSectionChange('overview');
    }
  }, [propertyHasFullManagement, onSectionChange, portalAccessReady, section]);

  useEffect(() => {
    if (section === 'tenancies' && inspectionOnly) {
      onSectionChange('overview');
    }
  }, [inspectionOnly, onSectionChange, section]);
  const sync = usePropertyOverviewSync(
    property,
    true,
    activeCycle,
    tenantSelections,
    currentLease,
  );
  const tenancy = useMemo(
    () => (tenancyOverview.record ? summarisePropertyTenancy(tenancyOverview.record) : null),
    [tenancyOverview.record],
  );
  const isVacant = tenancy
    ? tenancy.vacant
    : isPropertyVacant(property, currentLease ? [currentLease] : []);
  // A serviced agency (Full Service, Legacy) adds a tenancy from the current tenancy card. The
  // API refuses it on Inspection Only and while CROSSUB has not yet agreed to service the
  // property, so the button is not offered there.
  const canAddTenancy =
    tenancyOverview.settled &&
    !isSelfManaged &&
    !inspectionOnly &&
    (property.approvalStatus ?? PROPERTY_APPROVAL_STATUS.APPROVED) ===
      PROPERTY_APPROVAL_STATUS.APPROVED;
  const searchParams = useSearchParams();
  const addTenancyRequested =
    searchParams.get(ADD_TENANCY_QUERY_PARAM) === ADD_TENANCY_QUERY_VALUE;
  const [addTenancyOpen, setAddTenancyOpen] = useState(false);
  // Add Property's success screen links here with the dialog asked for.
  useEffect(() => {
    if (canAddTenancy && addTenancyRequested) setAddTenancyOpen(true);
  }, [addTenancyRequested, canAddTenancy]);
  const tenancyRentReviews = filterTenancyRentReviews(rentReviews, isVacant);
  const metrics = buildPropertyProfileMetrics({
    property,
    currentLease,
    sync,
    accounting,
    portalAccounting: sync.accounting,
  });
  const includedUsage = usePropertyIncludedUsage(propertyId, property.agencyId);
  const taskCount = useMemo(
    () => {
      const tasks = buildPropertyProfileTasks({
        property,
        propertyId,
        maintenance,
        inspections,
        rentReviews: tenancyRentReviews,
        rentReviewDecisions,
        leasingCycles,
        tenantSelections,
        vacatingCases,
        tribunalCases,
        accounting,
        currentLease,
        needActions,
        deletedLeasingCycles,
        deletedEndLeasingCases,
        deletedRentReviews,
      });
      const visible = inspectionOnly
        ? tasks.filter(
            (task) => task.category === 'inspection' || task.category === 'tribunal',
          )
        : tasks;
      return countPropertyProfileTabTasks(visible);
    },
    [
      accounting,
      currentLease,
      deletedEndLeasingCases,
      deletedLeasingCycles,
      deletedRentReviews,
      inspectionOnly,
      inspections,
      leasingCycles,
      maintenance,
      needActions,
      property,
      propertyId,
      rentReviewDecisions,
      tenancyRentReviews,
      tenantSelections,
      tribunalCases,
      vacatingCases,
    ],
  );

  const streetLine = property.address;
  const suburbLine = [property.suburb, property.state, property.postcode].filter(Boolean).join(' ');

  const sectionTabs = useMemo(
    () =>
      propertyProfileSectionsForAccess(propertyHasFullManagement, !inspectionOnly).map((tab) => ({
        ...tab,
        label:
          tab.id === 'tasks' && taskCount > 0 ? `${tab.label} (${taskCount})` : tab.label,
      })),
    [propertyHasFullManagement, inspectionOnly, taskCount],
  );

  return (
    <div className="v2-dashboard normal-case space-y-4 pb-8">
      {banners}

      <div className="v2-dashboard__card rounded-2xl border p-4 lg:p-5">
        <div className="flex flex-wrap items-start gap-4">
          <PropertyProfilePhoto
            propertyId={propertyId}
            imageUrl={property.imageUrl}
            onImageUpdated={onPhotoUpdated}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-xl font-semibold tracking-tight">{streetLine}</h1>
                <p className="text-muted-foreground mt-0.5 text-sm">{suburbLine}</p>
                {property.reference ? (
                  <p className="text-muted-foreground mt-0.5 font-mono text-xs">
                    {property.reference}
                  </p>
                ) : null}
                <span
                  className={cn(
                    'mt-2 inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-semibold',
                    isPropertyOccupancyVacant(property, isVacant)
                      ? 'bg-muted text-muted-foreground'
                      : 'bg-primary/12 text-primary',
                  )}
                >
                  {leaseOccupancyLabel(property, isVacant)}
                </span>
                <span className="mt-2 ml-2 inline-flex rounded-full bg-muted px-2.5 py-0.5 text-[12px] font-semibold text-muted-foreground">
                  {propertyServiceLabel(
                    resolvePropertyPortalLevel(agencies, property),
                  )}
                </span>
              </div>
              <PropertyProfileActionsMenu
                property={property}
                propertyId={propertyId}
                leasingCycles={leasingCycles}
                rentReviews={rentReviews}
                vacatingCases={vacatingCases}
                maintenance={maintenance}
                inspections={inspections}
                tribunalCases={tribunalCases}
                currentLease={currentLease}
                tenantSelections={tenantSelections}
                onRefresh={onRefresh}
                onCustomAction={onCustomWorkflowAction}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {[
            ...(inspectionOnly
              ? []
              : [
                  { label: 'Rent', value: metrics.rentLabel },
                  { label: 'Lease Expiry', value: metrics.leaseExpiryLabel },
                  { label: 'Bond', value: metrics.bondLabel },
                ]),
            ...(propertyHasFullManagement
              ? [
                  {
                    label: 'Arrears',
                    value: metrics.arrearsLabel,
                    tone: metrics.rentStatusTone,
                    onClick: () => onSectionChange('financials'),
                  },
                ]
              : []),
          ].map((metric) => {
            const clickable = 'onClick' in metric && typeof metric.onClick === 'function';
            const inner = (
              <>
                <p className="text-muted-foreground text-[11px] font-medium">
                  {metric.label}
                </p>
                <p
                  className={cn(
                    'mt-1 text-sm font-semibold leading-snug tabular-nums',
                    'tone' in metric &&
                      metric.tone === 'warn' &&
                      'text-amber-700 dark:text-amber-300',
                  )}
                >
                  {metric.value}
                </p>
              </>
            );
            return clickable ? (
              <button
                key={metric.label}
                type="button"
                onClick={metric.onClick}
                className="property-profile-v2__metric rounded-xl border bg-background/40 px-3 py-2.5 text-left"
              >
                {inner}
              </button>
            ) : (
              <div
                key={metric.label}
                className="property-profile-v2__metric rounded-xl border bg-background/40 px-3 py-2.5"
              >
                {inner}
              </div>
            );
          })}
          {includedUsage ? <PropertyProfileIncludedUsage usage={includedUsage} /> : null}
        </div>
      </div>

      <nav className="border-border/60 -mx-1 flex gap-1 overflow-x-auto border-b px-1 pb-px">
        {sectionTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSectionChange(tab.id)}
            className={cn(
              'property-profile-v2__tab text-muted-foreground shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold transition',
              section === tab.id && 'property-profile-v2__tab--active',
            )}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {section === 'overview' ? (
        <div className="space-y-4">
          {portalOverviewRecord ? (
            <SelfManagedOverviewCards
              property={property}
              record={portalOverviewRecord}
              onChanged={refreshTenancies}
              onOpenTenancies={() => onSectionChange('tenancies')}
              onOpenFinancials={
                propertyHasFullManagement ? () => onSectionChange('financials') : undefined
              }
              bond={sync.bond}
              hasActiveLeasingCycle={Boolean(activeCycle?.id)}
              keyFobCount={sync.keyFobCount}
            />
          ) : null}
          {portalOverviewRecord ? (
            <SelfManagedAgencyCard
              property={property}
              record={portalOverviewRecord}
              propertyDocs={propertyDocs}
              onChanged={refreshTenancies}
            />
          ) : null}
          {portalOverviewPending ? (
            <TenancyOverviewGate record={null}>{() => null}</TenancyOverviewGate>
          ) : null}
          <OverviewGrid
            property={property}
            propertyId={propertyId}
            currentLease={currentLease}
            sync={sync}
            accounting={accounting}
            needActions={needActions}
            maintenance={maintenance}
            inspections={inspections}
            rentReviews={rentReviews}
            rentReviewDecisions={rentReviewDecisions}
            leasingCycles={leasingCycles}
            tenantSelections={tenantSelections}
            vacatingCases={vacatingCases}
            tribunalCases={tribunalCases}
            onViewTasks={() => onSectionChange('tasks')}
            onNeedActionClick={onNeedActionNavigate}
            showTenancyCard={!inspectionOnly && overviewReady && !portalOverviewRecord && !portalOverviewPending}
            tenancy={tenancy}
            onAddTenancy={canAddTenancy ? () => setAddTenancyOpen(true) : undefined}
          />

          {overviewReady && !portalOverviewRecord && !portalOverviewPending ? (
            <PropertyProfileDetails
              property={property}
              propertyId={propertyId}
              currentLease={currentLease}
              inspections={inspections}
              propertyDocs={propertyDocs}
              leasingCycles={leasingCycles}
              tenantSelections={tenantSelections}
              vacatingCases={vacatingCases}
              rentReviews={rentReviews}
              onViewBondLodgement={onViewBondLodgement}
              onRefresh={onRefresh}
              hideLeaseDetails={inspectionOnly}
            />
          ) : null}
        </div>
      ) : null}

      {canAddTenancy ? (
        <AddTenancyDialog
          open={addTenancyOpen}
          onOpenChange={setAddTenancyOpen}
          propertyId={propertyId}
          agencyId={property.agencyId}
          peopleSearch={false}
          onSaved={refreshTenancies}
        />
      ) : null}

      {section === 'tenancies' && !inspectionOnly ? (
        <TenancyOverviewGate record={tenancyOverview.record}>
          {(record) => (
            <PropertyTenanciesSection property={property} record={record} onChanged={refreshTenancies} />
          )}
        </TenancyOverviewGate>
      ) : null}

      {section === 'tasks' ? <div className="space-y-4">{tasksPanel}</div> : null}
      {section === 'financials' && propertyHasFullManagement ? (
        <div className="space-y-4">{financialsPanel}</div>
      ) : null}
      {section === 'documents' ? <div className="space-y-4">{documentsPanel}</div> : null}
      {section === 'archive' ? <div className="space-y-4">{archivePanel}</div> : null}
      {section === 'activities' ? <div className="space-y-4">{activitiesPanel}</div> : null}
    </div>
  );
}
