import { createRoute, OpenAPIHono } from '@hono/zod-openapi';
import {
  CommonResponses,
  errorResponse,
  successResponse,
} from '../../../core/response';
import {
  ALLOWED_FILE_TYPES,
  storageService,
  UPLOAD_ERROR_MESSAGES,
  UPLOAD_LIMITS,
} from '../../../lib';
import { validationHook } from '../../../lib/validation';
import { authMiddleware } from '../../../middleware/auth.middleware';
import { UserProfileResponseApiSchema } from '../entity/user.dao';
import { ConnectWalletSchema, UpdateUserProfileSchema } from '../entity/user.dto';
import { userService } from '../service/user.service';

const getUserProfileRoute = createRoute({
  method: 'get',
  path: '/profile',
  tags: ['Users'],
  middleware: [authMiddleware] as const,
  responses: {
    200: {
      content: {
        'application/json': { schema: UserProfileResponseApiSchema },
      },
      description: 'User profile retrieved successfully',
    },
    401: CommonResponses.Unauthorized,
    404: CommonResponses.NotFound,
  },
});

const updateUserProfileRoute = createRoute({
  method: 'put',
  path: '/profile',
  tags: ['Users'],
  middleware: [authMiddleware] as const,
  request: {
    body: {
      content: {
        'multipart/form-data': {
          schema: UpdateUserProfileSchema,
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        'application/json': { schema: UserProfileResponseApiSchema },
      },
      description: 'User profile updated successfully',
    },
    400: CommonResponses.BadRequest,
    401: CommonResponses.Unauthorized,
    404: CommonResponses.NotFound,
  },
});

const connectWalletRoute = createRoute({
  method: 'post',
  path: '/connect-wallet',
  tags: ['Users'],
  middleware: [authMiddleware] as const,
  request: {
    body: {
      content: {
        'application/json': {
          schema: ConnectWalletSchema,
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              walletAddress: { type: 'string' },
            },
          },
        },
      },
      description: 'Wallet linked successfully',
    },
    400: CommonResponses.BadRequest,
    401: CommonResponses.Unauthorized,
    409: CommonResponses.Conflict,
  },
});

const userController = new OpenAPIHono({ defaultHook: validationHook });

userController.use('*', authMiddleware);

userController.openapi(getUserProfileRoute, async c => {
  const userId = c.get('user').id;
  const result = await userService.getUserProfile(userId);
  return c.json(
    successResponse(result, 'User profile retrieved successfully'),
    200
  );
});

userController.openapi(updateUserProfileRoute, async c => {
  const userId = c.get('user').id;
  const userRole = c.get('user').role;
  const body = await c.req.parseBody();

  const updateData: {
    fullName?: string;
    displayName?: string;
    phone?: string;
    ensName?: string;
    walletAddress?: string;
    avatarUrl?: string;
  } = {};

  if (body.fullName && typeof body.fullName === 'string') {
    updateData.fullName = body.fullName;
  }
  if (body.displayName && typeof body.displayName === 'string') {
    updateData.displayName = body.displayName;
  }
  if (body.phone && typeof body.phone === 'string') {
    updateData.phone = body.phone;
  }
  if (body.ensName && typeof body.ensName === 'string') {
    updateData.ensName = body.ensName;
  }
  if (body.walletAddress && typeof body.walletAddress === 'string') {
    updateData.walletAddress = body.walletAddress;
  }

  if (body.avatar && typeof body.avatar !== 'string') {
    const avatarFile = body.avatar;

    if (!ALLOWED_FILE_TYPES.AVATAR.includes(avatarFile.type)) {
      return c.json(
        errorResponse(UPLOAD_ERROR_MESSAGES.INVALID_AVATAR_TYPE),
        400
      );
    }

    if (avatarFile.size > UPLOAD_LIMITS.AVATAR_MAX_SIZE) {
      return c.json(
        errorResponse(UPLOAD_ERROR_MESSAGES.AVATAR_SIZE_EXCEEDED),
        400
      );
    }

    const { email } = c.get('user');
    const sanitizedEmail = email.replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `${sanitizedEmail}_${userId}_${avatarFile.name}`;

    const arrayBuffer = await avatarFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const avatarUrl = await storageService.upload(buffer, filename, 'avatars');
    updateData.avatarUrl = avatarUrl;
  }

  const result = await userService.updateUserProfile(
    userId,
    userRole,
    updateData
  );

  return c.json(
    successResponse(result, 'User profile updated successfully'),
    200
  );
});

userController.openapi(connectWalletRoute, async c => {
  const userId = c.get('user').id;
  const body = await c.req.json();
  const result = await userService.connectWallet(userId, body);
  return c.json(successResponse(result, 'Wallet linked successfully'), 200);
});

export default userController;
