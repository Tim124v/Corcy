'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../../store/auth';
import { api } from '../../../lib/api';

type WaitlistEntry = {
  id: string;
  email: string;
  name: string | null;
  reason: string | null;
  status: 'pending' | 'invited' | 'rejected';
  createdAt: string;
};
type Stats = {
  users: { total: number; verified: number };
  rooms: { active: number };
  messages: { total: number };
  connections: { total: number };
  plans: { plan: string; count: number }[];
};
type AdminUser = {
  id: string;
  email: string;
  name: string | null;
  plan: string;
  isVerified: boolean;
  isAdmin: boolean;
  isBlocked?: boolean;
  createdAt: string;
  _count: { connectionsA: number; sentMessages: number; refreshTokens?: number };
};
type SecurityStats = {
  activeSessions: number;
  blockedUsers: number;
  twoFactorUsers: number;
  failedLogins24h: number;
  recentLogins: { id: string; userId: string | null; action: string; ipAddress: string | null; createdAt: string }[];
};
type AdminUserDetail = {
  ok: boolean;
  user?: AdminUser & { username?: string | null; totpEnabled?: boolean; ghostMode?: boolean; hideEmail?: boolean };
  sessions?: { id: string; ipAddress: string | null; userAgent: string | null; createdAt: string }[];
  recentLogins?: { id: string; action: string; ipAddress: string | null; createdAt: string }[];
};
type AuditEntry = {
  id: string;
  userId: string | null;
  action: string;
  ipAddress: string | null;
  severity: string;
  createdAt: string;
  metadata: unknown;
};

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  invited: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
  rejected: 'bg-red-500/10 text-red-300 border-red-500/20',
};
const AUDIT_LABELS: Record<string, string> = {
  USER_LOGIN: 'Вход в аккаунт',
  LOGIN_FAILED: 'Неудачный вход',
  LOGIN_2FA_REQUIRED: 'Запрошена 2FA',
  LOGIN_2FA_SUCCESS: 'Вход с 2FA',
  USER_LOGOUT: 'Выход',
  PASSWORD_CHANGED: 'Смена пароля',
  SESSION_REVOKED: 'Сессия отозвана',
  SESSIONS_REVOKED_OTHERS: 'Отозваны другие сессии',
  PRIVACY_UPDATED: 'Изменены настройки приватности',
  INVITE_CREATED: 'Создано приглашение',
  INVITE_USED: 'Приглашение использовано',
  INVITE_REVOKED: 'Приглашение отозвано',
  ADMIN_USER_BLOCKED: 'Пользователь заблокирован',
  ADMIN_USER_UNBLOCKED: 'Пользователь разблокирован',
  ADMIN_PLAN_CHANGED: 'Изменён план',
  WAITLIST_INVITE_SENT: 'Инвайт из waitlist',
};

function auditLabel(action: string): string {
  return AUDIT_LABELS[action] || action.replaceAll('_', ' ').toLowerCase();
}

const SEV_STYLES: Record<string, string> = {
  LOW: 'text-slate-400',
  MEDIUM: 'text-amber-400',
  HIGH: 'text-orange-400',
  CRITICAL: 'text-red-400',
};

type Tab = 'stats' | 'users' | 'waitlist' | 'audit';

export default function AdminPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const hydrated = useAuthStore((s) => s.hydrated);
  const [tab, setTab] = useState<Tab>('stats');
  const [message, setMessage] = useState('');

  const [stats, setStats] = useState<Stats | null>(null);
  const [securityStats, setSecurityStats] = useState<SecurityStats | null>(null);
  const [selectedUser, setSelectedUser] = useState<AdminUserDetail | null>(null);

  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [wlFilter, setWlFilter] = useState('pending');
  const [wlLoading, setWlLoading] = useState(false);
  const [sendingId, setSendingId] = useState<string | null>(null);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [usersLoading, setUsersLoading] = useState(false);

  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditSeverity, setAuditSeverity] = useState('');

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace('/auth/login');
      return;
    }
    if (!user.isAdmin) {
      router.replace('/dashboard');
      return;
    }
    const verifyAdmin = async () => {
      try {
        const me = await api<{ isAdmin?: boolean }>('/users/me');
        if (!me.isAdmin) router.replace('/dashboard');
      } catch {
        router.replace('/dashboard');
      }
    };
    void verifyAdmin();
  }, [hydrated, user, router]);

  const loadStats = useCallback(async () => {
    try {
      setStats(await api<Stats>('/admin/stats'));
      setSecurityStats(await api<SecurityStats>('/admin/security-stats').catch(() => null));
    } catch {
      /* */
    }
  }, []);

  const loadWaitlist = useCallback(async (status: string) => {
    setWlLoading(true);
    try {
      const data = await api<WaitlistEntry[]>(`/waitlist?status=${status}`);
      setEntries(data);
    } catch {
      /* */
    } finally {
      setWlLoading(false);
    }
  }, []);

  const loadUsers = useCallback(async (q: string) => {
    setUsersLoading(true);
    try {
      const data = await api<{ users: AdminUser[] }>(`/admin/users${q ? `?q=${encodeURIComponent(q)}` : ''}`);
      setUsers(data.users);
    } catch {
      /* */
    } finally {
      setUsersLoading(false);
    }
  }, []);

  const loadAudit = useCallback(async (severity: string) => {
    setAuditLoading(true);
    try {
      const data = await api<{ logs: AuditEntry[] }>(
        `/admin/audit-log?limit=100${severity ? `&severity=${severity}` : ''}`,
      );
      setAuditLogs(data.logs);
    } catch {
      /* */
    } finally {
      setAuditLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user?.isAdmin) return;
    if (tab === 'stats') void loadStats();
    if (tab === 'waitlist') void loadWaitlist(wlFilter);
    if (tab === 'users') void loadUsers('');
    if (tab === 'audit') void loadAudit('');
  }, [tab, user?.isAdmin, loadStats, loadWaitlist, loadUsers, loadAudit, wlFilter]);

  const sendInviteToWaitlist = async (id: string) => {
    setSendingId(id);
    setMessage('');
    try {
      const res = await api<{ ok: boolean; message?: string }>(`/waitlist/${id}/invite`, { method: 'POST' });
      setMessage(res.message || 'Инвайт отправлен');
      void loadWaitlist(wlFilter);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Ошибка');
    } finally {
      setSendingId(null);
    }
  };

  const rejectWaitlist = async (id: string) => {
    if (!window.confirm('Отклонить заявку?')) return;
    try {
      await api(`/waitlist/${id}/reject`, { method: 'POST' });
      void loadWaitlist(wlFilter);
    } catch {
      /* */
    }
  };

  const openUser = async (userId: string) => {
    try {
      setSelectedUser(await api<AdminUserDetail>(`/admin/users/${userId}`));
    } catch {
      setSelectedUser(null);
    }
  };

  const setBlocked = async (userId: string, blocked: boolean) => {
    try {
      const res = await api<{ ok: boolean; error?: string }>(`/admin/users/${userId}/block`, {
        method: 'PATCH',
        body: JSON.stringify({ blocked }),
      });
      if (!res.ok) {
        setMessage(res.error || 'Не удалось изменить блокировку');
        return;
      }
      setMessage(blocked ? 'Пользователь заблокирован' : 'Пользователь разблокирован');
      void loadUsers(userSearch);
      if (selectedUser?.user?.id === userId) void openUser(userId);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Ошибка блокировки');
    }
  };

  const changePlan = async (userId: string, plan: string) => {
    try {
      const res = await api<{ ok: boolean }>(`/admin/users/${userId}/plan`, {
        method: 'PATCH',
        body: JSON.stringify({ plan }),
      });
      if (res.ok) {
        setMessage(`Plan updated → ${plan}`);
        void loadUsers(userSearch);
      }
    } catch {
      /* */
    }
  };

  const TABS: { id: Tab; label: string }[] = [
    { id: 'stats', label: '📊 Статистика' },
    { id: 'waitlist', label: '⏳ Вейтлист' },
    { id: 'users', label: '👥 Пользователи' },
    { id: 'audit', label: '🔐 Аудит' },
  ];

  if (!user?.isAdmin) return null;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Admin Panel</h1>
            <p className="mt-1 text-sm text-slate-400">Corsy · {user.email}</p>
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            ← Назад
          </button>
        </div>

        {message && (
          <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
            {message}
          </div>
        )}

        <div className="mb-6 flex gap-1 rounded-xl border border-slate-800 bg-slate-900/60 p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTab(t.id);
                setMessage('');
              }}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                tab === t.id ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'stats' && (
          <div>
            {!stats ? (
              <p className="text-sm text-slate-400">Загрузка…</p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  { label: 'Всего пользователей', value: stats.users.total },
                  { label: 'Верифицированы', value: stats.users.verified },
                  { label: 'Активные комнаты', value: stats.rooms.active },
                  { label: 'Сообщений', value: stats.messages.total },
                  { label: 'Связей', value: stats.connections.total },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                    <div className="text-2xl font-bold">{s.value.toLocaleString()}</div>
                    <div className="mt-1 text-xs text-slate-400">{s.label}</div>
                  </div>
                ))}
                {securityStats && (
                  <>
                    {[
                      { label: 'Активные сессии', value: securityStats.activeSessions },
                      { label: 'Заблокированы', value: securityStats.blockedUsers },
                      { label: 'С 2FA', value: securityStats.twoFactorUsers },
                      { label: 'Неудачные входы за 24ч', value: securityStats.failedLogins24h },
                    ].map((s) => (
                      <div key={s.label} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                        <div className="text-2xl font-bold">{s.value.toLocaleString()}</div>
                        <div className="mt-1 text-xs text-slate-400">{s.label}</div>
                      </div>
                    ))}
                    <div className="col-span-2 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:col-span-3">
                      <div className="mb-2 text-xs font-medium text-slate-400">Последние входы</div>
                      {securityStats.recentLogins.length === 0 ? (
                        <p className="text-sm text-slate-500">Пока нет записей.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {securityStats.recentLogins.map((login) => (
                            <div key={login.id} className="flex justify-between gap-3 text-xs text-slate-300">
                              <span>{login.action} · {login.ipAddress || '—'}</span>
                              <span className="text-slate-500">{new Date(login.createdAt).toLocaleString('ru-RU')}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
                <div className="col-span-2 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:col-span-1">
                  <div className="mb-2 text-xs font-medium text-slate-400">Планы</div>
                  {stats.plans.map((p) => (
                    <div key={p.plan} className="flex justify-between text-sm">
                      <span className="text-slate-300">{p.plan}</span>
                      <span className="font-semibold">{p.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'waitlist' && (
          <div>
            <div className="mb-4 flex gap-2">
              {['pending', 'invited', 'rejected'].map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setWlFilter(s);
                    void loadWaitlist(s);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    wlFilter === s
                      ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-300'
                      : 'border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            {wlLoading ? (
              <p className="text-sm text-slate-400">Загрузка…</p>
            ) : (
              <div className="space-y-2">
                {entries.length === 0 && <p className="text-sm text-slate-400">Заявок нет.</p>}
                {entries.map((e) => (
                  <div
                    key={e.id}
                    className="flex items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium">{e.email}</span>
                        {e.name && <span className="text-xs text-slate-400">({e.name})</span>}
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[e.status]}`}
                        >
                          {e.status}
                        </span>
                      </div>
                      {e.reason && <p className="mt-1 truncate text-xs text-slate-400">{e.reason}</p>}
                      <p className="mt-0.5 text-[10px] text-slate-600">
                        {new Date(e.createdAt).toLocaleDateString('ru-RU')}
                      </p>
                    </div>
                    {e.status === 'pending' && (
                      <div className="flex shrink-0 gap-2">
                        <button
                          onClick={() => void sendInviteToWaitlist(e.id)}
                          disabled={sendingId === e.id}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
                        >
                          {sendingId === e.id ? '…' : 'Пригласить'}
                        </button>
                        <button
                          onClick={() => void rejectWaitlist(e.id)}
                          className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-400 transition hover:border-red-500/50 hover:text-red-400"
                        >
                          Отклонить
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'users' && (
          <div>
            <div className="mb-4 flex gap-2">
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void loadUsers(userSearch);
                }}
                placeholder="Поиск по email / имени…"
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                onClick={() => void loadUsers(userSearch)}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
              >
                Найти
              </button>
            </div>
            {usersLoading ? (
              <p className="text-sm text-slate-400">Загрузка…</p>
            ) : (
              <div className="space-y-2">
                {users.length === 0 && <p className="text-sm text-slate-400">Пользователи не найдены.</p>}
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3"
                  >
                    <button type="button" onClick={() => void openUser(u.id)} className="min-w-0 flex-1 text-left">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-medium">{u.email}</span>
                        {u.name && <span className="text-xs text-slate-400">{u.name}</span>}
                        {u.isAdmin && (
                          <span className="rounded-full border border-violet-500/30 bg-violet-500/20 px-2 py-0.5 text-[10px] text-violet-300">
                            admin
                          </span>
                        )}
                        {u.isBlocked && (
                          <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] text-rose-300">
                            blocked
                          </span>
                        )}
                        {!u.isVerified && (
                          <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-400">
                            unverified
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        {u._count.sentMessages} сообщений · {u._count.connectionsA} связей · {u._count.refreshTokens ?? 0} сессий ·{' '}
                        {new Date(u.createdAt).toLocaleDateString('ru-RU')}
                      </p>
                    </button>
                    <div className="flex shrink-0 items-center gap-2">
                      <select
                        value={u.plan}
                        onChange={(e) => void changePlan(u.id, e.target.value)}
                        className="rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        {['FREE', 'PRO', 'TEAM'].map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                      {!u.isAdmin && (
                        <button
                          type="button"
                          onClick={() => void setBlocked(u.id, !u.isBlocked)}
                          className={`rounded-lg px-2 py-1 text-xs ${
                            u.isBlocked
                              ? 'border border-emerald-500/30 text-emerald-300'
                              : 'border border-rose-500/30 text-rose-300'
                          }`}
                        >
                          {u.isBlocked ? 'Разблок.' : 'Блок'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'audit' && (
          <div>
            <div className="mb-4 flex gap-2">
              {['', 'HIGH', 'MEDIUM', 'LOW'].map((s) => (
                <button
                  key={s || 'all'}
                  onClick={() => {
                    setAuditSeverity(s);
                    void loadAudit(s);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    auditSeverity === s
                      ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-300'
                      : 'border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {s || 'Все'}
                </button>
              ))}
            </div>
            {auditLoading ? (
              <p className="text-sm text-slate-400">Загрузка…</p>
            ) : (
              <div className="max-h-[60vh] space-y-1.5 overflow-y-auto">
                {auditLogs.map((l) => (
                  <div
                    key={l.id}
                    className="flex items-start gap-3 rounded-xl border border-slate-800/60 bg-slate-900/60 px-3 py-2"
                  >
                    <span className={`shrink-0 text-xs font-bold ${SEV_STYLES[l.severity] ?? 'text-slate-400'}`}>
                      {l.severity}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-200">{auditLabel(l.action)}</span>
                        {l.ipAddress && <span className="text-[10px] text-slate-500">{l.ipAddress}</span>}
                      </div>
                      <p className="text-[10px] text-slate-500">
                        {l.action}
                        {l.userId ? ` · ${l.userId}` : ''}
                      </p>
                    </div>
                    <span className="shrink-0 whitespace-nowrap text-[10px] text-slate-600">
                      {new Date(l.createdAt).toLocaleString('ru-RU', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {selectedUser?.user && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
            <button type="button" className="absolute inset-0 bg-black/60" onClick={() => setSelectedUser(null)} aria-label="Закрыть" />
            <section className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{selectedUser.user.email}</h2>
                  <p className="text-xs text-slate-400">{selectedUser.user.name || 'Без имени'} · {selectedUser.user.plan}</p>
                </div>
                <button type="button" onClick={() => setSelectedUser(null)} className="text-sm text-slate-400">Закрыть</button>
              </div>
              <div className="space-y-2 text-sm text-slate-300">
                <p>ID: {selectedUser.user.id}</p>
                <p>2FA: {selectedUser.user.totpEnabled ? 'включена' : 'выключена'}</p>
                <p>Статус: {selectedUser.user.isBlocked ? 'заблокирован' : 'активен'}</p>
                <p>Сессий: {selectedUser.sessions?.length ?? 0}</p>
              </div>
              <div className="mt-4 space-y-1">
                {(selectedUser.recentLogins ?? []).map((login) => (
                  <div key={login.id} className="flex justify-between text-xs text-slate-400">
                    <span>{auditLabel(login.action)}</span>
                    <span>{new Date(login.createdAt).toLocaleString('ru-RU')}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
