'use client';

import Image from 'next/image';

import { BackToSignInButton } from '@/components/auth/back-to-sign-in-button';
import { AGENT_GREEN } from '@/constants/auth';

export function MfaShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative flex min-h-[calc(100dvh-var(--env-banner-height,0px))] flex-col text-[#0D1836]"
      style={{
        backgroundColor: '#F6FCFC',
        backgroundImage: 'url(/login/agent-bg.svg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <header className="mx-auto flex w-full max-w-lg items-center justify-between px-5 pt-6">
        <div className="flex items-center gap-2.5">
          <Image src="/crossub-logo.png" alt="" width={36} height={36} priority className="size-9" />
          <span className="text-[16px] font-bold tracking-[0.16em]">CROSSUB</span>
        </div>
        <BackToSignInButton />
      </header>
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 py-10">
        <p className="text-center text-xs font-semibold tracking-[0.16em]" style={{ color: AGENT_GREEN }}>
          AGENT PORTAL
        </p>
        {children}
      </main>
    </div>
  );
}

export function MfaCard({ children }: { children: React.ReactNode }) {
  return (
    <section className="mt-6 rounded-[22px] bg-white p-6 shadow-[0_18px_48px_rgba(13,24,54,0.10)] sm:p-8">
      {children}
    </section>
  );
}

export function MfaPrimaryButton({
  children,
  disabled,
  onClick,
  type = 'button',
}: {
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit';
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[9px] text-sm font-semibold text-white disabled:opacity-50"
      style={{ backgroundColor: AGENT_GREEN }}
    >
      {children}
    </button>
  );
}
