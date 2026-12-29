/**
 * Idempotent admin setup.
 *
 * Admins are the addresses in ADMIN_EMAIL (comma-separated). They sign in with
 * Google or with their email + the shared ADMIN_PASSWORD from .env (the
 * password is never stored in the DB). This script marks those rows as ADMIN
 * (creating them if needed) and demotes any other admin rows to USER.
 *
 * Run with:  npm run create-admin
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const emails = (process.env.ADMIN_EMAIL ?? "")
    .split(/[,;\s]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (!emails.length) throw new Error("ADMIN_EMAIL must list at least one admin email (comma-separated).");

  for (const email of emails) {
    await prisma.user.upsert({
      where: { email },
      update: { role: "ADMIN" },
      create: { email, name: "Administrator", role: "ADMIN", provider: "credentials" },
    });
  }

  const demoted = await prisma.user.updateMany({
    where: { role: { in: ["ADMIN", "SUBADMIN"] }, email: { notIn: emails } },
    data: { role: "USER" },
  });

  console.log(`✅ ${emails.length} admin account(s) ready. Sign in at /login with the admin email + ADMIN_PASSWORD, or with Google.`);
  if (demoted.count) console.log(`   Demoted ${demoted.count} other admin account(s) to USER.`);
}

main()
  .catch((err) => {
    console.error("❌ Failed to set up admins:", err.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
