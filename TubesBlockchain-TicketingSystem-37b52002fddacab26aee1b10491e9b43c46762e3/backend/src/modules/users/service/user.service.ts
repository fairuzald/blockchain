import { NotFoundError } from '../../../core/errors';
import type { UserProfileResponseDAO } from '../entity/user.dao';
import type { UpdateUserProfileDTO } from '../entity/user.dto';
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
      role: updatedUser.role,
      createdAt: updatedUser.createdAt.toISOString(),
      updatedAt: updatedUser.updatedAt.toISOString(),
    };
  }
}

export const userService = new UserService();
