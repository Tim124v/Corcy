'use client';

import { KeyRound, Lock, ShieldCheck, ShieldOff } from 'lucide-react';
import { useLanguage } from '../language-provider';

type E2EStatusBannerProps = {
  active: boolean;
  compact?: boolean;
};

export function E2EStatusBanner({ active, compact = false }: E2EStatusBannerProps) {
  const { language } = useLanguage();
  const isEn = language === 'en';

  return (
    <div
      className={`app-fade-in flex items-start gap-3 rounded-2xl border px-4 py-3 ${
        active
          ? 'border-emerald-500/25 bg-emerald-500/10'
          : 'border-amber-500/25 bg-amber-500/10'
      }`}
    >
      <div
        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
        }`}
      >
        {active ? <ShieldCheck className="h-5 w-5" /> : <ShieldOff className="h-5 w-5" />}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-slate-950 dark:text-white">
            {active
              ? isEn
                ? 'End-to-end encryption is active'
                : 'Сквозное шифрование активно'
              : isEn
                ? 'Encryption keys are locked'
                : 'Ключи шифрования закрыты'}
          </p>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
            {active ? <Lock className="h-3 w-3" /> : <KeyRound className="h-3 w-3" />}
            {active ? (isEn ? 'E2E on' : 'E2E вкл.') : isEn ? 'E2E locked' : 'E2E закрыто'}
          </span>
        </div>
        {!compact && (
          <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
            {active
              ? isEn
                ? 'Messages are encrypted on this device. The server cannot read them.'
                : 'Сообщения шифруются на этом устройстве. Сервер не может их прочитать.'
              : isEn
                ? 'Sign in again to unlock local keys and restore encrypted history.'
                : 'Войдите снова, чтобы разблокировать локальные ключи и открыть зашифрованную историю.'}
          </p>
        )}
      </div>
    </div>
  );
}
