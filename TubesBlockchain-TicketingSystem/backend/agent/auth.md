# AUTHENTICATION MODULE

## Overview

The authentication system uses wallet signature verification combined with JWT tokens for secure, wallet-based authentication.

---

## Authentication Flow

```
1. User connects wallet (MetaMask)
2. Frontend requests nonce from backend
3. Backend generates random nonce and stores temporarily
4. User signs message with nonce using wallet
5. Frontend sends signature to backend
6. Backend verifies signature matches wallet address
7. Backend generates JWT token
8. Frontend stores token and uses for subsequent requests
```

---

## DTOs

### NonceRequestDTO

```typescript
interface NonceRequestDTO {
  walletAddress: string; // Required, valid Ethereum address
}
```

### NonceResponseDTO

```typescript
interface NonceResponseDTO {
  nonce: string; // Random UUID
  message: string; // Message to sign
  expiresAt: string; // ISO 8601 timestamp
}
```

### VerifySignatureDTO

```typescript
interface VerifySignatureDTO {
  walletAddress: string; // Required
  signature: string; // Required, hex string (0x...)
  nonce: string; // Required, must match requested nonce
}
```

### AuthResponseDTO

```typescript
interface AuthResponseDTO {
  token: string; // JWT token
  expiresIn: number; // Seconds until expiration (e.g., 86400 = 24h)
  user: {
    id: string;
    walletAddress: string;
    email: string;
    role: 'BUYER' | 'ORGANIZER' | 'VENUE' | 'ADMIN';
    displayName: string | null;
    avatarUrl: string | null;
  };
}
```

### RefreshTokenDTO

```typescript
interface RefreshTokenDTO {
  refreshToken: string; // Required
}
```

---

## DAO

```typescript
class AuthDAO {
  /**
   * Store nonce temporarily (Redis)
   * Key: auth:nonce:{walletAddress}
   * Value: {nonce, expiresAt}
   * TTL: 5 minutes
   */
  async storeNonce(
    walletAddress: string,
    nonce: string,
    expiresAt: Date
  ): Promise<void>;

  /**
   * Get nonce for wallet address
   * Redis: GET auth:nonce:{walletAddress}
   */
  async getNonce(
    walletAddress: string
  ): Promise<{ nonce: string; expiresAt: Date } | null>;

  /**
   * Delete nonce after verification
   * Redis: DEL auth:nonce:{walletAddress}
   */
  async deleteNonce(walletAddress: string): Promise<void>;

  /**
   * Store refresh token (Redis)
   * Key: auth:refresh:{userId}
   * Value: {refreshToken, expiresAt}
   * TTL: 7 days
   */
  async storeRefreshToken(
    userId: string,
    refreshToken: string,
    expiresAt: Date
  ): Promise<void>;

  /**
   * Get refresh token
   * Redis: GET auth:refresh:{userId}
   */
  async getRefreshToken(
    userId: string
  ): Promise<{ refreshToken: string; expiresAt: Date } | null>;

  /**
   * Delete refresh token (logout)
   * Redis: DEL auth:refresh:{userId}
   */
  async deleteRefreshToken(userId: string): Promise<void>;

  /**
   * Blacklist JWT token (logout before expiry)
   * Key: auth:blacklist:{tokenId}
   * Value: true
   * TTL: Remaining token lifetime
   */
  async blacklistToken(tokenId: string, expiresAt: Date): Promise<void>;

  /**
   * Check if token is blacklisted
   * Redis: EXISTS auth:blacklist:{tokenId}
   */
  async isTokenBlacklisted(tokenId: string): Promise<boolean>;
}
```

---

## API Endpoints

### 1. Request Nonce

**POST** `/auth/nonce`

**Request:** `NonceRequestDTO`

**Response:** `NonceResponseDTO`

**Example:**

```typescript
// Request
{
  "walletAddress": "0x1234567890abcdef1234567890abcdef12345678"
}

// Response
{
  "success": true,
  "data": {
    "nonce": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "message": "Sign this message to authenticate: a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "expiresAt": "2024-01-20T10:05:00.000Z"
  }
}
```

---

### 2. Verify Signature & Login

**POST** `/auth/verify`

**Request:** `VerifySignatureDTO`

**Response:** `AuthResponseDTO`

**Example:**

```typescript
// Request
{
  "walletAddress": "0x1234567890abcdef1234567890abcdef12345678",
  "signature": "0xabc123def456...",
  "nonce": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}

// Response
{
  "success": true,
  "data": {
    "REDACTED,
    "expiresIn": 86400,
    "user": {
      "id": "user_123",
      "walletAddress": "0x1234567890abcdef1234567890abcdef12345678",
      "email": "user@example.com",
      "role": "BUYER",
      "displayName": "John Doe",
      "avatarUrl": null
    }
  }
}
```

---

### 3. Refresh Token

**POST** `/auth/refresh`

**Request:** `RefreshTokenDTO`

**Response:** `AuthResponseDTO`

---

### 4. Logout

**POST** `/auth/logout`

**Auth Required:** Yes

**Response:**

```typescript
{
  "success": true,
  "data": {
    "message": "Logged out successfully"
  }
}
```

---

### 5. Verify Token (Optional)

**GET** `/auth/verify-token`

**Auth Required:** Yes

**Response:**

```typescript
{
  "success": true,
  "data": {
    "valid": true,
    "userId": "user_123",
    "role": "BUYER",
    "expiresAt": "2024-01-21T10:00:00.000Z"
  }
}
```

---

## Business Logic

### Nonce Generation Flow:

1. Validate wallet address format
2. Generate random nonce (UUID v4)
3. Store nonce in Redis with 5-minute TTL
4. Return nonce and message to sign
5. Message format: `"Sign this message to authenticate: {nonce}"`

### Signature Verification Flow:

1. Validate input (walletAddress, signature, nonce)
2. Retrieve stored nonce from Redis → `AuthDAO.getNonce()`
3. Check nonce exists and not expired
4. Verify signature using ecrecover:
   ```typescript
   const message = `Sign this message to authenticate: ${nonce}`;
   const recoveredAddress = ethers.utils.verifyMessage(message, signature);
   ```
5. Compare recovered address with claimed wallet address (case-insensitive)
6. If match:
   - Delete used nonce → `AuthDAO.deleteNonce()`
   - Check if user exists → `UserDAO.findByWalletAddress()`
   - If user doesn't exist → Auto-create new user
   - Generate JWT token with payload:
     ```typescript
     {
       userId: user.id,
       walletAddress: user.walletAddress,
       role: user.role,
       iat: issuedAt,
       exp: expiresAt,
       jti: tokenId  // Unique token ID for blacklisting
     }
     ```
   - Generate refresh token
   - Store refresh token in Redis
   - Return tokens and user data
7. If no match → Return error

### Token Generation:

```typescript
const payload = {
  userId: user.id,
  walletAddress: user.walletAddress.toLowerCase(),
  role: user.role,
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 86400, // 24 hours
  jti: generateUUID(),
};

const token = jwt.sign(payload, JWT_SECRET);
```

### Token Refresh Flow:

1. Validate refresh token
2. Retrieve stored refresh token from Redis
3. Compare tokens
4. If valid:
   - Generate new JWT token
   - Generate new refresh token
   - Update stored refresh token
   - Return new tokens
5. If invalid → Return error

### Logout Flow:

1. Extract token from Authorization header
2. Decode token to get tokenId (jti) and expiry
3. Blacklist token → `AuthDAO.blacklistToken()`
4. Delete refresh token → `AuthDAO.deleteRefreshToken()`
5. Return success

---

## Middleware

### AuthMiddleware

```typescript
class AuthMiddleware {
  /**
   * Verify JWT token and attach user to request
   */
  async authenticate(req, res, next) {
    // 1. Extract token from Authorization header
    const token = extractToken(req.headers.authorization);

    // 2. Verify token signature
    const decoded = jwt.verify(token, JWT_SECRET);

    // 3. Check if token is blacklisted
    const isBlacklisted = await AuthDAO.isTokenBlacklisted(decoded.jti);
    if (isBlacklisted) throw new Error('Token revoked');

    // 4. Check if token is expired
    if (decoded.exp < Date.now() / 1000) throw new Error('Token expired');

    // 5. Get user from database
    const user = await UserDAO.findById(decoded.userId);
    if (!user) throw new Error('User not found');

    // 6. Attach user to request
    req.user = user;
    req.tokenId = decoded.jti;

    next();
  }

  /**
   * Verify user has required role
   */
  requireRole(...roles: string[]) {
    return (req, res, next) => {
      if (!req.user) throw new Error('Not authenticated');
      if (!roles.includes(req.user.role))
        throw new Error('Insufficient permissions');
      next();
    };
  }

  /**
   * Optional authentication (sets user if token valid)
   */
  optionalAuth(req, res, next) {
    try {
      this.authenticate(req, res, next);
    } catch (error) {
      // No user attached, but continue
      next();
    }
  }
}
```

### Usage:

```typescript
// Require authentication
router.get('/tickets', AuthMiddleware.authenticate, getMyTickets);

// Require specific role
router.post(
  '/categories',
  AuthMiddleware.authenticate,
  AuthMiddleware.requireRole('ADMIN'),
  createCategory
);

// Optional authentication
router.get('/events', AuthMiddleware.optionalAuth, getEvents);
```

---

## Validation Rules

### NonceRequestDTO:

- `walletAddress`: Required, valid Ethereum address (0x + 40 hex chars)

### VerifySignatureDTO:

- `walletAddress`: Required, valid Ethereum address
- `signature`: Required, hex string starting with 0x
- `nonce`: Required, valid UUID format

### Wallet Address Validation:

```typescript
const isValidAddress = (address: string): boolean => {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};
```

### Signature Validation:

```typescript
const isValidSignature = (signature: string): boolean => {
  return /^0x[a-fA-F0-9]{130}$/.test(signature);
};
```

---

## Security Considerations

### Nonce Security:

- Nonces are single-use (deleted after verification)
- Nonces expire after 5 minutes
- Nonces are random (UUID v4)
- Prevent replay attacks

### Token Security:

- Tokens use HS256 algorithm (or RS256 for production)
- Tokens have expiration (24 hours)
- Tokens can be blacklisted (logout)
- Tokens contain minimal data (no sensitive info)
- Tokens use unique ID (jti) for tracking

### Signature Security:

- Signatures verified using elliptic curve cryptography
- Message format is standardized
- Recovered address must match claimed address
- Prevents impersonation attacks

### Rate Limiting:

```typescript
// Nonce endpoint: 10 requests per minute per IP
rateLimit({ windowMs: 60000, max: 10 });

// Verify endpoint: 5 requests per minute per IP
rateLimit({ windowMs: 60000, max: 5 });
```

### HTTPS Only:

- All authentication endpoints require HTTPS
- Tokens transmitted over secure connection
- Prevent man-in-the-middle attacks

---

## Error Handling

### Common Errors:

**AUTH_REQUIRED** (401):

- No token provided
- Token missing from header

**AUTH_INVALID** (401):

- Invalid token signature
- Malformed token
- Token expired
- Token blacklisted
- Invalid signature
- Signature verification failed
- Nonce expired or invalid

**FORBIDDEN** (403):

- Insufficient permissions
- Wrong role for operation

**VALIDATION_ERROR** (400):

- Invalid wallet address format
- Invalid signature format
- Missing required fields

**RATE_LIMIT** (429):

- Too many requests

---

## Token Storage (Frontend)

### Recommended Approach:

```typescript
// Store in memory for security (lost on refresh)
let accessToken = null;

// Store refresh token in httpOnly cookie (secure)
// Or in secure localStorage with encryption

// On page load
const refreshToken = getCookie('refreshToken');
if (refreshToken) {
  const { token } = await fetch('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
  accessToken = token;
}
```

### Security Trade-offs:

**localStorage**:

- ✅ Persists across page refresh
- ❌ Vulnerable to XSS attacks
- ❌ Accessible by JavaScript

**sessionStorage**:

- ✅ Cleared on tab close
- ❌ Vulnerable to XSS attacks
- ❌ Lost on refresh

**Memory only**:

- ✅ Not accessible by XSS
- ❌ Lost on page refresh
- ✅ Most secure

**httpOnly Cookie**:

- ✅ Not accessible by JavaScript
- ✅ Persists across refresh
- ✅ Most secure for refresh tokens
- ❌ Requires backend cookie handling

---

## Auto-User Creation

When a wallet connects for the first time:

```typescript
// In verify endpoint
let user = await UserDAO.findByWalletAddress(walletAddress);

if (!user) {
  // Auto-create user
  user = await UserDAO.create({
    id: walletAddress.toLowerCase(),
    walletAddress: walletAddress.toLowerCase(),
    email: `${walletAddress.toLowerCase()}@wallet.local`, // Temporary
    role: 'BUYER',
  });

  // Auto-create analytics
  await UserAnalyticsDAO.create(user.id);
}
```

User can later update their email and profile.

---

## Token Payload

### JWT Payload Structure:

```typescript
{
  // Standard claims
  "iat": 1704000000,              // Issued at (timestamp)
  "exp": 1704086400,              // Expires at (timestamp)
  "jti": "unique-token-id",       // Token ID (for blacklisting)

  // Custom claims
  "userId": "user_123",           // User ID
  "walletAddress": "0x1234...",   // Wallet address (lowercase)
  "role": "BUYER"                 // User role
}
```

### Decoding Token (Frontend):

```typescript
import { jwtDecode } from 'jwt-decode';

const decoded = jwtDecode(token);
console.log(decoded.userId); // "user_123"
console.log(decoded.role); // "BUYER"
console.log(decoded.exp); // 1704086400

// Check if expired
const isExpired = decoded.exp * 1000 < Date.now();
```

---

## Session Management

### Active Sessions:

- One active session per user (last login)
- Previous tokens invalidated on new login
- Use refresh tokens for long sessions

### Remember Me:

```typescript
// Short session (1 day)
expiresIn: 86400;

// Long session (7 days) with refresh token
expiresIn: 86400;
refreshTokenExpiresIn: 604800;
```

---

## Testing Authentication

### Test Flow:

```typescript
// 1. Request nonce
const { nonce, message } = await fetch('/auth/nonce', {
  method: 'POST',
  body: JSON.stringify({ walletAddress: '0x...' }),
});

// 2. Sign message with MetaMask
const signature = await ethereum.request({
  method: 'personal_sign',
  params: [message, walletAddress],
});

// 3. Verify and login
const { token, user } = await fetch('/auth/verify', {
  method: 'POST',
  body: JSON.stringify({ walletAddress, signature, nonce }),
});

// 4. Use token for authenticated requests
const tickets = await fetch('/tickets', {
  headers: { Authorization: `Bearer ${token}` },
});
```

---

## Related Modules

- **User Module**: User creation and management
- **All Protected Modules**: Require authentication
