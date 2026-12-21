export type PublicUserSource = {
  id: string;
  email: string;
  name: string | null;
  avatarUrl?: string | null;
  username?: string | null;
  hideEmail?: boolean | null;
};

export type PublicUser = {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  username: string | null;
  hideEmail: boolean;
};

export function toPublicUser(user: PublicUserSource): PublicUser {
  const hideEmail = Boolean(user.hideEmail);
  return {
    id: user.id,
    email: hideEmail ? '' : user.email,
    name: user.name,
    avatarUrl: user.avatarUrl ?? null,
    username: user.username ?? null,
    hideEmail,
  };
}

export const PUBLIC_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  avatarUrl: true,
  username: true,
  hideEmail: true,
} as const;
