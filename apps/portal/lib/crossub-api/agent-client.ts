import type { components, operations } from '@crossub-thongz/api-contract';

import { ApiError, api, apiV1, recoverUnauthorizedSession } from '@/lib/api';
import { BASE64_FALLBACK_MAX_BYTES, fileToBase64WithProgress } from '@/lib/file-upload';
import type {
  ServerLeasingMainStatus,
  ServerLeasingReletDecision,
} from '@/lib/leasing-cycle-types';
import { unwrapCrossubResult } from '@/lib/utils/unwrap-crossub-result';

import { crossub } from './client';

/** The `accountManager*` fields ship ahead of the next contract publish. */
type AgentAccountManagerFields = {
  accountManagerName?: string | null;
  accountManagerEmail?: string | null;
  accountManagerPhone?: string | null;
  /** Keypad digit to send once the line answers, so the agent skips the menu. */
  accountManagerExtension?: string | null;
};

type AgentPrimaryContactFields = {
  primaryContactUserId?: string | null;
};

/** Region and NZBN ship ahead of the next contract publish. */
type AgentRegionFields = {
  region?: 'AU' | 'NZ' | null;
  nzbn?: string | null;
};

/** Office address ships ahead of the next contract publish. */
type AgentOfficeAddressFields = {
  officeAddress?: string | null;
};

export type AgentAgency = components['schemas']['AgentAgencyResponseDto'] &
  AgentAccountManagerFields &
  AgentPrimaryContactFields &
  AgentRegionFields &
  AgentOfficeAddressFields;
export type AgentProperty = components['schemas']['AgentPropertyResponseDto'] &
  AgentAccountManagerFields & {
    assignedAgentUserId?: string | null;
    assignedAgentName?: string | null;
    createdById?: string | null;
    serviceLevel?:
      | 'LEVEL_1_INSPECTION_ONLY'
      | 'LEVEL_2_FULL_MANAGEMENT'
      | 'LEVEL_3_LEGACY'
      | 'SELF_MANAGED'
      | null;
  };

export type AgentInspection = components['schemas']['AgentInspectionDto'] & {
  createdAt?: string | null;
  /** From ingoing workflow meta — target schedule when scheduledDate is null. */
  moveInDate?: string | null;
  /** Prior inspector when staff reassigned a DRAFT job before work started. */
  previousInspectorName?: string | null;
  inspectorConfirmDeadlineAt?: string | null;
  awaitingAgentPayment?: boolean;
  unacceptedRefunded?: boolean;
  completedDate?: string | null;
  approvedAt?: string | null;
  reportDeclineReason?: string | null;
};
export type AgentMaintenance = components['schemas']['AgentMaintenanceDto'] & {
  closureReason?: string | null;
  updatedAt?: string | null;
  endLeasingMaintenance?: boolean;
  /** Set when the job was opened from a conversation or mail thread. */
  conversationId?: string | null;
  emailThreadId?: string | null;
  sourceThreadId?: string | null;
};
export type AgentRentReview = components['schemas']['AgentRentReviewDto'] & {
  leaseStart?: string | null;
  leaseEnd?: string | null;
  agreedRent?: number | null;
  dateStarted?: string | null;
  createdAt?: string | null;
  leaseType?: 'fixed' | 'periodic' | null;
  fixedTermWeeks?: number | null;
};
export type AgentVacating = components['schemas']['AgentVacatingDto'] & {
  createdAt?: string | null;
};
export type AgentTenantSelection =
  components['schemas']['AgentTenantSelectionDto'] & {
    createdAt?: string | null;
  };
export type AgentLeasing = components['schemas']['AgentLeasingDto'];
export type AgentAccounting = components['schemas']['AgentAccountingDto'];
export type AgentTribunal = components['schemas']['AgentTribunalDto'] & {
  createdAt?: string | null;
  hearingDate?: string | null;
};
export type AgentLeasingCycle = {
  id: string;
  propertyId: string;
  propertyAddress: string;
  lifecycleStep: string;
  onboardingStepId?: string | null;
  isActive?: boolean;
  rentPerWeek?: number | null;
  availableFrom?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  /** Leasing L1 main status. Optional — older API / cached payloads lack it. */
  mainStatus?: ServerLeasingMainStatus;
  reletDecision?: ServerLeasingReletDecision | null;
};
export type AgentArchivedLeasingCycle = {
  id: string;
  propertyId: string;
  propertyAddress: string;
  lifecycleStep: string;
  rentPerWeek?: number | null;
  availableFrom?: string | null;
  cancelReason: string;
  cancelledAt: string;
};
export type AgentArchivedEndLeasing = {
  id: string;
  propertyId: string | null;
  propertyAddress: string;
  vacateDate?: string | null;
  cancelReason: string;
  cancelledAt: string;
};
export type AgentArchivedRentReview = {
  id: string;
  propertyId: string | null;
  propertyAddress: string;
  reviewDue?: string | null;
  currentRent?: number | null;
  cancelReason: string;
  cancelledAt: string;
};
export type AgentArchive = {
  cancelledLeasingCycles: AgentArchivedLeasingCycle[];
  cancelledEndLeasing: AgentArchivedEndLeasing[];
  cancelledRentReviews: AgentArchivedRentReview[];
};
export type AgentPortfolio = components['schemas']['AgentPortfolioResponseDto'] & {
  leasingCycles?: AgentLeasingCycle[];
  archive?: AgentArchive;
};

export type AgentMessageThread =
  components['schemas']['AgentMessageThreadResponseDto'];
export type AgentThreadMessage =
  components['schemas']['AgentThreadMessageResponseDto'];
export type CreateAgentThreadInput =
  components['schemas']['CreateAgentMessageThreadDto'] & {
    caseType?: string;
    caseId?: string;
  };
export type AgentNotificationDto =
  components['schemas']['AgentNotificationResponseDto'];
export type AgentDocumentDto =
  components['schemas']['AgentDocumentResponseDto'];
export type UploadAgentDocumentInput =
  components['schemas']['UploadAgentDocumentDto'];

/**
 * Assigned client agencies (`GET /api/v1/agent/agencies`).
 * Goes through `agentFetch`, same as the property book. The typed contract client
 * on this deployment does not perform the request, so the menu never learned the
 * agency was Self-Manage and fell back to the inspection-only nav.
 */
export async function fetchAgencies(): Promise<AgentAgency[]> {
  return fetchAllPages<AgentAgency>('/agent/agencies');
}

/** One agency by id (`GET /api/v1/agent/agencies/{agencyId}`). */
export async function fetchAgency(agencyId: string): Promise<AgentAgency> {
  return agentFetch<AgentAgency>(`/agent/agencies/${encodeURIComponent(agencyId)}`);
}

/** Agency team (`/api/v1/agent/agencies/{agencyId}/team`), with Self-Manage agency inspectors. */
export type AgentPortalModuleKey = 'BILLING' | 'ACCOUNTING';
export type AgencyTeamMember = components['schemas']['AgentTeamMemberDto'] & {
  modules?: AgentPortalModuleKey[];
};
export type AgencyTeamResponse = components['schemas']['AgentTeamResponseDto'];
export type InviteAgencyTeamMemberInput = components['schemas']['InviteAgencyAgentDto'];
export type InviteAgencyTeamMemberResult = components['schemas']['InviteAgencyAgentResponseDto'];

export async function fetchAgencyTeam(agencyId: string): Promise<AgencyTeamResponse> {
  const result = await crossub.GET('/agent/agencies/{agencyId}/team', {
    params: { path: { agencyId } },
  });
  return unwrapCrossubResult(result, "Couldn't load the agency team");
}

/** Self-Manage People (`/api/v1/agent/agencies/{agencyId}/people`): everyone on the agency's properties, with CP references. */
export type AgencyPeopleResponse = components['schemas']['PeopleListResponseDto'];
export type AgencyPersonListItem = components['schemas']['PersonListItemDto'];
export type AgencyPersonRole = AgencyPersonListItem['roles'][number];
export type AgencyPersonProfile = components['schemas']['PersonProfileDto'];
export type AgencyPersonTenancy = components['schemas']['PersonTenancyDto'];
export type AgencyPersonTenantContact = components['schemas']['PersonTenantContactDto'];
export type AgencyPersonOwnedProperty = components['schemas']['PersonOwnedPropertyDto'];
export type AgencyPersonSupplier = components['schemas']['PersonSupplierDto'];
export type AgencyPersonJob = components['schemas']['PersonJobDto'];
export type AgencyPersonApplication = components['schemas']['PersonApplicationDto'];
export type AgencyPeoplePropertyRef = components['schemas']['PeoplePropertyRefDto'];
export type AgencyPeopleFolioRef = components['schemas']['PeopleFolioRefDto'];
export type AgencyPeopleQuery = NonNullable<
  operations['AgentPeopleController_list']['parameters']['query']
>;

export async function fetchAgencyPeople(
  agencyId: string,
  query: AgencyPeopleQuery,
): Promise<AgencyPeopleResponse> {
  const result = await crossub.GET('/agent/agencies/{agencyId}/people', {
    params: { path: { agencyId }, query },
  });
  return unwrapCrossubResult(result, "Couldn't load people");
}

export async function fetchAgencyPerson(
  agencyId: string,
  personId: string,
): Promise<AgencyPersonProfile> {
  const result = await crossub.GET('/agent/agencies/{agencyId}/people/{personId}', {
    params: { path: { agencyId, personId } },
  });
  return unwrapCrossubResult(result, "Couldn't load this person");
}

export async function inviteAgencyTeamMember(
  agencyId: string,
  body: InviteAgencyTeamMemberInput,
): Promise<InviteAgencyTeamMemberResult> {
  const result = await crossub.POST('/agent/agencies/{agencyId}/team/invite', {
    params: { path: { agencyId } },
    body,
  });
  return unwrapCrossubResult(result, "Couldn't send the invite");
}

/** Principal sets which modules a team member may open (`PATCH .../team/{userId}/modules`). */
export async function updateAgencyTeamMemberModules(
  agencyId: string,
  userId: string,
  modules: AgentPortalModuleKey[],
): Promise<AgencyTeamResponse> {
  return agentFetch<AgencyTeamResponse>(
    `/agent/agencies/${encodeURIComponent(agencyId)}/team/${encodeURIComponent(userId)}/modules`,
    { method: 'PATCH', body: JSON.stringify({ modules }) },
  );
}

export async function removeAgencyTeamMember(
  agencyId: string,
  userId: string,
): Promise<AgencyTeamResponse> {
  const result = await crossub.DELETE('/agent/agencies/{agencyId}/team/{userId}', {
    params: { path: { agencyId, userId } },
  });
  return unwrapCrossubResult(result, "Couldn't remove the team member");
}

export async function assignPropertyAgent(
  propertyId: string,
  assignedAgentUserId: string | null,
): Promise<AgentProperty> {
  const result = await crossub.PATCH('/agent/properties/{propertyId}/assigned-agent', {
    params: { path: { propertyId } },
    body: { assignedAgentUserId },
  });
  return unwrapCrossubResult(result, "Couldn't assign the agent");
}

/**
 * Every `/agent/*` list takes `PaginationQueryDto`, which defaults to **20 rows a page**.
 * Sending no `pageSize` therefore returns page 1 only — silently, with no error — and the
 * caller reads a truncated array as if it were the whole set. That is what capped the
 * agent app's property book at 20 for an agency holding 38: the list, the dashboard donut
 * (`properties.length`), and every store lookup all saw the same first page.
 *
 * `fetchAllPages` walks pages until the API says there are no more. 100 is the DTO's
 * `@Max(100)` ceiling, so a bigger literal is a 400, not a bigger page.
 */
const AGENT_LIST_PAGE_SIZE = 100;
const MAX_AGENT_LIST_PAGES = 50;

async function fetchAllPages<T>(
  path: string,
  params: Record<string, string> = {},
): Promise<T[]> {
  const all: T[] = [];
  for (let page = 1; page <= MAX_AGENT_LIST_PAGES; page += 1) {
    const query = new URLSearchParams({
      ...params,
      page: String(page),
      pageSize: String(AGENT_LIST_PAGE_SIZE),
    });
    const data = await agentFetch<{ items: T[]; hasMore?: boolean }>(
      `${path}?${query.toString()}`,
    );
    all.push(...data.items);
    // Fall back to a short page when `hasMore` is absent rather than looping to the cap.
    if (!data.hasMore || data.items.length < AGENT_LIST_PAGE_SIZE) break;
  }
  return all;
}

/** Properties across the assigned agencies (`GET /api/v1/agent/properties`). */
export async function fetchProperties(): Promise<AgentProperty[]> {
  return fetchAllPages<AgentProperty>('/agent/properties');
}

export type PropertyDuplicateMatch = {
  id: string;
  address: string;
  suburb: string | null;
  registryIntakeComplete: boolean;
};

/** Same-agency live address match for the add-property wizard (`GET /api/v1/agent/properties/duplicate`). */
export async function checkPropertyDuplicate(params: {
  address: string;
  suburb?: string;
  excludePropertyId?: string | null;
}): Promise<{ duplicate: PropertyDuplicateMatch | null }> {
  const query = new URLSearchParams();
  query.set('address', params.address);
  if (params.suburb) query.set('suburb', params.suburb);
  if (params.excludePropertyId) query.set('excludePropertyId', params.excludePropertyId);
  return apiV1.get(`/agent/properties/duplicate?${query.toString()}`);
}

/** Archived properties whose management has ended (`GET /api/v1/agent/properties?archived=true`). */
export async function fetchArchivedProperties(): Promise<AgentProperty[]> {
  return fetchAllPages<AgentProperty>('/agent/properties', { archived: 'true' });
}

/** Register a property under the agent's profile agency (`POST /api/v1/agent/properties`). */
export type CreateAgentPropertyInput = {
  address: string;
  suburb?: string;
  state?: string;
  postcode?: string;
  propertyType?: string;
  status?: string;
  bedrooms?: number;
  bathrooms?: number;
  parking?: number;
  furnished?: boolean;
  landlordName?: string;
  landlordEmail?: string;
  landlordPhone?: string;
  tenantName?: string;
  tenantEmail?: string;
  tenantPhone?: string;
  /** Household at registration — one row per tenant/landlord, including the primary. */
  contacts?: Array<{
    role: 'TENANT' | 'LANDLORD';
    name?: string;
    email?: string;
    phone?: string;
    isPrimary?: boolean;
  }>;
  latitude?: number;
  longitude?: number;
  leaseStartDate?: string;
  leaseEndDate?: string;
  nextRentReviewAt?: string;
  rentPaidUntil?: string;
  vacateDate?: string | null;
  vacateDateChangeReason?: string;
  nextInspectionAt?: string;
  rentWeekly?: number;
  bondAmount?: number;
  depositAmount?: number;
  buildingName?: string;
  strataPlanNumber?: string;
  buildingManagerName?: string;
  buildingManagerEmail?: string;
  buildingManagerPhone?: string;
  strataContactName?: string;
  strataContactEmail?: string;
  strataContactPhone?: string;
  landlordInsuranceExpiry?: string;
  administrationFee?: number;
  documentationFee?: number;
  lettingFee?: number;
  managementRatePercent?: number;
  managementRateGst?: 'include' | 'exclude';
  managementFees?: Array<{
    id: string;
    feeType: string;
    valueMode: 'rate' | 'amount';
    amount: string;
    gst?: '' | 'include' | 'exclude';
  }>;
  replaceLandlord?: boolean;
  registryIntakeComplete?: boolean;
  registryDraft?: Record<string, unknown> | null;
  routineInspectionFrequency?: 2 | 3;
  imageUrl?: string;
};

export type UpdateAgentPropertyInput = Partial<CreateAgentPropertyInput>;

export async function createProperty(
  body: CreateAgentPropertyInput,
): Promise<AgentProperty> {
  try {
    return await apiV1.post<AgentProperty>('/agent/properties', body);
  } catch (err) {
    if (err instanceof ApiError) {
      const message = formatApiErrorMessage(err);
      throw new Error(message);
    }
    throw err;
  }
}

/** Update a property registry record (`PATCH /api/v1/agent/properties/{propertyId}`). */
export async function updateProperty(
  propertyId: string,
  body: UpdateAgentPropertyInput,
): Promise<AgentProperty & { tenantPortalInvite?: TenantPortalInviteResult }> {
  try {
    return await apiV1.patch<AgentProperty & { tenantPortalInvite?: TenantPortalInviteResult }>(
      `/agent/properties/${propertyId}`,
      body,
    );
  } catch (err) {
    if (err instanceof ApiError) {
      const message = formatApiErrorMessage(err);
      throw new Error(message);
    }
    throw err;
  }
}

/** Upload a property cover photo (base64 → R2) and set `Property.imageUrl`. */
export async function uploadPropertyImage(
  propertyId: string,
  input: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    contentBase64: string;
  },
): Promise<{ url: string }> {
  return agentFetch(`/agent/properties/${propertyId}/image/upload`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export type AgentPropertyContact = {
  id: string;
  role: 'TENANT' | 'LANDLORD' | string;
  name: string | null;
  email: string | null;
  phone: string | null;
  isPrimary: boolean;
  sortOrder: number;
};

export type CreateAgentPropertyContactInput = {
  role: 'TENANT' | 'LANDLORD';
  name?: string;
  email?: string;
  phone?: string;
  isPrimary?: boolean;
};

/** List property contacts (`GET /api/v1/agent/properties/{propertyId}/contacts`). */
export async function listPropertyContacts(
  propertyId: string,
): Promise<AgentPropertyContact[]> {
  try {
    const data = await apiV1.get<{ contacts: AgentPropertyContact[] }>(
      `/agent/properties/${propertyId}/contacts`,
    );
    return data.contacts;
  } catch (err) {
    if (err instanceof ApiError) {
      throw new Error(formatApiErrorMessage(err));
    }
    throw err;
  }
}

/**
 * Add a property contact (`POST /api/v1/agent/properties/{propertyId}/contacts`).
 * TENANT + email auto-invites Tenant app credentials.
 */
export async function addPropertyContact(
  propertyId: string,
  body: CreateAgentPropertyContactInput,
): Promise<{
  contacts: AgentPropertyContact[];
  tenantPortalInvite?: TenantPortalInviteResult;
}> {
  try {
    return await apiV1.post<{
      contacts: AgentPropertyContact[];
      tenantPortalInvite?: TenantPortalInviteResult;
    }>(`/agent/properties/${propertyId}/contacts`, body);
  } catch (err) {
    if (err instanceof ApiError) {
      throw new Error(formatApiErrorMessage(err));
    }
    throw err;
  }
}

/** Correct an existing property contact (`PATCH /api/v1/agent/properties/{propertyId}/contacts/{contactId}`). */
export async function updatePropertyContact(
  propertyId: string,
  contactId: string,
  body: components['schemas']['UpdateAgentPropertyContactDto'],
): Promise<AgentPropertyContact[]> {
  try {
    const result = await crossub.PATCH('/agent/properties/{propertyId}/contacts/{contactId}', {
      params: { path: { propertyId, contactId } },
      body,
    });
    return unwrapCrossubResult(result, "Couldn't save the contact").contacts;
  } catch (err) {
    if (err instanceof ApiError) {
      throw new Error(formatApiErrorMessage(err));
    }
    throw err;
  }
}

/** Typed `PATCH /api/v1/agent/properties/{propertyId}` for the property profile's edit dialogs. */
export type AgentPropertyPatch = components['schemas']['UpdateAgentPropertyDto'];

export async function patchAgentProperty(
  propertyId: string,
  body: AgentPropertyPatch,
): Promise<AgentProperty> {
  const result = await crossub.PATCH('/agent/properties/{propertyId}', {
    params: { path: { propertyId } },
    body,
  });
  return unwrapCrossubResult(result, "Couldn't save the property");
}

/** Remove a contact (soft archive); removing the primary promotes the next one. */
export async function removePropertyContact(
  propertyId: string,
  contactId: string,
): Promise<AgentPropertyContact[]> {
  const result = await crossub.DELETE('/agent/properties/{propertyId}/contacts/{contactId}', {
    params: { path: { propertyId, contactId } },
  });
  return unwrapCrossubResult(result, "Couldn't remove the contact").contacts;
}

export type AgentTenantLoginSent = components['schemas']['AgentTenantLoginSentDto'];

/** Email a tenant contact their Tenant app login (409 when they already have one). */
export async function sendTenantLogin(
  propertyId: string,
  contactId: string,
): Promise<AgentTenantLoginSent> {
  const result = await crossub.POST(
    '/agent/properties/{propertyId}/contacts/{contactId}/tenant-login',
    { params: { path: { propertyId, contactId } } },
  );
  return unwrapCrossubResult(result, "Couldn't send the tenant login");
}

export async function archivePropertyTenancy(propertyId: string): Promise<AgentProperty> {
  const result = await crossub.POST('/agent/properties/{propertyId}/tenancy/archive', {
    params: { path: { propertyId } },
  });
  return unwrapCrossubResult(result, "Couldn't archive the tenancy");
}

export async function restorePropertyTenancy(
  propertyId: string,
  archivedAt: string,
): Promise<AgentProperty> {
  const result = await crossub.POST('/agent/properties/{propertyId}/tenancy/restore', {
    params: { path: { propertyId } },
    body: { archivedAt },
  });
  return unwrapCrossubResult(result, "Couldn't restore the tenancy");
}

/** Pin the current tenancy by its agreement id, or clear the pin with null. */
export async function setCurrentPropertyTenancy(
  propertyId: string,
  tenancyId: string | null,
): Promise<AgentProperty> {
  const result = await crossub.PUT('/agent/properties/{propertyId}/tenancy/current', {
    params: { path: { propertyId } },
    body: { tenancyId },
  });
  return unwrapCrossubResult(result, "Couldn't set the current tenancy");
}

export type AgentArrearsReminderResult = components['schemas']['AgentArrearsReminderResultDto'];

export async function sendPropertyArrearsReminder(
  propertyId: string,
  body: components['schemas']['AgentSendArrearsReminderDto'] = {},
): Promise<AgentArrearsReminderResult> {
  const result = await crossub.POST(
    '/agent/properties/{propertyId}/workflows/accounting/arrears/remind',
    { params: { path: { propertyId } }, body },
  );
  return unwrapCrossubResult(result, "Couldn't send the reminder");
}

export type TenantPortalInviteResult =
  | {
      status: 'sent';
      email: string;
      name?: string | null;
      createdUser?: boolean;
    }
  | {
      status: 'skipped';
      reason?: string;
      email?: string | null;
      detail?: string;
    };

/** End agency management on a property (`POST /agent/properties/{propertyId}/end-management`). */
export async function endPropertyManagement(
  propertyId: string,
  input: { endOfManagementDate: string; archiveOnBondRelease?: boolean },
): Promise<void> {
  await agentFetch<void>(`/agent/properties/${propertyId}/end-management`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/** Archive a property (`POST /agent/properties/{propertyId}/archive`). */
export async function archiveProperty(propertyId: string): Promise<void> {
  await agentFetch<void>(`/agent/properties/${propertyId}/archive`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

/** Restore an archived property (`POST /agent/properties/{propertyId}/restore`). */
export async function restoreProperty(propertyId: string): Promise<void> {
  await agentFetch<void>(`/agent/properties/${propertyId}/restore`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

/** Permanently remove a property (`DELETE /agent/properties/{propertyId}`). */
export async function deleteDraftProperty(propertyId: string): Promise<void> {
  await agentFetch<void>(`/agent/properties/${propertyId}`, {
    method: 'DELETE',
  });
}

/** Onboard a client agency (`POST /api/v1/agent/agencies`). */
export type CreateAgentAgencyInput = {
  name: string;
  company?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
};

export async function createAgency(body: CreateAgentAgencyInput): Promise<AgentAgency> {
  return agentFetch<AgentAgency>('/agent/agencies', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export type AgentInvoiceListItem = components['schemas']['AgentInvoiceListItemDto'];
export type AgentInvoiceDetail = components['schemas']['AgentInvoiceDetailDto'];
export type AgentCreateInvoiceInput = components['schemas']['AgentCreateInvoiceDto'];
export type AgentUpdateInvoiceInput = components['schemas']['AgentUpdateInvoiceDto'];
export type AgentUpdateAgencyBillingInput =
  components['schemas']['AgentUpdateAgencyBillingDto'];

/** Agency ABN / licence / bank details for tax invoices. */
export async function updateAgencyBilling(
  agencyId: string,
  body: AgentUpdateAgencyBillingInput & { nzbn?: string },
): Promise<AgentAgency> {
  return agentFetch<AgentAgency>(`/agent/agencies/${agencyId}/billing`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

/** Street address or PO Box. Typed text is stored as entered — a map pick is not required. */
export async function updateAgencyOfficeAddress(
  agencyId: string,
  officeAddress: string,
): Promise<AgentAgency> {
  return agentFetch<AgentAgency>(`/agent/agencies/${agencyId}/office-address`, {
    method: 'PATCH',
    body: JSON.stringify({ officeAddress }),
  });
}

/** Principal-only: set primary contact, or null to keep the agency as default. */
export async function updateAgencyPrimaryContact(
  agencyId: string,
  primaryContactUserId: string | null,
): Promise<AgentAgency> {
  return agentFetch<AgentAgency>(`/agent/agencies/${agencyId}/primary-contact`, {
    method: 'PATCH',
    body: JSON.stringify({ primaryContactUserId }),
  });
}

export type AgentUpdateAgencyServiceLevelInput =
  components['schemas']['AgentUpdateAgencyServiceLevelDto'];

/** Settings → Plan switch, principal only (`PATCH /api/v1/agent/agencies/:id/service-level`). */
export async function updateAgencyServiceLevel(
  agencyId: string,
  portalServiceLevel: AgentUpdateAgencyServiceLevelInput['portalServiceLevel'],
): Promise<AgentAgency> {
  return agentFetch<AgentAgency>(`/agent/agencies/${agencyId}/service-level`, {
    method: 'PATCH',
    body: JSON.stringify({ portalServiceLevel } satisfies AgentUpdateAgencyServiceLevelInput),
  });
}

export type AgentOwnerDecision = components['schemas']['AgentOwnerDecisionDto'];
export type AgentCreateOwnerDecisionInput = components['schemas']['AgentCreateOwnerDecisionDto'];
export type AgentOwnerDecisionCaseType = AgentOwnerDecision['caseType'];

/** Decisions recorded on a property, newest first (`GET /api/v1/agent/properties/:id/owner-decisions`). */
export async function fetchOwnerDecisions(
  propertyId: string,
  filter: { caseType?: AgentOwnerDecisionCaseType; caseId?: string } = {},
): Promise<AgentOwnerDecision[]> {
  const params = new URLSearchParams();
  if (filter.caseType) params.set('caseType', filter.caseType);
  if (filter.caseId) params.set('caseId', filter.caseId);
  const query = params.toString();
  const res = await agentFetch<components['schemas']['AgentOwnerDecisionListDto']>(
    `/agent/properties/${propertyId}/owner-decisions${query ? `?${query}` : ''}`,
  );
  return res.items;
}

/** Record a decision; a Self-Manage property also emails the owner a copy from the agency address. */
export async function createOwnerDecision(
  propertyId: string,
  body: AgentCreateOwnerDecisionInput,
): Promise<AgentOwnerDecision> {
  return agentFetch<AgentOwnerDecision>(`/agent/properties/${propertyId}/owner-decisions`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

/** Tax invoices for assigned agencies (`GET /api/v1/agent/invoices`). */
export async function fetchInvoices(): Promise<AgentInvoiceListItem[]> {
  return fetchAllPages<AgentInvoiceListItem>('/agent/invoices');
}

export async function fetchInvoice(invoiceId: string): Promise<AgentInvoiceDetail> {
  return agentFetch<AgentInvoiceDetail>(`/agent/invoices/${invoiceId}`);
}

export async function createInvoice(
  body: AgentCreateInvoiceInput,
): Promise<AgentInvoiceDetail> {
  return agentFetch<AgentInvoiceDetail>('/agent/invoices', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function updateInvoice(
  invoiceId: string,
  body: AgentUpdateInvoiceInput,
): Promise<AgentInvoiceDetail> {
  return agentFetch<AgentInvoiceDetail>(`/agent/invoices/${invoiceId}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export async function deleteInvoice(invoiceId: string): Promise<void> {
  await agentFetch<void>(`/agent/invoices/${invoiceId}`, { method: 'DELETE' });
}

/** One property by id (`GET /api/v1/agent/properties/{propertyId}`). */
export async function fetchProperty(propertyId: string): Promise<AgentProperty> {
  const { data, error } = await crossub.GET('/agent/properties/{propertyId}', {
    params: { path: { propertyId } },
  });
  if (error || !data) throw new Error('Failed to load property');
  return data;
}

/**
 * The whole operational portfolio in one snapshot (`GET /api/v1/agent/portfolio`) —
 * inspections, maintenance, rent reviews, vacating, tenant selections, leasing,
 * accounting and tribunal, scoped to the assigned agencies and keyed by real property ids.
 * Goes through `agentFetch`, same as the property book. The typed contract client
 * on this deployment does not perform the request, so maintenance never arrived
 * and the Self-Manage list stayed empty.
 */
export async function fetchPortfolio(): Promise<AgentPortfolio> {
  return agentFetch<AgentPortfolio>('/agent/portfolio');
}

export type AgentPortalWelcomeStatus = {
  eligible: boolean;
  dismissed: boolean;
};

export type AgentPageGuideStatus = 'completed' | 'skipped';

export type AgentPortalPageGuidesStatus = {
  seen: Record<string, AgentPageGuideStatus>;
};

/** Sales onboarding gate for the in-app welcome tour. */
export async function fetchPortalWelcomeStatus(): Promise<AgentPortalWelcomeStatus> {
  return agentFetch<AgentPortalWelcomeStatus>('/agent/onboarding/welcome');
}

export async function dismissPortalWelcome(): Promise<AgentPortalWelcomeStatus> {
  return agentFetch<AgentPortalWelcomeStatus>('/agent/onboarding/welcome/dismiss', {
    method: 'POST',
  });
}

/** Section guide completion state — synced per user on the server (auth route, any role). */
export async function fetchPageGuidesStatus(): Promise<AgentPortalPageGuidesStatus> {
  return api.get<AgentPortalPageGuidesStatus>('/auth/agent-portal/page-guides');
}

export async function markPageGuideSeen(
  guideId: string,
  status: AgentPageGuideStatus,
): Promise<AgentPortalPageGuidesStatus> {
  return api.post<AgentPortalPageGuidesStatus>('/auth/agent-portal/page-guides/mark', {
    guideId,
    status,
  });
}

export async function resetPageGuides(): Promise<AgentPortalPageGuidesStatus> {
  return api.post<AgentPortalPageGuidesStatus>('/auth/agent-portal/page-guides/reset');
}

export interface PreferredContractor {
  id: string;
  agencyId: string;
  contractorId: string | null;
  name: string;
  email: string | null;
  phone: string | null;
  serviceTypes: string[];
}

/** Agency preferred tradies/handymen for repair quote assignment (agent-scoped). */
export async function fetchPreferredContractors(
  agencyId: string,
): Promise<PreferredContractor[]> {
  const res = await apiV1.get<{ preferredContractors: PreferredContractor[] }>(
    `/agent/agencies/${agencyId}/preferred-contractors`,
  );
  return res.preferredContractors;
}

export interface AddPreferredContractorInput {
  name: string;
  email?: string;
  phone?: string;
  serviceTypes?: string[];
  contractorId?: string;
}

/** Add a handyman/contractor to the agent's personal preferred list (saved in DB). */
export async function addPreferredContractor(
  agencyId: string,
  input: AddPreferredContractorInput,
): Promise<PreferredContractor> {
  const res = await apiV1.post<{ preferredContractor: PreferredContractor }>(
    `/agent/agencies/${agencyId}/preferred-contractors`,
    input,
  );
  return res.preferredContractor;
}

/** Approve a contractor's quote (`POST /agent/maintenance/{requestId}/approve`). */
export async function approveMaintenance(
  requestId: string,
): Promise<AgentMaintenance> {
  const { data, error } = await crossub.POST(
    '/agent/maintenance/{requestId}/approve',
    { params: { path: { requestId } } },
  );
  if (error || !data) throw new Error('Failed to approve maintenance quote');
  return data;
}

/** Decline a contractor's quote (`POST /agent/maintenance/{requestId}/decline`). */
export async function declineMaintenance(
  requestId: string,
  reason: string,
): Promise<AgentMaintenance> {
  const { data, error } = await crossub.POST(
    '/agent/maintenance/{requestId}/decline',
    { params: { path: { requestId } }, body: { reason } },
  );
  if (error || !data) throw new Error('Failed to decline maintenance quote');
  return data;
}

export type SetApplicationDecisionInput = components['schemas']['SetApplicantDecisionDto'];

/**
 * Approve or decline an applicant from the tenant-selection queue (all plans). Returns
 * `{ id: applicationId }`; 409 when already decided or the offer is locked to another applicant.
 */
export async function setAgentApplicationDecision(
  propertyId: string,
  applicationId: string,
  body: SetApplicationDecisionInput,
): Promise<components['schemas']['AgentWorkflowCreateResultDto']> {
  const result = await crossub.POST(
    '/agent/properties/{propertyId}/applications/{applicationId}/decision',
    { params: { path: { propertyId, applicationId } }, body },
  );
  return unwrapCrossubResult(result, "Couldn't record the decision");
}

/** Message threads across the agent's managed properties (`GET /agent/messages`). */
export async function fetchMessageThreads(): Promise<AgentMessageThread[]> {
  const { data, error } = await crossub.GET('/agent/messages');
  if (error || !data) throw new Error('Failed to load message threads');
  return data;
}

/** Message Center — linked mailboxes + full correspondence (`GET /agent/message-center`). */
export type AgentLinkedMailbox = {
  id: string;
  provider: 'GMAIL' | 'YAHOO';
  email: string;
  status: 'ACTIVE' | 'ERROR' | 'REVOKED';
  lastSyncAt: string | null;
  lastError: string | null;
};

export interface AgentMessageCenter {
  linkedMailboxes: AgentLinkedMailbox[];
  selectedMailboxId: string | null;
  threads: AgentMessageThread[];
}

export async function fetchMessageCenter(
  mailboxId?: string,
): Promise<AgentMessageCenter> {
  const q = mailboxId ? `?mailboxId=${encodeURIComponent(mailboxId)}` : '';
  return agentFetch<AgentMessageCenter>(`/agent/message-center${q}`);
}

/** Gmail/Yahoo mailboxes linked to the signed-in agent (`GET /agent/mailboxes`). */
export async function fetchMailboxes(): Promise<AgentLinkedMailbox[]> {
  return agentFetch<AgentLinkedMailbox[]>('/agent/mailboxes');
}

/** Start Gmail OAuth (`POST /agent/mailboxes/google/connect`). */
export async function connectGmail(): Promise<{ authorizationUrl: string }> {
  return agentFetch('/agent/mailboxes/google/connect', { method: 'POST' });
}

/** Start Yahoo OAuth (`POST /agent/mailboxes/yahoo/connect`). */
export async function connectYahoo(): Promise<{ authorizationUrl: string }> {
  return agentFetch('/agent/mailboxes/yahoo/connect', { method: 'POST' });
}

/** Disconnect a linked mailbox (`DELETE /agent/mailboxes/{mailboxId}`). */
export async function disconnectMailbox(mailboxId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/agent/mailboxes/${mailboxId}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await parseApiError(res));
}

/** Manually sync a linked mailbox (`POST /agent/mailboxes/{mailboxId}/sync`). */
export async function syncMailbox(mailboxId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/agent/mailboxes/${mailboxId}/sync`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok) throw new Error(await parseApiError(res));
}

/** Server-side Gmail/Yahoo OAuth readiness (`GET /agent/mailboxes/config`). */
export interface AgentMailboxLinkConfig {
  gmail: boolean;
  yahoo: boolean;
  encryptionKey: boolean;
}

export async function fetchMailboxLinkConfig(): Promise<AgentMailboxLinkConfig> {
  return agentFetch<AgentMailboxLinkConfig>('/agent/mailboxes/config');
}

/** Reply in Message Center — CROSSUB or external Gmail/Yahoo thread. */
export async function replyInMessageCenter(
  threadId: string,
  body: string,
): Promise<AgentMessageThread> {
  return agentFetch<AgentMessageThread>(
    `/agent/message-center/threads/${encodeURIComponent(threadId)}/reply`,
    { method: 'POST', body: JSON.stringify({ body }) },
  );
}

/** Mark a message thread read (`PATCH /agent/messages/{threadId}/read`). */
export async function markThreadRead(threadId: string): Promise<AgentMessageThread> {
  return agentFetch<AgentMessageThread>(
    `/agent/messages/${encodeURIComponent(threadId)}/read`,
    { method: 'PATCH' },
  );
}

/** Append a reply to one thread (`POST /agent/messages/{threadId}/reply`). */
export async function replyToThread(
  threadId: string,
  body: string,
): Promise<AgentMessageThread> {
  const { data, error } = await crossub.POST(
    '/agent/messages/{threadId}/reply',
    { params: { path: { threadId } }, body: { body } },
  );
  if (error || !data) throw new Error('Failed to send message');
  return data;
}

/** Open a new thread with its first message (`POST /agent/messages`). */
export async function createThread(
  input: CreateAgentThreadInput,
): Promise<AgentMessageThread> {
  const { data, error } = await crossub.POST('/agent/messages', { body: input });
  if (error || !data) throw new Error('Failed to open message thread');
  return data;
}

/** Notifications for the signed-in agent (`GET /agent/notifications`). */
export async function fetchNotifications(): Promise<AgentNotificationDto[]> {
  const { data, error } = await crossub.GET('/agent/notifications');
  if (error || !data) throw new Error('Failed to load notifications');
  return data;
}

/** Mark one notification read (`PATCH /agent/notifications/{notificationId}/read`). */
export async function markNotificationRead(
  notificationId: string,
): Promise<AgentNotificationDto> {
  const { data, error } = await crossub.PATCH(
    '/agent/notifications/{notificationId}/read',
    { params: { path: { notificationId } } },
  );
  if (error || !data) throw new Error('Failed to mark notification read');
  return data;
}

/** Mark all unread notifications read (`POST /agent/notifications/read-all`). */
export async function markAllNotificationsRead(): Promise<{ updated: number }> {
  const { data, error } = await crossub.POST('/agent/notifications/read-all');
  if (error || !data) throw new Error('Failed to mark all notifications read');
  return data;
}

/** Documents across the agent's managed properties (`GET /agent/documents`). */
export async function fetchDocuments(): Promise<AgentDocumentDto[]> {
  const { data, error } = await crossub.GET('/agent/documents');
  if (error || !data) throw new Error('Failed to load documents');
  return data;
}

/** Upload a document, base64-through-API → R2 (`POST /agent/documents`). */
export async function uploadDocument(
  input: UploadAgentDocumentInput,
): Promise<AgentDocumentDto> {
  const { data, error } = await crossub.POST('/agent/documents', { body: input });
  if (error || !data) throw new Error('Failed to upload document');
  return data;
}

/** Delete an agent-uploaded portal document (`DELETE /agent/documents/:documentId`). */
export async function deleteDocument(documentId: string): Promise<void> {
  const rowId = documentId.startsWith('portal:')
    ? documentId.slice('portal:'.length)
    : documentId;
  try {
    await apiV1.delete<void>(`/agent/documents/${rowId}`);
  } catch (err) {
    if (err instanceof ApiError) {
      const message = formatApiErrorMessage(err);
      throw new Error(message);
    }
    throw err;
  }
}

const UPLOAD_NAME_MAX = 255;
const UPLOAD_MIME_MAX = 150;

/** API `@MaxLength` counts JS string length. Keep names inside that before they 400. */
function clampUploadField(value: string, max: number): string {
  const trimmed = value.trim();
  return trimmed.length <= max ? trimmed : trimmed.slice(0, max);
}

function readUploadXhrError(xhr: XMLHttpRequest): ApiError {
  let body: unknown = `Request failed: ${xhr.status}`;
  try {
    if (xhr.responseText) body = JSON.parse(xhr.responseText) as unknown;
  } catch {
    body = `Request failed: ${xhr.status}`;
  }
  return new ApiError(xhr.status, body);
}

function postDocumentWithProgress(
  body: string,
  onNetworkProgress?: (networkPercent: number) => void,
): Promise<AgentDocumentDto> {
  const url = `${API_BASE}/agent/documents`;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.withCredentials = true;
    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onNetworkProgress) {
        onNetworkProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onNetworkProgress?.(100);
        try {
          resolve(JSON.parse(xhr.responseText) as AgentDocumentDto);
        } catch {
          reject(new Error('Failed to upload document'));
        }
        return;
      }
      reject(readUploadXhrError(xhr));
    };

    xhr.onerror = () => reject(new Error('Failed to upload document'));
    xhr.send(body);
  });
}

function throwUploadError(err: unknown): never {
  if (err instanceof ApiError) throw new Error(formatApiErrorMessage(err));
  throw err;
}

/** Same as `uploadDocument`, with XMLHttpRequest upload progress (40–100% of caller scale). */
export async function uploadDocumentWithProgress(
  input: UploadAgentDocumentInput,
  onNetworkProgress?: (networkPercent: number) => void,
): Promise<AgentDocumentDto> {
  const body = JSON.stringify(input);
  try {
    return await postDocumentWithProgress(body, onNetworkProgress);
  } catch (err) {
    if (!(err instanceof ApiError) || err.status !== 401) throwUploadError(err);
  }
  // The XHR does not go through `request()`, so a stale access cookie used to fail
  // the upload while the rest of the page still looked signed in.
  if (await recoverUnauthorizedSession()) {
    try {
      return await postDocumentWithProgress(body, onNetworkProgress);
    } catch (err) {
      throwUploadError(err);
    }
  }
  throw new Error('Session expired');
}

type DocumentUploadMeta = {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  category: UploadAgentDocumentInput['category'];
  propertyId?: string;
  title?: string;
};

type DocumentUploadSession =
  | { mode: 'inline' }
  | { mode: 'direct'; uploadUrl: string; storageKey: string };

async function beginDocumentUploadSession(
  meta: DocumentUploadMeta,
): Promise<DocumentUploadSession> {
  try {
    return await apiV1.post<DocumentUploadSession>('/agent/documents/upload-session', meta);
  } catch (err) {
    if (err instanceof ApiError) {
      throw new Error(formatApiErrorMessage(err));
    }
    throw err;
  }
}

function putFileToPresignedUrl(
  uploadUrl: string,
  file: File,
  mimeType: string,
  onProgress?: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', uploadUrl);
    xhr.setRequestHeader('Content-Type', mimeType);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve();
        return;
      }
      reject(new Error(`Direct upload failed: ${xhr.status}`));
    };
    xhr.onerror = () => reject(new Error('Direct upload failed'));
    xhr.send(file);
  });
}

/**
 * Browser PUT to R2 fails when the bucket CORS list omits this portal origin
 * (the staging host is http://<ip>, which is not allowlisted). Send the same
 * bytes to a same-origin route that PUTs them server-side.
 */
function relayPresignedUpload(
  uploadUrl: string,
  file: File,
  mimeType: string,
  onProgress?: (percent: number) => void,
): Promise<void> {
  const body = new FormData();
  body.append('uploadUrl', uploadUrl);
  body.append('contentType', mimeType);
  body.append('file', file, file.name || 'document');

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/uploads/agent-document');
    xhr.withCredentials = true;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve();
        return;
      }
      let message = `Could not store the file (${xhr.status})`;
      try {
        const parsed = JSON.parse(xhr.responseText) as { message?: unknown };
        if (typeof parsed.message === 'string' && parsed.message.trim()) {
          message = parsed.message.trim();
        }
      } catch {
        // keep the status message
      }
      reject(new Error(message));
    };
    xhr.onerror = () => reject(new Error('Could not store the file'));
    xhr.send(body);
  });
}

async function completeDocumentUploadSession(
  storageKey: string,
  meta: DocumentUploadMeta,
): Promise<AgentDocumentDto> {
  try {
    return await apiV1.post<AgentDocumentDto>('/agent/documents/upload-complete', {
      storageKey,
      ...meta,
    });
  } catch (err) {
    if (err instanceof ApiError) {
      throw new Error(formatApiErrorMessage(err));
    }
    throw err;
  }
}

async function uploadDocumentInline(
  file: File,
  payload: DocumentUploadMeta,
  onNetworkProgress?: (networkPercent: number) => void,
): Promise<AgentDocumentDto> {
  const contentBase64 = await fileToBase64WithProgress(file, (readPct) =>
    onNetworkProgress?.(Math.min(40, readPct)),
  );
  return uploadDocumentWithProgress(
    { ...payload, contentBase64 } as UploadAgentDocumentInput,
    (networkPct) => onNetworkProgress?.(40 + Math.round(networkPct * 0.6)),
  );
}

/**
 * Upload a document file. Staging and production presign a direct PUT to object storage.
 * When the browser cannot reach that URL (bucket CORS omits this portal origin), the
 * raw file is relayed through the portal and stored with the same presigned URL.
 * Base64 POST /agent/documents is only the last resort.
 */
export async function uploadAgentDocumentFileWithProgress(
  file: File,
  meta: {
    category: UploadAgentDocumentInput['category'];
    propertyId?: string;
    title?: string;
  },
  onNetworkProgress?: (networkPercent: number) => void,
): Promise<AgentDocumentDto> {
  if (file.size < 1) throw new Error('The file is empty');

  const fileName = clampUploadField(file.name || 'document', UPLOAD_NAME_MAX) || 'document';
  const payload: DocumentUploadMeta = {
    fileName,
    mimeType: clampUploadField(file.type || 'application/octet-stream', UPLOAD_MIME_MAX),
    sizeBytes: file.size,
    category: meta.category,
    propertyId: meta.propertyId,
    title: clampUploadField(meta.title?.trim() || fileName, UPLOAD_NAME_MAX) || fileName,
  };

  let session: DocumentUploadSession = { mode: 'inline' };
  let sessionError: unknown = null;
  try {
    session = await beginDocumentUploadSession(payload);
  } catch (err) {
    // Older APIs have no upload-session route. Small files still use base64 below.
    sessionError = err;
    session = { mode: 'inline' };
  }

  let storeError: unknown = null;
  if (session.mode === 'direct' && session.uploadUrl && session.storageKey) {
    onNetworkProgress?.(0);
    const reportStoredProgress = (pct: number) =>
      onNetworkProgress?.(Math.min(90, Math.round(pct * 0.9)));
    let stored = false;
    try {
      await putFileToPresignedUrl(
        session.uploadUrl,
        file,
        payload.mimeType,
        reportStoredProgress,
      );
      stored = true;
    } catch (directErr) {
      try {
        await relayPresignedUpload(
          session.uploadUrl,
          file,
          payload.mimeType,
          reportStoredProgress,
        );
        stored = true;
      } catch (relayErr) {
        storeError = relayErr instanceof Error ? relayErr : directErr;
      }
    }
    if (stored) {
      onNetworkProgress?.(95);
      const created = await completeDocumentUploadSession(session.storageKey, payload);
      onNetworkProgress?.(100);
      return created;
    }
  }

  // A large base64 body hides the storage error behind a generic API failure.
  if (file.size > BASE64_FALLBACK_MAX_BYTES) {
    const reason = storeError ?? sessionError;
    if (reason instanceof Error && reason.message.trim()) throw reason;
    throw new Error('Could not store the file. Direct upload did not complete.');
  }

  return uploadDocumentInline(file, payload, onNetworkProgress);
}

/** Key-collection DTOs — present on backend; awaiting api-contract publish. */
export interface AgentKeyCollectionReport {
  submittedAt: string | null;
  tagNumber: string | null;
  keysCount: number | null;
  entryDoorCount: number | null;
  windowSlidingCount: number | null;
  fobsCount: number | null;
  remoteControlCount: number | null;
  mailboxCount: number | null;
  othersCount: number | null;
}

export interface AgentKeyCollection {
  time: string | null;
  timeEnd?: string | null;
  location: string | null;
  custody?: string | null;
  status?: string | null;
  photos?: string[];
  report?: AgentKeyCollectionReport | null;
}

/** Body for `POST /agent/properties/{propertyId}/key-collection/report`. */
export interface AgentKeyCollectionReportInput {
  photos?: string[];
  tagNumber?: string;
  keysCount?: number;
  entryDoorCount?: number;
  windowSlidingCount?: number;
  fobsCount?: number;
  remoteControlCount?: number;
  mailboxCount?: number;
  othersCount?: number;
}

/** Tenant login within the agent's book (backend `AgentTenantResponseDto`). */
export interface AgentTenantAccount {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  role: string;
  status: string;
  createdAt: string;
  propertyId: string | null;
  propertyAddress: string | null;
  applicationId: string | null;
  applicationStatus: string | null;
}

interface PaginatedAgentTenants {
  items: AgentTenantAccount[];
  total: number;
  page: number;
  pageSize: number;
}

const API_BASE = `${process.env.NEXT_PUBLIC_API_URL ?? '/api'}/v1`;

function formatApiErrorMessage(err: ApiError): string {
  const body = err.body;
  if (body && typeof body === 'object' && body !== null && 'message' in body) {
    const raw = (body as { message?: unknown }).message;
    if (typeof raw === 'string') return raw;
    if (Array.isArray(raw)) return raw.join(', ');
    if (raw && typeof raw === 'object' && 'message' in raw) {
      const nested = (raw as { message?: unknown }).message;
      if (typeof nested === 'string') return nested;
      if (Array.isArray(nested)) return nested.join(', ');
    }
  }
  return `Request failed: ${err.status}`;
}

async function parseApiError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as {
      message?: string | string[] | { message?: string | string[] };
    };
    const raw = body.message;
    if (typeof raw === 'string') return raw;
    if (Array.isArray(raw)) return raw.join(', ');
    if (raw && typeof raw === 'object') {
      const nested = raw.message;
      if (typeof nested === 'string') return nested;
      if (Array.isArray(nested)) return nested.join(', ');
    }
  } catch {
    // ignore non-JSON bodies
  }
  return `Request failed: ${res.status}`;
}

export async function agentFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const method = (init?.method ?? 'GET').toUpperCase();
  const route = path.startsWith('/') ? path : `/${path}`;
  try {
    if (method === 'GET') {
      return await apiV1.get<T>(route);
    }
    if (method === 'POST') {
      const body =
        typeof init?.body === 'string'
          ? (JSON.parse(init.body) as unknown)
          : init?.body;
      return await apiV1.post<T>(route, body);
    }
    if (method === 'PATCH') {
      const body =
        typeof init?.body === 'string'
          ? (JSON.parse(init.body) as unknown)
          : init?.body;
      return await apiV1.patch<T>(route, body);
    }
    if (method === 'DELETE') {
      const body =
        typeof init?.body === 'string'
          ? (JSON.parse(init.body) as unknown)
          : init?.body;
      return await apiV1.delete<T>(route, body);
    }
    const res = await fetch(`${API_BASE}${route}`, {
      ...init,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) throw new Error(await parseApiError(res));
    if (res.status === 204) return undefined as T;
    return res.json() as Promise<T>;
  } catch (err) {
    if (err instanceof ApiError) {
      throw new Error(formatApiErrorMessage(err));
    }
    throw err;
  }
}

/** Key-collection state for a property's active leasing cycle. */
export async function fetchKeyCollection(propertyId: string): Promise<AgentKeyCollection> {
  return agentFetch(`/agent/properties/${propertyId}/key-collection`);
}

/** Set key-collection time and place — synced to Tenant onboarding + Inspector jobs. */
export async function setKeyCollection(
  propertyId: string,
  input: { time: string; location: string; timeEnd?: string },
): Promise<AgentKeyCollection> {
  return agentFetch(`/agent/properties/${propertyId}/key-collection`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

/**
 * Submit the full key-collection handover report (checklist counts +
 * proof-photo URLs) — `POST /agent/properties/{propertyId}/key-collection/report`.
 */
export async function submitKeyCollectionReport(
  propertyId: string,
  input: AgentKeyCollectionReportInput,
): Promise<AgentKeyCollection> {
  return agentFetch(`/agent/properties/${propertyId}/key-collection/report`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/**
 * Upload a key-handover proof photo (base64 → R2), returns the public URL for
 * inclusion in the report's `photos` —
 * `POST /agent/properties/{propertyId}/key-collection/photos/upload`.
 */
export async function uploadKeyCollectionPhoto(
  propertyId: string,
  input: { fileName: string; mimeType: string; sizeBytes: number; contentBase64: string },
): Promise<{ url: string }> {
  return agentFetch(`/agent/properties/${propertyId}/key-collection/photos/upload`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/**
 * Tenant logins within the agent's book — the read side of tenant
 * provisioning (`GET /agent/tenants`). Newest first.
 */
export async function fetchAgentTenants(): Promise<AgentTenantAccount[]> {
  const result = await agentFetch<PaginatedAgentTenants>(
    '/agent/tenants?page=1&pageSize=100',
  );
  return result.items;
}

export type AgentSalesAgreement = {
  id: string;
  leadId: string;
  title: string;
  status: 'sent' | 'returned' | 'signed' | 'declined' | 'viewed' | 'draft';
  agencyName: string;
  sentAt: string | null;
  agentReturnedAt: string | null;
  documentUrl: string | null;
  returnedDocumentUrl: string | null;
  returnedDocumentName: string | null;
  agentReturnNotes: string | null;
  assignedSalesperson: string;
  salesRejectedAt: string | null;
  salesRejectionReason: string | null;
  selfRegistration: boolean;
};

export type AgentSalesAgreementAccessStatus = {
  blocked: boolean;
  pendingCount: number;
  awaitingSalesApproval: boolean;
  selfRegistration: boolean;
};

export async function fetchSalesAgreementAccessStatus(): Promise<AgentSalesAgreementAccessStatus> {
  return agentFetch<AgentSalesAgreementAccessStatus>('/agent/sales-agreements/access-status');
}

export async function fetchSalesAgreements(): Promise<AgentSalesAgreement[]> {
  return agentFetch<AgentSalesAgreement[]>('/agent/sales-agreements');
}

export async function returnSalesAgreement(
  agreementId: string,
  input: {
    notes?: string;
    fileName?: string;
    mimeType?: string;
    sizeBytes?: number;
    contentBase64?: string;
  },
): Promise<AgentSalesAgreement> {
  return agentFetch<AgentSalesAgreement>(`/agent/sales-agreements/${agreementId}/return`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
