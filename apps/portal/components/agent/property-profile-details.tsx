'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp, Home } from 'lucide-react';

import { PropertyBuildingContactsDialog } from '@/components/agent/property-building-contacts-dialog';
import { PropertyFactsEditDialog } from '@/components/agent/property-facts-edit-dialog';
import { PropertyRentSettingsDialog } from '@/components/agent/property-rent-settings-dialog';
import {
  ContactTile,
  formatStrataMeta,
  hasContact,
} from '@/components/agent/property-contact-tile';
import { PropertyProfileInfoCard } from '@/components/agent/property-profile/property-profile-info-card';
import { PropertyTenancyManagementSections } from '@/components/agent/property-tenancy-management-sections';
import { RentEquivalentsHint } from '@/components/rent-equivalents-hint';
import { useAgentData } from '@/components/providers/agent-data-provider';
import { useIsAgentUiV2 } from '@/components/providers/agent-ui-provider';
import { PROPERTY_TYPE_LABEL, type PropertyType } from '@/constants/api-enums';
import {
  PROPERTY_EDIT_COPY,
  PROPERTY_RENT_PERIOD,
  PROPERTY_RENT_PERIOD_LABEL,
} from '@/constants/property-profile-edit';
import { usePropertyOverviewSync } from '@/lib/use-property-overview-sync';
import {
  formatProfileLeaseStatus,
  formatUpcomingRentChangeHint,
  resolveCurrentRent,
  resolveLeaseDates,
  resolveUpcomingAcceptedRentChange,
} from '@/lib/property-overview';
import type { PropertyContactBlock } from '@/lib/property-registry-api';
import type {
  AgentDocument,
  Inspection,
  LeasingCycle,
  LeasingRecord,
  Property,
  RentReviewCase,
  TenantSelectionCase,
  VacatingCase,
} from '@/lib/types';
import { cn, formatCurrency } from '@/lib/utils';

function StatCell({
  label,
  value,
  hint,
  onClick,
  onEdit,
  labelAccessory,
}: {
  label: string;
  value: string;
  hint?: string;
  onClick?: () => void;
  onEdit?: () => void;
  labelAccessory?: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border/40 bg-background/60 px-2.5 py-2">
      <div className="flex items-center justify-between gap-1">
        <p className="text-muted-foreground flex items-center gap-1 text-[11px] font-medium">
          <span>{label}</span>
          {labelAccessory}
        </p>
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="text-primary shrink-0 text-[11px] font-medium"
          >
            Edit
          </button>
        ) : null}
      </div>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className="text-primary mt-0.5 text-left text-sm font-semibold"
        >
          {value}
        </button>
      ) : (
        <p className="mt-0.5 text-sm font-semibold tabular-nums">{value}</p>
      )}
      {hint ? (
        <p className="text-muted-foreground mt-0.5 text-[11px] leading-snug tabular-nums">
          → {hint}
        </p>
      ) : null}
    </div>
  );
}

function formatCount(value: number | undefined): string {
  return value == null ? '—' : String(value);
}

function formatKeyFobCount(count: number | null | undefined): string {
  if (count == null) return '—';
  return count === 1 ? '1 fob' : `${count} fobs`;
}

function formatPropertyTypeDisplay(value?: string | null): string {
  if (!value?.trim()) return '—';
  const key = value.trim().toUpperCase() as PropertyType;
  if (key in PROPERTY_TYPE_LABEL) return PROPERTY_TYPE_LABEL[key];
  const spaced = value.replace(/_/g, ' ').trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1).toLowerCase();
}

function contactFromScalars(
  name?: string | null,
  email?: string | null,
  phone?: string | null,
): PropertyContactBlock | undefined {
  const trimmedName = name?.trim();
  const trimmedEmail = email?.trim();
  const trimmedPhone = phone?.trim();
  if (!trimmedName && !trimmedEmail && !trimmedPhone) return undefined;
  return {
    name: trimmedName || undefined,
    email: trimmedEmail || undefined,
    mobile: trimmedPhone || undefined,
  };
}

/** Collapsible property, tenancy, and management details in the profile header card. */
export function PropertyProfileDetails({
  property,
  propertyId,
  currentLease,
  inspections: _inspections,
  propertyDocs,
  leasingCycles,
  tenantSelections,
  vacatingCases = [],
  rentReviews = [],
  onViewBondLodgement: _onViewBondLodgement,
  onRefresh,
  hideLeaseDetails = false,
}: {
  property: Property;
  propertyId: string;
  currentLease?: LeasingRecord;
  inspections: Inspection[];
  propertyDocs: AgentDocument[];
  leasingCycles?: LeasingCycle[];
  tenantSelections?: TenantSelectionCase[];
  vacatingCases?: VacatingCase[];
  rentReviews?: RentReviewCase[];
  onViewBondLodgement?: () => void;
  onRefresh?: () => void;
  hideLeaseDetails?: boolean;
}) {
  const { apiConnected } = useAgentData();
  const isV2 = useIsAgentUiV2();
  const activeCycle = leasingCycles?.[0];
  const sync = usePropertyOverviewSync(
    property,
    apiConnected,
    activeCycle,
    tenantSelections,
    currentLease,
  );

  const [open, setOpen] = useState(false);
  const [buildingDialogOpen, setBuildingDialogOpen] = useState(false);
  const [factsDialogOpen, setFactsDialogOpen] = useState(false);
  const [rentDialogOpen, setRentDialogOpen] = useState(false);

  const furnished =
    sync.overview?.furnished ??
    (typeof sync.record?.furnished === 'boolean' ? sync.record.furnished : property.furnished);

  const overview = sync.overview;
  const buildingManager = hasContact(overview?.buildingManager)
    ? overview?.buildingManager
    : contactFromScalars(
        sync.record?.buildingManagerName ?? property.buildingManagerName,
        sync.record?.buildingManagerEmail ?? property.buildingManagerEmail,
        sync.record?.buildingManagerPhone ?? property.buildingManagerPhone,
      );
  const strataContact = hasContact(overview?.strataContact)
    ? overview?.strataContact
    : contactFromScalars(
        sync.record?.strataContactName ?? property.strataContactName,
        sync.record?.strataContactEmail ?? property.strataContactEmail,
        sync.record?.strataContactPhone ?? property.strataContactPhone,
      );

  const strataMeta = formatStrataMeta(
    overview?.buildingName ?? sync.record?.buildingName ?? property.buildingName,
    overview?.strataPlanNumber ?? sync.record?.strataPlanNumber ?? property.strataPlanNumber,
  );
  const showStrataTile = hasContact(strataContact) || Boolean(strataMeta);

  const registry = useMemo(
    () => ({
      propertyType: property.propertyType,
      furnished,
    }),
    [property.propertyType, furnished],
  );

  const currentRent = resolveCurrentRent(property, currentLease);
  const financialRent = sync.financial?.currentRentWeekly;
  const registryRent = sync.record?.rentWeekly ?? property.rentWeekly;
  const displayRent =
    financialRent != null && financialRent > 0
      ? financialRent
      : registryRent != null && registryRent > 0
        ? registryRent
        : currentRent;
  const weeklyRentLabel =
    displayRent != null && displayRent > 0 ? `${formatCurrency(displayRent)}/wk` : '—';
  const upcomingRentChange = useMemo(
    () => resolveUpcomingAcceptedRentChange(rentReviews, displayRent),
    [rentReviews, displayRent],
  );
  const upcomingRentHint = upcomingRentChange
    ? formatUpcomingRentChangeHint(upcomingRentChange)
    : undefined;

  const profileLeaseStatus = useMemo(() => {
    const { end } = resolveLeaseDates(property, currentLease);
    const leaseEnd =
      overview?.leaseEndDate ?? sync.record?.leaseEndDate ?? end ?? property.leaseEnd;
    return formatProfileLeaseStatus(property, leaseEnd, overview?.leaseTermType);
  }, [property, currentLease, overview, sync.record]);

  const handleSaved = () => {
    onRefresh?.();
  };

  const propertyFacts = (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <StatCell
          label="Furnished"
          value={registry.furnished == null ? '—' : registry.furnished ? 'Yes' : 'No'}
        />
        <StatCell label="Property Type" value={formatPropertyTypeDisplay(registry.propertyType)} />
        <StatCell label="Key Fob" value={formatKeyFobCount(sync.keyFobCount)} />
        <StatCell label={PROPERTY_EDIT_COPY.bedrooms} value={formatCount(property.bedrooms)} />
        <StatCell label={PROPERTY_EDIT_COPY.bathrooms} value={formatCount(property.bathrooms)} />
        <StatCell label={PROPERTY_EDIT_COPY.parking} value={formatCount(property.carSpaces)} />
      </div>
      {hideLeaseDetails ? null : (
      <div className="grid grid-cols-2 gap-2">
        <StatCell
          label="Weekly Rent"
          value={weeklyRentLabel}
          hint={upcomingRentHint}
          labelAccessory={
            displayRent != null && displayRent > 0 ? (
              <RentEquivalentsHint weekly={displayRent} />
            ) : undefined
          }
        />
        <StatCell label="Lease Status" value={profileLeaseStatus} />
        <StatCell
          label={PROPERTY_EDIT_COPY.rentPeriod}
          value={PROPERTY_RENT_PERIOD_LABEL[property.rentPeriod ?? PROPERTY_RENT_PERIOD.WEEKLY]}
          onEdit={apiConnected ? () => setRentDialogOpen(true) : undefined}
        />
        <StatCell
          label={PROPERTY_EDIT_COPY.repairLimit}
          value={
            property.maintenanceSpendThreshold != null
              ? formatCurrency(property.maintenanceSpendThreshold)
              : PROPERTY_EDIT_COPY.agencyDefault
          }
          onEdit={apiConnected ? () => setRentDialogOpen(true) : undefined}
        />
      </div>
      )}
      {!hideLeaseDetails && property.paymentReference ? (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-2">
          <p className="text-[11px] font-medium text-amber-800 dark:text-amber-200">
            Rent Payment Reference
          </p>
          <p className="mt-0.5 text-sm font-semibold tabular-nums tracking-wide text-amber-950 dark:text-amber-50">
            {property.paymentReference}
          </p>
          <p className="text-muted-foreground mt-0.5 text-[11px] leading-snug">
            Quote this reference when paying rent by bank transfer.
          </p>
        </div>
      ) : null}
      {hasContact(buildingManager) ? (
        <ContactTile
          title="Building Manager"
          layout="row"
          name={buildingManager?.name}
          email={buildingManager?.email}
          phone={buildingManager?.mobile}
          onEdit={apiConnected ? () => setBuildingDialogOpen(true) : undefined}
        />
      ) : (
        <ContactTile
          title="Building Manager"
          variant="add"
          onAdd={apiConnected ? () => setBuildingDialogOpen(true) : undefined}
        />
      )}
      {showStrataTile ? (
        <ContactTile
          title="Strata"
          layout="row"
          name={strataContact?.name}
          email={strataContact?.email}
          phone={strataContact?.mobile}
          meta={strataMeta || undefined}
          onEdit={apiConnected ? () => setBuildingDialogOpen(true) : undefined}
        />
      ) : (
        <ContactTile
          title="Strata"
          variant="add"
          onAdd={apiConnected ? () => setBuildingDialogOpen(true) : undefined}
        />
      )}
    </div>
  );

  const tenancySections = (
    <PropertyTenancyManagementSections
      property={property}
      propertyId={propertyId}
      currentLease={currentLease}
      propertyDocs={propertyDocs}
      leasingCycles={leasingCycles}
      tenantSelections={tenantSelections}
      vacatingCases={vacatingCases}
      onRefresh={onRefresh}
    />
  );

  if (!isV2) {
    return (
      <div className="mt-3 border-t border-border/50 pt-3">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex w-full items-center gap-2 text-left lg:pointer-events-none"
          aria-expanded={open}
        >
          <h3 className="text-sm font-semibold">Property Details</h3>
          {open ? (
            <ChevronUp className="text-muted-foreground size-4 shrink-0 lg:hidden" aria-hidden />
          ) : (
            <ChevronDown className="text-muted-foreground size-4 shrink-0 lg:hidden" aria-hidden />
          )}
        </button>

        <div className={cn('mt-3 space-y-3', !open && 'hidden lg:block')}>
          {apiConnected ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setFactsDialogOpen(true)}
                className="text-primary text-xs font-semibold"
              >
                {PROPERTY_EDIT_COPY.editDetails}
              </button>
            </div>
          ) : null}
          {propertyFacts}
          {hideLeaseDetails ? null : tenancySections}
        </div>

        <PropertyBuildingContactsDialog
          open={buildingDialogOpen}
          onOpenChange={setBuildingDialogOpen}
          propertyId={propertyId}
          onSaved={handleSaved}
        />
        <PropertyFactsEditDialog
          open={factsDialogOpen}
          onOpenChange={setFactsDialogOpen}
          property={property}
          onSaved={handleSaved}
        />
        <PropertyRentSettingsDialog
          open={rentDialogOpen}
          onOpenChange={setRentDialogOpen}
          property={property}
          onSaved={handleSaved}
        />
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        <PropertyProfileInfoCard
          title="Property Details"
          icon={Home}
          onEdit={apiConnected ? () => setFactsDialogOpen(true) : undefined}
        >
          {propertyFacts}
        </PropertyProfileInfoCard>
        {hideLeaseDetails ? null : tenancySections}
      </div>

      <PropertyBuildingContactsDialog
        open={buildingDialogOpen}
        onOpenChange={setBuildingDialogOpen}
        propertyId={propertyId}
        onSaved={handleSaved}
      />
      <PropertyFactsEditDialog
        open={factsDialogOpen}
        onOpenChange={setFactsDialogOpen}
        property={property}
        onSaved={handleSaved}
      />
      <PropertyRentSettingsDialog
        open={rentDialogOpen}
        onOpenChange={setRentDialogOpen}
        property={property}
        onSaved={handleSaved}
      />
    </>
  );
}
