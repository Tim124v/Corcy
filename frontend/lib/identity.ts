export type IdentityUser = {
  name?: string | null;
  email?: string | null;
  username?: string | null;
};

export function contactLabel(user: IdentityUser, fallback = 'Private user'): string {
  return user.name?.trim() || user.username?.trim() || user.email?.trim() || fallback;
}

export function contactSubtitle(user: IdentityUser, hiddenLabel = 'Email hidden'): string {
  if (user.email?.trim()) return user.email;
  if (user.username?.trim()) return `@${user.username}`;
  return hiddenLabel;
}

export function contactHandle(user: IdentityUser): string {
  if (user.username?.trim()) return user.username.trim();
  if (user.email?.trim()) return user.email.replace(/@.*$/, '') || 'user';
  return 'private';
}
