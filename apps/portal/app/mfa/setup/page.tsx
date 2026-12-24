'use client';

import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { AuthenticatorQr } from '@/components/auth/authenticator-qr';
import { isCompleteAuthenticatorCode, MfaCodeInputs } from '@/components/auth/mfa-code-inputs';
import { MfaCard, MfaPrimaryButton, MfaShell } from '@/components/auth/mfa-shell';
import { MfaStepper } from '@/components/auth/mfa-stepper';
import { useAuth } from '@/components/providers/auth-provider';
import { AGENT_GREEN } from '@/constants/auth';
import { ROUTES } from '@/constants/routes';
import { ApiError, api } from '@/lib/api';
import type { AuthUser } from '@/lib/auth-types';
import { postAuthDestination } from '@/lib/system-access-agreement';

type SetupStart = { secret: string; otpauthUrl: string };
type SetupStep = 1 | 2;

export default function MfaSetupPage() {
  const router = useRouter();
  const { adoptUser, user } = useAuth();
  const [setup, setSetup] = useState<SetupStart | null>(null);
  const [step, setStep] = useState<SetupStep>(1);
  const [showSetupKey, setShowSetupKey] = useState(false);
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const result = await api.post<SetupStart>('/auth/mfa/setup');
        if (!cancelled) setSetup(result);
      } catch (err) {
        if (!cancelled) {
          toast.error(err instanceof ApiError ? err.message : 'Could not start MFA setup.');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const confirm = async () => {
    setSubmitting(true);
    try {
      const result = await api.post<{ user: AuthUser; recoveryCodes: string[] }>(
        '/auth/mfa/confirm',
        { code },
      );
      adoptUser(result.user);
      setRecoveryCodes(result.recoveryCodes);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'That code is not valid.');
    } finally {
      setSubmitting(false);
    }
  };

  const finish = () => {
    if (!user) {
      router.replace(ROUTES.DASHBOARD);
      return;
    }
    router.replace(
      postAuthDestination(
        { ...user, mfaEnrollmentRequired: false, mfaChallengeRequired: false },
        ROUTES.DASHBOARD,
        ROUTES.SYSTEM_ACCESS_AGREEMENT,
        ROUTES.CHANGE_PASSWORD,
      ),
    );
  };

  return (
    <MfaShell>
      {recoveryCodes ? (
        <MfaCard>
          <h1 className="text-center text-2xl font-semibold tracking-tight">
            Save your recovery codes
          </h1>
          <p className="mt-3 text-center text-sm leading-6 text-[#52647C]">
            Each code works once if you lose the authenticator. This is the only time they are
            shown. A system administrator has to reset MFA if these are lost as well.
          </p>
          <ul className="mt-6 grid grid-cols-2 gap-2 font-mono text-sm">
            {recoveryCodes.map((recovery) => (
              <li key={recovery} className="rounded-md bg-[#F6FCFC] px-3 py-2 text-center">
                {recovery}
              </li>
            ))}
          </ul>
          <label className="mt-5 flex items-start gap-2 text-sm text-[#52647C]">
            <input
              type="checkbox"
              checked={saved}
              onChange={(event) => setSaved(event.target.checked)}
              className="mt-1 size-4 accent-[#00bd85]"
            />
            I have saved these codes somewhere safe.
          </label>
          <div className="mt-5">
            <MfaPrimaryButton disabled={!saved} onClick={finish}>
              Continue
            </MfaPrimaryButton>
          </div>
        </MfaCard>
      ) : (
        <>
          <MfaStepper current={step} />
          <MfaCard>
            {step === 1 ? (
              <>
                <h1 className="text-center text-2xl font-semibold tracking-tight">
                  Set up two-factor authentication
                </h1>
                <p className="mt-3 text-center text-sm leading-6 text-[#52647C]">
                  Scan the code with your authenticator app.
                </p>
                <div className="mx-auto mt-6 flex size-60 items-center justify-center rounded-2xl border border-[#E4EEE9] bg-white p-3">
                  {setup?.otpauthUrl ? (
                    <AuthenticatorQr value={setup.otpauthUrl} />
                  ) : (
                    <p className="px-4 text-center text-sm text-[#52647C]">Preparing a setup key…</p>
                  )}
                </div>
                <p className="mt-5 text-center text-sm leading-6 text-[#52647C]">
                  Google Authenticator, Microsoft Authenticator, or a similar app
                </p>
                <div className="mt-5 border-t border-[#E8EEF3] pt-5 text-center">
                  <button
                    type="button"
                    onClick={() => setShowSetupKey((open) => !open)}
                    className="text-sm font-medium"
                    style={{ color: AGENT_GREEN }}
                  >
                    Can&apos;t scan? Enter setup key
                  </button>
                  {showSetupKey && setup ? (
                    <p className="mt-3 break-all font-mono text-sm text-[#0D1836]">{setup.secret}</p>
                  ) : null}
                </div>
                <div className="mt-6">
                  <MfaPrimaryButton disabled={!setup} onClick={() => setStep(2)}>
                    Continue
                  </MfaPrimaryButton>
                </div>
              </>
            ) : (
              <>
                <h1 className="text-center text-2xl font-semibold tracking-tight">
                  Verify your authenticator
                </h1>
                <p className="mt-3 text-center text-sm leading-6 text-[#52647C]">
                  Enter the 6-digit code from your authenticator app.
                </p>
                <div className="mt-6">
                  <p id="mfa-setup-code-label" className="sr-only">
                    Verification code
                  </p>
                  <MfaCodeInputs
                    id="mfa-setup-code"
                    value={code}
                    onChange={setCode}
                    disabled={submitting}
                  />
                </div>
                <form
                  className="mt-6"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!submitting && isCompleteAuthenticatorCode(code) && setup) void confirm();
                  }}
                >
                  <MfaPrimaryButton
                    type="submit"
                    disabled={submitting || !isCompleteAuthenticatorCode(code) || !setup}
                  >
                    {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
                    Confirm and enable MFA
                  </MfaPrimaryButton>
                </form>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="mt-4 w-full text-center text-sm font-medium"
                  style={{ color: AGENT_GREEN }}
                >
                  Back to setup
                </button>
              </>
            )}
          </MfaCard>
        </>
      )}
    </MfaShell>
  );
}
