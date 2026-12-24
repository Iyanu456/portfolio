"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, LoaderCircle } from "lucide-react";

export default function ArchitectureWaitlistForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/architecture-waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, website }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not join waitlist.");
      setSuccessMessage(data.message || "You're on the early-access list.");
      setEmail("");
      setName("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (successMessage) {
    return (
      <div className="rounded-2xl border border-line bg-white p-6 text-left shadow-quiet sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-accent" />
          <div>
            <h2 className="text-lg font-medium tracking-tight text-ink">You&apos;re on the list</h2>
            <p className="mt-2 text-sm leading-6 text-neutral-600">{successMessage}</p>
            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              className="mt-4 text-xs font-medium text-neutral-500 underline decoration-line underline-offset-4 hover:text-ink"
            >
              Add another email
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="rounded-2xl border border-line bg-white p-6 text-left shadow-quiet sm:p-8"
    >
      <p className="text-[11px] uppercase tracking-[0.16em] text-accent">Early access waitlist</p>
      <h2 className="mt-2 text-xl font-medium tracking-editorial text-ink">
        Get notified when it launches
      </h2>
      <p className="mt-2 text-sm leading-6 text-neutral-600">
        Leave your email and I&apos;ll send you a note as soon as the architectural studies and drawings go live.
      </p>

      {/* Honeypot */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-medium text-neutral-600">
          Name (optional)
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="mt-1.5 w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent"
          />
        </label>
        <label className="block text-xs font-medium text-neutral-600">
          Email address *
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent"
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-xs font-medium text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent disabled:opacity-60 sm:w-auto"
      >
        {loading ? <LoaderCircle size={15} className="animate-spin" /> : null}
        {loading ? "Saving…" : "Join the waitlist"}
        {!loading && <ArrowUpRight size={15} />}
      </button>
    </form>
  );
}
