'use client';

import { EyeOff, Ghost, Mail } from 'lucide-react';
import { useLanguage } from '../language-provider';

type PrivacyPanelProps = {
  ghostMode: boolean;
  hideEmail: boolean;
  username: string;
  saving?: boolean;
  onGhostModeChange: (value: boolean) => void;
  onHideEmailChange: (value: boolean) => void;
  onUsernameChange: (value: string) => void;
  onSaveUsername: () => void;
};

export function PrivacyPanel({
  ghostMode,
  hideEmail,
  username,
  saving = false,
  onGhostModeChange,
  onHideEmailChange,
  onUsernameChange,
  onSaveUsername,
}: PrivacyPanelProps) {
  const { language } = useLanguage();
  const isEn = language === 'en';

  return (
    <section className="app-shell-card app-fade-in rounded-[24px] p-6">
      <h2 className="mb-1 text-lg font-semibold text-slate-950 dark:text-white">
        {isEn ? 'Privacy' : 'Приватность'}
      </h2>
      <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
        {isEn
          ? 'Control what other people can see about your isolated account.'
          : 'Управляйте тем, что другие видят о вашем изолированном аккаунте.'}
      </p>

      <div className="space-y-3">
        <label className="app-shell-muted flex items-center justify-between gap-4 rounded-2xl px-4 py-3">
          <div className="flex items-start gap-3">
            <Ghost className="mt-0.5 h-5 w-5 text-indigo-300" />
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {isEn ? 'Ghost mode' : 'Режим призрака'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {isEn ? 'Hide your online status from contacts.' : 'Скрыть онлайн-статус от контактов.'}
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={ghostMode}
            onChange={(e) => onGhostModeChange(e.target.checked)}
            className="app-switch"
          />
        </label>

        <label className="app-shell-muted flex items-center justify-between gap-4 rounded-2xl px-4 py-3">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-5 w-5 text-indigo-300" />
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {isEn ? 'Hide email' : 'Скрыть email'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {isEn ? 'Contacts will see your name or username only.' : 'Контакты увидят только имя или username.'}
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={hideEmail}
            onChange={(e) => onHideEmailChange(e.target.checked)}
            className="app-switch"
          />
        </label>

        <div className="app-shell-muted rounded-2xl px-4 py-3">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-slate-100">
            <EyeOff className="h-4 w-4 text-indigo-300" />
            {isEn ? 'Public username' : 'Публичный username'}
          </div>
          <div className="flex gap-2">
            <input
              value={username}
              onChange={(e) => onUsernameChange(e.target.value)}
              placeholder={isEn ? 'username' : 'username'}
              className="app-input min-w-0 flex-1 rounded-xl px-3 py-2 text-sm outline-none"
            />
            <button
              type="button"
              onClick={onSaveUsername}
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {isEn ? 'Save' : 'Сохранить'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
