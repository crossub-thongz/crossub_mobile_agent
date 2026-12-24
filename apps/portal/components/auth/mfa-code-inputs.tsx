'use client';

import { useRef } from 'react';

import { MFA_AUTHENTICATOR_CODE_LENGTH } from '@/constants/auth';

export function MfaCodeInputs({
  id,
  value,
  onChange,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from(
    { length: MFA_AUTHENTICATOR_CODE_LENGTH },
    (_, index) => value[index] ?? '',
  );

  const focusAt = (index: number) => {
    const clamped = Math.max(0, Math.min(MFA_AUTHENTICATOR_CODE_LENGTH - 1, index));
    refs.current[clamped]?.focus();
    refs.current[clamped]?.select();
  };

  const writeDigits = (next: string) => {
    onChange(next.replace(/\D/g, '').slice(0, MFA_AUTHENTICATOR_CODE_LENGTH));
  };

  return (
    <div className="flex justify-center gap-2" role="group" aria-labelledby={`${id}-label`}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node;
          }}
          id={index === 0 ? id : undefined}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          autoFocus={index === 0}
          disabled={disabled}
          maxLength={MFA_AUTHENTICATOR_CODE_LENGTH}
          value={digit}
          aria-label={`Digit ${index + 1} of ${MFA_AUTHENTICATOR_CODE_LENGTH}`}
          onChange={(event) => {
            const raw = event.target.value.replace(/\D/g, '');
            if (raw.length > 1) {
              writeDigits(raw);
              focusAt(Math.min(raw.length, MFA_AUTHENTICATOR_CODE_LENGTH) - 1);
              return;
            }
            const next = digits.slice();
            next[index] = raw.slice(-1);
            writeDigits(next.join(''));
            if (raw) focusAt(index + 1);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Backspace' && !digits[index] && index > 0) {
              event.preventDefault();
              const next = digits.slice();
              next[index - 1] = '';
              writeDigits(next.join(''));
              focusAt(index - 1);
            }
            if (event.key === 'ArrowLeft') {
              event.preventDefault();
              focusAt(index - 1);
            }
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              focusAt(index + 1);
            }
          }}
          onPaste={(event) => {
            event.preventDefault();
            const pasted = event.clipboardData.getData('text');
            writeDigits(pasted);
            focusAt(Math.min(pasted.replace(/\D/g, '').length, MFA_AUTHENTICATOR_CODE_LENGTH) - 1);
          }}
          onFocus={(event) => event.target.select()}
          className="h-12 w-11 rounded-[10px] border border-[#CED9E4] bg-white text-center text-lg font-semibold text-[#0D1836] outline-none focus:border-[#00bd85] disabled:opacity-50 sm:h-14 sm:w-12"
        />
      ))}
    </div>
  );
}

export function isCompleteAuthenticatorCode(code: string): boolean {
  return code.length === MFA_AUTHENTICATOR_CODE_LENGTH && /^\d+$/.test(code);
}
