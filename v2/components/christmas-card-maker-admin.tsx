"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, LoaderCircle, Save } from "lucide-react";

type Settings = { hdPriceNgn: number; freeWidth: number; freeHeight: number; freeQuality: number };
const defaults: Settings = { hdPriceNgn: 1000, freeWidth: 1080, freeHeight: 1350, freeQuality: 45 };

export default function ChristmasCardMakerAdmin() {
  const [settings, setSettings] = useState(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/christmas-cards", { cache: "no-store" })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || "Could not load card settings.");
        setSettings({ ...defaults, ...body });
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Could not load card settings."))
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/christmas-cards", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not save settings.");
      setSettings({ ...defaults, ...body }); setNotice("Settings saved.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save settings."); }
    finally { setSaving(false); }
  }

  const field = (label: string, key: keyof Settings, help: string, min: number, max: number) => (
    <label className="block">
      <span className="text-sm font-medium text-neutral-900">{label}</span>
      <span className="mt-1 block text-xs leading-5 text-neutral-500">{help}</span>
      <input type="number" min={min} max={max} value={settings[key]} onChange={(event) => setSettings((current) => ({ ...current, [key]: Number(event.target.value) }))} className="mt-2 h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-[#9B1C2C] focus:ring-2 focus:ring-[#9B1C2C]/10" />
    </label>
  );

  return <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-12">
    <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-950"><ArrowLeft size={15}/> Back to admin</Link>
    <header className="mt-7 border-b border-neutral-200 pb-6">
      <p className="text-[11px] uppercase tracking-[0.16em] text-[#9B1C2C]">Card maker</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.05em]">Download settings</h1>
      <p className="mt-2 text-sm text-neutral-500">Set the free image size and HD price shown to visitors.</p>
    </header>
    {loading ? <p className="mt-8 flex items-center gap-2 text-sm text-neutral-500"><LoaderCircle size={16} className="animate-spin"/> Loading settings…</p> : <>
      <section className="mt-8 border-b border-neutral-200 pb-8">
        <h2 className="text-base font-semibold">Free download</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {field("Width (pixels)", "freeWidth", "Smaller exports keep the free version lightweight.", 320, 1080)}
          {field("Height (pixels)", "freeHeight", "Set the portrait export height.", 400, 1350)}
          {field("JPEG quality (%)", "freeQuality", "Lower values create a smaller file. Allowed range: 15–80.", 15, 80)}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-base font-semibold">HD download</h2>
        <div className="mt-5 max-w-sm">{field("Price (NGN)", "hdPriceNgn", "Shown in checkout. Paid files include 1080 × 1350 and 1080 × 1920 exports.", 100, 500000)}</div>
      </section>
      {error && <p role="alert" className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-6 rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      <button type="button" disabled={saving} onClick={() => void save()} className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#9B1C2C] px-5 text-sm font-medium text-white transition hover:bg-[#7d1523] disabled:opacity-60"><Save size={15}/>{saving ? "Saving…" : "Save settings"}</button>
    </>}
  </main>;
}
