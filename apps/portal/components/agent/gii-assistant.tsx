'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft, Building2, Headphones, Maximize2, Mic, Minimize2, Send, Volume2, VolumeX, X } from 'lucide-react';
import { toast } from 'sonner';

import { CrosAssistantLogo, CrosAssistantLogoBadge } from '@/components/brand/cros-assistant-logo';
import { GiiAssessmentCard } from '@/components/agent/gii-assessment-card';
import { GiiProposalCard } from '@/components/agent/gii-proposal-card';
import { CROS_TODAY_QUESTION } from '@/constants/gii-briefing';
import { GII_PROPOSAL_COPY } from '@/constants/gii-proposal';
import { GII_HANDS_FREE_COPY, GII_SPEECH_COPY } from '@/constants/gii-speech-output';
import { GII_CONFIRM_BY, GII_VOICE_ANSWER, GII_VOICE_CONFIRM_COPY } from '@/constants/gii-voice-confirm';
import { giiHandsFreeEnds, giiVoiceAnswer } from '@/utils/gii-voice-answer';
import {
  giiSpeechSupported,
  primeGiiSpeech,
  readGiiSpeechMuted,
  speakGii,
  stopGiiSpeech,
  writeGiiSpeechMuted,
} from '@/lib/gii-speech-output';
import {
  GII_CONVERSATION_COPY,
  GII_CHAT_MAX_MESSAGES,
  GII_CONVERSATION_SAVE_TOAST_ID,
  GII_PENDING_TEXT,
} from '@/constants/gii-conversation';
import { toIsoCalendarDate } from '@/utils/calendar-date';
import { giiAssistantHistoryContent, truncateGiiChatContent } from '@/utils/gii-chat-content';
import { giiConversationLines, giiConversationSaveInput } from '@/utils/gii-conversation';
import {
  giiEarlierSummaryFor,
  giiLinesAfterSummary,
  giiNextSummaryFold,
  type GiiEarlierSummary,
} from '@/utils/gii-earlier-summary';
import {
  CrosPortfolioBody,
  CrosPortfolioTabs,
  type CrosPortfolioView,
} from '@/components/agent/cros-portfolio-views';
import { GiiBriefingCard } from '@/components/agent/gii-briefing-card';
import { GiiServerBriefingCard } from '@/components/agent/gii-server-briefing-card';
import { GiiChatGreeting, GiiChatLine } from '@/components/agent/gii-chat-line';
import { GiiHandoffThread } from '@/components/agent/gii-handoff-thread';
import { GII_HANDOFF_COPY } from '@/constants/gii-handoff';
import { useGiiHandoff } from '@/hooks/use-gii-handoff';
import {
  GiiAttachButton,
  GiiAttachmentPreviewRow,
  GiiComposerDropOverlay,
} from '@/components/agent/gii-composer-attachments';
import { GiiJobCaseButtons } from '@/components/agent/gii-job-case-buttons';
import { GiiPropertyJobsCard } from '@/components/agent/gii-property-jobs-card';
import { MessageCompose } from '@/components/agent/message-compose';
import { PortfolioCaseDialogHost } from '@/components/agent/portfolio-case-dialog-host';
import { useAgentData } from '@/components/providers/agent-data-provider';
import { useAgentNotificationDialog } from '@/components/providers/agent-notification-dialog-provider';
import { useAuth } from '@/components/providers/auth-provider';
import { useIsAgentUiV2 } from '@/components/providers/agent-ui-provider';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CROS_ASSISTANT_NAME } from '@/constants/cros-branding';
import { GII_ROLE_COPY, type AgentCopyVariant } from '@/constants/agent-copy-variant';
import { useAgentCopyVariant } from '@/hooks/use-agent-copy-variant';
import { AGENT_INPUT_KIND, sanitizeAgentInput } from '@/lib/agent-input-rules';
import { stripEmojis } from '@/lib/strip-emojis';
import {
  GII_CARRIED_CHAT_COPY,
  GII_CARRIED_CHAT_KEY,
  GII_CARRIED_CHAT_TTL_MS,
} from '@/constants/gii-carried-chat';
import { leasingDetail, ROUTES } from '@/constants/routes';
import { isActiveLeaseJobRow, relatedPropertyJobHref } from '@/lib/property-job-href';
import {
  VOICE_BUTTON_ARIA_LABEL,
  VOICE_ERROR,
  VOICE_PHASE,
  VOICE_STATUS_LABEL,
  VOICE_WAVE_BARS,
  VOICE_WAVE_LEVEL_GAIN,
  VOICE_WAVE_REST_SCALE,
  type VoicePhase,
} from '@/constants/voice-input';
import {
  PORTFOLIO_GII_PROMPTS,
  PROPERTY_GII_PROMPTS,
} from '@/constants/gii-prompts';
import { MESSAGE_GII_PROMPTS } from '@/constants/gii-message-prompts';
import { buildGiiBriefing, type GiiBriefing } from '@/lib/gii-briefing';
import {
  briefingContextForCros,
  briefingItemQuestion,
  briefingTaskDetailForCros,
  serverBriefingGreeting,
} from '@/lib/gii-server-briefing';
import type { TaskListV2Row } from '@/lib/task-list-v2';
import { useCrosToday } from '@/components/providers/cros-today-provider';
import { CROS_CHAT_EMPTY_LEAD, CROS_CHAT_STARTERS, CROS_TODAY_LIST_TITLE } from '@/constants/cros-panel';
import {
  primeGiiVoiceStatus,
  resolveSpeechLanguage,
  startGiiVoiceCapture,
  type GiiVoiceCapture,
} from '@/lib/gii-voice-input';
import { buildGiiPropertyContext } from '@/lib/gii-property-context';
import { selectPropertyInProgressJobs } from '@/lib/gii-property-jobs';
import { buildNeedActionGroups } from '@/lib/need-action-groups';
import type { PropertyJobRow } from '@/lib/property-job-rows';
import { useAgentStore } from '@/lib/store';
import type { PropertyNeedAction } from '@/lib/types';
import { needActionToJobRow } from '@/lib/portfolio-case-dialog';
import { usePortfolioCaseDialog } from '@/hooks/use-portfolio-case-dialog';
import {
  confirmGiiProposal,
  deleteGiiConversation,
  getGiiConversation,
  listGiiConversations,
  markGiiBriefingSeen,
  saveGiiConversation,
  summariseGiiConversation,
  sendGiiMessage,
  type GiiAssessment,
  type GiiChatMessage,
  type GiiContext,
  type GiiConversationSummary,
  type GiiJobCaseLink,
  type GiiProposal,
  type GiiServerBriefingItem,
} from '@/lib/crossub-api/gii-client';
import {
  createPendingAttachment,
  filterGiiAttachmentFiles,
  GII_MAX_ATTACHMENT_BYTES,
  GII_MAX_ATTACHMENTS,
  pendingToApiAttachments,
  pendingToView,
  photosForProposalCard,
  revokePendingAttachment,
  revokePendingAttachments,
  type GiiApiAttachment,
  type GiiChatAttachmentView,
  type GiiPendingAttachment,
} from '@/lib/gii-attachments';
import { propertyIdFromPath } from '@/lib/property-path';
import {
  giiPageContextFor,
  giiPropertyChanged,
  giiScreenRecordFor,
  type GiiPageContext,
} from '@/utils/gii-page-context';
import { giiRecordLinkTarget } from '@/utils/gii-record-link';
import { useShellDockStore, type GiiScope } from '@/lib/shell-dock-store';
import { cn, formatPropertyFullAddress, randomUuid } from '@/lib/utils';

/** Property greeting: "your Account Manager" on serviced tiers, CROS assisting on Self-Manage. */
function buildPropertyGreeting(
  variant: AgentCopyVariant,
  address: string,
  jobCount: number,
  agentName?: string | null,
): string {
  const name = agentName?.trim();
  const lead = name ? `Hi ${name}` : 'Hi';
  return GII_ROLE_COPY[variant].propertyGreeting(lead, address, jobCount);
}

type ChatLine = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  assessment?: GiiAssessment | null;
  briefing?: GiiBriefing | null;
  lodgedRef?: string | null;
  jobCases?: GiiJobCaseLink[];
  /** A change Cros proposed on this turn, until the agent confirms, cancels or moves on. */
  proposal?: GiiProposal | null;
  pending?: boolean;
  attachments?: GiiChatAttachmentView[];
  /** Base64 payloads resent with history so Gii can keep reading prior attachments. */
  sentAttachments?: GiiApiAttachment[];
};

/**
 * A proposal is only good for the turn it was made on: once the agent sends anything else,
 * an old card could run a change the conversation has since moved past.
 */
function withoutProposals(lines: ChatLine[]): ChatLine[] {
  return lines.map((l) => (l.proposal ? { ...l, proposal: null } : l));
}

/**
 * The chat a record card's Open carries to the screen it opens. Every page mounts its own
 * shell, so the panel there is a new one; it takes this chat up instead of starting afresh.
 */
type CarriedCrosChat = {
  /** The screen Open was pressed on, and the one it led to once a panel there took the chat. */
  fromPath: string;
  toPath: string | null;
  at: number;
  lines: ChatLine[];
  earlierSummary: GiiEarlierSummary | null;
  historyId: string | null;
  savedKey: string | null;
};

function carriedChatStore(): { current: CarriedCrosChat | null } {
  const global = globalThis as unknown as Record<string, { current: CarriedCrosChat | null } | undefined>;
  return (global[GII_CARRIED_CHAT_KEY] ??= { current: null });
}

/**
 * The chat carried to a panel on `pathname`, or null. Open can reach the record's screen
 * through a job dialog, so its address is not always known: the first panel on a new screen
 * pins the chat there, and every panel on that screen (the floating launcher mounts a second)
 * takes it up.
 */
function takeCarriedChat(pathname: string): CarriedCrosChat | null {
  const carried = carriedChatStore().current;
  if (!carried || Date.now() - carried.at > GII_CARRIED_CHAT_TTL_MS) return null;
  if (carried.toPath === null) {
    if (pathname === carried.fromPath) return null;
    carried.toPath = pathname;
  }
  return carried.toPath === pathname ? carried : null;
}

/** Composer grows with typed content so longer questions stay visible. */
const COMPOSER_MIN_PX = 96;
const COMPOSER_MAX_PX = 220;

/** Monotonic line ids — `Date.now()` collides when two lines are pushed in one tick. */
let lineSeq = 0;
const idSeq = () => (lineSeq += 1);

/**
 * Replaces the mic glyph while the recogniser is open. The bars ride the real mic level
 * rather than animating on their own: a decorative waveform looks identical whether the
 * browser is capturing a voice or capturing nothing, which is precisely the question someone
 * has when the mic "isn't working". `settling` runs them down instead of cutting them.
 */
function VoiceWave({
  settling,
  level = null,
}: {
  settling: boolean;
  /** Measured 0–1 mic level, or null when this path has no meter (browser recogniser). */
  level?: number | null;
}) {
  // A running CSS animation beats an inline style on the same property, so the keyframes and
  // a measured level cannot both drive `transform` — the animation would silently win and the
  // bars would wave at a fixed rhythm no matter what the mic heard. Whichever is driving,
  // the other stands down.
  const reactive = level !== null && !settling;

  return (
    <span className="flex h-6 items-center justify-center gap-[3px]" aria-hidden="true">
      {VOICE_WAVE_BARS.map((bar) => (
        <span
          key={bar.delayMs}
          className={cn(
            'block w-[3px] origin-center rounded-full bg-white',
            settling && 'animate-voice-wave-settle',
            reactive && 'transition-transform duration-150 ease-out',
            !settling && !reactive && 'animate-voice-wave',
          )}
          style={{
            height: `${bar.heightPx}px`,
            animationDelay: `${bar.delayMs}ms`,
            transform: reactive
              ? `scaleY(${Math.min(
                  1,
                  VOICE_WAVE_REST_SCALE + level * bar.weight * VOICE_WAVE_LEVEL_GAIN,
                )})`
              : undefined,
          }}
        />
      ))}
    </span>
  );
}

function multilingualHint(): string {
  const lang = resolveSpeechLanguage();
  if (lang.startsWith('zh')) return `${CROS_ASSISTANT_NAME} 支持中文语音和文字输入。`;
  if (lang.startsWith('ms')) return `${CROS_ASSISTANT_NAME} menyokong input suara dan teks dalam Bahasa Melayu.`;
  return 'Type a question, or tap the mic to speak.';
}

/** True when the agent's message is predominantly CJK (Chinese, etc.). */
function agentWritesInChinese(text: string): boolean {
  const cjk = (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const latin = (text.match(/[a-zA-Z]/g) ?? []).length;
  return cjk > 0 && cjk >= latin;
}

function replyLanguageDirective(recentUserText: string): string {
  if (agentWritesInChinese(recentUserText)) {
    return (
      'Reply in Chinese. The message thread and records below may be in English — ' +
      'summarize and explain in Chinese; keep addresses, dates and dollar amounts as written.'
    );
  }
  return 'Reply in the same language as the agent\'s messages in this conversation.';
}

const CHAT_STARTER_CLASS =
  'rounded-full border border-[#d7eee6] bg-white px-3 py-1.5 text-left text-sm font-semibold text-slate-700 hover:border-[#00bd85]';

/** No extra task rows: a stable empty list, so memos keyed on it do not rerun. */
const NO_TASK_ROWS: TaskListV2Row[] = [];

export function GiiAssistant({
  open,
  onClose,
  variant = 'modal',
  expanded = true,
  workspace = false,
  onToggleWorkspace,
  scope,
  children,
  messageReply,
  dockFixed = true,
  dockLayout,
  replyEnabled = true,
}: {
  open: boolean;
  onClose?: () => void;
  variant?: 'modal' | 'panel' | 'embedded' | 'message-dock';
  /** Mobile bottom sheet — when false the session stays mounted but hidden. */
  expanded?: boolean;
  /** Desktop full-screen CROS workspace. */
  workspace?: boolean;
  onToggleWorkspace?: () => void;
  /** Embed overrides — property/message pages pass scope directly instead of via the shell store. */
  scope?: GiiScope;
  /** Message thread bubbles rendered above the Gii transcript (message-dock only). */
  children?: React.ReactNode;
  /** Reply compose wired into the sticky dock (message-dock only). */
  messageReply?: {
    value: string;
    onChange: (value: string) => void;
    onSend: () => void;
    tenantName: string;
    placeholder?: string;
  };
  /** Pin dock to viewport (mobile message page) vs panel footer (desktop message center). */
  dockFixed?: boolean;
  /** `panel` = dock spans full column width at the bottom of a split pane. */
  dockLayout?: 'viewport' | 'panel';
  /** When false, only the Gii composer is shown (read-only threads). */
  replyEnabled?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  /** The router's path: the address bar can still read the last page when a new one first renders. */
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;
  /** The chat carried here by a record card's Open, read once when this panel mounts. */
  const carriedRef = useRef<CarriedCrosChat | null | undefined>(undefined);
  if (carriedRef.current === undefined) {
    carriedRef.current = variant === 'panel' || variant === 'modal' ? takeCarriedChat(pathname) : null;
  }
  const carried = carriedRef.current;
  useEffect(() => {
    // Leaving the screen the chat was carried to ends it: a later visit starts as it always has.
    const store = carriedChatStore();
    if (store.current?.toPath && store.current.toPath !== pathname) store.current = null;
  }, [pathname]);
  const isV2 = useIsAgentUiV2();
  const data = useAgentData();
  const { user } = useAuth();
  const giiLaunch = useShellDockStore((s) => s.giiLaunch);
  const clearGiiLaunch = useShellDockStore((s) => s.clearGiiLaunch);

  const effectiveLaunch = useMemo(
    () => ({
      propertyId: scope?.propertyId ?? giiLaunch?.propertyId,
      propertyAddress: scope?.propertyAddress ?? giiLaunch?.propertyAddress,
      messageContext: scope?.messageContext ?? giiLaunch?.messageContext,
      initialPrompt: scope?.initialPrompt ?? giiLaunch?.initialPrompt,
    }),
    [giiLaunch, scope],
  );
  const messageScoped = Boolean(effectiveLaunch.messageContext?.trim());
  const { selectedJob, openJob, closeJob, portfolioData } = usePortfolioCaseDialog();
  const refreshPortfolio = data.refresh;
  const rentReviewDecisions = useAgentStore((s) => s.rentReviewDecisions);

  const { openNotification } = useAgentNotificationDialog();
  const { notifications, markNotificationRead } = data;

  const openJobCaseLink = useCallback(
    async (link: GiiJobCaseLink) => {
      const target = giiRecordLinkTarget(link, portfolioData, notifications);
      if (!target) {
        // A record raised this turn may not be in the loaded data yet.
        await refreshPortfolio();
        toast.message('Refreshing… tap Open again in a moment.');
        return;
      }
      // The record's screen mounts its own Cros panel: the chat that linked it goes along.
      carriedChatStore().current = {
        fromPath: pathnameRef.current,
        toPath: null,
        at: Date.now(),
        lines: linesRef.current,
        earlierSummary: earlierSummaryRef.current,
        historyId: crosHistoryIdRef.current,
        savedKey: crosSavedKeyRef.current,
      };
      if ('row' in target) {
        openJob(target.row);
        return;
      }
      if ('href' in target) {
        router.push(target.href);
        return;
      }
      markNotificationRead(target.notification.id);
      if (!openNotification(target.notification)) router.push(target.notification.href);
    },
    [markNotificationRead, notifications, openJob, openNotification, portfolioData, refreshPortfolio, router],
  );
  const [query, setQueryState] = useState('');
  const setQuery = useCallback<Dispatch<SetStateAction<string>>>(
    (value) => {
      setQueryState((prev) => {
        const next = typeof value === 'function' ? value(prev) : value;
        return sanitizeAgentInput(next, {
          kind: AGENT_INPUT_KIND.AI_INSTRUCTION,
          allowEmoji: true,
          stripEmojis,
        });
      });
    },
    [],
  );
  const [dockTab, setDockTab] = useState<'gii' | 'reply'>('gii');
  const [pendingAttachments, setPendingAttachments] = useState<GiiPendingAttachment[]>([]);
  const [composerDragActive, setComposerDragActive] = useState(false);
  const [voicePhase, setVoicePhase] = useState<VoicePhase>(VOICE_PHASE.IDLE);
  /** Live mic level (0–1) driving the waveform, so a dead input is visible immediately. */
  const [voiceLevel, setVoiceLevel] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  /** The chat line whose proposal is being confirmed — one at a time. */
  const [confirmingLineId, setConfirmingLineId] = useState<string | null>(null);
  const [lines, setLines] = useState<ChatLine[]>(() => carried?.lines ?? []);
  /** Notes on a long chat's older lines; ignored once the chat they were made for is gone. */
  const [earlierSummary, setEarlierSummary] = useState<GiiEarlierSummary | null>(
    () => carried?.earlierSummary ?? null,
  );
  /** The latest chat, for a record card's Open to carry to the screen it opens. */
  const linesRef = useRef(lines);
  linesRef.current = lines;
  const earlierSummaryRef = useRef(earlierSummary);
  earlierSummaryRef.current = earlierSummary;
  const summarisingRef = useRef(false);
  const voiceCaptureRef = useRef<GiiVoiceCapture | null>(null);
  /** Spoken replies (Jarvis 4.1): only a question asked by voice is answered aloud. */
  const [speechAvailable, setSpeechAvailable] = useState(false);
  const [speechMuted, setSpeechMuted] = useState(false);
  const speechMutedRef = useRef(false);
  speechMutedRef.current = speechMuted;
  /** The next turn was dictated; read once by runQuery. */
  const askedByVoiceRef = useRef(false);
  /** The last answer was to a dictated question, so its Confirm result is spoken too. */
  const answeringVoiceRef = useRef(false);
  /** Hands free (Jarvis 4.2): the mic reopens after each spoken answer until the agent stops. */
  const [handsFree, setHandsFree] = useState(false);
  const handsFreeRef = useRef(false);
  /** Starts the next listen; set each render so it reads the latest chat. */
  const listenAgainRef = useRef<() => void>(() => {});
  const resumeHandsFree = useCallback(() => {
    if (handsFreeRef.current && !voiceCaptureRef.current) listenAgainRef.current();
  }, []);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const initialPromptHandledRef = useRef(false);
  // The subject carried between turns. A ref: it must never be stale inside runQuery, and
  // it does not need to trigger a render.
  const contextRef = useRef<GiiContext | null>(null);
  const messageContextRef = useRef<string | null>(null);
  const propertyContextRef = useRef<string | null>(null);
  /** Today's briefing rows, sent unseen after the agent asks what needs them today. */
  const briefingContextRef = useRef<string | null>(null);
  messageContextRef.current = effectiveLaunch.messageContext?.trim() || null;
  const pendingAttachmentsRef = useRef<GiiPendingAttachment[]>([]);
  pendingAttachmentsRef.current = pendingAttachments;
  const listening = voicePhase === VOICE_PHASE.LISTENING;
  const wrappingUp = voicePhase === VOICE_PHASE.WRAPPING;
  /** The mic stays "hot" through the release buffer — the recogniser is still open. */
  const voiceActive = voicePhase !== VOICE_PHASE.IDLE;
  const isPanel = variant === 'panel';
  const isEmbedded = variant === 'embedded';
  const isMessageDock = variant === 'message-dock';
  const isPanelDock = dockLayout === 'panel' || (!dockFixed && dockLayout !== 'viewport');
  const isModal = variant === 'modal';
  const isInline = isPanel || isEmbedded;
  /** Property embed and message dock scroll the page; modal/panel keep the composer pinned with inner scroll. */
  const usePageScroll = isEmbedded || isMessageDock;

  /** A record screen (`/maintenance/[id]`) is about that record's property. */
  const screenRecord = useMemo(() => giiScreenRecordFor(pathname, data), [data, pathname]);
  const pathPropertyId = propertyIdFromPath(pathname) ?? screenRecord?.propertyId ?? undefined;
  const scopedProperty = useMemo(() => {
    const id = effectiveLaunch.propertyId ?? pathPropertyId;
    if (!id) return null;
    return (
      data.properties.find((p) => p.id === id) ??
      data.archivedProperties.find((p) => p.id === id) ??
      null
    );
  }, [data.archivedProperties, data.properties, effectiveLaunch.propertyId, pathPropertyId]);

  /** The scoped property's agency tier picks CROS's role; otherwise the whole portfolio does. */
  const copyVariant = useAgentCopyVariant(scopedProperty?.agencyId, scopedProperty?.serviceLevel);
  const roleCopy = GII_ROLE_COPY[copyVariant];

  const scopedAddress = useMemo(() => {
    if (effectiveLaunch.propertyAddress?.trim()) return effectiveLaunch.propertyAddress.trim();
    if (!scopedProperty) return null;
    return formatPropertyFullAddress(scopedProperty);
  }, [effectiveLaunch.propertyAddress, scopedProperty]);

  /** Portfolio CROS — Today, chat, and past chats. */
  const isPortfolioCros = (isPanel || isModal) && isV2 && !scopedProperty && !messageScoped;
  const isFrostedV2Panel = isPanel && isV2 && !isPortfolioCros;
  /**
   * Today, Chat, the team and past chats show on every screen, a record's included, so a chat
   * Open carried there (or a reload there) can still reach past chats or start a new one.
   */
  const hasCrosTabs = (isPanel || isModal) && isV2 && !messageScoped;
  const [crosView, setCrosView] = useState<CrosPortfolioView>(
    carried || effectiveLaunch.propertyId || pathPropertyId ? 'chat' : 'today',
  );
  /** Today or past chats is on screen in place of the chat. */
  const crosListView = hasCrosTabs && crosView !== 'chat';
  /** Open carried the chat here from another screen: Back takes it there again. */
  const carriedFromPath = carried && carried.toPath === pathname ? carried.fromPath : null;
  const teamChat = useGiiHandoff(open);
  const heldThreadId = teamChat.held?.threadId ?? null;
  /** The Cros line the team chat follows (the handoff's answer), so later turns sit below it. */
  const [handoffAnchorId, setHandoffAnchorId] = useState<string | null>(null);
  /**
   * True while the chat on screen is the one a CROSSUB person holds. A new chat, or a past one,
   * is with Cros even while the team still holds that other chat; the team button goes back to it.
   */
  const [teamChatInView, setTeamChatInView] = useState(true);
  /** The team's chat as it was when the agent left it for another, so the team button can restore it. */
  const teamChatStashRef = useRef<{
    lines: ChatLine[];
    historyId: string | null;
    savedKey: string | null;
    anchorId: string | null;
  } | null>(null);
  /** The chat a person holds, when it is the one on screen; the composer then writes to them. */
  const teamChatOnScreen = teamChatInView ? teamChat.held : null;
  // A chat a person holds is where the agent is: open it rather than the Today view.
  useEffect(() => {
    if (!heldThreadId) return;
    setTeamChatInView(true);
    teamChatStashRef.current = null;
    if (portfolioCrosRef.current) setCrosView('chat');
  }, [heldThreadId]);
  const [crosHistory, setCrosHistory] = useState<GiiConversationSummary[]>([]);
  /** The open chat's server id, minted on its first save. Null until something is asked. */
  const crosHistoryIdRef = useRef<string | null>(carried?.historyId ?? null);
  /** The last transcript saved for the open chat, so an unchanged render does not save again. */
  const crosSavedKeyRef = useRef<string | null>(carried?.savedKey ?? null);
  const portfolioCrosRef = useRef(false);
  portfolioCrosRef.current = hasCrosTabs;

  // On a property, Gii opens with that property's IN-PROGRESS JOBS — the same "Jobs in
  // progress" set the Overview tab shows (one shared selector, so the two never disagree),
  // not the smaller need-action subset. Portfolio scope keeps the need-action briefing.
  const propertyJobs = useMemo(() => {
    if (!scopedProperty) return [] as PropertyJobRow[];
    return selectPropertyInProgressJobs({
      property: scopedProperty,
      maintenanceAll: data.maintenanceAll,
      inspections: data.inspections,
      rentReviews: data.rentReviews,
      rentReviewDecisions,
      leasingRecords: data.leasingRecords,
      leasingCycles: data.leasingCycles,
      tenantSelections: data.tenantSelections,
      vacating: data.vacating,
      tribunalCases: data.tribunalCases,
      accounting: data.accounting,
    });
  }, [
    scopedProperty,
    data.maintenanceAll,
    data.inspections,
    data.rentReviews,
    rentReviewDecisions,
    data.leasingRecords,
    data.leasingCycles,
    data.tenantSelections,
    data.vacating,
    data.tribunalCases,
    data.accounting,
  ]);


  /** A job on the property's card; its current lease opens the lease page, not a leasing task. */
  const openPropertyJob = useCallback(
    (row: PropertyJobRow) => {
      const href =
        scopedProperty && isActiveLeaseJobRow(row)
          ? relatedPropertyJobHref(row, scopedProperty.id)
          : isV2 && row.kind === 'leasing'
            ? leasingDetail(row.id)
            : null;
      // The row for the record already on screen would open the same page: nothing would move.
      if (href && href === pathnameRef.current) {
        toast.message(GII_CARRIED_CHAT_COPY.ALREADY_OPEN);
        return;
      }
      if (href && scopedProperty && isActiveLeaseJobRow(row)) {
        router.push(href);
        return;
      }
      openJob(row);
    },
    [isV2, openJob, router, scopedProperty],
  );

  const briefingItems = useMemo(() => {
    if (!scopedProperty) return data.needActionItems;
    return data.needActionItems.filter((item) => item.propertyId === scopedProperty.id);
  }, [data.needActionItems, scopedProperty]);

  const briefingGroups = useMemo(
    () => buildNeedActionGroups(briefingItems),
    [briefingItems],
  );

  const liveBriefing = useMemo(
    () => buildGiiBriefing(briefingItems, briefingGroups, new Date(), user?.firstName),
    [briefingItems, briefingGroups, user?.firstName],
  );

  const briefingTitle =
    isV2 && pathname === ROUTES.DASHBOARD ? 'Needs Your Attention' : "Today's Jobs For You";

  // Jarvis 2.2: on the portfolio, Cros opens with the briefing the server built this morning.
  // The briefing built here from the loaded list stays as the fallback when it cannot be read.
  // The list is read once for the whole app, so this card, the Cros button and the dashboard show
  // the same count; opening Cros reads it again.
  const briefingScope = (!scopedProperty || hasCrosTabs) && !messageScoped;
  const crosToday = useCrosToday();
  const refreshCrosToday = crosToday.refresh;
  const serverBriefing = briefingScope ? crosToday.briefing : null;
  useEffect(() => {
    if (open && briefingScope) refreshCrosToday();
  }, [briefingScope, open, refreshCrosToday]);
  const seenBriefingRef = useRef<string | null>(null);
  useEffect(() => {
    if (!serverBriefing || seenBriefingRef.current === serverBriefing.briefingDate) return;
    seenBriefingRef.current = serverBriefing.briefingDate;
    markGiiBriefingSeen(serverBriefing.briefingDate).catch(() => {
      seenBriefingRef.current = null;
    });
  }, [serverBriefing]);
  // The Tasks page's "Needs My Action" rows the server does not cover (leasing approvals, vacate
  // notices, a job's next step), so Cros never says nothing is waiting while Tasks lists work.
  const briefingTasks = serverBriefing ? crosToday.extraTasks : NO_TASK_ROWS;

  const greetingText = useMemo(() => {
    if (messageScoped && scopedAddress) {
      const name = user?.firstName?.trim();
      const lead = name ? `Hi ${name}` : 'Hi';
      return `${lead} — I have this message thread and the property details for ${scopedAddress}. Ask me about the message, draft a reply, or clarify next steps — you don't need to paste any context.`;
    }
    if (scopedProperty && scopedAddress) {
      return buildPropertyGreeting(
        copyVariant,
        scopedAddress,
        propertyJobs.length,
        user?.firstName,
      );
    }
    if (serverBriefing) {
      return serverBriefingGreeting(serverBriefing, new Date(), user?.firstName, briefingTasks.length);
    }
    return liveBriefing.subtitle
      ? `${liveBriefing.greeting}\n\n${liveBriefing.subtitle}`
      : liveBriefing.greeting;
  }, [
    briefingTasks.length,
    copyVariant,
    messageScoped,
    propertyJobs.length,
    liveBriefing,
    serverBriefing,
    scopedAddress,
    scopedProperty,
    user?.firstName,
  ]);

  // What the greeting count and the empty-states key off — jobs on a property, else the
  // portfolio need-action briefing.
  const briefingIsEmpty = scopedProperty
    ? propertyJobs.length === 0
    : serverBriefing
      ? serverBriefing.total + briefingTasks.length === 0
      : liveBriefing.isEmpty;

  const hasUserMessages = useMemo(() => lines.some((l) => l.role === 'user'), [lines]);
  // The team chat follows its handoff line; in a chat that no longer has it, it closes the list.
  const teamChatAnchorId = useMemo(
    () => (handoffAnchorId && lines.some((l) => l.id === handoffAnchorId) ? handoffAnchorId : null),
    [handoffAnchorId, lines],
  );

  const suggestedPrompts = messageScoped
    ? MESSAGE_GII_PROMPTS
    : scopedProperty
      ? PROPERTY_GII_PROMPTS
      : PORTFOLIO_GII_PROMPTS;

  const propertyContext = useMemo(() => {
    if (messageScoped) return null;
    if (scopedProperty) {
      return buildGiiPropertyContext({
        property: scopedProperty,
        address: scopedAddress ?? undefined,
        needActions: briefingItems,
        inProgressJobs: propertyJobs,
      });
    }
    if (effectiveLaunch.propertyId && effectiveLaunch.propertyAddress?.trim()) {
      return [
        `Property id: ${effectiveLaunch.propertyId}`,
        `Property address: ${effectiveLaunch.propertyAddress.trim()}`,
        '',
        'The agent is viewing this listing. Answer about this property directly — do not ask them to repeat the address or identify the listing.',
      ].join('\n');
    }
    return null;
  }, [
    briefingItems,
    effectiveLaunch.propertyAddress,
    effectiveLaunch.propertyId,
    messageScoped,
    propertyJobs,
    scopedAddress,
    scopedProperty,
  ]);

  propertyContextRef.current = propertyContext;

  /** The screen the agent is on, read at send time so a turn always names the current one. */
  const pageContextRef = useRef<GiiPageContext | null>(null);
  pageContextRef.current = giiPageContextFor({
    pathname,
    propertyLabel: scopedAddress,
    recordTitle: screenRecord?.title,
    recordReference: screenRecord?.reference,
    record: screenRecord,
  });
  /**
   * The property on screen, and the one on screen at the previous turn. Only navigation
   * counts as a change: a property Cros resolved from the agent's words is not.
   */
  const screenPropertyIdRef = useRef<string | null>(null);
  screenPropertyIdRef.current = scopedProperty?.id ?? effectiveLaunch.propertyId ?? null;
  const lastTurnScreenPropertyIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (scopedProperty?.id) {
      contextRef.current = {
        propertyId: scopedProperty.id,
        propertyLabel: scopedAddress ?? formatPropertyFullAddress(scopedProperty),
      };
      return;
    }
    if (effectiveLaunch.propertyId) {
      contextRef.current = {
        propertyId: effectiveLaunch.propertyId,
        propertyLabel: effectiveLaunch.propertyAddress?.trim(),
      };
      return;
    }
    contextRef.current = null;
  }, [effectiveLaunch.propertyAddress, effectiveLaunch.propertyId, scopedAddress, scopedProperty]);

  useEffect(() => {
    if (!scopedProperty?.id) return;
    // Opened from a record card in a chat: carry on here, a fresh chat would lose its cards.
    if (carried?.toPath === pathnameRef.current) return;
    setLines([]);
    // A fresh chat has no earlier property to have navigated away from.
    lastTurnScreenPropertyIdRef.current = null;
    // Nor is it the saved chat that was open, which must not be overwritten by this one.
    crosHistoryIdRef.current = null;
    crosSavedKeyRef.current = null;
    setPendingAttachments((prev) => {
      revokePendingAttachments(prev);
      return [];
    });
    initialPromptHandledRef.current = false;
  }, [scopedProperty?.id]);

  useEffect(
    () => () => {
      revokePendingAttachments(pendingAttachmentsRef.current);
    },
    [],
  );

  useEffect(() => {
    if (open) return;
    revokePendingAttachments(pendingAttachmentsRef.current);
    setPendingAttachments([]);
    setLines((prev) => {
      for (const line of prev) {
        for (const att of line.attachments ?? []) {
          if (att.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(att.previewUrl);
        }
      }
      return [];
    });
  }, [open]);

  const addAttachmentFiles = useCallback((files: File[]) => {
    const { added, rejected, overLimit } = filterGiiAttachmentFiles(
      files,
      pendingAttachments.length,
    );
    if (rejected.length || overLimit) {
      toast.error(
        `Attach up to ${GII_MAX_ATTACHMENTS} PDFs or images (max ${Math.round(GII_MAX_ATTACHMENT_BYTES / (1024 * 1024))} MB each).`,
      );
    }
    if (!added.length) return;
    const next = added
      .map(createPendingAttachment)
      .filter((att): att is GiiPendingAttachment => att != null);
    if (!next.length) return;
    setPendingAttachments((prev) => [...prev, ...next]);
  }, [pendingAttachments.length]);

  const removePendingAttachment = useCallback((id: string) => {
    setPendingAttachments((prev) => {
      const target = prev.find((att) => att.id === id);
      if (target) revokePendingAttachment(target);
      return prev.filter((att) => att.id !== id);
    });
  }, []);

  useEffect(() => {
    const el = composerRef.current;
    if (!el) return;
    el.style.height = '0px';
    const next = Math.min(COMPOSER_MAX_PX, Math.max(COMPOSER_MIN_PX, el.scrollHeight));
    el.style.height = `${next}px`;
  }, [query, open]);

  const scrollChatToBottom = useCallback(
    (behavior: ScrollBehavior = 'smooth') => {
      // Embedded + mobile modal share one scroll surface (avoids nested scroll on Android).
      if (usePageScroll) {
        endRef.current?.scrollIntoView({ behavior, block: 'nearest' });
        return;
      }
      const el = scrollContainerRef.current;
      if (!el) return;
      el.scrollTo({ top: el.scrollHeight, behavior });
    },
    [usePageScroll],
  );

  // Track whether the user has scrolled away from the latest messages.
  useEffect(() => {
    if (!open) return;

    if (isEmbedded) {
      const onScroll = () => {
        const end = endRef.current;
        if (!end) return;
        stickToBottomRef.current = end.getBoundingClientRect().bottom - window.innerHeight < 120;
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    const el = scrollContainerRef.current;
    if (!el) return;
    const onScroll = () => {
      const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
      stickToBottomRef.current = distanceFromBottom < 80;
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [isEmbedded, open]);

  // New turns follow the conversation; use instant scroll on embedded Android paths.
  useEffect(() => {
    if (lines.length === 0) return;
    stickToBottomRef.current = true;
    scrollChatToBottom(isEmbedded ? 'auto' : 'smooth');
  }, [isEmbedded, lines, scrollChatToBottom]);

  // Live briefing refreshes (5s poll) — page-scroll surfaces only; never yank scroll position.
  // Not on Cros's Today or past chats: they read from the top, and following the
  // poll dropped the agent past the greeting and the briefing.
  const portfolioListView = crosListView;
  useEffect(() => {
    if (usePageScroll || portfolioListView || !stickToBottomRef.current) return;
    scrollChatToBottom('smooth');
  }, [liveBriefing, portfolioListView, scrollChatToBottom, usePageScroll]);

  // Opening Cros, or moving to a list view, starts at the top.
  useEffect(() => {
    if (!open || !portfolioListView) return;
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [crosView, open, portfolioListView]);

  /**
   * A turn is just the assistant on the API — it does the understanding and the maths.
   *
   * There used to be a second half: a local search sweep whose Open / Message / Call cards
   * rendered instantly so the panel did not feel dead while the old template-string brain
   * caught up. Both are gone. The cards matched on the raw query text, so an address
   * mentioned once pinned that property's every repair, inspection, rent review and
   * message under the answer — and they were rendered after the whole transcript rather
   * than under their own turn, so they stayed there, attached to whatever Gii said next.
   * A one-line "email sent" came with nine cards below it.
   */
  const runQuery = useCallback(async (text: string, attachmentFiles = pendingAttachments) => {
    const trimmed = text.trim();
    const hasAttachments = attachmentFiles.length > 0;
    if ((!trimmed && !hasAttachments) || sending) return;
    if (portfolioCrosRef.current) setCrosView('chat');
    const byVoice = askedByVoiceRef.current;
    askedByVoiceRef.current = false;
    answeringVoiceRef.current = byVoice;
    stopGiiSpeech();

    const attachmentViews = attachmentFiles.map(pendingToView);
    const userLine: ChatLine = {
      id: `u-${idSeq()}`,
      role: 'user',
      text: trimmed || '(attachment)',
      attachments: attachmentViews.length ? attachmentViews : undefined,
    };
    const pendingId = `a-${idSeq()}`;

    // Lines the notes cover go as the notes; the rest word for word.
    const earlier = giiEarlierSummaryFor(lines, earlierSummary);
    const historyBase = [...giiLinesAfterSummary(lines, earlier), userLine]
      .filter((l) => !l.pending)
      .slice(-GII_CHAT_MAX_MESSAGES);

    setLines((prev) => [
      ...withoutProposals(prev),
      userLine,
      { id: pendingId, role: 'assistant', text: GII_PENDING_TEXT, pending: true },
    ]);
    setQuery('');
    setPendingAttachments((prev) =>
      prev.filter((att) => !attachmentFiles.some((sent) => sent.id === att.id)),
    );
    setSending(true);

    try {
      const apiAttachments = hasAttachments
        ? await pendingToApiAttachments(attachmentFiles)
        : undefined;

      const mapped: GiiChatMessage[] = historyBase.map((l) => ({
        role: l.role,
        content: l.role === 'assistant' ? giiAssistantHistoryContent(l.text, l.jobCases) : l.text,
        ...(l.id === userLine.id && apiAttachments?.length
          ? { attachments: apiAttachments }
          : l.sentAttachments?.length
            ? { attachments: l.sentAttachments }
            : {}),
      }));

      const invisibleContext =
        messageContextRef.current ?? propertyContextRef.current ?? briefingContextRef.current;
      const contextLabel = messageContextRef.current
        ? 'property, listing, and message thread'
        : propertyContextRef.current
          ? 'property and listing details'
          : CROS_TODAY_QUESTION.CONTEXT_LABEL;
      const contextSeed: GiiChatMessage | null = invisibleContext
        ? {
            role: 'user',
            content: truncateGiiChatContent(
              `[Context — ${contextLabel}. Use this information; do not ask the agent to repeat it. ${replyLanguageDirective(trimmed)}]\n\n${invisibleContext}`,
            ),
          }
        : null;

      const history: GiiChatMessage[] = [
        ...(contextSeed ? [contextSeed] : []),
        ...mapped,
      ].slice(-GII_CHAT_MAX_MESSAGES);

      if (apiAttachments?.length) {
        setLines((prev) =>
          prev.map((l) =>
            l.id === userLine.id ? { ...l, sentAttachments: apiAttachments } : l,
          ),
        );
      }

      const screenPropertyId = screenPropertyIdRef.current;
      const propertyChanged = giiPropertyChanged(
        lastTurnScreenPropertyIdRef.current,
        screenPropertyId,
      );
      lastTurnScreenPropertyIdRef.current = screenPropertyId;
      const res = await sendGiiMessage({
        messages: history,
        context: contextRef.current,
        page: pageContextRef.current,
        propertyChanged,
        earlierSummary: earlier?.text,
      });
      if (res.assessment?.propertyId) {
        contextRef.current = {
          propertyId: res.assessment.propertyId,
          // The assessment shows it as DD/MM/YYYY; the chat API takes YYYY-MM-DD back.
          moveOutDate: toIsoCalendarDate(res.assessment.moveOutDate),
          // Choice resolved — drop the ambiguous list.
        };
      } else if (res.pendingPropertyCandidates?.length) {
        contextRef.current = {
          ...contextRef.current,
          pendingPropertyCandidates: res.pendingPropertyCandidates,
        };
      } else if (contextRef.current?.pendingPropertyCandidates) {
        // Unique resolve without assessment still clears the pick list.
        const { pendingPropertyCandidates: _drop, ...rest } = contextRef.current;
        contextRef.current = rest;
      }
      const jobCases = res.jobCases ?? [];
      setLines((prev) =>
        prev.map((l) =>
          l.id === pendingId
            ? {
                ...l,
                text: res.reply,
                assessment: res.assessment,
                lodgedRef: res.lodged?.caseRef ?? null,
                jobCases,
                proposal: res.proposal ?? null,
                pending: false,
              }
            : l,
        ),
      );
      if (jobCases.length > 0) {
        void refreshPortfolio();
      }
      // A card is read back in full before anything is made (Jarvis 4.3).
      if (byVoice && !speechMutedRef.current) {
        speakGii(res.proposal ? res.proposal.readBack : res.spoken, resumeHandsFree);
      }
    } catch {
      setLines((prev) =>
        prev.map((l) =>
          l.id === pendingId
            ? {
                ...l,
                text: "Sorry — I couldn't reach the assistant just then. Please try again.",
                pending: false,
              }
            : l,
        ),
      );
      if (handsFreeRef.current) {
        handsFreeRef.current = false;
        setHandsFree(false);
      }
    } finally {
      setSending(false);
    }
  }, [earlierSummary, lines, pendingAttachments, refreshPortfolio, resumeHandsFree, sending]);

  /**
   * What the composer sends: to Cros, or, while a CROSSUB person holds the chat (Jarvis 2.3),
   * to that person. Cros stays quiet until the team hands the chat back.
   */
  const submitQuery = useCallback(
    async (text: string) => {
      if (!teamChatOnScreen) {
        await runQuery(text);
        return;
      }
      const trimmed = text.trim();
      if (!trimmed || teamChat.sending) return;
      setQuery('');
      try {
        await teamChat.send(trimmed);
      } catch {
        setQuery(trimmed);
        toast.error(GII_HANDOFF_COPY.SEND_FAILED);
      }
    },
    [runQuery, teamChat, teamChatOnScreen],
  );

  // Fold a long chat's older lines into notes between turns, so they reach Cros as notes
  // instead of being dropped from the 20 it reads. A failed fold leaves the chat as before
  // (oldest lines dropped) and is tried again after the next reply.
  useEffect(() => {
    if (sending || summarisingRef.current) return;
    const fold = giiNextSummaryFold(lines, earlierSummary);
    if (!fold) return;
    summarisingRef.current = true;
    summariseGiiConversation({ summary: fold.summary, messages: fold.messages })
      .then((text) => {
        // Cleared before the new notes land, so a reopened long chat folds its next step.
        summarisingRef.current = false;
        setEarlierSummary({ text, through: fold.through, anchorId: fold.anchorId });
      })
      .catch((err: unknown) => {
        summarisingRef.current = false;
        console.warn('[cros] older turns could not be summarised', err);
      });
  }, [earlierSummary, lines, sending]);

  /**
   * The answer to a Confirm card goes into the chat as Cros's own line, so the model reads
   * what happened on the next turn exactly as if it had made the change itself.
   */
  const settleProposal = useCallback(
    (lineId: string, reply: Pick<ChatLine, 'text' | 'jobCases'>): string => {
      const id = `a-${idSeq()}`;
      setLines((prev) => [
        ...prev.map((l) => (l.id === lineId ? { ...l, proposal: null } : l)),
        { id, role: 'assistant', ...reply },
      ]);
      return id;
    },
    [],
  );

  const confirmProposal = useCallback(
    async (lineId: string, proposal: GiiProposal, byVoice = false) => {
      if (confirmingLineId) return;
      setConfirmingLineId(lineId);
      try {
        const photos = photosForProposalCard(lines, proposal.lines);
        const result = await confirmGiiProposal(proposal.token, byVoice, photos);
        const replyId = settleProposal(lineId, { text: result.message, jobCases: result.jobCases });
        if (answeringVoiceRef.current && !speechMutedRef.current) speakGii(result.spoken, resumeHandsFree);
        if (result.done) void refreshPortfolio();
        if (result.handoffThreadId) {
          setHandoffAnchorId(replyId);
          teamChat.adopt(result.handoffThreadId);
        }
      } catch {
        settleProposal(lineId, { text: GII_PROPOSAL_COPY.UNREACHABLE });
        if (answeringVoiceRef.current && !speechMutedRef.current) speakGii(GII_PROPOSAL_COPY.UNREACHABLE, resumeHandsFree);
      } finally {
        setConfirmingLineId(null);
      }
    },
    [confirmingLineId, lines, refreshPortfolio, resumeHandsFree, settleProposal, teamChat],
  );

  const cancelProposal = useCallback(
    (lineId: string) => settleProposal(lineId, { text: GII_PROPOSAL_COPY.CANCELLED }),
    [settleProposal],
  );

  // Launch prompt from property hub / phone book — runs once when Gii opens.
  useEffect(() => {
    if (
      !open ||
      data.loading ||
      !effectiveLaunch.initialPrompt ||
      initialPromptHandledRef.current
    ) {
      return;
    }
    initialPromptHandledRef.current = true;
    const prompt = effectiveLaunch.initialPrompt;
    if (!scope?.initialPrompt) clearGiiLaunch();
    void runQuery(prompt);
  }, [
    clearGiiLaunch,
    data.loading,
    effectiveLaunch.initialPrompt,
    open,
    runQuery,
    scope?.initialPrompt,
  ]);

  // A shell launch's prompt is cleared once sent, so the next launch (another Ask on a
  // notification or a highlight) must be allowed to send its own.
  useEffect(() => {
    if (!giiLaunch?.initialPrompt && !scope?.initialPrompt) initialPromptHandledRef.current = false;
  }, [giiLaunch?.initialPrompt, scope?.initialPrompt]);

  useEffect(() => {
    if (!open) {
      initialPromptHandledRef.current = false;
    }
  }, [open]);

  const refreshCrosHistory = useCallback(() => {
    listGiiConversations()
      .then(setCrosHistory)
      .catch((err: unknown) => console.warn('[cros] chats could not be loaded', err));
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    setCrosHistory([]);
    refreshCrosHistory();
  }, [refreshCrosHistory, user?.id]);

  useEffect(() => {
    if (hasCrosTabs && crosView === 'history') refreshCrosHistory();
  }, [crosView, hasCrosTabs, refreshCrosHistory]);

  // Save the chat after every settled turn, so it can be reopened on any device; a chat on a
  // record's screen, carried there or started there, is in past chats too.
  useEffect(() => {
    if ((!hasCrosTabs && !carried) || !user?.id) return;
    const input = giiConversationSaveInput(lines);
    if (!input || input.key === crosSavedKeyRef.current) return;
    if (!crosHistoryIdRef.current) crosHistoryIdRef.current = randomUuid();
    const chatId = crosHistoryIdRef.current;
    crosSavedKeyRef.current = input.key;
    saveGiiConversation(chatId, { title: input.title, messages: input.messages })
      .then((summary) => {
        setCrosHistory((prev) => [summary, ...prev.filter((item) => item.id !== summary.id)]);
      })
      .catch(() => {
        if (crosSavedKeyRef.current === input.key) crosSavedKeyRef.current = null;
        toast.error(GII_CONVERSATION_COPY.SAVE_FAILED, { id: GII_CONVERSATION_SAVE_TOAST_ID });
      });
  }, [carried, hasCrosTabs, lines, user?.id]);

  /** Leaving the team's chat for another: keep it so the team button can bring it back. */
  const leaveTeamChat = () => {
    if (teamChatOnScreen) {
      teamChatStashRef.current = {
        lines,
        historyId: crosHistoryIdRef.current,
        savedKey: crosSavedKeyRef.current,
        anchorId: handoffAnchorId,
      };
    }
    setTeamChatInView(false);
    setHandoffAnchorId(null);
  };

  const openCrosHistory = async (entry: GiiConversationSummary) => {
    try {
      const chat = await getGiiConversation(entry.id);
      const opened = giiConversationLines(chat.id, chat.messages);
      leaveTeamChat();
      crosHistoryIdRef.current = chat.id;
      crosSavedKeyRef.current = giiConversationSaveInput(opened)?.key ?? null;
      lastTurnScreenPropertyIdRef.current = null;
      setLines(opened);
      // The past chat the team holds is still theirs; its thread follows at the end.
      if (teamChat.held && teamChatStashRef.current?.historyId === chat.id) setTeamChatInView(true);
      setCrosView('chat');
    } catch {
      toast.error(GII_CONVERSATION_COPY.OPEN_FAILED);
    }
  };

  const deleteCrosHistory = async (entry: GiiConversationSummary) => {
    try {
      await deleteGiiConversation(entry.id);
      setCrosHistory((prev) => prev.filter((item) => item.id !== entry.id));
      if (crosHistoryIdRef.current === entry.id) {
        crosHistoryIdRef.current = null;
        crosSavedKeyRef.current = null;
      }
    } catch {
      toast.error(GII_CONVERSATION_COPY.DELETE_FAILED);
    }
  };

  const startCrosChat = () => {
    leaveTeamChat();
    briefingContextRef.current = null;
    // A new chat starts clean: no property or move-out date left by the last chat's answer.
    contextRef.current = null;
    crosHistoryIdRef.current = null;
    crosSavedKeyRef.current = null;
    setLines([]);
    lastTurnScreenPropertyIdRef.current = null;
    setCrosView('chat');
  };

  /** Back after Open: the chat goes with the agent to the screen Open left, as Open brought it here. */
  const goBackWithChat = () => {
    if (!carriedFromPath) return;
    carriedChatStore().current = {
      fromPath: pathnameRef.current,
      toPath: null,
      at: Date.now(),
      lines: linesRef.current,
      earlierSummary: earlierSummaryRef.current,
      historyId: crosHistoryIdRef.current,
      savedKey: crosSavedKeyRef.current,
    };
    router.push(carriedFromPath);
  };

  /** The agent ends the chat with the team from its card; Cros answers the next message. */
  const endTeamChat = () => {
    teamChat.close().catch((err: unknown) => {
      console.warn('[cros] team chat could not be ended', err);
      toast.error(GII_HANDOFF_COPY.END_FAILED);
    });
  };

  /** Talk to the CROSSUB team: back to the chat a person holds, or ask Cros to hand this one over. */
  const talkToTeam = () => {
    if (teamChat.held) {
      if (!teamChatInView) {
        const stash = teamChatStashRef.current;
        if (stash) {
          crosHistoryIdRef.current = stash.historyId;
          crosSavedKeyRef.current = stash.savedKey;
          setLines(stash.lines);
          setHandoffAnchorId(stash.anchorId);
        }
        setTeamChatInView(true);
      }
      setCrosView('chat');
      window.requestAnimationFrame(() => scrollChatToBottom('smooth'));
      return;
    }
    void runQuery(GII_HANDOFF_COPY.ASK_FOR_TEAM_ANY);
  };

  /** "What needs me today?" with the briefing card's own rows, so the answer matches the card. */
  const askWhatNeedsMeToday = () => {
    briefingContextRef.current = serverBriefing
      ? briefingContextForCros(serverBriefing, briefingTasks, new Date())
      : null;
    void runQuery(CROS_TODAY_QUESTION.TEXT);
  };

  /** Ask Cros about a server briefing item, scoped to its property when it has one. */
  const askAboutBriefingItem = (item: GiiServerBriefingItem) => {
    if (item.propertyId) {
      const itemProperty =
        data.properties.find((p) => p.id === item.propertyId) ??
        data.archivedProperties.find((p) => p.id === item.propertyId) ??
        null;
      const address = item.propertyAddress ?? undefined;
      contextRef.current = { propertyId: item.propertyId, propertyLabel: address };
      propertyContextRef.current = itemProperty ? buildGiiPropertyContext({ property: itemProperty, address }) : null;
    }
    void runQuery(briefingItemQuestion(item));
  };

  /** Ask Cros about a task from the Tasks page, scoped to its property. */
  const askAboutTask = (row: TaskListV2Row) => {
    contextRef.current = { propertyId: row.propertyId, propertyLabel: row.propertyAddress };
    propertyContextRef.current = buildGiiPropertyContext({ property: row.property, address: row.propertyAddress });
    void runQuery(`Give me an update on ${row.task.title} (${briefingTaskDetailForCros(row, new Date())}).`);
  };

  const askAboutRow = (row: PropertyNeedAction) => {
    const rowProperty =
      data.properties.find((p) => p.id === row.propertyId) ??
      data.archivedProperties.find((p) => p.id === row.propertyId) ??
      null;

    contextRef.current = { propertyId: row.propertyId, propertyLabel: row.propertyAddress };
    propertyContextRef.current = rowProperty
      ? buildGiiPropertyContext({ property: rowProperty, address: row.propertyAddress })
      : [
          `Property id: ${row.propertyId}`,
          `Property address: ${row.propertyAddress}`,
          '',
          'The agent selected this listing. Answer about this property directly — do not ask them to repeat the address.',
        ].join('\n');

    void runQuery(`Give me an update on ${row.propertyAddress} — ${row.label}.`);
  };

  const openNeedAction = (row: PropertyNeedAction) => {
    const job = needActionToJobRow(row, portfolioData);
    if (job) {
      openJob(job);
      return;
    }
    router.push(row.href);
    onClose?.();
  };

  /**
   * A dictated "yes" or "no" while a Confirm card waits answers the card (Jarvis 4.3). A card
   * that moves money or is a legal step is never confirmed by voice; Cros says it needs a tap.
   * Returns false when the words were not an answer, so they go to Cros as a new request.
   */
  const answerCardByVoice = (text: string): boolean => {
    const card = [...lines].reverse().find((l) => l.proposal);
    const answer = card?.proposal ? giiVoiceAnswer(text) : null;
    if (!card?.proposal || !answer) return false;
    setQuery('');
    const say = (words: string) => {
      if (!speechMutedRef.current) speakGii(words, resumeHandsFree);
    };
    if (answer === GII_VOICE_ANSWER.NO) {
      cancelProposal(card.id);
      say(GII_PROPOSAL_COPY.CANCELLED);
      return true;
    }
    if (card.proposal.confirmBy !== GII_CONFIRM_BY.VOICE) {
      toast.message(GII_VOICE_CONFIRM_COPY.SCREEN_ONLY);
      say(GII_VOICE_CONFIRM_COPY.SCREEN_ONLY);
      return true;
    }
    answeringVoiceRef.current = true;
    void confirmProposal(card.id, card.proposal, true);
    return true;
  };

  /**
   * Tap to start, tap again to send. The session also ends itself on a short run of silence,
   * so a mic left listening closes on its own.
   */
  const toggleVoice = () => {
    const active = voiceCaptureRef.current;
    if (active) {
      // Already settling — the second tap has nothing left to stop.
      active.stop();
      return;
    }
    startListening();
  };

  const endHandsFree = (sayBye: boolean) => {
    handsFreeRef.current = false;
    setHandsFree(false);
    voiceCaptureRef.current?.abort();
    if (sayBye && !speechMutedRef.current) speakGii(GII_HANDS_FREE_COPY.ENDED);
    else stopGiiSpeech();
  };

  /** Hands free on: Cros answers aloud and listens again after each answer. A tap starts it. */
  const toggleHandsFree = () => {
    if (handsFreeRef.current) {
      endHandsFree(false);
      return;
    }
    if (!giiSpeechSupported()) {
      toast.error(GII_HANDS_FREE_COPY.NO_SPEECH);
      return;
    }
    setSpeechMuted(false);
    handsFreeRef.current = true;
    setHandsFree(true);
    toast.message(GII_HANDS_FREE_COPY.STARTED);
    if (!voiceCaptureRef.current) startListening();
  };

  const startListening = () => {
    // Cros stops talking when the agent starts, and the tap lets Safari speak the answer.
    stopGiiSpeech();
    primeGiiSpeech();
    const capture = startGiiVoiceCapture({
      onListening: () => setVoicePhase(VOICE_PHASE.LISTENING),
      onWrapping: () => {
        setVoicePhase(VOICE_PHASE.WRAPPING);
        setVoiceLevel(null);
      },
      onIdle: () => {
        voiceCaptureRef.current = null;
        setVoicePhase(VOICE_PHASE.IDLE);
        setVoiceLevel(null);
      },
      onLevel: setVoiceLevel,
      onTranscript: (text) => setQuery(text),
      onComplete: (text) => {
        voiceCaptureRef.current = null;
        setVoicePhase(VOICE_PHASE.IDLE);
        setVoiceLevel(null);
        if (handsFreeRef.current && giiHandsFreeEnds(text)) {
          setQuery('');
          endHandsFree(true);
          return;
        }
        // A CROSSUB person holding the chat answers in writing, so hands free ends there.
        if (handsFreeRef.current && teamChatOnScreen) endHandsFree(false);
        if (answerCardByVoice(text)) return;
        askedByVoiceRef.current = true;
        void submitQuery(text);
      },
      onError: (message) => {
        voiceCaptureRef.current = null;
        setVoicePhase(VOICE_PHASE.IDLE);
        setVoiceLevel(null);
        if (handsFreeRef.current) {
          endHandsFree(false);
          // Going quiet is how a hands free chat usually ends; it is not a fault.
          if (message === VOICE_ERROR.NO_SPEECH || message === VOICE_ERROR.TOO_SHORT) {
            toast.message(GII_HANDS_FREE_COPY.QUIET);
            return;
          }
        }
        toast.error(message);
      },
    });
    if (capture) voiceCaptureRef.current = capture;
  };
  listenAgainRef.current = startListening;

  useEffect(
    () => () => {
      voiceCaptureRef.current?.abort();
      stopGiiSpeech();
    },
    [],
  );

  useEffect(() => {
    setSpeechAvailable(giiSpeechSupported());
    setSpeechMuted(readGiiSpeechMuted());
  }, []);

  useEffect(() => {
    if (open) return;
    handsFreeRef.current = false;
    setHandsFree(false);
    stopGiiSpeech();
  }, [open]);

  const toggleSpeechMuted = () => {
    const muted = !speechMuted;
    setSpeechMuted(muted);
    writeGiiSpeechMuted(muted);
    if (muted && handsFreeRef.current) endHandsFree(false);
    else if (muted) stopGiiSpeech();
    toast.message(muted ? GII_SPEECH_COPY.MUTED_TOAST : GII_SPEECH_COPY.UNMUTED_TOAST);
  };

  // Ask once, while the panel opens, which transcriber this environment has — by the time the
  // agent reaches the mic the answer is in, so the first press records the right way.
  useEffect(() => {
    if (open) primeGiiVoiceStatus();
  }, [open]);

  if (!open) return null;

  if (isModal && !expanded) {
    return (
      <PortfolioCaseDialogHost job={selectedJob} onClose={closeJob} onOpenJob={openJob} />
    );
  }

  if (isMessageDock) {
    const scrollContent = (
      <>
        {children}
        {(lines.length > 0 || (!hasUserMessages && !data.loading)) && (
          <div className="mt-4 space-y-3">
            {!hasUserMessages && !data.loading ? (
              <GiiChatGreeting text={greetingText} />
            ) : null}
            {lines.map((line) => (
              <div key={line.id} className="space-y-2">
                <GiiChatLine role={line.role} text={line.text} pending={line.pending} />
                {line.assessment ? <GiiAssessmentCard assessment={line.assessment} /> : null}
                {line.jobCases?.length ? (
                  <GiiJobCaseButtons cases={line.jobCases} onOpen={openJobCaseLink} />
                ) : null}
                {line.proposal ? (
                  <GiiProposalCard
                    proposal={line.proposal}
                    busy={confirmingLineId === line.id}
                    onConfirm={() => void confirmProposal(line.id, line.proposal!)}
                    onCancel={() => cancelProposal(line.id)}
                  />
                ) : null}
                {teamChatInView && teamChat.handoff && line.id === teamChatAnchorId ? (
                  <GiiHandoffThread handoff={teamChat.handoff} onClose={endTeamChat} closing={teamChat.closing} />
                ) : null}
              </div>
            ))}
            {teamChatInView && teamChat.handoff && !teamChatAnchorId ? <GiiHandoffThread handoff={teamChat.handoff} onClose={endTeamChat} closing={teamChat.closing} /> : null}
            <div ref={endRef} aria-hidden className="h-px w-full shrink-0" />
          </div>
        )}
      </>
    );

    const dockTabActiveClass = 'bg-background text-foreground shadow-sm';
    const dockTabTrackClass = 'bg-secondary/60';

    const dockShell = (
      <>
          {replyEnabled ? (
            isV2 ? (
              <div className="border-border/50 -mx-4 mb-3 flex border-b px-4">
                <button
                  type="button"
                  onClick={() => setDockTab('gii')}
                  className={cn(
                    'text-muted-foreground hover:text-foreground flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition',
                    dockTab === 'gii' && 'text-foreground border-primary -mb-px border-b-2',
                  )}
                >
                  <CrosAssistantLogo size="sm" />
                  {CROS_ASSISTANT_NAME}
                </button>
                <button
                  type="button"
                  onClick={() => setDockTab('reply')}
                  className={cn(
                    'text-muted-foreground hover:text-foreground flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition',
                    dockTab === 'reply' && 'text-foreground border-primary -mb-px border-b-2',
                  )}
                >
                  <Send className="size-3.5" />
                  Reply
                </button>
              </div>
            ) : (
            <div className={cn('mb-2 flex gap-1 rounded-lg p-0.5', dockTabTrackClass)}>
              <button
                type="button"
                onClick={() => setDockTab('gii')}
                className={cn(
                  'flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition',
                  dockTab === 'gii'
                    ? dockTabActiveClass
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <CrosAssistantLogo size="sm" />
                {CROS_ASSISTANT_NAME}
              </button>
              <button
                type="button"
                onClick={() => setDockTab('reply')}
                className={cn(
                  'flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition',
                  dockTab === 'reply'
                    ? dockTabActiveClass
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Send className="size-3.5" />
                Reply
              </button>
            </div>
            )
          ) : null}

          {dockTab === 'gii' || !replyEnabled ? (
            <>
              {!sending && !hasUserMessages ? (
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {suggestedPrompts.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => void runQuery(item.prompt)}
                      className="rounded-full border border-border/80 bg-secondary/50 px-2.5 py-1 text-[11px] font-medium transition hover:border-primary/30 hover:bg-primary/5"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              ) : null}
              <div
                className="relative"
                onDragEnter={(e) => {
                  e.preventDefault();
                  if (!sending && !voiceActive) setComposerDragActive(true);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!sending && !voiceActive) setComposerDragActive(true);
                }}
                onDragLeave={(e) => {
                  if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                  setComposerDragActive(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setComposerDragActive(false);
                  if (sending || voiceActive) return;
                  addAttachmentFiles([...(e.dataTransfer.files ?? [])]);
                }}
              >
                <GiiComposerDropOverlay active={composerDragActive} />
                <div className="flex items-end gap-2">
                  <Textarea
                    ref={composerRef}
                    inputKind="ai_instruction"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        void submitQuery(query);
                      }
                    }}
                    placeholder={
                      teamChatOnScreen
                        ? GII_HANDOFF_COPY.PLACEHOLDER(teamChatOnScreen.staffName)
                        : `Ask ${CROS_ASSISTANT_NAME} about this message…`
                    }
                    rows={2}
                    className={cn(
                      'min-h-14 max-h-28 min-w-0 flex-1 resize-none overflow-y-auto px-3 py-2.5 text-sm leading-relaxed shadow-none',
                      isV2
                        ? 'border-border/50 rounded-xl border bg-transparent'
                        : 'rounded-2xl border-border/80 bg-secondary/40',
                    )}
                    disabled={sending || voiceActive}
                  />
                  <div className="mb-0.5 flex shrink-0 flex-col items-center gap-1.5">
                    <GiiAttachButton
                      onPick={addAttachmentFiles}
                      disabled={
                        sending || voiceActive || pendingAttachments.length >= GII_MAX_ATTACHMENTS
                      }
                      className="size-8"
                    />
                    {query.trim() || pendingAttachments.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => void submitQuery(query)}
                        disabled={sending}
                        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition active:scale-95 disabled:opacity-50"
                        aria-label={`Ask ${CROS_ASSISTANT_NAME}`}
                      >
                        <Send className="size-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={toggleVoice}
                        disabled={wrappingUp}
                        className={cn(
                          'flex size-10 shrink-0 touch-none items-center justify-center rounded-full text-white shadow-md transition active:scale-95',
                          // Red means "the mic is open" and nothing else. Holding it through
                          // transcription reads as still recording, so the wait looks like
                          // the app ignoring you rather than working.
                          listening && 'bg-rose-500',
                          wrappingUp && 'bg-slate-400',
                          // Solid colours: the v2 look strips gradient classes, which left the white mic
                          // on nothing (looking switched off), and `cn` drops a colour paired with one.
                          !voiceActive && 'bg-primary',
                        )}
                        aria-label={
                          wrappingUp
                            ? VOICE_BUTTON_ARIA_LABEL.WRAPPING
                            : listening
                              ? VOICE_BUTTON_ARIA_LABEL.ACTIVE
                              : VOICE_BUTTON_ARIA_LABEL.IDLE
                        }
                        aria-pressed={listening}
                      >
                        {voiceActive ? <VoiceWave settling={wrappingUp} level={voiceLevel} /> : <Mic className="size-4" />}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : messageReply ? (
            <div className="space-y-2">
              <MessageCompose
                value={messageReply.value}
                onChange={messageReply.onChange}
                onSubmit={messageReply.onSend}
                placeholder={messageReply.placeholder ?? 'Reply via app…'}
                tenantName={messageReply.tenantName}
                rows={2}
                variant={isV2 ? 'v2' : 'default'}
              />
              <button
                type="button"
                className={cn(
                  'bg-primary text-primary-foreground flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold shadow-sm disabled:opacity-50',
                  isV2 && 'disabled:bg-primary/40',
                )}
                disabled={!messageReply.value.trim()}
                onClick={messageReply.onSend}
              >
                <Send className="size-4" />
                Send
              </button>
            </div>
          ) : null}
      </>
    );

    const dockClassName = cn(
      'z-10 w-full shrink-0 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]',
      isV2
        ? 'border-border/50 bg-transparent'
        : 'border-border bg-background/95 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] backdrop-blur supports-[backdrop-filter]:bg-background/90',
      isPanelDock
        ? undefined
        : cn(
            'fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-1/2 max-w-lg -translate-x-1/2',
            'lg:sticky lg:bottom-0 lg:left-0 lg:max-w-none lg:translate-x-0 lg:shadow-none',
          ),
    );

    return (
      <>
        {isPanelDock ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="scrollbar-subtle min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4">
              {scrollContent}
            </div>
            <div className={cn(dockClassName, isV2 && 'relative shrink-0')}>{dockShell}</div>
          </div>
        ) : (
          <>
            <div className="pb-[calc(12rem+env(safe-area-inset-bottom))] lg:pb-4">
              {scrollContent}
            </div>
            <div className={dockClassName}>{dockShell}</div>
          </>
        )}
        <PortfolioCaseDialogHost job={selectedJob} onClose={closeJob} onOpenJob={openJob} />
      </>
    );
  }

  const shell = (
    <div
      className={cn(
        'flex flex-col',
        isPortfolioCros && 'bg-[#f7faf9]',
        isFrostedV2Panel && 'v2-frosted-surface border-0 shadow-none',
        !isPortfolioCros && !isFrostedV2Panel && 'bg-white dark:bg-card',
        workspace && 'h-full w-full bg-[#f7faf9] px-[max(1.5rem,calc((100%-930px)/2))]',
        isEmbedded
          ? 'w-full'
          : isPanel
            ? 'h-full max-h-full min-h-0 w-full overflow-hidden'
            : cn(
                'flex w-full max-w-lg flex-col border shadow-2xl',
                'max-lg:h-full max-lg:min-h-0 max-lg:overflow-hidden max-lg:rounded-t-3xl max-lg:border-b-0',
                'lg:h-[min(92vh,680px)] lg:min-h-0 lg:overflow-hidden lg:rounded-3xl',
                'rounded-t-3xl sm:rounded-3xl',
              ),
      )}
    >
      <div
        className={cn(
          'flex shrink-0 items-center justify-between border-b px-4 py-3',
          (isFrostedV2Panel || isPortfolioCros) && 'border-[#ccece3]',
          isEmbedded && 'py-2.5',
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          {carriedFromPath ? (
            <button
              type="button"
              onClick={goBackWithChat}
              className="text-muted-foreground hover:bg-secondary hover:text-primary -ml-2 flex size-10 shrink-0 items-center justify-center rounded-lg"
              aria-label={GII_CARRIED_CHAT_COPY.BACK}
              title={GII_CARRIED_CHAT_COPY.BACK}
            >
              <ArrowLeft className="size-5" />
            </button>
          ) : null}
          <CrosAssistantLogoBadge size="xl" />
          <div className="min-w-0">
            <p className="text-sm font-bold">
              {isPanel && isV2 ? `${CROS_ASSISTANT_NAME} Assistant` : CROS_ASSISTANT_NAME}
            </p>
            <p className="text-muted-foreground truncate text-[11px]">
              {messageScoped
                ? 'Message assistant · context loaded'
                : isPanel && isV2
                  ? 'Ready to help'
                  : isEmbedded || isPanel
                    ? roleCopy.headerRole
                    : scopedAddress
                      ? `${roleCopy.headerScopedRole} · ${scopedAddress}`
                      : `${roleCopy.headerRole} · ${multilingualHint()}`}
            </p>
          </div>
        </div>
        {onToggleWorkspace || onClose || speechAvailable ? (
          <div className="flex shrink-0 items-center">
            {speechAvailable ? (
              <button
                type="button"
                onClick={toggleHandsFree}
                className={cn(
                  'mr-1 inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold',
                  handsFree
                    ? 'border-primary bg-primary/10 text-primary animate-voice-pulse-ring'
                    : 'border-primary/30 text-primary hover:bg-primary/10',
                )}
                aria-label={handsFree ? GII_HANDS_FREE_COPY.STOP : GII_HANDS_FREE_COPY.START}
                aria-pressed={handsFree}
                title={handsFree ? GII_HANDS_FREE_COPY.STOP : GII_HANDS_FREE_COPY.START}
              >
                <Headphones className="size-3.5" />
                {handsFree ? GII_HANDS_FREE_COPY.BUTTON_ACTIVE : GII_HANDS_FREE_COPY.BUTTON}
              </button>
            ) : null}
            {speechAvailable ? (
              <button
                type="button"
                onClick={toggleSpeechMuted}
                className="text-muted-foreground hover:bg-secondary hover:text-primary flex size-10 items-center justify-center rounded-lg"
                aria-label={speechMuted ? GII_SPEECH_COPY.UNMUTE : GII_SPEECH_COPY.MUTE}
                aria-pressed={speechMuted}
                title={speechMuted ? GII_SPEECH_COPY.UNMUTE : GII_SPEECH_COPY.MUTE}
              >
                {speechMuted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
              </button>
            ) : null}
            {onToggleWorkspace ? (
              <button
                type="button"
                onClick={onToggleWorkspace}
                className="text-muted-foreground hover:bg-secondary hover:text-primary flex size-10 items-center justify-center rounded-lg"
                aria-label={workspace ? 'Exit full screen' : 'Expand workspace'}
                title={workspace ? 'Exit full screen' : 'Expand workspace'}
              >
                {workspace ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
              </button>
            ) : null}
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="text-muted-foreground hover:bg-secondary flex size-10 items-center justify-center rounded-lg"
                aria-label={`Close ${CROS_ASSISTANT_NAME}`}
              >
                <X className="size-5" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {hasCrosTabs ? (
        <CrosPortfolioTabs
          view={crosView}
          onView={setCrosView}
          todayCount={crosToday.total}
          teamChatHolder={teamChat.held ? { name: teamChat.held.staffName } : null}
          onTeam={talkToTeam}
        />
      ) : null}
        <>
      {scopedAddress && !isEmbedded && !crosListView ? (
        <div className="border-border/40 border-b px-4 py-2">
          <div
            className={cn(
              'flex items-center gap-2 rounded-xl border px-3 py-2',
              isFrostedV2Panel
                ? 'v2-frosted-surface border-primary/20'
                : 'border-primary/15 bg-primary/5',
            )}
          >
            <Building2 className="text-primary size-4 shrink-0" />
            <p className="min-w-0 truncate text-xs font-medium">{scopedAddress}</p>
          </div>
        </div>
      ) : null}

      <div
        ref={scrollContainerRef}
        className={cn(
          'px-4 py-3',
          usePageScroll ? undefined : 'scrollbar-subtle min-h-0 flex-1 overflow-y-auto overscroll-contain',
        )}
      >
        <div
          key={hasCrosTabs ? crosView : 'assistant'}
          className={cn('space-y-3', hasCrosTabs && 'cros-panel-view-in')}
        >
        {crosListView ? (
          <CrosPortfolioBody
            view={crosView}
            wide={workspace}
            briefing={
              serverBriefing ? (
                <div className="space-y-2">
                  <GiiChatGreeting
                    text={serverBriefingGreeting(serverBriefing, new Date(), user?.firstName, briefingTasks.length)}
                  />
                  <GiiServerBriefingCard
                    briefing={serverBriefing}
                    tasks={briefingTasks}
                    onAskTask={askAboutTask}
                    onOpenTask={(row) => router.push(row.href)}
                    title={CROS_TODAY_LIST_TITLE}
                    fullWidth
                    onNavigate={onClose}
                    onAsk={askAboutBriefingItem}
                    onOpen={(link) => void openJobCaseLink(link)}
                  />
                </div>
              ) : null
            }
            onAsk={(prompt) => void runQuery(prompt)}
            onAskToday={askWhatNeedsMeToday}
            history={crosHistory}
            onOpenHistory={(entry) => void openCrosHistory(entry)}
            onDeleteHistory={(entry) => void deleteCrosHistory(entry)}
            onNewChat={startCrosChat}
          />
        ) : null}

        {!isPortfolioCros && !crosListView && !data.loading && !effectiveLaunch.initialPrompt ? (
          <div className="space-y-2">
            {!hasUserMessages ? (
              <GiiChatGreeting text={greetingText} />
            ) : null}
            {!messageScoped && scopedProperty ? (
              propertyJobs.length > 0 ? (
                <GiiPropertyJobsCard jobs={propertyJobs} onOpen={openPropertyJob} />
              ) : null
            ) : !messageScoped && serverBriefing ? (
              <GiiServerBriefingCard
                briefing={serverBriefing}
                tasks={briefingTasks}
                onAskTask={askAboutTask}
                onOpenTask={(row) => router.push(row.href)}
                title={briefingTitle}
                onNavigate={onClose}
                onAsk={askAboutBriefingItem}
                onOpen={(link) => void openJobCaseLink(link)}
              />
            ) : !messageScoped && !liveBriefing.isEmpty ? (
              <GiiBriefingCard
                briefing={liveBriefing}
                title={briefingTitle}
                onNavigate={onClose}
                onAsk={askAboutRow}
                onOpen={openNeedAction}
              />
            ) : null}
          </div>
        ) : null}

        {lines.length === 0 && data.loading && !crosListView ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <CrosAssistantLogoBadge size="2xl" className="mb-4" />
            <p className="text-sm font-semibold">{roleCopy.askTitle}</p>
            <p className="text-muted-foreground mt-1.5 max-w-[260px] text-xs leading-relaxed">
              {scopedProperty
                ? 'Jobs in progress appear above. Tap any to open, or ask me about this property.'
                : multilingualHint()}
            </p>
          </div>
        ) : null}

        {lines.length === 0 &&
        !data.loading &&
        briefingIsEmpty &&
        !effectiveLaunch.initialPrompt &&
        !messageScoped &&
        !isPortfolioCros &&
        !crosListView ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <p className="text-muted-foreground max-w-[260px] text-xs leading-relaxed">
              {scopedProperty
                ? `Ask ${CROS_ASSISTANT_NAME} to create a job or check this property.`
                : multilingualHint()}
            </p>
          </div>
        ) : null}

        {isPortfolioCros && crosView === 'chat' && lines.length === 0 && !sending && !data.loading ? (
          <div className="space-y-3">
            <GiiChatGreeting text={CROS_CHAT_EMPTY_LEAD} />
            <div className="flex flex-col items-start gap-2">
              <button type="button" onClick={askWhatNeedsMeToday} className={CHAT_STARTER_CLASS}>
                {CROS_TODAY_QUESTION.LABEL} <span className="text-[#00bd85]">↗</span>
              </button>
              {CROS_CHAT_STARTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void runQuery(item.prompt)}
                  className={CHAT_STARTER_CLASS}
                >
                  {item.label} <span className="text-[#00bd85]">↗</span>
                </button>
              ))}
              <button type="button" onClick={talkToTeam} className={CHAT_STARTER_CLASS}>
                {GII_HANDOFF_COPY.TALK_TO_TEAM} <span className="text-[#00bd85]">↗</span>
              </button>
            </div>
          </div>
        ) : null}

        {!crosListView && lines.map((line) => (
          <div key={line.id} className="space-y-2">
            <GiiChatLine
              role={line.role}
              text={line.text}
              pending={line.pending}
              attachments={line.attachments}
            />

            {line.assessment ? <GiiAssessmentCard assessment={line.assessment} /> : null}

            {line.jobCases?.length ? (
              <GiiJobCaseButtons cases={line.jobCases} onOpen={openJobCaseLink} />
            ) : null}

            {line.proposal ? (
              <GiiProposalCard
                proposal={line.proposal}
                busy={confirmingLineId === line.id}
                onConfirm={() => void confirmProposal(line.id, line.proposal!)}
                onCancel={() => cancelProposal(line.id)}
              />
            ) : null}

            {line.lodgedRef ? (
              <p className="mr-auto text-xs font-medium text-primary">
                Case <span className="tabular-nums">{line.lodgedRef}</span> created
              </p>
            ) : null}

            {teamChatInView && teamChat.handoff && line.id === teamChatAnchorId ? (
              <GiiHandoffThread handoff={teamChat.handoff} onClose={endTeamChat} closing={teamChat.closing} />
            ) : null}
          </div>
        ))}
        {!crosListView && teamChatInView && teamChat.handoff && !teamChatAnchorId ? (
          <GiiHandoffThread handoff={teamChat.handoff} onClose={endTeamChat} closing={teamChat.closing} />
        ) : null}
        </div>

        <div ref={endRef} aria-hidden className="h-px w-full shrink-0" />
      </div>

      <div
        className={cn(
          'sticky bottom-0 z-10 shrink-0 border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]',
          isPortfolioCros
            ? 'border-[#ccece3] bg-[#f7faf9] shadow-none'
            : isFrostedV2Panel
              ? 'border-border/50 bg-transparent shadow-none'
              : 'bg-white shadow-[0_-4px_16px_rgba(0,0,0,0.06)] dark:bg-card',
        )}
      >
        {!isPortfolioCros && !crosListView && !sending && !hasUserMessages ? (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {suggestedPrompts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => void runQuery(item.prompt)}
                className={cn(
                  'rounded-full border border-border/80 px-2.5 py-1 text-[12px] font-medium transition hover:border-primary/30',
                  isFrostedV2Panel
                    ? 'v2-frosted-nav'
                    : 'bg-secondary/50 hover:bg-primary/5',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}
        {voiceActive ? (
          <div
            className={cn(
              'mb-2 flex items-center justify-center gap-2 text-xs font-medium transition-colors duration-300',
              wrappingUp ? 'text-muted-foreground' : 'text-red-500',
            )}
          >
            <span className="relative flex size-2">
              {listening ? (
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-60" />
              ) : null}
              <span
                className={cn(
                  'relative inline-flex size-2 rounded-full transition-colors duration-300',
                  wrappingUp ? 'bg-muted-foreground' : 'bg-red-500',
                )}
              />
            </span>
            {listening ? VOICE_STATUS_LABEL.LISTENING : VOICE_STATUS_LABEL.WRAPPING}
          </div>
        ) : null}
        <div
          className="relative"
          onDragEnter={(e) => {
            e.preventDefault();
            if (!sending && !voiceActive) setComposerDragActive(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!sending && !voiceActive) setComposerDragActive(true);
          }}
          onDragLeave={(e) => {
            if (e.currentTarget.contains(e.relatedTarget as Node)) return;
            setComposerDragActive(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setComposerDragActive(false);
            if (sending || voiceActive) return;
            addAttachmentFiles([...(e.dataTransfer.files ?? [])]);
          }}
        >
          <GiiComposerDropOverlay active={composerDragActive} />
          <GiiAttachmentPreviewRow
            attachments={pendingAttachments}
            onRemove={removePendingAttachment}
            disabled={sending || voiceActive}
          />
          <div className="flex items-end gap-2">
            <Textarea
              ref={composerRef}
              inputKind="ai_instruction"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void submitQuery(query);
                }
              }}
              placeholder={
                teamChatOnScreen
                  ? GII_HANDOFF_COPY.PLACEHOLDER(teamChatOnScreen.staffName)
                  : scopedProperty
                    ? `Ask ${CROS_ASSISTANT_NAME} to create a job or check this property…`
                    : `Ask ${CROS_ASSISTANT_NAME} anything…`
              }
              rows={isEmbedded ? 3 : 2}
              className={cn(
                // 16px on a phone: iOS Safari zooms the page into a smaller field and stays zoomed.
                'min-w-0 flex-1 resize-none overflow-y-auto rounded-2xl border-border/80 px-4 py-3 text-base leading-relaxed shadow-none sm:text-sm',
                isFrostedV2Panel ? 'v2-frosted-surface' : 'bg-secondary/40',
                isEmbedded
                  ? 'min-h-16 max-h-[160px]'
                  : // A phone keeps the panel for Cros's list: two lines there, the old height from sm up.
                    'max-h-[160px] sm:min-h-24 sm:max-h-[220px]',
              )}
              autoFocus={isPanel}
              disabled={sending || voiceActive}
            />
            <div className="mb-0.5 flex shrink-0 flex-col items-center gap-1.5">
              <GiiAttachButton
                onPick={addAttachmentFiles}
                disabled={sending || voiceActive || teamChatOnScreen !== null || pendingAttachments.length >= GII_MAX_ATTACHMENTS}
                className="size-9"
              />
              {query.trim() || pendingAttachments.length > 0 ? (
                <button
                  type="button"
                  onClick={() => void submitQuery(query)}
                  disabled={sending}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition active:scale-95 disabled:opacity-50"
                  aria-label="Send message"
                >
                  <Send className="size-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={toggleVoice}
                  disabled={wrappingUp}
                  className={cn(
                    'flex size-11 shrink-0 touch-none items-center justify-center rounded-full text-white shadow-md',
                    'transition-all duration-300 ease-out active:scale-95',
                    // Red is "the mic is open", never "please wait" — see the compact button.
                    listening &&
                      'bg-rose-500 animate-voice-pulse-ring scale-110',
                    wrappingUp && 'bg-slate-400 scale-105',
                    !voiceActive && 'bg-primary',
                  )}
                  aria-label={
                    wrappingUp
                      ? VOICE_BUTTON_ARIA_LABEL.WRAPPING
                      : listening
                        ? VOICE_BUTTON_ARIA_LABEL.ACTIVE
                        : VOICE_BUTTON_ARIA_LABEL.IDLE
                  }
                  aria-pressed={listening}
                >
                  {voiceActive ? <VoiceWave settling={wrappingUp} level={voiceLevel} /> : <Mic className="size-5" />}
                </button>
              )}
            </div>
          </div>
        </div>
        <p className="text-muted-foreground mt-1.5 hidden text-[11px] sm:block">
          Enter to send · Shift+Enter for a new line · Attach PDFs or images
        </p>
      </div>
        </>
    </div>
  );

  if (isInline) {
    return (
      <>
        {shell}
        <PortfolioCaseDialogHost job={selectedJob} onClose={closeJob} onOpenJob={openJob} />
      </>
    );
  }

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-[95]',
          'max-lg:bg-black/40 max-lg:animate-in max-lg:fade-in-0 max-lg:duration-300',
          'lg:flex lg:items-end lg:justify-center lg:bg-black/55 lg:backdrop-blur-sm lg:overflow-hidden lg:p-4',
        )}
        onClick={isModal ? onClose : undefined}
        role={isModal ? 'presentation' : undefined}
      >
        <div
          className={cn(
            'w-full max-w-lg',
            'max-lg:fixed max-lg:inset-x-0 max-lg:mx-auto',
            'max-lg:top-[calc(var(--env-banner-height,0px)+var(--shell-header-height,3.5rem)+0.75rem)]',
            'max-lg:bottom-[calc(4.75rem+env(safe-area-inset-bottom))]',
            isModal &&
              'max-lg:animate-in max-lg:fade-in-0 max-lg:slide-in-from-bottom-6 max-lg:duration-300 max-lg:ease-out',
          )}
          onClick={(event) => event.stopPropagation()}
        >
          {shell}
        </div>
      </div>
      <PortfolioCaseDialogHost job={selectedJob} onClose={closeJob} onOpenJob={openJob} />
    </>
  );
}
