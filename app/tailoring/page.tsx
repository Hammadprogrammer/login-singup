import type { Metadata } from "next";
import Link from "next/link";
import { Ruler, Scissors, Shirt, Truck, Phone, CheckCircle2 } from "lucide-react";
import { SITE, TAILORING_GARMENTS } from "@/lib/site";
import Reveal from "@/component/ui/Reveal";
import TailoringForm from "@/component/tailoring/TailoringForm";

export const metadata: Metadata = {
  title: "Custom tailoring (Darzi)",
  description: `Made-to-measure shirts, trousers and pants stitched to your exact measurements by ${SITE.name}'s in-house tailors.`,
};

const STEPS = [
  { icon: Shirt, title: "Choose your garment", text: "Shirt, trouser, pant or a matching set — formal or casual." },
  { icon: Ruler, title: "Send your measurements", text: "Use our guide below, or book a free fitting at our studio." },
  { icon: Scissors, title: "We cut & stitch", text: "Your piece is cut by hand and stitched by our master darzi." },
  { icon: Truck, title: "Delivered to your door", text: "Ready in 5–10 days. Free alteration if the fit isn't right." },
];

const FAQ = [
  { q: "Can I bring my own fabric?", a: "Yes. Choose “I'll provide my own fabric” and we'll arrange pickup, or drop it at our studio." },
  { q: "I don't know my measurements.", a: "No problem — fill in what you can (or measure a shirt/trouser that fits you well) and add a note. You can also book a free fitting at our studio." },
  { q: "How much does it cost?", a: "Price depends on fabric and design. Our tailor confirms the exact price on call/WhatsApp before any work starts — you pay nothing until you approve." },
  { q: "What if it doesn't fit?", a: "One free alteration is included with every made-to-measure order." },
];

export default function TailoringPage() {
  return (
    <div>
      {/* Header */}
      <section className="relative overflow-hidden bg-ink text-bone">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/mens/hero-2.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-top opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/10" />
        <div className="relative mx-auto max-w-[1440px] px-6 lg:px-10 py-24 lg:py-32">
          <p className="eyebrow text-brass-2 mb-4 animate-fade-up">Made to measure · Darzi service</p>
          <h1 className="display text-5xl lg:text-7xl max-w-3xl mb-6 animate-fade-up delay-100">Your measurements. Your style. Stitched for you.</h1>
          <p className="text-bone/75 text-lg max-w-xl leading-relaxed mb-10 animate-fade-up delay-200">
            Custom shirts, trousers and pants cut and stitched by our in-house tailors — the perfect fit, without the hassle.
          </p>
          <div className="flex flex-wrap gap-3 animate-fade-up delay-300">
            <a href="#order" className="btn-brass">Start your order</a>
            <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="btn-outline-bone"><Phone size={14} /> {SITE.phone}</a>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-[1440px] px-6 lg:px-10 pt-20 lg:pt-28">
        <Reveal className="mb-12 max-w-2xl">
          <p className="eyebrow text-brass mb-3">How it works</p>
          <h2 className="display text-4xl lg:text-5xl">Four simple steps to a perfect fit.</h2>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 100} className="card p-7 relative">
              <span className="absolute top-6 right-6 font-serif text-4xl text-bone-3">0{i + 1}</span>
              <span className="h-12 w-12 rounded-full bg-bone flex items-center justify-center mb-6"><s.icon size={20} className="text-brass" /></span>
              <h3 className="font-semibold mb-2">{s.title}</h3>
              <p className="text-sm text-stone leading-relaxed">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* What we stitch */}
      <section className="mx-auto max-w-[1440px] px-6 lg:px-10 pt-20 lg:pt-28">
        <Reveal className="mb-12 max-w-2xl">
          <p className="eyebrow text-brass mb-3">What we stitch</p>
          <h2 className="display text-4xl lg:text-5xl">Made-to-measure menswear.</h2>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {TAILORING_GARMENTS.map((g, i) => (
            <Reveal key={g.value} delay={i * 100} className="card p-7 flex flex-col">
              <h3 className="display text-3xl mb-2">{g.label}</h3>
              <p className="text-sm text-stone leading-relaxed flex-1">{g.blurb}</p>
              <div className="mt-6 pt-5 border-t border-bone-3 flex items-center justify-between text-xs">
                <span className="text-stone">Ready in</span>
                <span className="font-semibold">{g.turnaround}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Order form */}
      <section id="order" className="mx-auto max-w-[1440px] px-6 lg:px-10 pt-20 lg:pt-28 scroll-mt-28">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16">
          <Reveal className="lg:col-span-4 space-y-8">
            <div>
              <p className="eyebrow text-brass mb-3">Order</p>
              <h2 className="display text-4xl lg:text-5xl mb-4">Request your custom piece.</h2>
              <p className="text-ink-3 leading-relaxed">Send your measurements and our tailor will call or WhatsApp you within 24 hours to confirm fabric, design and price.</p>
            </div>
            <div className="card p-6 space-y-4">
              <p className="font-semibold flex items-center gap-2"><Ruler size={16} className="text-brass" /> Measuring tips</p>
              <ul className="space-y-3 text-sm text-ink-3">
                {[
                  "Use a soft measuring tape and stand relaxed.",
                  "Keep the tape snug, not tight — one finger should fit under it.",
                  "Easiest: lay a shirt or trouser that fits you well flat and measure it.",
                  "Not sure? Fill what you can and add a note — we'll help.",
                ].map((t) => (
                  <li key={t} className="flex gap-2"><CheckCircle2 size={15} className="text-success shrink-0 mt-0.5" /> {t}</li>
                ))}
              </ul>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-bone-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/mens/about-1.jpg" alt="Shirts on hangers" className="absolute inset-0 h-full w-full object-cover" />
            </div>
          </Reveal>
          <Reveal delay={150} className="lg:col-span-8">
            <TailoringForm />
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-6 lg:px-10 pt-20 lg:pt-28">
        <Reveal className="mb-10 text-center">
          <p className="eyebrow text-brass mb-3">Questions</p>
          <h2 className="display text-4xl lg:text-5xl">Good to know</h2>
        </Reveal>
        <div className="space-y-3">
          {FAQ.map((f) => (
            <details key={f.q} className="card group p-6 open:shadow-md transition-shadow">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-medium">
                {f.q}
                <span className="text-brass text-xl leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="text-sm text-ink-3 leading-relaxed mt-4">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="text-center text-sm text-stone mt-10">
          Prefer ready-made? <Link href="/shirts" className="text-ink link-underline">Shop shirts</Link> or <Link href="/trousers" className="text-ink link-underline">trousers</Link>.
        </p>
      </section>
    </div>
  );
}
