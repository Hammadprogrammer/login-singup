import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { enforceRateLimit, LIMITS } from "@/lib/rate-limit";
import { cleanString, cleanText, normalizeEmail, isEmail, isHoneypotTripped, toInt } from "@/lib/validate";
import { sendContactNotification } from "@/lib/mail";
import { getTailoringGarment, TAILORING_FITS, TAILORING_FABRIC } from "@/lib/site";

/**
 * POST /api/tailoring — public made-to-measure (darzi) request.
 * Stored in the admin Messages inbox (ContactMessage) with a
 * "Tailoring request · <garment>" subject, so no schema change is needed.
 */
export async function POST(req: NextRequest) {
  try {
    const limited = enforceRateLimit(req, "tailoring", LIMITS.contact);
    if (limited) return limited;

    const body = await req.json().catch(() => ({}));
    if (isHoneypotTripped(body)) return NextResponse.json({ message: "Request received." }, { status: 201 });

    const name = cleanText(body.name, 100);
    const email = normalizeEmail(body.email);
    const phone = cleanText(body.phone, 30);
    const garment = getTailoringGarment(String(body.garment || ""));
    const fit = TAILORING_FITS.find((f) => f === body.fit) ?? "Regular";
    const fabric = TAILORING_FABRIC.find((f) => f.value === body.fabric) ?? TAILORING_FABRIC[0];
    const quantity = Math.min(Math.max(toInt(body.quantity, 1), 1), 20);
    const unit = body.unit === "cm" ? "cm" : "in";
    const notes = cleanString(body.notes, 1500);

    if (name.length < 2) return NextResponse.json({ error: "Please enter your name" }, { status: 400 });
    if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email" }, { status: 400 });
    if (!/^[+\d][\d\s-]{6,}$/.test(phone)) return NextResponse.json({ error: "Please enter a valid phone / WhatsApp number" }, { status: 400 });
    if (!garment) return NextResponse.json({ error: "Please choose what you want stitched" }, { status: 400 });

    const raw = (body.measurements && typeof body.measurements === "object" ? body.measurements : {}) as Record<string, unknown>;
    const lines: string[] = [];
    let filled = 0;
    for (const m of garment.measurements) {
      const v = Number(raw[m.key]);
      if (Number.isFinite(v) && v > 0 && v < 400) {
        filled++;
        lines.push(`  ${m.label}: ${Math.round(v * 10) / 10} ${unit}`);
      } else {
        lines.push(`  ${m.label}: —`);
      }
    }
    // Fewer than 3 measurements is fine only if they left a note (e.g. "book a fitting").
    if (filled < 3 && notes.length < 10) {
      return NextResponse.json({ error: "Please fill in at least 3 measurements, or add a note (e.g. that you'd like a fitting at our studio)" }, { status: 400 });
    }

    const message = [
      `Garment: ${garment.label} × ${quantity}`,
      `Fit: ${fit}`,
      `Fabric: ${fabric.label}`,
      `Phone / WhatsApp: ${phone}`,
      "",
      `Measurements (${unit}):`,
      ...lines,
      ...(notes ? ["", "Notes:", notes] : []),
    ].join("\n");

    const saved = await prisma.contactMessage.create({
      data: { name, email, subject: `Tailoring request · ${garment.label}`, message },
    });
    void sendContactNotification(saved);

    return NextResponse.json(
      { message: "Thank you! Our tailor will call or WhatsApp you within 24 hours to confirm details and price." },
      { status: 201 }
    );
  } catch (error) {
    console.error("TAILORING_POST_ERROR:", error);
    return NextResponse.json({ error: "Failed to send request" }, { status: 500 });
  }
}
