import { eq } from 'drizzle-orm';
import type { Context, Next } from 'hono';
import { AuthError, ForbiddenError } from '../core/errors';
import { db } from '../db';
import { users } from '../db/schema';
import { extractBearerToken, verifyToken, type DecodedToken } from '../lib/jwt';
import { authRepository } from '../modules/auth';
import type { RoleEnum } from '../modules/auth/entity/auth.enum';

export interface AuthVariables {
  user: { id: string; role: RoleEnum; email: string };
  tokenId: string;
  tokenExpiresAt: Date;
}

export type AuthContext = Context<{ Variables: AuthVariables }>;

export async function authMiddleware(
  c: Context,
  next: Next
): Promise<void | Response> {
  const accessToken = extractBearerToken(c.req.header('Authorization'));
  if (!accessToken) throw new AuthError('Unauthorized access');

  let decoded: DecodedToken;
  try {
    decoded = await verifyToken(accessToken);
  } catch {
    throw new AuthError('Invalid token');
  }

  const isValid = await authRepository.isTokenValid(accessToken);
  if (!isValid) throw new AuthError('Token revoked');

  const [user] = await db
    .select({
      id: users.id,
      role: users.role,
      email: users.email,
    })
    .from(users)
    .where(eq(users.id, decoded.userId))
    .limit(1);

  if (!user) throw new AuthError('User not found');

  c.set('user', user);
  c.set('tokenId', decoded.tokenId);
  c.set('tokenExpiresAt', decoded.expiresAt);

  await next();
}

export async function optionalAuthMiddleware(
  c: Context,
  next: Next
): Promise<void | Response> {
  const accessToken = extractBearerToken(c.req.header('Authorization'));
  if (accessToken) {
    try {
      const decoded = await verifyToken(accessToken);
      const isValid = await authRepository.isTokenValid(accessToken);
      if (isValid) {
        const [user] = await db
          .select({
            id: users.id,
            role: users.role,
            email: users.email,
          })
          .from(users)
          .where(eq(users.id, decoded.userId))
          .limit(1);
        if (user) {
          c.set('user', user);
          c.set('tokenId', decoded.tokenId);
          c.set('tokenExpiresAt', decoded.expiresAt);
        }
      }
    } catch {
      /* ignore */
    }
  }
  await next();
}

export function requireRole(...roles: RoleEnum[]) {
  return async (c: Context, next: Next) => {
    const user = c.get('user');
    if (!user) throw new AuthError();
    if (!roles.includes(user.role))
      throw new ForbiddenError(`Requires role: ${roles.join(', ')}`);
    await next();
  };
}
