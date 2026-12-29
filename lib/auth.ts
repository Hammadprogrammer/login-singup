import jwt from "jsonwebtoken";
import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET;

// A missing secret means auth genuinely cannot work — but we must NOT throw at
// module load, otherwise every route that imports this file returns a 500.
// We fall back to a clearly-marked dev secret and warn loudly instead.
if (!JWT_SECRET) {
  console.warn(
    "[auth] JWT_SECRET is not set. Using an insecure development fallback. " +
      "Set a strong JWT_SECRET (32+ chars) in your .env for production."
  );
} else if (JWT_SECRET.length < 16) {
  console.warn(
    "[auth] JWT_SECRET is weak (<16 chars). Use a longer secret (32+ chars) for production."
  );
}

const SECRET: string = JWT_SECRET || "dev-only-insecure-secret-change-me";
const TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface AuthUser {
  id: number;
  email: string;
  role: "USER" | "ADMIN";
  /** How this session signed in (Google or email + password). */
  via?: "google" | "password";
}

/**
 * Admin model: the admins are the email addresses listed in ADMIN_EMAIL
 * (comma-separated, e.g. "a@gmail.com, b@gmail.com"). They sign in either with
 * Google or with their email + the shared ADMIN_PASSWORD from .env.
 * Every other account is a plain customer, whatever its database row says.
 */
export function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAIL ?? "")
    .split(/[,;\s]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return getAdminEmails().includes(email.trim().toLowerCase());
}

/** Constant-time check of a password against ADMIN_PASSWORD (never stored in the DB). */
export function checkAdminPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = createHash("sha256").update(password).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

/** True only for an ADMIN_EMAIL address with an admin session. */
export function isAdminSession(user: AuthUser | null | undefined): boolean {
  return (
    !!user &&
    user.role === "ADMIN" &&
    (user.via === "google" || user.via === "password") &&
    isAdminEmail(user.email)
  );
}

export function generateToken(payload: AuthUser) {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): AuthUser | null {
  try {
    return jwt.verify(token, SECRET) as AuthUser;
  } catch {
    return null;
  }
}

/** Standard secure cookie options used everywhere we set the auth token. */
export const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: TOKEN_MAX_AGE,
};

/** Read + verify the auth token from the incoming request cookies. */
export function getUserFromRequest(req: NextRequest): AuthUser | null {
  const token = req.cookies.get("token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

/** Read + verify the auth token from the Next.js server cookie store. */
export async function getAuthUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

/** Returns the user only if they are an ADMIN, otherwise null. */
export async function getAdminUser(): Promise<AuthUser | null> {
  const user = await getAuthUser();
  return isAdminSession(user) ? user : null;
}

export function isAdminRequest(req: NextRequest): boolean {
  return isAdminSession(getUserFromRequest(req));
}

export const UNAUTHORIZED = () =>
  NextResponse.json({ error: "Unauthorized - please login" }, { status: 401 });
export const FORBIDDEN = () =>
  NextResponse.json({ error: "Forbidden" }, { status: 403 });

/** Verified user from the request cookie, or null. */
export function requireUser(req: NextRequest): AuthUser | null {
  return getUserFromRequest(req);
}

/** Verified ADMIN from the request cookie, or null. */
export function requireAdmin(req: NextRequest): AuthUser | null {
  const user = getUserFromRequest(req);
  return isAdminSession(user) ? user : null;
}
