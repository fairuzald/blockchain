export const UPLOAD_LIMITS = {
  AVATAR_MAX_SIZE: 5 * 1024 * 1024, // 5MB
  IMAGE_MAX_SIZE: 10 * 1024 * 1024, // 10MB
  DOCUMENT_MAX_SIZE: 20 * 1024 * 1024, // 20MB
} as const;

export const ALLOWED_FILE_TYPES = {
  IMAGE: ["image/jpeg", "image/png", "image/gif", "image/webp"] as string[],
  AVATAR: ["image/jpeg", "image/png", "image/gif", "image/webp"] as string[],
  DOCUMENT: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ] as string[],
};

export const UPLOAD_ERROR_MESSAGES = {
  INVALID_AVATAR_TYPE:
    "Invalid avatar file type. Only JPEG, PNG, GIF, and WebP are allowed",
  INVALID_IMAGE_TYPE:
    "Invalid image file type. Only JPEG, PNG, GIF, and WebP are allowed",
  INVALID_DOCUMENT_TYPE:
    "Invalid document file type. Only PDF and Word documents are allowed",
  AVATAR_SIZE_EXCEEDED: "Avatar file size exceeds 5MB limit",
  IMAGE_SIZE_EXCEEDED: "Image file size exceeds 10MB limit",
  DOCUMENT_SIZE_EXCEEDED: "Document file size exceeds 20MB limit",
  NO_FILE_PROVIDED: "No file provided",
} as const;

export const STORAGE_PRESIGNED_EXPIRY_SECONDS = 3600;
export const MILLIS_PER_SECOND = 1000;
