/**
 * Idempotent admin setup for the single-admin model.
 *
 * The store has exactly ONE admin: the Gmail address in ADMIN_EMAIL, and that
 * account can only open the admin panel by signing in with Google. This script
 * marks that row as ADMIN (creating it if needed) and demotes any other admin
 * rows to USER. No password is set — admin sign-in is Google-only.
 *
 * Run with:  npm run create-admin
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!email) throw new Error("ADMIN_EMAIL must be set to the admin's Gmail address.");

  const admin = await prisma.user.upsert({
    where: { email },
    update: { role: "ADMIN" },
    create: { email, name: "Administrator", role: "ADMIN", provider: "google" },
  });

  const demoted = await prisma.user.updateMany({
    where: { role: { in: ["ADMIN", "SUBADMIN"] }, NOT: { id: admin.id } },
    data: { role: "USER" },
  });

  console.log(`✅ Admin ready: ${admin.email} (id=${admin.id}). Sign in with Google to open /dashboard.`);
  if (demoted.count) console.log(`   Demoted ${demoted.count} other admin account(s) to USER.`);
}

main()
  .catch((err) => {
    console.error("❌ Failed to set up admin:", err.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
