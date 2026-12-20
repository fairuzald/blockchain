import { ethers } from 'ethers';
import { ConflictError, NotFoundError, ValidationError } from '../../../core/errors';
import { normalizeAddress } from '../../../lib/crypto';
import type { UserProfileResponseDAO } from '../entity/user.dao';
import type { ConnectWalletDTO, UpdateUserProfileDTO } from '../entity/user.dto';
import { RoleEnumValues, type RoleEnum } from '../entity/user.enum';
import { userRepository } from '../repository/user.repository';

export class UserService {
  async getUserProfile(userId: string): Promise<UserProfileResponseDAO> {
    const user = await userRepository.findById(userId);

    if (!user) {
      throw new NotFoundError('User');
    }

    return {
      id: user.id,
      walletAddress: user.walletAddress,
      email: user.email,
      fullName: user.fullName,
      displayName:
        user.role === RoleEnumValues.ORGANIZER
          ? user.displayName
          : user.fullName,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      ensName: user.ensName,
      isWalletConnected: !!user.walletAddress,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  async updateUserProfile(
    userId: string,
    userRole: RoleEnum,
    data: UpdateUserProfileDTO & { avatarUrl?: string }
  ): Promise<UserProfileResponseDAO> {
    const existingUser = await userRepository.findById(userId);
    if (!existingUser) {
      throw new NotFoundError('User');
    }

    // displayName only editable for ORGANIZER
    const updateData = { ...data };
    if (
      data.displayName !== undefined &&
      userRole !== RoleEnumValues.ORGANIZER
    ) {
      delete updateData.displayName;
    }

    const updatedUser = await userRepository.updateUserProfile(
      userId,
      updateData
    );

    if (!updatedUser) {
      throw new NotFoundError('User');
    }

    return {
      id: updatedUser.id,
      walletAddress: updatedUser.walletAddress,
      email: updatedUser.email,
      fullName: updatedUser.fullName,
      displayName:
        updatedUser.role === RoleEnumValues.ORGANIZER
          ? updatedUser.displayName
          : updatedUser.fullName,
      phone: updatedUser.phone,
      avatarUrl: updatedUser.avatarUrl,
      ensName: updatedUser.ensName,
      isWalletConnected: !!updatedUser.walletAddress,
      role: updatedUser.role,
      createdAt: updatedUser.createdAt.toISOString(),
      updatedAt: updatedUser.updatedAt.toISOString(),
    };
  }

  async connectWallet(userId: string, dto: ConnectWalletDTO) {
    const recoveredAddress = ethers.verifyMessage(dto.message, dto.signature);
    const normalizedInput = normalizeAddress(dto.walletAddress);
    const normalizedRecovered = normalizeAddress(recoveredAddress);

    if (normalizedInput !== normalizedRecovered) {
      throw new ValidationError('signature', 'Invalid signature');
    }

    const existingUser = await userRepository.findByWalletAddress(normalizedInput);
    if (existingUser && existingUser.id !== userId) {
      throw new ConflictError('Wallet already linked to another account');
    }

    const updated = await userRepository.updateWalletAddress(userId, normalizedInput);

    if (!updated) {
      throw new NotFoundError('User');
    }

    // Grant on-chain ORGANIZER role if user is organizer
    if (updated.role === RoleEnumValues.ORGANIZER) {
      // Import blockchain service dynamically
      const { blockchainService } = await import('../../blockchain/blockchain.service');
      
      blockchainService.grantOrganizerRole(normalizedInput).then((result) => {
        if (result.success) {
          console.log(`✅ Granted ORGANIZER_ROLE to ${normalizedInput} (wallet connect)`);
          if (result.txHash) {
            console.log(`   Transaction: ${result.txHash}`);
          }
        } else {
          console.error(`❌ Failed to grant role: ${result.error}`);
        }
      }).catch((error) => {
        console.error('❌ Error granting role:', error);
      });
    }

    return {
      success: true,
      walletAddress: updated.walletAddress,
    };
  }
}

export const userService = new UserService();
