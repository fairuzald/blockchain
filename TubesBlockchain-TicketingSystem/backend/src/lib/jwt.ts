import * as jose from "jose";
import { env } from "../config";
import { MILLIS_PER_SECOND } from "./constants";

export interface DecodedToken {
  userId: string;
  role: string;
  tokenId: string;
  expiresAt: Date;
}

const secret = new TextEncoder().encode(env.JWT_SECRET);

export async function generateToken(
  userId: string,
  role: string,
  tokenId: string
): Promise<string> {
  return await new jose.SignJWT({ userId, role, tokenId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${env.JWT_EXPIRES_IN}s`)
    .sign(secret);
}

export async function generateRefreshToken(
  userId: string,
  tokenId: string
): Promise<string> {
  return await new jose.SignJWT({ userId, tokenId, type: "refresh" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${env.REFRESH_TOKEN_EXPIRES_IN}s`)
    .sign(secret);
}

export async function verifyToken(token: string): Promise<DecodedToken> {
  const { payload } = await jose.jwtVerify(token, secret);
  return {
    userId: payload.userId as string,
    role: payload.role as string,
    tokenId: payload.tokenId as string,
    expiresAt: new Date((payload.exp as number) * MILLIS_PER_SECOND),
  };
}

export async function verifyRefreshToken(
  token: string
): Promise<{ userId: string; tokenId: string }> {
  const { payload } = await jose.jwtVerify(token, secret);
  if (payload.type !== "refresh") throw new Error("Invalid token type");
  return {
    userId: payload.userId as string,
    tokenId: payload.tokenId as string,
  };
}

export function extractBearerToken(header?: string): string | null {
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice(7);
}
