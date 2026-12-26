import type { PropertyRentPeriod } from '@/constants/property-profile-edit';
import type {
  MaintenanceWorkflowStatus,
  PropertyApprovalStatus,
  PropertyStatus,
} from '@/constants/api-enums';
import type { AgentPortfolioId } from '@/lib/agent-scope';
import type {
  ServerLeasingMainStatus,
  ServerLeasingReletDecision,
} from '@/lib/leasing-cycle-types';

export type Priority = 'urgent' | 'high' | 'normal' | 'low';

export type TaskModule =
  | 'maintenance'
  | 'inspection'
  | 'rent_review'
  | 'vacating'
  | 'message';

export type ApprovalAction = 'approve' | 'decline' | 'requote' | 'comment';

export interface TimelineEntry {
  id: string;
  at: string;
  actor: string;
  actorRole: 'agent' | 'crossub' | 'tenant' | 'contractor' | 'system';
  title: string;
  detail?: string;
  source: 'manual' | 'system' | 'email' | 'app';
  staffAssisted?: boolean;
}

export interface PropertyContact {
  email?: string;
  phone?: string;
}

/**
 * One person on a tenancy or ownership — matches the `PropertyContact` and
 * `TenancyTenant` tables (name, email, phone, and at most one `isPrimary` per role).
 */
export interface PropertyPartyContact {
  name: string;
  email?: string;
  phone?: string;
  /** Statutory-notice recipient. At most one tenant (or landlord) per property. */
  isPrimary?: boolean;
}

export type MessageCategory =
  | 'Leasing'
  | 'Maintenance'
  | 'Inspection'
  | 'Accounting'
  | 'Tribunal'
  | 'Others';

export type NeedActionCategory =
  | 'Leasing'
  | 'Maintenance'
  | 'Inspection'
  | 'Accounting'
  | 'Tribunal'
  | 'Others';

export interface Property {
  id: string;
  /** The client agency that owns this property — lets the Agencies screen group by client */
  agencyId?: string;
  /**
   * This property's service level. Null or absent falls back to the agency plan, so a
   * property that has not been set yet keeps the agency's current service.
   */
  serviceLevel?: import('@/lib/portal-service-level').AgentPortalServiceLevel | null;
  intakeMode?: 'new' | 'transfer_in';
  address: string;
  suburb: string;
  state?: string;
  postcode?: string;
  /** Landlord / home owner this property belongs to */
  homeOwnerName: string;
  homeOwnerContact: PropertyContact;
  homeOwnerAddress?: string;
  /** Which agent's book this row belongs to — see {@link AgentPortfolioId}. */
  assignedAgentId: AgentPortfolioId;
  /** Portal agent assigned to this property within the agency. */
  assignedPortalAgentUserId?: string | null;
  assignedPortalAgentName?: string | null;
  /** Portal user who registered this property. */
  createdById?: string | null;
  tenantName: string;
  tenantContact: PropertyContact;
  additionalLandlords?: PropertyPartyContact[];
  additionalTenants?: PropertyPartyContact[];
  /** The PRP reference CROSSUB staff see on the admin Property page. */
  reference?: string;
  leaseStatus: 'active' | 'periodic' | 'vacating' | 'vacant';
  /** The registry's occupancy today; VACANT between tenancies even when a signed lease is on file. */
  propertyStatus?: PropertyStatus;
  rentWeekly: number;
  bondAmount?: number;
  depositAmount?: number;
  bondId?: string;
  bedrooms?: number;
  bathrooms?: number;
  carSpaces?: number;
  furnished?: boolean;
  propertyType?: string;
  latitude?: number;
  longitude?: number;
  buildingName?: string;
  strataPlanNumber?: string;
  buildingManagerName?: string;
  buildingManagerEmail?: string;
  buildingManagerPhone?: string;
  strataContactName?: string;
  strataContactEmail?: string;
  strataContactPhone?: string;
  managementRatePercent?: number;
  managementRateGst?: 'include' | 'exclude';
  insuranceProvider?: string;
  landlordInsuranceExpiry?: string;
  administrationFee?: number;
  documentationFee?: number;
  lettingFee?: number;
  /** Full fee rows from intake / Fees tab. */
  managementFees?: Array<{
    id: string;
    feeType: string;
    valueMode: 'rate' | 'amount';
    amount: string;
    gst: '' | 'include' | 'exclude';
  }>;
  handoverDate?: string;
  previousAgentName?: string;
  previousAgentEmail?: string;
  pmsSource?: string;
  leaseStart?: string;
  leaseEnd?: string;
  nextRentReview?: string;
  /** When the most recent rent increase took effect — anchors subsequent 12-month reviews. */
  lastRentIncrease?: string;
  createdAt?: string;
  agencyName?: string;
  propertyManager?: string;
  propertyManagerId?: string;
  endOfManagementDate?: string;
  /** False while the create-property wizard is still in progress. */
  registryIntakeComplete?: boolean;
  /**
   * Whether CROSSUB has confirmed it services this address. A property you register stays
   * `PENDING` until CROSSUB answers — the registry record is yours to edit, but every
   * workflow on it (leasing, inspections, maintenance, rent reviews) is refused until then,
   * because CROSSUB's field team cannot reach every area. `DECLINED` carries a reason.
   *
   * Optional and defaulted to APPROVED by the mapper so this app running against an older
   * API shows no banner rather than a wrong one.
   */
  approvalStatus?: PropertyApprovalStatus;
  approvalRequestedAt?: string;
  approvalDecidedAt?: string;
  approvalDeclineReason?: string;
  /** Wizard draft + archived landlord/tenancy snapshots from the API. */
  registryDraft?: Record<string, unknown> | null;
  vacateDate?: string;
  rentPaidUntil?: string;
  /** Rent payment reference for bank transfers (agency initials + property ref). */
  paymentReference?: string;
  /** Cycle the rent was agreed in (display only; rentWeekly stays weekly). */
  rentPeriod?: PropertyRentPeriod;
  /** Repair limit set on this property, AUD; null uses the agency default. */
  maintenanceSpendThreshold?: number | null;
  /** TenancyAgreement pinned as current, overriding the lease-date rule. */
  pinnedTenancyId?: string | null;
  /** Public cover image URL (R2) for listings and property profile. */
  imageUrl?: string | null;
  openTasks: number;
  inspectionStatus: string;
  maintenanceStatus: string;
  /** The CROSSUB staff member assigned to this property — the agency's human contact. */
  accountManagerName?: string;
  accountManagerEmail?: string;
  accountManagerPhone?: string;
  accountManagerExtension?: string;
}

export type AgencyStatus = 'ONBOARDING' | 'ACTIVE' | 'INACTIVE';

export type AgencyMembershipTier = 'PRINCIPAL' | 'AGENT' | 'ACCOUNTANT';

export type AgentPortalServiceLevel =
  | 'LEVEL_1_INSPECTION_ONLY'
  | 'LEVEL_2_FULL_MANAGEMENT'
  | 'LEVEL_3_LEGACY'
  | 'SELF_MANAGED';

/** A client agency (the AM's "client") the signed-in agent is assigned to manage. */
export interface Agency {
  id: string;
  name: string;
  status: AgencyStatus;
  company?: string;
  /** Street address or PO Box. Editable from Profile. */
  officeAddress?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  /**
   * Portal agent designated as the primary contact. Null keeps the agency
   * (registry contact) as the default primary.
   */
  primaryContactUserId?: string | null;
  /** Agent portal service tier — Level 1 is inspection and tribunal; Level 2 is full management; Self-Manage is run by the agency itself. */
  portalServiceLevel?: AgentPortalServiceLevel;
  /** Principal can manage team; agent sees assigned properties only. */
  membershipTier?: AgencyMembershipTier;
  /**
   * Modules this login may open for this agency. Absent on an older API, which keeps
   * today's defaults: billing for every member, accounting for the principal and accountant.
   */
  portalModules?: Array<'BILLING' | 'ACCOUNTING'>;
  /** Properties under this agency in the agent's book — derived from the live `properties`. */
  propertyCount: number;
  /** Country the agency operates in. Absent on older responses, which stay Australia. */
  region?: 'AU' | 'NZ';
  /** Billing fields used on tax invoices. `nzbn` is set for a New Zealand agency. */
  abn?: string;
  nzbn?: string;
  licenceNumber?: string;
  bankName?: string;
  bankAccountName?: string;
  bankBsb?: string;
  bankAccountNumber?: string;
  /** The CROSSUB staff member assigned to this agency — fallback when a property has none. */
  accountManagerName?: string;
  accountManagerEmail?: string;
  accountManagerPhone?: string;
  accountManagerExtension?: string;
  /** The agency's address on CROSSUB's inbound domain; Self-Manage owner emails are sent from it. */
  inboundEmailAddress?: string;
}

export interface LeasingRecord {
  id: string;
  propertyId: string;
  leaseStart: string;
  leaseEnd: string;
  rentWeekly: number;
  approvedTenant: string;
  openInspectionDate?: string;
  openOfficer?: string;
  attendeeCount?: number;
  applicationCount?: number;
  moveInDate?: string;
  ingoingInspectionId?: string;
  bondAmount?: number;
  depositAmount?: number;
  status: 'current' | 'ended' | 'upcoming';
  createdAt?: string;
}

/** Active in-flight leasing cycle from the agent portfolio API. */
export interface LeasingCycle {
  /** When the API last changed this record. */
  updatedAt?: string;
  id: string;
  propertyId: string;
  propertyAddress: string;
  lifecycleStep: string;
  onboardingStepId?: string | null;
  /** False when onboarding is complete and the cycle is historical. */
  isActive?: boolean;
  rentPerWeek?: number;
  availableFrom?: string;
  createdAt?: string;
  /** Server main status; absent on older payloads — rows fall back to `lifecycleStep`. */
  mainStatus?: ServerLeasingMainStatus;
  reletDecision?: ServerLeasingReletDecision | null;
}

/** Cancelled new-letting cycle in the agent archive. */
export interface ArchivedLeasingCycle {
  id: string;
  propertyId: string;
  propertyAddress: string;
  lifecycleStep: string;
  rentPerWeek?: number;
  availableFrom?: string;
  cancelReason: string;
  cancelledAt: string;
}

/** Cancelled end-leasing case in the agent archive. */
export interface ArchivedEndLeasingCase {
  id: string;
  propertyId: string;
  propertyAddress: string;
  vacateDate?: string;
  cancelReason: string;
  cancelledAt: string;
}

/** Cancelled rent review in the agent archive. */
export interface ArchivedRentReview {
  id: string;
  propertyId: string;
  propertyAddress: string;
  reviewDue?: string;
  currentRent?: number;
  cancelReason: string;
  cancelledAt: string;
}

export interface AgentArchiveView {
  cancelledLeasingCycles: ArchivedLeasingCycle[];
  cancelledEndLeasing: ArchivedEndLeasingCase[];
  cancelledRentReviews: ArchivedRentReview[];
}

export interface AccountingBill {
  id: string;
  label: string;
  amount: number;
  dueDate: string;
  status: 'paid' | 'outstanding';
}

export interface AccountingStatement {
  id: string;
  period: string;
  amount: number;
  href: string;
  downloadUrl?: string;
}

export interface RentIncomeEntry {
  id: string;
  dueDate: string;
  paidDate?: string;
  amount: number;
  description: string;
  status: 'paid' | 'outstanding' | 'overdue';
}

export interface PropertyAccounting {
  propertyId: string;
  propertyAddress: string;
  tenantName: string;
  rentPaidYtd: number;
  rentOutstanding: number;
  currentBalance: number;
  daysInArrears: number;
  arrearsAmount: number;
  /** ISO datetime — oldest open arrears case opened. */
  arrearsOpenedAt?: string;
  /** ISO date — rent paid-to or earliest bill due. */
  arrearsKeyDate?: string;
  rentIncomeHistory?: RentIncomeEntry[];
  bills?: AccountingBill[];
  statements?: AccountingStatement[];
  collectionActivity: {
    id: string;
    at: string;
    type: 'phone' | 'email' | 'sms';
    summary: string;
    detail?: string;
  }[];
}

export interface PropertyNeedAction {
  id: string;
  propertyId: string;
  propertyAddress: string;
  label: string;
  category: NeedActionCategory;
  href: string;
  priority: Priority;
  /** Most recent activity on this task — drives Gii "latest update" ordering. */
  updatedAt?: string;
}

export interface NeedActionGroup {
  id: string;
  label: string;
  count: number;
  href: string;
  category: NeedActionCategory;
  items: PropertyNeedAction[];
}

export interface TribunalCase {
  /** When the API last changed this record. */
  updatedAt?: string;
  id: string;
  propertyId: string;
  propertyAddress: string;
  tenantName: string;
  caseNumber?: string;
  tribunalType?: string;
  amountClaimed?: number;
  /** Raw API status enum for workflow mapping. */
  apiStatus?: string;
  status: 'active' | 'closed';
  hearingDate?: string;
  createdAt?: string;
  inspector?: string;
  matter: string;
  requiresAction: boolean;
  orders?: string;
  evidence?: string[];
  rentArrearsAmount?: number | null;
  rentArrearsDaysOverdue?: number | null;
  billArrearsAmount?: number | null;
  billArrearsDaysOverdue?: number | null;
  bondArrearsAmount?: number | null;
  bondArrearsDaysOverdue?: number | null;
}

export interface DashboardKpis {
  properties: {
    total: number;
    occupied: number;
    vacant: number;
    href: string;
  };
  leasing: {
    upcomingRentReviews: number;
    newLeasing: number;
    leaseRenewals: number;
    completed: number;
    href: string;
    rentReviewHref: string;
    newLeasingHref: string;
    leaseRenewalHref: string;
    completedHref: string;
  };
  maintenance: {
    inProgress: number;
    completed: number;
    pendingApproval: number;
    href: string;
    inProgressHref: string;
    completedHref: string;
    approvalHref: string;
  };
  inspection: {
    openPending: number;
    openCompleted: number;
    ingoingPending: number;
    ingoingCompleted: number;
    outgoingPending: number;
    outgoingCompleted: number;
    routinePending: number;
    routineCompleted: number;
    href: string;
    openHref: string;
    ingoingHref: string;
    outgoingHref: string;
    routineHref: string;
  };
  accounting: {
    totalRentalIncome: number;
    propertiesInArrears: number;
    totalArrearsAmount: number;
    outstandingBills: number;
    href: string;
    incomeHref: string;
    arrearsHref: string;
  };
  tribunal: {
    active: number;
    closed: number;
    actionRequired: number;
    href: string;
    activeHref: string;
    closedHref: string;
    actionHref: string;
  };
}

export interface DashboardItem {
  id: string;
  module: TaskModule;
  propertyId: string;
  propertyAddress: string;
  title: string;
  subtitle: string;
  priority: Priority;
  status: string;
  dueAt?: string;
  overdueHours?: number;
  requiresApproval: boolean;
  href: string;
  updatedAt: string;
  source?: 'api';
}

export interface MaintenanceRequest {
  /** The stage the admin console shows (`under_review` … `closed`), when the API sends it. */
  workflowStatus?: MaintenanceWorkflowStatus;
  id: string;
  trackingNumber: string;
  propertyId: string;
  propertyAddress: string;
  title: string;
  description: string;
  status: string;
  /** Raw MaintenanceStatus from the API — drives workflow step mapping. */
  apiStatus?: string;
  priority: Priority;
  responsibility: 'landlord' | 'tenant' | 'strata' | 'pending';
  invitedContractorIds?: string[];
  invitedContractors?: Array<{ id: string; name: string }>;
  contractorName?: string;
  quoteAmount?: number;
  quoteExpiry?: string;
  recommendation?: string;
  contractorStatus?: 'pending' | 'accepted' | 'declined' | 'no_response';
  quoteDocumentUrl?: string;
  requiresApproval: boolean;
  timeline: TimelineEntry[];
  /** API created timestamp when available. */
  createdAt?: string;
  /**
   * Mail thread this job was opened from (`thread:` id, or `mail:` property + subject).
   * Replies on that thread stay on this job.
   */
  sourceThreadId?: string;
  /** Unread replies filed on this job, including replies that were not given their own row. */
  threadUnread?: number;
  /** Last change on the maintenance case (tenant submit, quote, status change). */
  updatedAt?: string;
  source?: 'api';
  submittedQuotationId?: string;
  invoiceUploaded?: boolean;
  completionEvidenceUploaded?: boolean;
  /**
   * The tenant's answer on a tenant-responsibility job. Recorded on both outcomes, so
   * `agreed: false` is what marks a case as **Tenant rejected** rather than plain Closed.
   * Absent on other responsibility lanes and on jobs answered before it was persisted.
   */
  tenantResponsibilityResponse?: {
    agreed: boolean;
    respondedAt: string;
    /** Why the tenant disagreed — the API requires one on a disagreement. */
    reason?: string;
    /** True when the 48-hour window expired and the system agreed on their behalf. */
    auto?: boolean;
  };
  scheduleStepStartedAt?: string;
  scheduleProposal?: {
    /** Absent on agent-facade rows, which name the tradie on the job instead. */
    contractorId?: string;
    availableTimes: string;
    submittedAt: string;
    tenantDecision?: 'approved' | 'declined';
    tenantDecidedAt?: string;
    tenantDeclineReason?: string;
    /** The tradie and tenant settled the time themselves and it was recorded. */
    arrangedDirectly?: boolean;
  };
  scheduleEscalated?: boolean;
  /** End of Lease landlord-responsibility — visit times go to agent for approval. */
  endLeasingLandlordResp?: boolean;
  /** End of Lease maintenance — tenant completion sign-off gate is skipped. */
  endLeasingMaintenance?: boolean;
  /** Recorded when the case was deleted/cancelled. */
  deleteReason?: string;
  deletedAt?: string;
}

export interface Inspection {
  /** When the API last changed this record. */
  updatedAt?: string;
  id: string;
  /**
   * OPEN rows mapped from a viewing session keep `id` as the session UUID (viewing APIs).
   * Case refs (OP-) must use this Inspection-table UUID instead.
   */
  inspectionRecordId?: string;
  trackingNumber: string;
  type: 'INGOING' | 'OUTGOING' | 'ROUTINE' | 'OPEN';
  propertyId: string;
  propertyAddress: string;
  inspector?: string;
  scheduledAt?: string;
  /** Ingoing: tenant move-in — used to show the 7-day-before target when not yet formally scheduled. */
  moveInDate?: string;
  status: string;
  /** Raw InspectionStatus from the API — drives workflow step mapping. */
  apiStatus?: string;
  reportStatus: 'pending' | 'uploaded' | 'approved' | 'sent';
  keyStatus?: string;
  tenantAck?: 'pending' | 'confirmed' | 'disputed';
  timeline: TimelineEntry[];
  /** When the inspection job was created (API or first timeline entry). */
  createdAt?: string;
  areaOutcomes?: { area: string; outcome: string; note?: string }[];
  maintenanceEscalations?: { label: string; severity: Priority }[];
  routineMode?: 'self' | 'in_person';
  /** When a routine inspection instance was finalised (ISO). */
  completedAt?: string;
  /**
   * When CROSSUB approved the finished job. Distinct from `completedAt`, which
   * is the inspector's word that they finished.
   */
  approvedAt?: string | null;
  /** Active CROSSUB / officer rejection — inspector must redo and resubmit. */
  reportDeclineReason?: string | null;
  /** Reason recorded when a routine case was cancelled. */
  cancelReason?: string;
  /** OPEN inspections only — who runs the viewing */
  openConductedBy?: 'agent' | 'crossub';
  /** OPEN inspections only — occupied vs vacant/new listing */
  openListingContext?: 'occupied' | 'new_listing';
  /** Standalone OPEN — agent declared tenant has vacated. */
  tenantMovedOut?: boolean;
  /** Agent confirmed they notified tenant (self + occupied) */
  agentTenantNotifiedAt?: string;
  agentTenantNotifiedConfirmed?: boolean;
  nextDueDate?: string;
  visitorCount?: number;
  reportUrl?: string;
  tenantReturnedReportUrl?: string | null;
  tenantReturnedSignedName?: string | null;
  tenantReturnedSubmittedAt?: string | null;
  imageComparisons?: {
    area: string;
    ingoingLabel: string;
    outgoingLabel: string;
    issueNote?: string;
  }[];
  /** Where this row was loaded from — inspection record vs open-viewing session. */
  source?: 'inspection' | 'open_viewing';
  /** ISO — 48h inspector-confirm window for prepaid orders (DRAFT only). */
  inspectorConfirmDeadlineAt?: string | null;
  /** Prepaid platform fee is still unpaid after a staff-created order. */
  awaitingAgentPayment?: boolean;
  /** Case closed and prepaid fee refunded — no inspector confirmed in 48 hours. */
  unacceptedRefunded?: boolean;
  /** Self-Manage: the agency's own inspector conducts this job (no CROSSUB charge). */
  conductedByAgency?: boolean;
  /** The team member conducting an agency job. */
  conductedByUserId?: string | null;
  /** When the agency principal signed off an agency job's report. */
  approvedByAgencyAt?: string | null;
  /** When the approved report was emailed to the tenant. */
  tenantReportSentAt?: string | null;
}

export type RentReviewWorkflowState =
  | 'PENDING_CONFIRMATION'
  | 'AGENT_REVIEW'
  | 'TENANT_NOTIFIED'
  | 'NEGOTIATION'
  | 'TENANT_ACCEPTED'
  | 'TENANT_REJECTED'
  | 'ACCOUNTING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'POSTPONED';

export interface InheritedLeaseTerms {
  waterUsage?: string;
  petsAllowed?: boolean;
  electricityTenant?: boolean;
  gasTenant?: boolean;
  furnished?: boolean;
  strataByLaws?: boolean;
  smokeAlarmType?: string;
  parkingSpaces?: number;
  storageLocation?: string;
  maxOccupants?: number;
}

export interface RentReviewCase {
  /** When the API last changed this record. */
  updatedAt?: string;
  id: string;
  propertyId: string;
  propertyAddress: string;
  tenantName?: string;
  leaseStart: string;
  leaseEnd: string;
  currentRent: number;
  suggestedRent: number;
  agreedRent?: number;
  reviewDue: string;
  completedDate?: string;
  dateStarted?: string;
  createdAt?: string;
  leaseType?: 'fixed' | 'periodic';
  fixedTermWeeks?: number;
  status: string;
  workflowState?: RentReviewWorkflowState;
  tenantResponse?: 'pending' | 'accepted' | 'rejected' | 'counter' | 'vacating';
  counterOffer?: number;
  requiresApproval: boolean;
  inheritedTerms?: InheritedLeaseTerms;
  timeline: TimelineEntry[];
  negotiationHistory?: { at: string; party: string; amount: number; note?: string }[];
}

export interface VacatingCase {
  /** When the API last changed this record. */
  updatedAt?: string;
  id: string;
  propertyId: string;
  propertyAddress: string;
  vacateDate: string;
  reason: string;
  /** Raw VacatingStatus from the API. */
  apiStatus?: string;
  /** End-leasing pipeline stage from the API. */
  terminationStage?: string;
  checklistProgress: number;
  bondStatus: string;
  outgoingInspectionStatus: string;
  requiresApproval: boolean;
  checklist: { label: string; status: 'done' | 'pending' | 'dispute' }[];
  bondBreakdown: { label: string; amount: number }[];
  createdAt?: string;
  timeline: TimelineEntry[];
}

export interface MessageThread {
  id: string;
  /** Which agent's book this row belongs to — see {@link AgentPortfolioId}. */
  assignedAgentId: AgentPortfolioId;
  /**
   * The persisted CROSSUB thread id, when this thread is backed by the live API. For an
   * optimistic thread that has since been persisted, `id` stays the original local id (so
   * an already-open detail route remains valid) while this points at the server thread the
   * reply API targets. Absent for purely device-local (offline) threads.
   */
  serverThreadId?: string;
  propertyId?: string;
  propertyAddress: string;
  homeOwnerName: string;
  homeOwnerContact: PropertyContact;
  tenantName: string;
  tenantContact: PropertyContact;
  subject: string;
  taskType: string;
  messageCategory?: MessageCategory;
  /** Links this thread to a specific maintenance, inspection, tribunal, etc. case */
  relatedCaseId?: string;
  lastMessage: string;
  lastAt: string;
  unread: number;
  channel: 'app' | 'email' | 'mixed';
  messages: ThreadMessage[];
}

export interface ThreadMessageAttachment {
  name: string;
  fileName?: string;
  mimeType?: string;
  url?: string;
  inline?: boolean;
  contentId?: string;
  sizeBytes?: number;
  sizeLabel?: string;
}

export interface ThreadMessage {
  id: string;
  at: string;
  from: string;
  body: string;
  channel: 'app' | 'email';
  sentByAgent?: boolean;
  mentions?: MessageMention[];
  /** Files on an inbound email. Absent when the message carried none. */
  attachments?: ThreadMessageAttachment[];
}

export interface MessageMention {
  name: string;
  role: 'tenant' | 'owner' | 'crossub';
}

export interface AgentNotification {
  id: string;
  type: 'approval' | 'urgent' | 'update' | 'report' | 'reminder';
  title: string;
  body: string;
  propertyAddress: string;
  taskType: string;
  status: string;
  at: string;
  read: boolean;
  href: string;
  actionRequired?: string;
  source?: 'api';
  overdueHours?: number;
  escalationNote?: string;
  /** Cros raised it itself (the morning briefing, a follow up set with Cros). */
  fromCros: boolean;
}

export interface TenantSelectionCase {
  id: string;
  propertyId: string;
  propertyAddress: string;
  applicantName: string;
  proposedRent: number;
  leaseTerm: string;
  status: string;
  requiresApproval: boolean;
  documents: string[];
  timeline: TimelineEntry[];
  createdAt?: string;
}

export interface SectionStatus {
  id: string;
  label: string;
  href: string;
  statusLabel: string;
  tone: 'neutral' | 'warning' | 'urgent' | 'ok';
  count?: number;
}

export interface TaskStatusItem {
  id: string;
  propertyAddress: string;
  taskLabel: string;
  status: string;
  href: string;
  module: string;
  tone?: SectionStatus['tone'];
  requiresApproval?: boolean;
}

export interface AgentDocument {
  id: string;
  title: string;
  propertyAddress: string;
  category: 'inspection' | 'rent_review' | 'maintenance' | 'lease' | 'vacating' | 'management_agreement' | 'application';
  uploadedAt: string;
  href: string;
  downloadUrl?: string;
}
