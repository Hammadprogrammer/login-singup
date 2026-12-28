import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { generateToken, authCookieOptions, isAdminEmail } from "@/lib/auth";
import { enforceRateLimit, LIMITS } from "@/lib/rate-limit";
import { normalizeEmail, isEmail } from "@/lib/validate";

const INVALID = () => NextResponse.json({ error: "Invalid email or password" }, { status: 401 });

export async function POST(req: NextRequest) {
  try {
    const limited = enforceRateLimit(req, "login", LIMITS.login);
    if (limited) return limited;

    const body = await req.json().catch(() => ({}));
    const { email, password } = body ?? {};

    if (typeof email !== "string" || typeof password !== "string" || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }
    const normalizedEmail = normalizeEmail(email);
    if (!isEmail(normalizedEmail) || password.length > 128) return INVALID();

    // Second limiter keyed by account, so a distributed brute force on one
    // mailbox is still throttled.
    const perEmail = enforceRateLimit(req, "login-email", LIMITS.loginPerEmail, normalizedEmail);
    if (perEmail) return perEmail;

    // The admin account can only open the panel through Google sign-in.
    if (isAdminEmail(normalizedEmail)) {
      return NextResponse.json(
        { error: "The admin account signs in with Google only. Please use “Continue with Google”." },
        { status: 403 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!user) {
      // Burn comparable time so missing accounts aren't distinguishable by latency.
      await bcrypt.compare(password, "$2a$12$CwTycUXWue0Thq9StjUM0uJ8Zs0u1QGZ6rXoP0v2zJ7lJ6bN0aOaW");
      return INVALID();
    }

    if (!user.password) {
      if (user.provider === "google") {
        return NextResponse.json(
          { error: "This account uses Google sign-in. Please continue with Google." },
          { status: 403 }
        );
      }
      return INVALID();
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return INVALID();

    // Password sessions are always customer sessions.
    const role = "USER" as const;
    const token = generateToken({ id: user.id, email: user.email, role, via: "password" });

    const response = NextResponse.json({
      message: "Login successful",
      redirect: "/",
      user: { id: user.id, email: user.email, name: user.name, role },
    });
    response.cookies.set("token", token, authCookieOptions);
    return response;
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
