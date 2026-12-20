import { randomBytes } from 'crypto';
import { nanoid } from 'nanoid';
import { env } from '../../../config';
import {
  AuthError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../../core/errors';
import { users } from '../../../db/schema';
import { normalizeAddress } from '../../../lib/crypto';
import { emailService } from '../../../lib/email';
import {
  generateRefreshToken,
  generateToken,
  verifyRefreshToken,
} from '../../../lib/jwt';
import { userRepository } from '../../users/repository/user.repository';
import type { AuthDAO } from '../entity/auth.dao';
import type {
  ForgotPasswordDTO,
  LoginDTO,
  LogoutDTO,
  RefreshTokenDTO,
  RegisterDTO,
  ResetPasswordDTO,
  VerifyEmailDTO,
} from '../entity/auth.dto';
import {
  RoleEnumValues,
  VerificationTokenEnumValues,
} from '../entity/auth.enum';
import { authRepository } from '../repository/auth.repository';

/**
 * Auth Service - handles authentication business logic
 */
export class AuthService {
  // Register new user
  async register(dto: RegisterDTO): Promise<void> {
    if (dto.role === RoleEnumValues.ADMIN) {
      throw new ForbiddenError('Cannot register as admin');
    }

    // Check if email or wallet already exists (via UserRepository)
    if (await userRepository.existsByEmail(dto.email)) {
      throw new ConflictError('Email already exists');
    }

    if (
      await userRepository.existsByWallet(normalizeAddress(dto.walletAddress))
    ) {
      throw new ConflictError('Wallet already exists');
    }

    // Hash password
    const passwordHash = await Bun.password.hash(dto.password, {
      algorithm: 'bcrypt',
    });

    //  Only ORGANIZER can have a display name
    const userData = { ...dto };

    // Map avatar_url to avatarUrl if present
    if (dto.avatar_url) {
      userData.avatarUrl = dto.avatar_url;
      delete userData.avatar_url;
    }

    if (userData.role !== RoleEnumValues.ORGANIZER) {
      delete userData.displayName;
    }

    const address = normalizeAddress(dto.walletAddress);
    const user = await userRepository.create(userData, passwordHash, address);

    // Generate verification token
    const verificationToken = randomBytes(32).toString('hex');
    const verificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await authRepository.createVerificationToken(
      user.id,
      verificationToken,
      VerificationTokenEnumValues.EMAIL_VERIFICATION,
      verificationExpiresAt
    );

    // Send email
    emailService
      .sendVerificationEmail(user.email, verificationToken)
      .catch(console.error);

    return;
  }

  // Login with email + password
  async login(dto: LoginDTO): Promise<AuthDAO> {
    const user = await userRepository.findByEmail(dto.email);
    if (!user) throw new AuthError('Invalid email');

    if (!user.isEmailVerified) {
      throw new ForbiddenError('Please verify your email address to log in');
    }

    const valid = await Bun.password.verify(dto.password, user.passwordHash);
    if (!valid) throw new AuthError('Invalid password');

    return this.createAuthResponse(user);
  }

  // Refresh access token
  async refresh(dto: RefreshTokenDTO): Promise<AuthDAO> {
    const decoded = await verifyRefreshToken(dto.refreshToken).catch(() => {
      throw new AuthError('Invalid token');
    });

    const session = await authRepository.getSession(dto.refreshToken);
    if (!session) throw new AuthError('Session expired');

    const user = await userRepository.findById(decoded.userId);
    if (!user) throw new NotFoundError('User');

    return this.createAuthResponse(user);
  }

  // Logout specific session
  async logout(dto: LogoutDTO) {
    // Verify the session exists
    const session = await authRepository.getSession(dto.refreshToken);

    if (!session) {
      throw new AuthError('Invalid or expired refresh token');
    }

    // Delete the session
    await authRepository.deleteSession(dto.refreshToken);
    return;
  }

  // Verify Email
  async verifyEmail(dto: VerifyEmailDTO) {
    const tokenRecord = await authRepository.findVerificationToken(
      dto.token,
      VerificationTokenEnumValues.EMAIL_VERIFICATION
    );

    if (!tokenRecord) {
      throw new AuthError('Invalid or expired verification token');
    }

    await userRepository.markEmailVerified(tokenRecord.userId);
    await authRepository.deleteVerificationToken(tokenRecord.id);
  }

  // Forgot Password
  async forgotPassword(dto: ForgotPasswordDTO) {
    const user = await userRepository.findByEmail(dto.email);
    if (!user) return; // Silent return for security

    const resetToken = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await authRepository.createVerificationToken(
      user.id,
      resetToken,
      VerificationTokenEnumValues.PASSWORD_RESET,
      expiresAt
    );

    emailService
      .sendPasswordResetEmail(user.email, resetToken)
      .catch(console.error);
  }

  // Reset Password
  async resetPassword(dto: ResetPasswordDTO) {
    const tokenRecord = await authRepository.findVerificationToken(
      dto.token,
      VerificationTokenEnumValues.PASSWORD_RESET
    );

    if (!tokenRecord) {
      throw new AuthError('Invalid or expired reset token');
    }

    const passwordHash = await Bun.password.hash(dto.newPassword, {
      algorithm: 'bcrypt',
    });

    await userRepository.updatePassword(tokenRecord.userId, passwordHash);
    await authRepository.deleteVerificationToken(tokenRecord.id);
    await authRepository.deleteAllUserSessions(tokenRecord.userId);
  }

  private async createAuthResponse(
    user: typeof users.$inferSelect
  ): Promise<AuthDAO> {
    const tokenId = nanoid();
    const token = await generateToken(user.id, user.role, tokenId);
    const refreshToken = await generateRefreshToken(user.id, nanoid());
    const expiresAt = new Date(
      Date.now() + env.REFRESH_TOKEN_EXPIRES_IN * 1000
    );

    await authRepository.createSession(user.id, token, refreshToken, expiresAt);

    return {
      token,
      refreshToken,
      expiresIn: env.JWT_EXPIRES_IN,
      user: {
        id: user.id,
        walletAddress: user.walletAddress,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        displayName:
          user.role === RoleEnumValues.ORGANIZER
            ? user.displayName
            : user.fullName,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        ensName: user.ensName,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      },
    };
  }
}

export const authService = new AuthService();
