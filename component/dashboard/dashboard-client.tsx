"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutDashboard, ShoppingBag, Package, Users, Star, ShieldCheck, Image as ImageIcon, Mail, LogOut, Menu, X, ExternalLink } from "lucide-react";
import { SITE } from "@/lib/site";
import OverviewTab from "./tabs/overview-tab";
import OrdersTab from "./tabs/orders-tab";
import ProductsTab from "./tabs/products-tab";
import CustomersTab from "./tabs/customers-tab";
import ReviewsTab from "./tabs/reviews-tab";
import KYCTab from "./tabs/kyc-tab";
import HomeContentTab from "./tabs/home-content-tab";
import MessagesTab from "./tabs/messages-tab";

export type TabKey = "overview" | "orders" | "products" | "customers" | "reviews" | "kyc" | "home" | "messages";

const TABS: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "orders", label: "Orders", icon: ShoppingBag },
  { key: "products", label: "Inventory", icon: Package },
  { key: "customers", label: "Customers", icon: Users },
  { key: "reviews", label: "Reviews", icon: Star },
  { key: "kyc", label: "KYC", icon: ShieldCheck },
  { key: "messages", label: "Messages", icon: Mail },
  { key: "home", label: "Home content", icon: ImageIcon },
];

export default function DashboardClient({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [badges, setBadges] = useState<Partial<Record<TabKey, number>>>({});

  useEffect(() => {
    const hash = window.location.hash.replace("#", "") as TabKey;
    if (TABS.some((t) => t.key === hash)) setTab(hash);
  }, []);

  useEffect(() => {
    window.location.hash = tab;
    setMobileOpen(false);
  }, [tab]);

  const refreshBadges = async () => {
    try {
      const r = await fetch("/api/dashboard/stats", { cache: "no-store" });
      if (!r.ok) return;
      const s = await r.json();
      setBadges({ orders: s.orders?.byStatus?.PENDING, kyc: s.kyc?.pending, reviews: s.pendingReviews, messages: s.unreadMessages });
    } catch {}
  };

  useEffect(() => {
    refreshBadges();
    const t = setInterval(refreshBadges, 60_000);
    return () => clearInterval(t);
  }, [tab]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const current = TABS.find((t) => t.key === tab)!;
  const initial = (adminEmail[0] || "A").toUpperCase();

  const nav = (
    <ul className="space-y-1">
      {TABS.map((t) => {
        const active = tab === t.key;
        return (
          <li key={t.key}>
            <button
              onClick={() => setTab(t.key)}
              className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all ${
                active ? "bg-white text-ink shadow-sm" : "text-bone/65 hover:bg-white/[0.06] hover:text-bone"
              }`}
            >
              <t.icon size={17} strokeWidth={1.7} className={active ? "text-brass" : ""} />
              <span className="flex-1 text-left">{t.label}</span>
              {!!badges[t.key] && (
                <span className={`min-w-5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${active ? "bg-ink text-bone" : "bg-brass text-ink"}`}>{badges[t.key]}</span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );

  const brand = (
    <div className="flex items-center gap-3">
      <span className="h-9 w-9 rounded-lg bg-brass text-ink flex items-center justify-center font-serif text-xl font-semibold">{SITE.name[0]}</span>
      <div className="leading-tight">
        <p className="font-serif text-lg tracking-[0.2em] font-semibold">{SITE.name}</p>
        <p className="text-[10px] uppercase tracking-[0.2em] text-bone/50">Admin console</p>
      </div>
    </div>
  );

  const account = (
    <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-2">
      <div className="flex items-center gap-3">
        <span className="h-9 w-9 rounded-full bg-bone text-ink flex items-center justify-center text-sm font-semibold shrink-0">{initial}</span>
        <div className="min-w-0">
          <p className="text-xs font-medium truncate">{adminEmail}</p>
          <p className="flex items-center gap-1 text-[10px] text-bone/50"><ShieldCheck size={11} className="text-brass-2" /> Owner · Google sign-in</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Link href="/" target="_blank" className="flex items-center justify-center gap-1.5 rounded-md py-2 text-[11px] text-bone/70 hover:text-bone hover:bg-white/5"><ExternalLink size={13} /> Store</Link>
        <button onClick={logout} className="flex items-center justify-center gap-1.5 rounded-md py-2 text-[11px] text-bone/70 hover:text-bone hover:bg-white/5"><LogOut size={13} /> Sign out</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6f5f2] text-ink flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-[260px] shrink-0 bg-ink text-bone sticky top-0 h-screen">
        <div className="px-5 h-[72px] flex items-center border-b border-white/10">{brand}</div>
        <p className="px-6 pt-6 pb-2 text-[10px] uppercase tracking-[0.2em] text-bone/40">Manage</p>
        <nav className="flex-1 overflow-y-auto px-3 pb-4">{nav}</nav>
        <div className="p-3 border-t border-white/10">{account}</div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-40 h-16 lg:h-[72px] bg-white/85 backdrop-blur-xl border-b border-bone-3 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3 min-w-0">
            <button className="lg:hidden p-2 -ml-2" onClick={() => setMobileOpen(true)} aria-label="Menu"><Menu size={22} /></button>
            <div className="min-w-0">
              <p className="text-[11px] text-stone">Admin <span className="mx-1">/</span> <span className="text-ink">{current.label}</span></p>
              <p className="text-sm font-semibold truncate hidden sm:block">Welcome back</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" target="_blank" className="hidden sm:inline-flex items-center gap-2 rounded-md border border-bone-3 px-3 py-2 text-xs font-medium hover:border-ink transition-colors"><ExternalLink size={14} /> View store</Link>
            <span title={adminEmail} className="h-9 w-9 rounded-full bg-ink text-bone flex items-center justify-center text-sm font-semibold">{initial}</span>
          </div>
        </header>

        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <aside className="absolute left-0 top-0 h-full w-[280px] bg-ink text-bone p-4 flex flex-col animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                {brand}
                <button onClick={() => setMobileOpen(false)} aria-label="Close"><X size={20} /></button>
              </div>
              <div className="flex-1 overflow-y-auto">{nav}</div>
              {account}
            </aside>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-[1500px] w-full mx-auto">
          {tab === "overview" && <OverviewTab onNavigate={setTab} />}
          {tab === "orders" && <OrdersTab />}
          {tab === "products" && <ProductsTab />}
          {tab === "customers" && <CustomersTab />}
          {tab === "reviews" && <ReviewsTab />}
          {tab === "kyc" && <KYCTab />}
          {tab === "messages" && <MessagesTab />}
          {tab === "home" && <HomeContentTab />}
        </main>
      </div>
    </div>
  );
}
