import { eq, sql } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { InternalError } from '../../../core/errors';
import { db } from '../../../db';
import { userAnalytics, users } from '../../../db/schema';
import { normalizeAddress } from '../../../lib/crypto';
import { RegisterDTO } from '../../auth';
import type { UpdateUserProfileDTO } from '../entity/user.dto';

/**
 * User Repository - handles all user database operations
 */
export class UserRepository {
  // Create new user with transaction
  async create(
    data: RegisterDTO,
    passwordHash: string,
    normalizedAddress: string | null
  ) {
    return await db.transaction(async tx => {
      const [newUser] = await tx
        .insert(users)
        .values({
          id: nanoid(),
          walletAddress: normalizedAddress,
          email: data.email,
          passwordHash,
          fullName: data.fullName,
          displayName: data.displayName,
          phone: data.phone,
          avatarUrl: data.avatarUrl,
          ensName: data.ensName,
          role: data.role ?? 'BUYER',
        })
        .returning();

      if (!newUser) throw new InternalError('Failed to create user');

      // Initialize user analytics
      await tx.insert(userAnalytics).values({ userId: newUser.id });

      return newUser;
    });
  }

  // Find user by email
  async findByEmail(email: string) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return user ?? null;
  }

  // Find user by ID
  async findById(id: string) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return user ?? null;
  }

  async updateUserProfile(
    userId: string,
    data: UpdateUserProfileDTO & { avatarUrl?: string }
  ) {
    const updates: Partial<typeof users.$inferInsert> = {};

    if (data.fullName !== undefined) updates.fullName = data.fullName;
    if (data.displayName !== undefined) updates.displayName = data.displayName;
    if (data.phone !== undefined) updates.phone = data.phone;
    if (data.ensName !== undefined) updates.ensName = data.ensName;
    if (data.walletAddress !== undefined)
      updates.walletAddress = normalizeAddress(data.walletAddress);
    if (data.avatarUrl !== undefined) updates.avatarUrl = data.avatarUrl;

    if (Object.keys(updates).length === 0) {
      return this.findById(userId);
    }

    updates.updatedAt = new Date();

    const [updatedUser] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, userId))
      .returning();

    return updatedUser ?? null;
  }

  // Check if email exists
  async existsByEmail(email: string) {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.email, email));
    return Number(result[0]?.count ?? 0) > 0;
  }

  // Check if wallet exists (normalizes to lowercase for consistent matching)
  async existsByWallet(address: string) {
    const normalizedAddr = normalizeAddress(address);
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.walletAddress, normalizedAddr));
    return Number(result[0]?.count ?? 0) > 0;
  }

  // Mark email as verified
  async markEmailVerified(userId: string) {
    await db
      .update(users)
      .set({ isEmailVerified: true, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  // Update password
  async updatePassword(userId: string, passwordHash: string) {
    await db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  // Find user by wallet address (normalizes to lowercase for consistent matching)
  async findByWalletAddress(address: string) {
    const normalizedAddr = normalizeAddress(address);
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.walletAddress, normalizedAddr))
      .limit(1);
    return user ?? null;
  }

  // Update wallet address (normalizes to lowercase before storing)
  async updateWalletAddress(userId: string, walletAddress: string) {
    const normalizedAddr = normalizeAddress(walletAddress);
    const [updated] = await db
      .update(users)
      .set({
        walletAddress: normalizedAddr,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    return updated ?? null;
  }
}

export const userRepository = new UserRepository();
