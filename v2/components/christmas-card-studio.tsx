"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, Check, ImagePlus, LoaderCircle, RotateCcw, Sparkles, X } from "lucide-react";

type Settings = { hdPriceNgn: number; freeWidth: number; freeHeight: number; freeQuality: number; messageMaxLength: number };
type Draft = { recipient: string; message: string; sender: string; photoUrl: string };
type PaymentResult = { success?: boolean; status?: string; draftId?: string; amount?: number; currency?: string; error?: string };

const defaultDraft: Draft = {
  recipient: "John Doe",
  message: "May this season fill your heart with joy and beautiful reasons to smile. Wishing you love, laughter and God's goodness, today and always!",
  sender: "With love, Iyanu. ♥",
  photoUrl: "",
};
const photoAsset = "/christmas-card/Picture%20asset.png";
const bgAsset = "/christmas-card/Background%20asset.png";
const ribbonAsset = "/christmas-card/Ribbon%20asset.png";
const imageCache = new Map<string, Promise<HTMLImageElement>>();

function image(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached) return cached;
  const pending = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    if (/^https:\/\//.test(src)) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load the card artwork."));
    img.src = src;
  });
  imageCache.set(src, pending);
  return pending;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const rows: string[] = [];
  for (const paragraph of text.split("\n")) {
    if (!paragraph.trim()) { rows.push(""); continue; }
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(candidate).width > maxWidth) { rows.push(line); line = word; }
      else line = candidate;
    }
    rows.push(line);
  }
  return rows;
}

function titleCaseName(value: string) {
  return value.trim().toLocaleLowerCase().replace(/(^|[\s'-])([\p{L}])/gu, (_, boundary: string, letter: string) => `${boundary}${letter.toLocaleUpperCase()}`);
}

async function paintCard(canvas: HTMLCanvasElement, draft: Draft, width: number, height: number, isCurrent: () => boolean = () => true) {
  const [background, ribbon, userPhoto, art] = await Promise.all([
    image(bgAsset),
    image(ribbonAsset),
    draft.photoUrl ? image(draft.photoUrl) : Promise.resolve(null),
    draft.photoUrl ? Promise.resolve(null) : image(photoAsset),
  ]);
  const scale = width / 1080;
  const fontSource = document.querySelector(".christmas-card-maker") || document.documentElement;
  const fontVariables = getComputedStyle(fontSource);
  const cinzelFamily = fontVariables.getPropertyValue("--font-card-cinzel").trim() || '"Cinzel Decorative"';
  const montserratFamily = fontVariables.getPropertyValue("--font-card-montserrat").trim() || "Montserrat";
  const recipientFamily = fontVariables.getPropertyValue("--font-card-recipient").trim() || "Rosellinda Alyamore";
  await Promise.all([
    document.fonts.load(`400 ${77.6 * scale}px ${cinzelFamily}`),
    document.fonts.load(`500 ${28 * scale}px ${montserratFamily}`),
    document.fonts.load(`700 ${28 * scale}px ${montserratFamily}`),
    document.fonts.load(`400 ${45.9 * scale}px ${recipientFamily}`),
  ]);
  if (!isCurrent()) return;
  const frame = document.createElement("canvas");
  frame.width = width;
  frame.height = height;
  const ctx = frame.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the card download.");
  ctx.drawImage(background, 0, 0, width, height);
  if (userPhoto) {
    const left = 92 * scale; const top = 88 * scale; const cardWidth = 690 * scale; const cardHeight = 566 * scale;
    ctx.save();
    ctx.translate(left + cardWidth / 2, top + cardHeight / 2);
    ctx.rotate(6.7 * Math.PI / 180);
    ctx.shadowColor = "rgba(38, 26, 20, .22)"; ctx.shadowBlur = 22 * scale; ctx.shadowOffsetY = 12 * scale;
    ctx.fillStyle = "#fffdfb"; ctx.fillRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight);
    ctx.shadowColor = "transparent";
    const inset = 20 * scale;
    const photoW = cardWidth - inset * 2;
    const photoH = cardHeight * 0.72;
    const ratio = Math.max(photoW / userPhoto.width, photoH / userPhoto.height);
    const cropW = photoW / ratio; const cropH = photoH / ratio;
    ctx.drawImage(userPhoto, (userPhoto.width - cropW) / 2, (userPhoto.height - cropH) / 2, cropW, cropH, -cardWidth / 2 + inset, -cardHeight / 2 + inset, photoW, photoH);
    ctx.fillStyle = "#b71f30"; ctx.font = `400 ${45.9 * scale}px ${recipientFamily}, cursive`;
    ctx.fillText(titleCaseName(draft.recipient), -cardWidth / 2 + 52 * scale, cardHeight / 2 - 64 * scale, cardWidth - 105 * scale);
    ctx.restore();
  } else if (art) {
    const artWidth = 700 * scale;
    const artHeight = art.height * artWidth / art.width;
    ctx.drawImage(art, 72 * scale, 40 * scale, artWidth, artHeight);
    ctx.save(); ctx.translate(170 * scale, 590 * scale); ctx.rotate(6.7 * Math.PI / 180);
    ctx.fillStyle = "#b71f30"; ctx.font = `400 ${45.9 * scale}px ${recipientFamily}, cursive`;
    ctx.fillText(titleCaseName(draft.recipient), 0, 0, 380 * scale); ctx.restore();
  }

  const storyExtra = Math.max(0, height - 1350 * scale);
  const top = (824 * scale) + storyExtra * 0.18;
  ctx.fillStyle = "#302c2a";
  ctx.font = `400 ${77.6 * scale}px ${cinzelFamily}, Georgia, serif`;
  ctx.textBaseline = "top";
  ctx.fillText("Merry", 132 * scale, top, 590 * scale);
  ctx.fillText("Christmas", 132 * scale, top + 83 * scale, 670 * scale);

  const messageY = top + 186 * scale;
  const messageSize = 27 * scale;
  ctx.fillStyle = "#383635"; ctx.font = `500 ${messageSize}px ${montserratFamily}, sans-serif`;
  const rows = wrapText(ctx, draft.message, 620 * scale);
  const lineHeight = 34 * scale;
  rows.slice(0, 6).forEach((row, index) => ctx.fillText(row, 132 * scale, messageY + index * lineHeight, 640 * scale));
  const senderY = messageY + Math.min(rows.length, 6) * lineHeight + 22 * scale;
  ctx.fillStyle = "#b51e31"; ctx.font = `700 ${27 * scale}px ${montserratFamily}, sans-serif`;
  ctx.fillText(draft.sender, 132 * scale, senderY, 640 * scale);

  ctx.drawImage(ribbon, 0, 0, width, height);
  if (!isCurrent()) return;
  if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
  const target = canvas.getContext("2d");
  if (!target) throw new Error("Your browser could not prepare the card download.");
  target.drawImage(frame, 0, 0);
}

export default function ChristmasCardStudio({ settings }: { settings: Settings }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [draft, setDraft] = useState(defaultDraft);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [verified, setVerified] = useState<PaymentResult | null>(null);
  const [verificationBusy, setVerificationBusy] = useState(false);
  const [restoreBusy, setRestoreBusy] = useState(false);
  const [hasPaymentRef, setHasPaymentRef] = useState(false);
  const [showFreePrompt, setShowFreePrompt] = useState(false);
  const [draftId, setDraftId] = useState("");
  const [ownedPhotoUrls, setOwnedPhotoUrls] = useState<string[]>([]);
  const renderRevision = useRef(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const session = params.get("session");
    const reference = params.get("reference");
    setHasPaymentRef(Boolean(reference));
    if (session) {
      setRestoreBusy(true);
      fetch(`/api/christmas/cards/draft?id=${encodeURIComponent(session)}`, { cache: "no-store" })
        .then(async (response) => {
          const body = await response.json();
          if (!response.ok) throw new Error(body.error || "Could not restore your card.");
          setDraft({ recipient: body.recipient, message: body.message, sender: body.sender, photoUrl: body.photoUrl || "" });
          setDraftId(body.id); setOwnedPhotoUrls(body.photoUrls || (body.photoUrl ? [body.photoUrl] : []));
        })
        .catch((cause) => setError(cause instanceof Error ? cause.message : "Could not restore your card."))
        .finally(() => setRestoreBusy(false));
    }
    if (reference) {
      setVerificationBusy(true);
      fetch(`/api/christmas/cards/verify?reference=${encodeURIComponent(reference)}`, { cache: "no-store" })
        .then(async (response) => {
          const body = await response.json();
          if (!response.ok) throw new Error(body.error || "Could not verify this payment.");
          if (body.success) {
            if (session && body.draftId !== session) throw new Error("This payment belongs to a different card draft.");
            if (!session && body.draftId) {
              const draftResponse = await fetch(`/api/christmas/cards/draft?id=${encodeURIComponent(body.draftId)}`, { cache: "no-store" });
              const savedDraft = await draftResponse.json();
              if (!draftResponse.ok) throw new Error(savedDraft.error || "Could not restore your card.");
              setDraft({ recipient: savedDraft.recipient, message: savedDraft.message, sender: savedDraft.sender, photoUrl: savedDraft.photoUrl || "" });
              setDraftId(savedDraft.id); setOwnedPhotoUrls(savedDraft.photoUrls || (savedDraft.photoUrl ? [savedDraft.photoUrl] : []));
            }
            setVerified(body); setNotice("Payment confirmed. Your HD card is ready.");
          }
          else setNotice("Paystack is still processing your payment. Use Check payment to try again.");
        })
        .catch((cause) => setError(cause instanceof Error ? cause.message : "Could not verify this payment."))
        .finally(() => setVerificationBusy(false));
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const revision = ++renderRevision.current;
    void paintCard(canvas, draft, 1080, 1350, () => renderRevision.current === revision)
      .catch((cause) => { if (renderRevision.current === revision) setError(cause instanceof Error ? cause.message : "Could not render your card."); });
  }, [draft]);

  function setField<K extends keyof Draft>(key: K, value: Draft[K]) { setDraft((current) => ({ ...current, [key]: value })); }

  async function persistDraft(value: Draft, photoUrls = ownedPhotoUrls) {
    const payload = { ...value, photoUrls: [...new Set([...photoUrls, ...(value.photoUrl ? [value.photoUrl] : [])])], id: draftId };
    let response = await fetch("/api/christmas/cards/draft", {
      method: draftId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    });
    if (draftId && response.status === 404) {
      response = await fetch("/api/christmas/cards/draft", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
    }
    const body = await response.json();
    if (!response.ok || !body.id) throw new Error(body.error || "Could not save this card.");
    setDraftId(body.id); setOwnedPhotoUrls(payload.photoUrls);
    return body.id as string;
  }

  async function uploadPhoto(file?: File) {
    if (!file) return;
    setError(""); setUploading(true);
    try {
      const form = new FormData(); form.set("file", file);
      const response = await fetch("/api/christmas/cards/upload", { method: "POST", body: form });
      const body = await response.json();
      if (!response.ok || !body.url) throw new Error(body.error || "Could not upload your photo.");
      const nextDraft = { ...draft, photoUrl: body.url as string };
      const nextPhotoUrls = [...new Set([...ownedPhotoUrls, body.url as string])];
      setDraft(nextDraft); await persistDraft(nextDraft, nextPhotoUrls); setNotice("Your photo is in the card preview.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not upload your photo."); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ""; }
  }

  async function download(width: number, height: number, quality: number, suffix: string) {
    setBusy(true); setError("");
    try {
      const exportCanvas = document.createElement("canvas");
      await paintCard(exportCanvas, draft, width, height);
      const blob = await new Promise<Blob>((resolve, reject) => exportCanvas.toBlob((value) => value ? resolve(value) : reject(new Error("Could not create the download file.")), "image/jpeg", quality / 100));
      const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
      anchor.href = url; anchor.download = `christmas-card-${draft.recipient.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "greeting"}-${suffix}.jpg`;
      document.body.appendChild(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
      setNotice("Your card download is ready.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not create the card download."); }
    finally { setBusy(false); }
  }

  async function checkAgain() {
    const reference = new URLSearchParams(window.location.search).get("reference");
    if (!reference) return;
    setVerificationBusy(true); setError("");
    try {
      const response = await fetch(`/api/christmas/cards/verify?reference=${encodeURIComponent(reference)}`, { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not verify this payment.");
      const session = new URLSearchParams(window.location.search).get("session");
      if (body.success && session && body.draftId !== session) throw new Error("This payment belongs to a different card draft.");
      if (body.success) { setVerified(body); setNotice("Payment confirmed. Your HD card is ready."); }
      else setNotice("Payment is still being processed. Check again shortly.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not verify this payment."); }
    finally { setVerificationBusy(false); }
  }

  return <main className="christmas-card-maker">
    <section className="ccm-intro">
      <span className="ccm-kicker"><Sparkles size={14}/> A little Christmas gift</span>
      <h1>Make it personal.</h1>
      <p>Write a note for someone you love, then send it as a card they can keep.</p>
    </section>
    <div className="ccm-workspace">
      <section className="ccm-preview-column" aria-label="Card preview">
        <div className="ccm-preview-top"><div><p className="ccm-section-label">LIVE PREVIEW</p><p className="ccm-preview-hint">Your edits appear on the card.</p></div><span className="ccm-live"><i/>Live</span></div>
        <div className="ccm-canvas-wrap"><canvas ref={canvasRef} aria-label={`Christmas card for ${draft.recipient}`} /></div>
        <div className="ccm-preview-footer"><span>Made with love, in your browser</span><span>1080 × 1350</span></div>
      </section>

      <section className="ccm-editor" aria-label="Customize your card">
        {restoreBusy && <p className="ccm-inline-status"><LoaderCircle className="ccm-spin" size={15}/> Restoring your card…</p>}
        {verificationBusy && <p className="ccm-inline-status"><LoaderCircle className="ccm-spin" size={15}/> Checking your payment with Paystack…</p>}
        {verified?.success && <div className="ccm-success"><Check size={18}/><span>Payment confirmed. Choose Download HD to save your card.</span></div>}
        <div className="ccm-editor-heading"><span className="ccm-step">01</span><div><h2>Your message</h2><p>Make the words feel like yours.</p></div></div>

        <label className="ccm-field"><span>Recipient</span><input maxLength={48} value={draft.recipient} onChange={(e) => setField("recipient", e.target.value)} placeholder="Their name" /></label>
        <label className="ccm-field"><span className="ccm-field-row">Greeting <small>{draft.message.length}/{settings.messageMaxLength}</small></span><textarea rows={5} maxLength={settings.messageMaxLength} value={draft.message} onChange={(e) => setField("message", e.target.value)} placeholder="Write a warm Christmas message…" /></label>
        <label className="ccm-field"><span>Sender</span><input maxLength={48} value={draft.sender} onChange={(e) => setField("sender", e.target.value)} placeholder="With love, …" /></label>

        <div className="ccm-photo-section">
          <div className="ccm-editor-heading ccm-photo-heading"><span className="ccm-step">02</span><div><h2>The photo</h2><p>The ornament photo is included by default.</p></div></div>
          <div className="ccm-photo-actions">
            <button type="button" className="ccm-photo-button" disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? <LoaderCircle size={16} className="ccm-spin"/> : <ImagePlus size={16}/>} {draft.photoUrl ? "Change your photo" : "Use your own photo"}</button>
            {draft.photoUrl && <button type="button" className="ccm-reset-photo" onClick={() => setField("photoUrl", "")}><RotateCcw size={14}/> Use default</button>}
            <input ref={fileRef} className="ccm-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void uploadPhoto(e.target.files?.[0])} />
          </div>
          <p className="ccm-photo-note">JPEG, PNG or WebP · up to 8 MB · uploaded photos are removed after seven days</p>
        </div>

        <div className="ccm-download-section">
          <div className="ccm-editor-heading"><span className="ccm-step">03</span><div><h2>Download your card</h2><p>Save a free copy of your personalized card.</p></div></div>
          {verified?.success ? <div className="ccm-paid-downloads"><button type="button" className="ccm-primary" disabled={busy} onClick={() => void download(1080, 1350, 100, "instagram-hd")}>{busy ? <LoaderCircle size={17} className="ccm-spin"/> : <ArrowDownToLine size={17}/>} Instagram · 1080 × 1350</button><button type="button" className="ccm-primary ccm-secondary-hd" disabled={busy} onClick={() => void download(1080, 1920, 100, "whatsapp-hd")}>{busy ? <LoaderCircle size={17} className="ccm-spin"/> : <ArrowDownToLine size={17}/>} WhatsApp Status · 1080 × 1920</button></div> : <>
            <button type="button" className="ccm-free-button" disabled={busy} onClick={() => setShowFreePrompt(true)}><ArrowDownToLine size={16}/> Download free · {settings.freeWidth} × {settings.freeHeight}</button>
            <p className="ccm-payment-note">HD downloads are temporarily paused. Your free card is ready to save and share.</p>
          </>}
        </div>
        {error && <p className="ccm-error" role="alert">{error}</p>}
        {notice && !error && <p className="ccm-notice" role="status">{notice}</p>}
      </section>
    </div>

    {!verified?.success && hasPaymentRef && <button type="button" className="ccm-verify-retry" disabled={verificationBusy} onClick={() => void checkAgain()}>{verificationBusy ? "Checking…" : "Check payment again"}</button>}
    {showFreePrompt && <div className="ccm-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowFreePrompt(false); }}>
      <section className="ccm-modal" role="dialog" aria-modal="true" aria-labelledby="ccm-free-title">
        <button type="button" className="ccm-modal-close" aria-label="Close download options" onClick={() => setShowFreePrompt(false)}><X size={17}/></button>
        <p className="ccm-kicker"><Sparkles size={13}/> Your personalized card</p>
        <h2 id="ccm-free-title">Choose your download</h2>
        <p>Your free copy will download at {settings.freeWidth} × {settings.freeHeight} pixels, with reduced image quality for easy sharing.</p>
        <div className="ccm-modal-actions">
          <button type="button" className="ccm-primary" disabled={busy} onClick={() => { setShowFreePrompt(false); void download(settings.freeWidth, settings.freeHeight, settings.freeQuality, "free"); }}><ArrowDownToLine size={16}/> Download free card</button>
          <p className="ccm-payment-note">HD downloads are temporarily paused.</p>
        </div>
      </section>
    </div>}
  </main>;
}
