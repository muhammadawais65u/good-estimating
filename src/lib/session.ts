import { SignJWT, jwtVerify } from "jose";

/**
 * Signed session cookie (HS256 JWT). Edge-safe — also imported by src/proxy.ts.
 * Holds only the admin id and email; nothing sensitive.
 */
export const SESSION_COOKIE = "ge_session";
export const SESSION_DAYS = 7;

export type SessionPayload = { uid: number; email: string };

function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set (at least 32 characters).");
  }
  return new TextEncoder().encode(secret);
}

export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(key());
}

export async function decrypt(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), {
      algorithms: ["HS256"],
    });
    if (typeof payload.uid !== "number" || typeof payload.email !== "string") {
      return null;
    }
    return { uid: payload.uid, email: payload.email } as SessionPayload;
  } catch {
    return null;
  }
}
