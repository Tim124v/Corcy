'use client';

import Link from 'next/link';
import { useLanguage } from '../../components/language-provider';

const copy = {
  ru: {
    title: 'Помощь',
    intro:
      'Corsy — приватный мессенджер с доступом по приглашению. Ниже короткие ответы на частые вопросы и ссылки на основные разделы.',
    faqTitle: 'Частые вопросы',
    faqs: [
      {
        q: 'Как зарегистрироваться?',
        a: 'Регистрация доступна только по инвайт-ссылке. Если приглашения нет, оставьте заявку на странице доступа — после одобрения придёт ссылка.',
      },
      {
        q: 'Как устроено шифрование?',
        a: 'Личные сообщения могут шифроваться на устройстве (E2E). Сервер хранит только шифротекст. Ключи лежат локально: если их потерять, старые зашифрованные сообщения прочитать нельзя.',
      },
      {
        q: 'Как добавить контакт?',
        a: 'Откройте «Приглашения», создайте ссылку или отправьте инвайт. Личные чаты доступны только между контактами.',
      },
      {
        q: 'Как работают комнаты и звонки?',
        a: 'Комнаты — групповые чаты с паролем. Звонок можно начать из диалога с контактом. Если открыть раздел «Звонки» без выбранного собеседника, сначала нужно выбрать контакт.',
      },
      {
        q: 'Как защитить аккаунт?',
        a: 'В настройках можно сменить пароль, включить двухфакторную защиту и посмотреть активные сессии.',
      },
    ],
    linksTitle: 'Быстрые ссылки',
    chats: 'Чаты',
    contacts: 'Контакты',
    rooms: 'Комнаты',
    settings: 'Настройки',
    plans: 'Планы',
  },
  en: {
    title: 'Help',
    intro:
      'Corsy is a private invite-only messenger. Below are short answers to common questions and links to the main sections.',
    faqTitle: 'FAQ',
    faqs: [
      {
        q: 'How do I register?',
        a: 'Registration works only with an invite link. If you do not have one, request access and wait for approval.',
      },
      {
        q: 'How does encryption work?',
        a: 'Direct messages can be encrypted on your device (E2E). The server stores ciphertext only. Keys stay on your device: if you lose them, old encrypted messages cannot be read.',
      },
      {
        q: 'How do I add a contact?',
        a: 'Open Invites, create a link, or send an invite. Direct chats are available only between contacts.',
      },
      {
        q: 'How do rooms and calls work?',
        a: 'Rooms are password-protected group chats. You can start a call from a conversation with a contact. If you open Calls without a selected person, choose a contact first.',
      },
      {
        q: 'How do I protect my account?',
        a: 'In Settings you can change your password, enable two-factor authentication, and review active sessions.',
      },
    ],
    linksTitle: 'Quick links',
    chats: 'Chats',
    contacts: 'Contacts',
    rooms: 'Rooms',
    settings: 'Settings',
    plans: 'Plans',
  },
} as const;

export default function HelpPage() {
  const { language } = useLanguage();
  const t = copy[language];

  return (
    <main className="app-page-bg min-h-screen px-6 py-10 text-slate-900 dark:text-slate-50">
      <div className="mx-auto w-full max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight">{t.title}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{t.intro}</p>

        <section className="mt-6 rounded-2xl bg-white/80 p-5 text-sm text-slate-700 shadow-[0_12px_24px_-20px_rgba(148,163,184,0.32)] dark:bg-slate-900/50 dark:text-slate-200 dark:shadow-[0_14px_28px_-22px_rgba(0,0,0,0.72)]">
          <div className="font-medium">{t.faqTitle}</div>
          <dl className="mt-4 space-y-4">
            {t.faqs.map((item) => (
              <div key={item.q}>
                <dt className="font-medium text-slate-900 dark:text-white">{item.q}</dt>
                <dd className="mt-1 leading-6 text-slate-600 dark:text-slate-300">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-6 rounded-2xl bg-white/80 p-5 text-sm text-slate-700 shadow-[0_12px_24px_-20px_rgba(148,163,184,0.32)] dark:bg-slate-900/50 dark:text-slate-200 dark:shadow-[0_14px_28px_-22px_rgba(0,0,0,0.72)]">
          <div className="font-medium">{t.linksTitle}</div>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <Link className="text-blue-600 hover:underline dark:text-blue-400" href="/dashboard">
                {t.chats}
              </Link>
            </li>
            <li>
              <Link className="text-blue-600 hover:underline dark:text-blue-400" href="/contacts">
                {t.contacts}
              </Link>
            </li>
            <li>
              <Link className="text-blue-600 hover:underline dark:text-blue-400" href="/rooms">
                {t.rooms}
              </Link>
            </li>
            <li>
              <Link className="text-blue-600 hover:underline dark:text-blue-400" href="/settings">
                {t.settings}
              </Link>
            </li>
            <li>
              <Link className="text-blue-600 hover:underline dark:text-blue-400" href="/upgrade">
                {t.plans}
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
