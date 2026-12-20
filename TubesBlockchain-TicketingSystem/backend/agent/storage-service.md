# Storage Service Documentation

## Overview

The `StorageService` is a reusable utility in `src/lib/storage.ts` that provides MinIO/S3 file upload capabilities across the entire application.

## Configuration

Add these environment variables to your `.env` file:

```env
# MinIO Configuration
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=ticketing-uploads
MINIO_PUBLIC_URL=http://localhost:9000
```

## Usage Examples

### 1. Upload Avatar (User Profile)

```typescript
import { storageService } from '../../../lib/storage';

// In your controller or service
const avatarUrl = await storageService.uploadAvatar(buffer, 'profile.jpg');

// Update user with new avatar URL
await userService.updateUserProfile(userId, { avatarUrl });
```

### 2. Upload General Image

```typescript
import { storageService } from '../../../lib/storage';

// Upload event banner
const bannerUrl = await storageService.uploadImage(
  buffer,
  'event-banner.png',
  'events' // folder name
);
```

### 3. Upload Any File

```typescript
import { storageService } from '../../../lib/storage';

// Upload PDF ticket
const ticketUrl = await storageService.uploadFile(
  buffer,
  'ticket.pdf',
  'tickets',
  'application/pdf'
);
```

### 4. Delete File

```typescript
import { storageService } from '../../../lib/storage';

// Delete by URL
await storageService.deleteFileByUrl(oldAvatarUrl);

// Or delete by object name
await storageService.deleteFile('avatars/abc123.jpg');
```

### 5. Generate Presigned URL (Private Files)

```typescript
import { storageService } from '../../../lib/storage';

// Generate temporary download link (expires in 1 hour)
const downloadUrl = await storageService.getPresignedUrl(
  'private/document.pdf',
  3600
);
```

### 6. List Files in Folder

```typescript
import { storageService } from '../../../lib/storage';

// List all avatars
const avatars = await storageService.listFiles('avatars');
console.log(avatars); // ['avatars/abc123.jpg', 'avatars/def456.png', ...]
```

## API Methods

### `uploadFile(file, filename, folder?, contentType?)`

- **file**: `Buffer | NodeJS.ReadableStream`
- **filename**: Original filename (extension will be preserved)
- **folder**: Optional folder/prefix (default: 'uploads')
- **contentType**: MIME type (default: 'application/octet-stream')
- **Returns**: Public URL of uploaded file

### `uploadImage(file, filename, folder?)`

- Specifically for images with automatic content-type detection
- Supports: JPG, JPEG, PNG, GIF, WebP, SVG
- **Returns**: Public URL of uploaded image

### `uploadAvatar(file, filename)`

- Convenience method for uploading avatars
- Automatically stores in 'avatars' folder
- **Returns**: Public URL of avatar

### `deleteFile(objectName)`

- Delete by object name/path
- **Example**: `'avatars/abc123.jpg'`

### `deleteFileByUrl(url)`

- Delete by public URL
- Automatically extracts object name from URL

### `getPublicUrl(objectName)`

- Get public URL for an object
- **Returns**: Full public URL

### `getPresignedUrl(objectName, expirySeconds?)`

- Generate temporary access URL
- **expirySeconds**: URL validity duration (default: 3600 = 1 hour)
- **Returns**: Presigned URL

### `listFiles(folder)`

- List all files in a folder
- **Returns**: Array of object names

## Example: Full Upload Flow in Controller

```typescript
import { createRoute, OpenAPIHono } from '@hono/zod-openapi';
import { storageService } from '../../../lib/storage';
import { authMiddleware } from '../../../middleware/auth.middleware';

const uploadAvatarRoute = createRoute({
  method: 'post',
  path: '/avatar',
  tags: ['Users'],
  middleware: [authMiddleware] as const,
  // ... route definition
});

userController.openapi(uploadAvatarRoute, async c => {
  const userId = c.get('user').userId;

  // Parse multipart form data
  const body = await c.req.parseBody();
  const avatarFile = body['avatar'];

  // Validate file
  if (!avatarFile || typeof avatarFile === 'string') {
    return c.json({ error: 'No file provided' }, 400);
  }

  // Validate type and size
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(avatarFile.type)) {
    return c.json({ error: 'Invalid file type' }, 400);
  }

  const maxSize = 5 * 1024 * 1024; // 5MB
  if (avatarFile.size > maxSize) {
    return c.json({ error: 'File too large' }, 400);
  }

  // Convert to buffer
  const arrayBuffer = await avatarFile.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Upload to MinIO
  const avatarUrl = await storageService.uploadAvatar(buffer, avatarFile.name);

  // Update user profile
  await userService.updateUserProfile(userId, { avatarUrl });

  return c.json({ avatarUrl }, 200);
});
```

## Folder Structure Convention

Organize your uploads by purpose:

- `avatars/` - User profile avatars
- `events/` - Event images, banners
- `tickets/` - Ticket PDFs, QR codes
- `venues/` - Venue images
- `documents/` - Legal documents, contracts
- `private/` - Private files (use presigned URLs)

## Security Notes

1. **Public Bucket**: By default, the bucket allows public read access for all files
2. **Private Files**: For sensitive files, use a different bucket or `getPresignedUrl()`
3. **File Validation**: Always validate file type and size in your controller
4. **Unique Filenames**: The service automatically generates unique filenames using nanoid
5. **Delete Old Files**: Remember to delete old files when updating (e.g., old avatars)

## Example: Delete Old Avatar When Uploading New One

```typescript
// Get current user
const user = await userService.getUserProfile(userId);

// Delete old avatar if exists
if (user.avatarUrl) {
  await storageService.deleteFileByUrl(user.avatarUrl);
}

// Upload new avatar
const newAvatarUrl = await storageService.uploadAvatar(buffer, filename);

// Update profile
await userService.updateUserProfile(userId, { avatarUrl: newAvatarUrl });
```

## MinIO Setup (Docker)

```yaml
# docker-compose.yml
services:
  minio:
    image: minio/minio
    ports:
      - '9000:9000'
      - '9001:9001'
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    command: server /data --console-address ":9001"
    volumes:
      - minio_data:/data

volumes:
  minio_data:
```

Access MinIO Console at: `http://localhost:9001`
