import type { Hook } from '@hono/zod-openapi';
import { errorResponse } from '../core/response';

/**
 * Convert camelCase or snake_case to Title Case
 */
function formatFieldName(field: string): string {
  return field
    .replace(/([A-Z])/g, ' $1') // Add space before capital letters
    .replace(/[_-]/g, ' ') // Replace underscores and hyphens with spaces
    .replace(/\b\w/g, char => char.toUpperCase()) // Capitalize first letter of each word
    .trim();
}

/**
 * Default validation hook for OpenAPIHono
 * Formats Zod validation errors to match our error response format
 */
export const validationHook: Hook<any, any, any, any> = (result, c) => {
  if (!result.success) {
    const errors = result.error.issues.map(issue => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    // Create user-friendly message
    const message = `Validation failed - ${errors
      .map(e => `${formatFieldName(e.field)}: ${e.message}`)
      .join('; ')}`;

    return c.json(errorResponse(message, errors), 400);
  }
};
