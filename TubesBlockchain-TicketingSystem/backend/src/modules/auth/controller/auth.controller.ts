import { createRoute, OpenAPIHono } from '@hono/zod-openapi';
import { CommonResponses, successResponse } from '../../../core/response';
import { validationHook } from '../../../lib/validation';
import { authMiddleware } from '../../../middleware/auth.middleware';
import { AuthApiResponseSchema } from '../entity/auth.dao';
import {
  ForgotPasswordSchema,
  LoginSchema,
  LogoutSchema,
  RefreshTokenSchema,
  RegisterSchema,
  ResetPasswordSchema,
  VerifyEmailSchema,
} from '../entity/auth.dto';
import { authService } from '../service/auth.service';

// POST /auth/register - Create new user
const registerRoute = createRoute({
  method: 'post',
  path: '/register',
  tags: ['Auth'],
  request: {
    body: { content: { 'application/json': { schema: RegisterSchema } } },
  },
  responses: {
    200: {
      description: 'User registered. Check email for verification.',
    },
    400: CommonResponses.BadRequest,
    409: CommonResponses.Conflict,
  },
});

// POST /auth/login - Login with email + password
const loginRoute = createRoute({
  method: 'post',
  path: '/login',
  tags: ['Auth'],
  request: {
    body: { content: { 'application/json': { schema: LoginSchema } } },
  },
  responses: {
    200: {
      content: { 'application/json': { schema: AuthApiResponseSchema } },
      description: 'Login successful',
    },
    401: CommonResponses.Unauthorized,
  },
});

// POST /auth/refresh - Refresh access token
const refreshRoute = createRoute({
  method: 'post',
  path: '/refresh',
  tags: ['Auth'],
  request: {
    body: { content: { 'application/json': { schema: RefreshTokenSchema } } },
  },
  responses: {
    200: {
      content: { 'application/json': { schema: AuthApiResponseSchema } },
      description: 'Token refreshed',
    },
    401: CommonResponses.Unauthorized,
  },
});

// POST /auth/logout - Logout current session
const logoutRoute = createRoute({
  method: 'post',
  path: '/logout',
  tags: ['Auth'],
  request: {
    body: { content: { 'application/json': { schema: LogoutSchema } } },
  },
  responses: {
    200: {
      description: 'Logged out',
    },
    401: CommonResponses.Unauthorized,
  },
});

// POST /auth/verify-email
const verifyEmailRoute = createRoute({
  method: 'post',
  path: '/verify-email',
  tags: ['Auth'],
  request: {
    body: { content: { 'application/json': { schema: VerifyEmailSchema } } },
  },
  responses: {
    200: { description: 'Email verified' },
    400: CommonResponses.BadRequest,
  },
});

// POST /auth/forgot-password
const forgotPasswordRoute = createRoute({
  method: 'post',
  path: '/forgot-password',
  tags: ['Auth'],
  request: {
    body: { content: { 'application/json': { schema: ForgotPasswordSchema } } },
  },
  responses: {
    200: { description: 'Password reset email sent' },
    400: CommonResponses.BadRequest,
  },
});

// POST /auth/reset-password
const resetPasswordRoute = createRoute({
  method: 'post',
  path: '/reset-password',
  tags: ['Auth'],
  request: {
    body: { content: { 'application/json': { schema: ResetPasswordSchema } } },
  },
  responses: {
    200: { description: 'Password reset successful' },
    400: CommonResponses.BadRequest,
  },
});

const authController = new OpenAPIHono({ defaultHook: validationHook })
  .openapi(registerRoute, async c => {
    await authService.register(c.req.valid('json'));
    return c.json(
      successResponse(
        null,
        'User registered successfully. Please verify your email.'
      ),
      200
    );
  })
  .openapi(loginRoute, async c => {
    const result = await authService.login(c.req.valid('json'));
    return c.json(successResponse(result, 'Login successful'), 200);
  })
  .openapi(refreshRoute, async c => {
    const result = await authService.refresh(c.req.valid('json'));
    return c.json(
      successResponse(result, 'Access token refreshed successfully'),
      200
    );
  })
  .openapi(verifyEmailRoute, async c => {
    const dto = c.req.valid('json');
    await authService.verifyEmail(dto);
    return c.json(successResponse(null, 'Email verified successfully'), 200);
  })
  .openapi(forgotPasswordRoute, async c => {
    const dto = c.req.valid('json');
    await authService.forgotPassword(dto);
    return c.json(
      successResponse(null, 'If email exists, password reset link sent'),
      200
    );
  })
  .openapi(resetPasswordRoute, async c => {
    const dto = c.req.valid('json');
    await authService.resetPassword(dto);
    return c.json(successResponse(null, 'Password reset successfully'), 200);
  });

authController.use('/logout', authMiddleware);
authController.openapi(logoutRoute, async c => {
  const dto = c.req.valid('json');
  await authService.logout(dto);
  return c.json(successResponse(null, 'Logged out successfully'), 200);
});

export default authController;
