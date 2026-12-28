"use client";

import { useMemo, useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { TAILORING_GARMENTS, TAILORING_FITS, TAILORING_FABRIC, type TailoringGarment } from "@/lib/site";

export default function TailoringForm() {
  const [garment, setGarment] = useState<TailoringGarment>("shirt");
  const [fit, setFit] = useState<string>("Regular");
  const [fabric, setFabric] = useState<string>("own");
  const [unit, setUnit] = useState<"in" | "cm">("in");
  const [quantity, setQuantity] = useState(1);
  const [measurements, setMeasurements] = useState<Record<string, string>>({});
  const [contact, setContact] = useState({ name: "", email: "", phone: "", notes: "", website: "" });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const def = useMemo(() => TAILORING_GARMENTS.find((g) => g.value === garment)!, [garment]);
  const setC = (k: keyof typeof contact) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setContact({ ...contact, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/tailoring", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...contact, garment, fit, fabric, unit, quantity, measurements }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "Could not send your request.");
      setDone(data.message);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="card p-12 text-center animate-fade-up">
        <CheckCircle2 size={48} strokeWidth={1} className="mx-auto text-success mb-5" />
        <h3 className="display text-3xl mb-2">Request received</h3>
        <p className="text-sm text-stone max-w-md mx-auto">{done}</p>
      </div>
    );
  }

  const chip = (active: boolean) =>
    `rounded-md border px-4 py-2.5 text-sm transition-all ${active ? "border-ink bg-ink text-bone shadow-sm" : "border-bone-3 bg-white hover:border-ink/40"}`;

  return (
    <form onSubmit={submit} className="card p-6 sm:p-8 lg:p-10 space-y-9">
      <div className="absolute opacity-0 pointer-events-none h-0 overflow-hidden" aria-hidden>
        <label>Website<input tabIndex={-1} autoComplete="off" value={contact.website} onChange={setC("website")} /></label>
      </div>

      {/* 1. Garment */}
      <fieldset>
        <legend className="text-sm font-semibold mb-4"><span className="text-brass mr-2">01</span>What should we stitch?</legend>
        <div className="flex flex-wrap gap-2">
          {TAILORING_GARMENTS.map((g) => (
            <button type="button" key={g.value} onClick={() => setGarment(g.value)} className={chip(garment === g.value)}>{g.label}</button>
          ))}
        </div>
        <div className="grid sm:grid-cols-3 gap-5 mt-6">
          <div>
            <label className="label">Fit</label>
            <select value={fit} onChange={(e) => setFit(e.target.value)} className="field-box">
              {TAILORING_FITS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Fabric</label>
            <select value={fabric} onChange={(e) => setFabric(e.target.value)} className="field-box">
              {TAILORING_FABRIC.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Quantity</label>
            <input type="number" min={1} max={20} value={quantity} onChange={(e) => setQuantity(Math.max(1, Math.min(20, Number(e.target.value) || 1)))} className="field-box" />
          </div>
        </div>
      </fieldset>

      {/* 2. Measurements */}
      <fieldset>
        <div className="flex items-center justify-between gap-4 mb-4">
          <legend className="text-sm font-semibold"><span className="text-brass mr-2">02</span>Your measurements</legend>
          <div className="inline-flex rounded-md border border-bone-3 p-0.5 bg-bone">
            {(["in", "cm"] as const).map((u) => (
              <button type="button" key={u} onClick={() => setUnit(u)} className={`px-3 py-1 text-xs rounded ${unit === u ? "bg-white shadow-sm font-semibold" : "text-stone"}`}>{u === "in" ? "Inches" : "cm"}</button>
            ))}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {def.measurements.map((m) => (
            <div key={m.key}>
              <label className="label">{m.label}</label>
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.25"
                  min={0}
                  value={measurements[m.key] ?? ""}
                  onChange={(e) => setMeasurements({ ...measurements, [m.key]: e.target.value })}
                  className="field-box pr-10"
                  placeholder="0"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone">{unit}</span>
              </div>
              <p className="text-[11px] text-stone mt-1 leading-snug">{m.hint}</p>
            </div>
          ))}
        </div>
      </fieldset>

      {/* 3. Contact */}
      <fieldset>
        <legend className="text-sm font-semibold mb-4"><span className="text-brass mr-2">03</span>Your details</legend>
        <div className="grid sm:grid-cols-3 gap-5">
          <div><label className="label">Name</label><input required minLength={2} maxLength={100} value={contact.name} onChange={setC("name")} className="field-box" autoComplete="name" /></div>
          <div><label className="label">Email</label><input required type="email" value={contact.email} onChange={setC("email")} className="field-box" autoComplete="email" /></div>
          <div><label className="label">Phone / WhatsApp</label><input required value={contact.phone} onChange={setC("phone")} className="field-box" placeholder="+92 3xx xxxxxxx" autoComplete="tel" /></div>
        </div>
        <div className="mt-5">
          <label className="label">Design notes <span className="text-stone normal-case tracking-normal">(optional)</span></label>
          <textarea rows={4} maxLength={1500} value={contact.notes} onChange={setC("notes")} className="field-box resize-none" placeholder="Collar style, cuffs, pockets, pleats, colour, occasion…" />
        </div>
      </fieldset>

      {error && <p className="text-sm text-oxblood bg-oxblood/5 border border-oxblood/20 rounded-md px-4 py-3">{error}</p>}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-bone-3">
        <p className="text-xs text-stone pt-4">No payment now — we confirm price with you first.</p>
        <button type="submit" disabled={sending} className="btn-ink mt-4">{sending && <Loader2 size={14} className="animate-spin" />} Send request</button>
      </div>
    </form>
  );
}
