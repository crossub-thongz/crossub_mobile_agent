/** Self-Manage Conversations page (Phase 2 agency inbox): filters, values and copy. */
import { CROS_ASSISTANT_NAME } from '@/constants/cros-branding';
import type {
  AgentConversationJobInput,
  AgentConversationListState,
  AgentConversationMessage,
  AgentConversationReplyInput,
  AgentConversationStateAction,
  AgentConversationWorkflowOption,
  AgentCreateConversationInput,
} from '@/lib/crossub-api/agent-conversation-client';

export const CONVERSATION_STATE_FILTER = {
  OPEN: 'open',
  RESOLVED: 'resolved',
  ALL: 'all',
} as const satisfies Record<string, AgentConversationListState>;

export const CONVERSATION_STATE_FILTERS: readonly { id: AgentConversationListState; label: string }[] = [
  { id: CONVERSATION_STATE_FILTER.OPEN, label: 'Open' },
  { id: CONVERSATION_STATE_FILTER.RESOLVED, label: 'Resolved' },
  { id: CONVERSATION_STATE_FILTER.ALL, label: 'All' },
];

export const CONVERSATION_STATE_ACTION = {
  RESOLVE: 'resolve',
  REOPEN: 'reopen',
} as const satisfies Record<string, AgentConversationStateAction>;

export const CONVERSATION_MESSAGE_DIRECTION = {
  INBOUND: 'inbound',
  OUTBOUND: 'outbound',
} as const satisfies Record<string, AgentConversationMessage['direction']>;

export type ConversationReplyChannel = AgentConversationReplyInput['channel'];

/** How a message goes: email from the agency address, or into the tenant app. */
export const CONVERSATION_REPLY_CHANNEL = {
  EMAIL: 'email',
  APP: 'app',
} as const satisfies Record<string, ConversationReplyChannel>;

export const CONVERSATION_CHANNEL_OPTIONS: readonly { id: ConversationReplyChannel; label: string }[] = [
  { id: CONVERSATION_REPLY_CHANNEL.EMAIL, label: 'Email' },
  { id: CONVERSATION_REPLY_CHANNEL.APP, label: 'App message' },
];

/** What each message channel reads as on the thread; others show as sent. */
export const CONVERSATION_MESSAGE_CHANNEL_LABEL: Readonly<Record<string, string>> = {
  [CONVERSATION_REPLY_CHANNEL.EMAIL]: 'Email',
  [CONVERSATION_REPLY_CHANNEL.APP]: 'App',
};

export type ConversationRecipient = AgentCreateConversationInput['recipient'];

export const CONVERSATION_RECIPIENT = {
  TENANT: 'tenant',
  LANDLORD: 'landlord',
  CONTRACTOR: 'contractor',
} as const satisfies Record<string, ConversationRecipient>;

export const CONVERSATION_RECIPIENT_OPTIONS: readonly { id: ConversationRecipient; label: string }[] = [
  { id: CONVERSATION_RECIPIENT.TENANT, label: 'Tenant' },
  { id: CONVERSATION_RECIPIENT.LANDLORD, label: 'Owner' },
  { id: CONVERSATION_RECIPIENT.CONTRACTOR, label: 'Contractor' },
];

/**
 * Parties an app message can go to: the tenant only. CROSSUB never messages an owner, and
 * contractors are written to by email.
 */
export const CONVERSATION_APP_RECIPIENTS: ReadonlySet<ConversationRecipient> = new Set([
  CONVERSATION_RECIPIENT.TENANT,
]);

export const CONVERSATION_APP_NAME: Readonly<Record<string, string>> = {
  [CONVERSATION_RECIPIENT.TENANT]: 'tenant app',
};

/** Recipients the server needs a typed address for; tenant and owner fall back to the property record. */
export const CONVERSATION_RECIPIENTS_REQUIRING_EMAIL: ReadonlySet<ConversationRecipient> = new Set([
  CONVERSATION_RECIPIENT.CONTRACTOR,
]);

export type ConversationLinkableWorkflowType = AgentConversationJobInput['workflowType'];

/** Job types `PATCH /agent/conversations/:id/job` accepts; the jobs list can also carry tribunal cases. */
export const CONVERSATION_LINKABLE_WORKFLOW_TYPES: ReadonlySet<AgentConversationWorkflowOption['workflowType']> =
  new Set<ConversationLinkableWorkflowType>([
    'MAINTENANCE_REQUEST',
    'INSPECTION',
    'LEASING_CYCLE',
    'RENT_REVIEW',
    'VACATING_TASK',
  ]);

export const CONVERSATION_WORKFLOW_TYPE_LABEL: Record<AgentConversationWorkflowOption['workflowType'], string> = {
  MAINTENANCE_REQUEST: 'Maintenance',
  INSPECTION: 'Inspection',
  LEASING_CYCLE: 'Leasing',
  RENT_REVIEW: 'Rent review',
  TRIBUNAL_CASE: 'Tribunal',
  VACATING_TASK: 'End of lease',
};

/** The write running on the open thread, so only its button shows progress and all disable. */
export const CONVERSATION_ACTION = {
  SEND: 'send',
  DRAFT: 'draft',
  STATE: 'state',
  ASSIGN: 'assign',
  PROPERTY: 'property',
  LINK_JOB: 'link-job',
  UNLINK_JOB: 'unlink-job',
} as const;
export type ConversationAction = (typeof CONVERSATION_ACTION)[keyof typeof CONVERSATION_ACTION];

/** Below `lg` the workspace shows one pane at a time. */
export const CONVERSATION_MOBILE_VIEW = {
  LIST: 'list',
  THREAD: 'thread',
  CONTEXT: 'context',
} as const;
export type ConversationMobileView = (typeof CONVERSATION_MOBILE_VIEW)[keyof typeof CONVERSATION_MOBILE_VIEW];

/** Server-side `pageSize` for the thread list (max 100). */
export const CONVERSATION_PAGE_SIZE = 25;

/** The server ignores searches shorter than this. */
export const CONVERSATION_SEARCH_MIN_CHARS = 2;

export const CONVERSATION_SEARCH_DEBOUNCE_MS = 300;

/** Cros needs a steer of 3 to 1,000 characters; this one is used when the agent types none. */
export const CONVERSATION_AI_DRAFT_INSTRUCTION_MIN_CHARS = 3;
export const CONVERSATION_AI_DRAFT_DEFAULT_INSTRUCTION =
  'Reply to the latest message helpfully and briefly.';

/** Sentinel select values: native `<select>` options cannot carry null. */
export const CONVERSATION_UNASSIGNED_VALUE = '';
export const CONVERSATION_ALL_PROPERTIES_VALUE = '';
/** Value of a picker's prompt option ("Choose…"), which is never a real choice. */
export const CONVERSATION_SELECT_PROMPT_VALUE = '';

/** Reply delivery outcome the server reports when the email actually went out. */
export const CONVERSATION_DELIVERY_SENT = 'sent';

/** Most addresses the API takes on each of To, Cc and Bcc. */
export const CONVERSATION_RECIPIENTS_MAX = 20;

/** Mirrors the API's email attachment caps: 10 files, 4 MB each, 20 MB a video. */
export const CONVERSATION_ATTACHMENT_LIMITS = {
  maxFiles: 10,
  maxBytes: 4 * 1024 * 1024,
  maxVideoBytes: 20 * 1024 * 1024,
} as const;

export const VIDEO_MIME_PREFIX = 'video/';
export const FALLBACK_MIME_TYPE = 'application/octet-stream';

/** Where a thread's unsent reply is kept in this browser, by conversation id. */
export const CONVERSATION_REPLY_DRAFT_KEY_PREFIX = 'crossub.agent.conversation-reply-draft.';

/** What happens after the reply goes: nothing more, or the thread is resolved too. */
export const CONVERSATION_SEND_MODE = {
  SEND: 'send',
  SEND_AND_RESOLVE: 'send-and-resolve',
} as const;
export type ConversationSendMode = (typeof CONVERSATION_SEND_MODE)[keyof typeof CONVERSATION_SEND_MODE];

/** Formatting buttons on the reply editor, as `document.execCommand` names them. */
export const COMPOSER_FORMAT_COMMAND = {
  BOLD: 'bold',
  ITALIC: 'italic',
  UNDERLINE: 'underline',
  BULLETED_LIST: 'insertUnorderedList',
  NUMBERED_LIST: 'insertOrderedList',
  CREATE_LINK: 'createLink',
  INSERT_HTML: 'insertHTML',
} as const;
export type ComposerFormatCommand = (typeof COMPOSER_FORMAT_COMMAND)[keyof typeof COMPOSER_FORMAT_COMMAND];

export const COMPOSER_ENTER_KEY = 'Enter';
/** Keys that commit a typed address to the recipient list. */
export const COMPOSER_RECIPIENT_COMMIT_KEYS: ReadonlySet<string> = new Set([COMPOSER_ENTER_KEY, ',', ';', 'Tab']);
export const COMPOSER_BACKSPACE_KEY = 'Backspace';

export const CONVERSATIONS_COPY = {
  title: 'Conversations',
  searchPlaceholder: 'Search threads…',
  emptyTitle: 'No conversations yet',
  emptyDescription: 'Mail to your agency address and threads about your properties appear here.',
  noMatch: 'No threads match.',
  selectThread: 'Select a thread to read the conversation.',
  loadFailed: "Couldn't load conversations.",
  retry: 'Retry',
  loadMore: 'Load more',
  loading: 'Loading…',
  assignedToMe: 'Assigned to me',
  allProperties: 'All properties',
  noProperty: 'No property',
  unassigned: 'Unassigned',
  /** The thread's assignee is not on this agency's team list and the server sent no name. */
  assigneeOutsideTeam: 'Someone outside your team',
  unread: 'Unread',
  newConversation: 'New conversation',
  back: 'Back',
  showContext: 'Job context',
  showThread: 'Conversation',
  resolve: 'Resolve',
  reopen: 'Reopen',
  resolved: 'Resolved',
  resolvedToast: 'Conversation resolved',
  reopenedToast: 'Conversation reopened',
  assigneeLabel: 'Assignee',
  assigneeSaved: 'Assignee updated',
  inbound: 'Received',
  outbound: 'Sent',
  noMessages: 'No messages on this thread yet.',
  attachments: 'Attachments',
  toLabel: 'To',
  ccLabel: 'Cc',
  bccLabel: 'Bcc',
  replyHeading: (to: string | undefined) => (to ? `Reply to ${to}` : 'Reply to the thread’s contact'),
  appReplyHeading: (names: string) => `App message to ${names}`,
  channelLabel: 'Send as',
  appHint: 'Shows in their CROSSUB app. Text only: no subject, formatting or attachments.',
  appSent: (names: string) => `Sent to ${names}`,
  composeAppHint:
    'Shows in the tenant’s CROSSUB app, once they have signed in to it. Owners and contractors are written to by email.',
  replyPlaceholder: 'Write your message…',
  replyBodyLabel: 'Message',
  replySubjectLabel: 'Subject',
  recipientPlaceholder: 'Type an email, then add…',
  addRecipient: 'Add',
  removeRecipient: (address: string) => `Remove ${address}`,
  tooManyRecipients: (max: number) => `Up to ${max} addresses on each line.`,
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  bulletedList: 'Bulleted list',
  numberedList: 'Numbered list',
  clearFormatting: 'Clear pasted font and size',
  insertLink: 'Insert link',
  linkPlaceholder: 'https://…',
  addLink: 'Add link',
  attachFile: 'Attach a file',
  attachLabel: 'Attach',
  filesAttached: (count: number) => (count === 1 ? '1 file attached' : `${count} files attached`),
  removeAttachment: (name: string) => `Remove ${name}`,
  tooManyFiles: (max: number) => `Up to ${max} attachments.`,
  fileTooBig: (name: string, megabytes: number) => `${name} is over ${megabytes} MB.`,
  fileLinked: (name: string) =>
    `${name} is over 4 MB, so the email includes a download link instead of the file.`,
  attachFailed: "Couldn't attach that file.",
  signatureHint: 'CROSSUB signature is added on send',
  yourName: 'Your name',
  saveDraft: 'Save draft',
  draftSaved: 'Draft saved',
  draftNotSaved: "Couldn't save the draft — this browser's storage is full.",
  draftRestored: 'Draft restored',
  noBody: 'Write a message to send',
  checkAddress: (address: string) => `Check the address "${address}"`,
  send: 'Send',
  sendOptions: 'Send options',
  crosLabel: CROS_ASSISTANT_NAME,
  crosDraftButton: 'Draft reply',
  sendAndResolve: 'Send and resolve',
  sentNotResolved: "Sent, but couldn't resolve the conversation.",
  sent: 'Email sent',
  notSent: (delivery: string) => `Saved, but the email was not sent (${delivery.replace(/_/g, ' ')}).`,
  templateLabel: 'Template',
  templatePlaceholder: 'Insert a template…',
  crosInstructionPlaceholder: 'Tell Cros what to say (optional)',
  crosDrafted: 'Cros drafted a reply. Check it before sending.',
  crosNewLabel: `Draft with ${CROS_ASSISTANT_NAME}`,
  crosNewPlaceholder: 'Tell Cros what the email should say',
  crosNewButton: 'Draft email',
  crosNewNeedsProperty: 'Choose a property first.',
  crosNewDrafted: 'Cros drafted the email. Check it before sending.',
  contextHeading: 'Job context',
  propertyHeading: 'Property',
  ownerLabel: 'Owner',
  tenantLabel: 'Tenant',
  tenantsLabel: 'Tenants',
  noTenantEmail: 'No email on file',
  addTenants: (count: number) =>
    count === 1 ? 'Add the tenant email' : `Add all ${count} tenant emails`,
  addOtherTenants: (count: number) =>
    count === 1 ? 'Add the other tenant' : `Add the other ${count} tenants`,
  composeTenantsHint:
    'Everyone on this tenancy with an email is included. Remove an address only if they should not get this email.',
  otherTenantsNotSent: 'Sent to the first tenant. The other tenants could not be included.',
  linkedJobHeading: 'Linked job',
  openJob: 'Open job',
  openProperty: 'Open property',
  noLinkedJob: 'This thread is not linked to a job.',
  linkJob: 'Link job',
  linkJobPlaceholder: 'Choose a job on this property…',
  noJobs: 'No open jobs on this property.',
  unlinkJob: 'Unlink',
  jobLinked: 'Job linked',
  jobUnlinked: 'Job unlinked',
  alreadyLogged: (ref: string) =>
    `Already logged as ${ref}. Replies on this thread stay on that job.`,
  replyFiled: (ref: string) => `Filed on ${ref}. This reply stays on that job.`,
  noPropertyTitle: 'No property on this thread',
  noPropertyDescription: 'File it under one of your properties to see its jobs and owner decisions.',
  fileUnderProperty: 'File under property',
  fileUnderPropertyPlaceholder: 'Choose a property…',
  propertyFiled: 'Filed under the property',
  decisionsHeading: 'Owner decisions',
  composeTitle: 'New conversation',
  composeDescription: 'Email a tenant, owner or contractor from your agency address, or message a tenant in their app.',
  composePropertyLabel: 'Property',
  composePropertyPlaceholder: 'Choose a property…',
  composeRecipientLabel: 'To',
  composeEmailLabel: 'Email address',
  composeEmailOptional: 'Leave blank to use the address on the property record.',
  composeEmailRequired: 'Type the contractor’s email address.',
  composeSubjectLabel: 'Subject',
  composeBodyLabel: 'Message',
  composeSend: 'Send',
  composeCancel: 'Cancel',
} as const;

/** The agent's one inbox: its name on the message icons, and how often its unread count is read. */
export const AGENT_INBOX_COPY = {
  CONVERSATIONS: 'Conversations',
  MESSAGES: 'Messages',
} as const;
export const AGENT_INBOX_REFRESH_MS = 2 * 60_000;
