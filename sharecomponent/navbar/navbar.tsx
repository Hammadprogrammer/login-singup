"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingBag, Menu, X, User, ChevronRight, LogOut, Package, ShieldCheck, LayoutDashboard, Search, Scissors } from "lucide-react";
import { SITE, CATEGORIES } from "@/lib/site";
import { useSession } from "@/lib/use-session";

const NAV = [
  ...CATEGORIES.map((c) => ({ label: c.name, href: `/${c.slug}`, highlight: false })),
  { label: "Tailoring", href: "/tailoring", highlight: true },
];

function initials(name?: string | null, email?: string | null) {
  const src = (name || "").trim();
  if (src) {
    const parts = src.split(/\s+/);
    return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
  }
  return (email?.[0] || "?").toUpperCase();
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cartCount, loading, logout } = useSession();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  const isHome = pathname === "/";
  const transparent = isHome && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!accountOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!accountRef.current?.contains(e.target as Node)) setAccountOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [accountOpen]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
    router.refresh();
  };

  const tone = transparent ? "text-bone" : "text-ink";
  const avatar = user ? initials(user.name, user.email) : "";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        transparent ? "bg-gradient-to-b from-black/50 to-transparent" : "bg-bone/90 backdrop-blur-xl border-b border-bone-3/80 shadow-[0_10px_30px_-24px_rgba(0,0,0,0.35)]"
      }`}
    >
      {/* Announcement */}
      <div className={`hidden lg:flex h-8 items-center justify-center text-[11px] tracking-[0.18em] uppercase transition-colors ${transparent ? "bg-black/30 text-bone/80" : "bg-ink text-bone/80"}`}>
        <span className="text-brass-2 mr-2">●</span>
        Free shipping on orders over {SITE.currency === "USD" ? "$" : ""}{SITE.freeShippingOver} · 14-day returns · Cash on delivery
      </div>

      <div className={`mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 ${tone}`}>
        <div className="flex items-center justify-between gap-6 h-16 lg:h-[72px]">
          {/* Left: menu (mobile) + logo */}
          <div className="flex items-center gap-2 lg:gap-0 lg:w-56">
            <button aria-label="Open menu" onClick={() => setOpen(true)} className="lg:hidden p-2 -ml-2">
              <Menu size={22} strokeWidth={1.5} />
            </button>
            <Link href="/" className="flex items-baseline gap-2 leading-none">
              <span className="font-serif text-2xl lg:text-[28px] tracking-[0.28em] font-semibold">{SITE.name}</span>
            </Link>
          </div>

          {/* Center: primary nav */}
          <nav className="hidden lg:block flex-1" aria-label="Primary">
            <ul className="flex items-center justify-center gap-7 xl:gap-9">
              {NAV.map((n) => {
                const active = pathname === n.href || pathname.startsWith(`${n.href}/`);
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      className={`relative py-2 text-[13px] font-medium tracking-wide transition-opacity ${active ? "opacity-100" : "opacity-75 hover:opacity-100"}`}
                    >
                      {n.highlight ? (
                        <span className="inline-flex items-center gap-1.5"><Scissors size={13} className="text-brass" />{n.label}</span>
                      ) : (
                        n.label
                      )}
                      <span className={`absolute left-0 -bottom-0.5 h-[2px] w-full bg-brass transition-transform duration-300 origin-left ${active ? "scale-x-100" : "scale-x-0"}`} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right: actions */}
          <div className="flex items-center justify-end gap-1 sm:gap-2 lg:w-56">
            <Link href="/search?q=" aria-label="Search" className="p-2 hover:text-brass transition-colors">
              <Search size={19} strokeWidth={1.6} />
            </Link>

            <div className="relative hidden sm:block" ref={accountRef}>
              <button
                aria-label="Account"
                onClick={() => (user ? setAccountOpen((v) => !v) : router.push("/login"))}
                className="p-1.5 hover:text-brass transition-colors flex items-center"
              >
                {!loading && user ? (
                  <span
                    title={user.name || user.email}
                    className={`h-8 w-8 rounded-full flex items-center justify-center text-[11px] font-semibold tracking-wider ring-1 transition-colors ${
                      transparent ? "bg-bone/15 ring-bone/40 text-bone" : "bg-ink ring-ink text-bone"
                    }`}
                  >
                    {avatar}
                  </span>
                ) : (
                  <User size={19} strokeWidth={1.6} />
                )}
              </button>
              {accountOpen && user && (
                <div className="absolute right-0 mt-3 w-72 card rounded-xl shadow-2xl text-ink p-2 animate-fade-in">
                  <div className="px-3 py-3 border-b border-bone-3 flex items-center gap-3">
                    <span className="h-10 w-10 rounded-full bg-ink text-bone flex items-center justify-center text-xs font-semibold shrink-0">{avatar}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{user.name || "Customer"}</p>
                      <p className="text-xs text-stone truncate">{user.email}</p>
                    </div>
                  </div>
                  <ul className="py-1 text-sm">
                    {user.role === "ADMIN" && (
                      <li><Link href="/dashboard" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-bone font-medium"><LayoutDashboard size={16} className="text-brass" /> Admin panel</Link></li>
                    )}
                    <li><Link href="/orders" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-bone"><Package size={16} /> Order history</Link></li>
                    <li><Link href="/kyc" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-bone"><ShieldCheck size={16} /> Identity verification</Link></li>
                    <li><button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-bone text-left"><LogOut size={16} /> Sign out</button></li>
                  </ul>
                </div>
              )}
            </div>

            <Link href="/cart" aria-label="Bag" className="relative p-2 hover:text-brass transition-colors">
              <ShoppingBag size={19} strokeWidth={1.6} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 min-w-[18px] h-[18px] px-1 rounded-full bg-brass text-ink text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <div className={`lg:hidden fixed inset-0 z-[60] transition ${open ? "pointer-events-auto" : "pointer-events-none"}`}>
        <div className={`absolute inset-0 bg-ink/60 backdrop-blur-sm transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <aside
          className={`absolute left-0 top-0 h-full w-[86%] max-w-sm bg-bone text-ink flex flex-col transition-transform duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between px-6 h-16 border-b border-bone-3">
            <span className="font-serif text-xl tracking-[0.35em]">{SITE.name}</span>
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="p-2 -mr-2"><X size={22} strokeWidth={1.5} /></button>
          </div>
          <nav className="flex-1 overflow-y-auto px-6 py-6">
            <p className="eyebrow text-brass mb-4">Shop</p>
            <ul className="space-y-1">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link href={`/${c.slug}`} className="flex items-center justify-between py-3 font-serif text-2xl border-b border-bone-3">
                    {c.name} <ChevronRight size={18} className="text-stone" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/tailoring" className="mt-6 flex items-center gap-3 rounded-xl bg-ink text-bone p-4">
              <Scissors size={18} className="text-brass-2" />
              <span className="flex-1">
                <span className="block text-sm font-semibold">Custom tailoring</span>
                <span className="block text-xs text-bone/60">Darzi service — stitched to your size</span>
              </span>
              <ChevronRight size={16} className="text-bone/50" />
            </Link>
            <p className="eyebrow text-brass mt-8 mb-4">Company</p>
            <ul className="space-y-3 text-sm">
              <li><Link href="/about" className="block py-1">About us</Link></li>
              <li><Link href="/reviews" className="block py-1">Customer reviews</Link></li>
              <li><Link href="/contact" className="block py-1">Contact</Link></li>
            </ul>
          </nav>
          <div className="px-6 py-5 border-t border-bone-3 space-y-3">
            {user ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="h-9 w-9 rounded-full bg-ink text-bone flex items-center justify-center text-xs font-semibold shrink-0">{avatar}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{user.name || "Customer"}</p>
                    <p className="text-xs text-stone truncate">{user.email}</p>
                  </div>
                </div>
                {user.role === "ADMIN" && <Link href="/dashboard" className="btn-outline w-full">Admin panel</Link>}
                <Link href="/orders" className="btn-ink w-full">Order history</Link>
                <Link href="/kyc" className="btn-outline w-full">Identity verification</Link>
                <button onClick={handleLogout} className="btn-ghost w-full justify-center">Sign out</button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-ink w-full">Sign in</Link>
                <Link href="/signup" className="btn-outline w-full">Create account</Link>
              </>
            )}
          </div>
        </aside>
      </div>
    </header>
  );
}
