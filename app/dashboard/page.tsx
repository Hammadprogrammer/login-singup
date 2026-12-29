import type { Metadata } from "next";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getAuthUser, isAdminSession } from "@/lib/auth";
import DashboardClient from "@/component/dashboard/dashboard-client";

export const metadata: Metadata = { title: "Admin panel", robots: { index: false, follow: false } };

export default async function DashboardPage() {
  const user = await getAuthUser();
  if (!user) redirect("/login?redirect=/dashboard");

  // Only addresses listed in ADMIN_EMAIL (Google or .env password sign-in) get in.
  // Re-check against the database so a stale/deleted account can't.
  const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: { email: true } });
  if (!dbUser || !isAdminSession({ ...user, email: dbUser.email })) redirect("/");

  return <DashboardClient adminEmail={dbUser.email} />;
}
