import { toast } from 'sonner';

import type { ErrorResponse, FieldError } from '@/sdk/output/types.gen';

/**
 * Standard API response structure from the backend (wrapped format)
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

/**
 * Options for the safeApiCall function
 */
interface SafeApiCallOptions<T> {
  successMessage?: string;
  errorMessage?: string;
  onSuccess?: (data: T) => void;
  onError?: (error: ErrorResponse | Error) => void;
  silent?: boolean;
}

/**
 * Format field errors into a readable string
 */
function formatFieldErrors(errors: FieldError[]): string {
  return errors.map(e => `${e.field}: ${e.message}`).join(', ');
}

/**
 * Extract error message from various error formats
 */
function extractErrorMessage(error: unknown, fallback: string): string {
  console.log(error);
  if (!error) return fallback;

  // ErrorResponse format
  if (typeof error === 'object' && 'message' in error) {
    const errObj = error as ErrorResponse;
    if (errObj.errors?.length) {
      return formatFieldErrors(errObj.errors);
    }
    return errObj.message || fallback;
  }

  // Standard Error
  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

export async function safeApiCall<TData>(
  sdkCall: Promise<{ data: TData }>,
  options: SafeApiCallOptions<
    TData extends ApiResponse<infer U> ? U : TData
  > = {}
): Promise<(TData extends ApiResponse<infer U> ? U : TData) | null> {
  const {
    successMessage,
    errorMessage = 'An unexpected error occurred',
    onSuccess,
    onError,
    silent = false,
  } = options;

  try {
    const response = await sdkCall;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const wrappedData = response.data as any;

    // If response data is null/undefined, treat as error
    if (!wrappedData) {
      if (!silent) {
        toast.error(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          extractErrorMessage((response as any).error, errorMessage),
          {
            duration: 5000,
            closeButton: true,
          }
        );
      }
      return null;
    }

    if (wrappedData.success) {
      if (!silent && successMessage) {
        toast.success(successMessage);
      }
      onSuccess?.(wrappedData.data);
      return wrappedData.data;
    }

    if (!silent) {
      toast.error(extractErrorMessage(wrappedData.message, errorMessage), {
        duration: 5000,
        closeButton: true,
      });
    }
    return null;
  } catch (error: unknown) {
    let errorResponse: ErrorResponse | undefined;

    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { data?: ErrorResponse } };
      errorResponse = axiosError.response?.data;
    }

    const msg = extractErrorMessage(errorResponse || error, errorMessage);
    if (!silent) {
      toast.error(msg, { duration: 5000, closeButton: true });
    }
    onError?.(
      errorResponse || (error instanceof Error ? error : new Error(msg))
    );
    return null;
  }
}
