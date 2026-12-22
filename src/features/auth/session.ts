export type User = {
  id: number;
  name: string;
  email: string;
};

export type Session = {
  token: string;
  user: User;
};

export function isSession(value: unknown): value is Session {
  const session = value as Partial<Session> | null | undefined;
  return (
    typeof session?.token === 'string' &&
    session.token.length > 0 &&
    typeof session.user?.id === 'number' &&
    typeof session.user.name === 'string' &&
    typeof session.user.email === 'string'
  );
}
