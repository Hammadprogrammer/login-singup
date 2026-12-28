import Link from "next/link";
import { Mail, Phone, MapPin, Truck, RotateCcw, ShieldCheck } from "lucide-react";
import { SITE, CATEGORIES } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="bg-ink text-bone mt-24">
      {/* Help band */}
      <div className="border-b border-bone/10">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10 py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="eyebrow text-brass-2 mb-2">Darzi service</p>
            <p className="display text-3xl lg:text-4xl">Can&apos;t find your size? Get it stitched to measure.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/tailoring" className="btn-brass">Custom tailoring</Link>
            <Link href="/contact" className="btn-outline-bone">Contact us</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-6 lg:px-10 py-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-4">
          <p className="font-serif text-3xl tracking-[0.28em] font-semibold">{SITE.name}</p>
          <p className="text-sm text-bone/60 leading-relaxed max-w-sm">{SITE.description}</p>
          <ul className="space-y-2 text-xs text-bone/60">
            <li className="flex items-center gap-2"><Truck size={14} className="text-brass-2" /> Free shipping over ${SITE.freeShippingOver}</li>
            <li className="flex items-center gap-2"><RotateCcw size={14} className="text-brass-2" /> 14-day easy returns</li>
            <li className="flex items-center gap-2"><ShieldCheck size={14} className="text-brass-2" /> Secure checkout</li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bone mb-5">Shop</p>
          <ul className="space-y-3 text-sm text-bone/65">
            {CATEGORIES.map((c) => (
              <li key={c.slug}><Link href={`/${c.slug}`} className="hover:text-brass-2 transition-colors">{c.name}</Link></li>
            ))}
            <li><Link href="/search?q=" className="hover:text-brass-2 transition-colors">All products</Link></li>
            <li><Link href="/tailoring" className="text-brass-2 hover:text-bone transition-colors">Custom tailoring</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bone mb-5">Company</p>
          <ul className="space-y-3 text-sm text-bone/65">
            <li><Link href="/about" className="hover:text-brass-2 transition-colors">About us</Link></li>
            <li><Link href="/reviews" className="hover:text-brass-2 transition-colors">Reviews</Link></li>
            <li><Link href="/contact" className="hover:text-brass-2 transition-colors">Contact</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bone mb-5">Account</p>
          <ul className="space-y-3 text-sm text-bone/65">
            <li><Link href="/orders" className="hover:text-brass-2 transition-colors">Order history</Link></li>
            <li><Link href="/cart" className="hover:text-brass-2 transition-colors">Shopping bag</Link></li>
            <li><Link href="/kyc" className="hover:text-brass-2 transition-colors">Identity verification</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bone mb-5">Visit</p>
          <address className="not-italic text-sm text-bone/65 space-y-3 leading-relaxed">
            <p className="flex gap-2"><MapPin size={15} className="text-brass-2 shrink-0 mt-0.5" />{SITE.address}</p>
            <p className="flex gap-2"><Mail size={15} className="text-brass-2 shrink-0 mt-0.5" /><a href={`mailto:${SITE.supportEmail}`} className="hover:text-brass-2 transition-colors break-all">{SITE.supportEmail}</a></p>
            <p className="flex gap-2"><Phone size={15} className="text-brass-2 shrink-0 mt-0.5" /><a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="hover:text-brass-2 transition-colors">{SITE.phone}</a></p>
            <p className="text-bone/45 text-xs">Mon–Sat · 10:00–20:00</p>
          </address>
        </div>
      </div>

      <div className="border-t border-bone/10">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-bone/50">
          <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          <div className="flex items-center gap-2">
            {["Cash on delivery", "Bank transfer"].map((m) => (
              <span key={m} className="rounded-md border border-bone/15 px-2.5 py-1 text-[11px] text-bone/70">{m}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
