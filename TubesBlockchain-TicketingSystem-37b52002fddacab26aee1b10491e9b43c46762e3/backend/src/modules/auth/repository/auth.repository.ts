import { and, eq, gt } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../../../db';
import { sessions, verificationTokens } from '../../../db/schema';
import { VerificationTokenEnum } from '../entity/auth.enum';

/**
 * Auth Repository
 */
export class AuthRepository {
  // Create new session
  async createSession(
    userId: string,
    accessToken: string,
    refreshToken: string,
    expiresAt: Date
  ) {
    await db
      .insert(sessions)
      .values({ id: uuidv4(), userId, accessToken, refreshToken, expiresAt });
  }

  // Get valid session by refresh token
  async getSession(refreshToken: string) {
    const [s] = await db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.refreshToken, refreshToken),
          gt(sessions.expiresAt, new Date())
        )
      )
      .limit(1);
    return s ?? null;
  }

  // Delete single session
  async deleteSession(refreshToken: string) {
    await db.delete(sessions).where(eq(sessions.refreshToken, refreshToken));
  }

  // Delete all user sessions
  async deleteAllUserSessions(userId: string) {
    await db.delete(sessions).where(eq(sessions.userId, userId));
  }

  // Check if access token is still valid
  async isTokenValid(token: string) {
    const [s] = await db
      .select()
      .from(sessions)
      .where(
        and(eq(sessions.accessToken, token), gt(sessions.expiresAt, new Date()))
      )
      .limit(1);
    return !!s;
  }

  // Create verification token
  async createVerificationToken(
    userId: string,
    token: string,
    type: VerificationTokenEnum,
    expiresAt: Date
  ) {
    await db.insert(verificationTokens).values({
      id: uuidv4(),
      userId,
      token,
      type,
      expiresAt,
    });
  }

  // Find verification token
  async findVerificationToken(token: string, type: VerificationTokenEnum) {
    const [t] = await db
      .select()
      .from(verificationTokens)
      .where(
        and(
          eq(verificationTokens.token, token),
          eq(verificationTokens.type, type),
          gt(verificationTokens.expiresAt, new Date())
        )
      )
      .limit(1);
    return t ?? null;
  }

  // Delete verification token
  async deleteVerificationToken(id: string) {
    await db.delete(verificationTokens).where(eq(verificationTokens.id, id));
  }
}

export const authRepository = new AuthRepository();
