'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

import { WelcomeVideoPlayer } from '@/components/agent/welcome-video-player';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { CROS_ASSISTANT_NAME } from '@/constants/cros-branding';
import { isPortalWelcomeDeferredRoute } from '@/constants/routes';
import {
  dismissPortalWelcome,
  fetchPortalWelcomeStatus,
  type AgentPortalWelcomeStatus,
} from '@/lib/crossub-api/agent-client';
import { notifyPortalWelcomeDismissed } from '@/lib/agent-page-guide-events';
import { needsPasswordChange, needsSystemAccessAgreement } from '@/lib/system-access-agreement';

export function WelcomeOnboarding() {
  const { user, status } = useAuth();
  const pathname = usePathname();
  const [welcomeStatus, setWelcomeStatus] = useState<AgentPortalWelcomeStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [dismissing, setDismissing] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);

  const deferredRoute = isPortalWelcomeDeferredRoute(pathname ?? '');
  const stillRegistering =
    !!user && (needsPasswordChange(user) || needsSystemAccessAgreement(user));

  useEffect(() => {
    if (status !== 'authed' || !user || deferredRoute || stillRegistering) {
      setWelcomeStatus(null);
      setVideoEnded(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    void fetchPortalWelcomeStatus()
      .then((result) => {
        if (!cancelled) setWelcomeStatus(result);
      })
      .catch(() => {
        if (!cancelled) setWelcomeStatus(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [status, user?.id, deferredRoute, stillRegistering]);

  const dismiss = useCallback(async () => {
    if (dismissing) return;
    setDismissing(true);
    try {
      const result = await dismissPortalWelcome();
      setWelcomeStatus(result);
      notifyPortalWelcomeDismissed();
    } catch {
      setWelcomeStatus((current) =>
        current ? { ...current, dismissed: true } : current,
      );
      notifyPortalWelcomeDismissed();
    } finally {
      setDismissing(false);
    }
  }, [dismissing]);

  useEffect(() => {
    if (!welcomeStatus?.eligible || welcomeStatus.dismissed) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Esc') {
        event.preventDefault();
        event.stopPropagation();
        void dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [dismiss, welcomeStatus?.eligible, welcomeStatus?.dismissed]);

  if (
    deferredRoute ||
    stillRegistering ||
    status !== 'authed' ||
    !user ||
    loading ||
    !welcomeStatus?.eligible ||
    welcomeStatus.dismissed
  ) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="agent-welcome-title"
    >
      {/* As wide as the screen allows while the 16:9 video, the text above and the button below still fit the height. */}
      <div
        className="relative rounded-xl border bg-card p-5 shadow-xl"
        style={{ width: 'min(100%, calc((100dvh - 15rem) * 16 / 9 + 2.5rem))' }}
      >
        <div>
          <p className="text-primary text-xs font-semibold">
            {CROS_ASSISTANT_NAME} · Welcome
          </p>
          <h2 id="agent-welcome-title" className="mt-1 text-lg font-semibold">
            Welcome to your agent portal
          </h2>
          <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
            {videoEnded
              ? 'You can replay this anytime from Support → Intro video.'
              : 'Watch this short intro, or skip and replay it later from Support → Intro video.'}
          </p>
        </div>
        <WelcomeVideoPlayer
          autoPlay
          lockUntilEnded
          className="mt-4"
          onEnded={() => setVideoEnded(true)}
        />
        <div className="mt-5">
          <Button
            className="w-full"
            variant={videoEnded ? 'default' : 'outline'}
            disabled={dismissing}
            onClick={() => void dismiss()}
          >
            {videoEnded ? 'Close' : 'Skip intro'}
          </Button>
        </div>
      </div>
    </div>
  );
}
