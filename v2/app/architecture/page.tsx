import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Compass, Layers3 } from "lucide-react";
import MotionReveal from "@/components/motion-reveal";
import ArchitectureWaitlistForm from "@/components/architecture-waitlist-form";

export const metadata: Metadata = {
  title: "Architecture — Under Construction",
  description:
    "Iyanu Oyerinde's architecture portfolio is currently being curated. Join the early-access waitlist to be notified when it launches.",
  alternates: { canonical: "/architecture" },
};

export default function ArchitecturePage() {
  return (
    <section className="motion-page mx-auto min-h-[75vh] max-w-4xl px-5 pb-24 pt-14 sm:px-8 sm:pb-32 sm:pt-20">
      <MotionReveal>
        <Link
          href="/work"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition-colors hover:text-accent"
        >
          <ArrowLeft size={13} /> Back to Portfolio
        </Link>

        <div className="mt-10 flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-accent">
            <Compass size={13} /> Under construction · Stay tuned
          </span>

          <h1 className="mt-6 text-balance text-4xl font-medium leading-[0.95] tracking-editorial md:text-6xl xl:text-7xl">
            Architecture<span className="text-accent">.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-neutral-600 sm:text-lg sm:leading-8">
            This space is currently under construction as I assemble drawings, spatial studies, and built concepts into a cohesive presentation.
          </p>
        </div>
      </MotionReveal>

      <MotionReveal delay={80} className="mt-12 grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:items-start">
        <div className="rounded-2xl border border-dashed border-line bg-white/60 p-6 sm:p-7">
          <div className="flex items-center justify-between text-neutral-400">
            <span className="text-[11px] uppercase tracking-[0.16em]">02 · Spatial discipline</span>
            <Layers3 size={18} strokeWidth={1.5} className="text-accent" />
          </div>
          <h2 className="mt-5 text-xl font-medium tracking-editorial text-ink">
            What&apos;s coming here
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-neutral-600">
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              <span>Selected architectural projects, studio models &amp; spatial explorations.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              <span>Process sketches, material studies, and context-driven concepts.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              <span>Early access sent directly to waitlist subscribers before public release.</span>
            </li>
          </ul>
          <div className="mt-6 border-t border-line pt-4">
            <Link
              href="/design"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 transition-colors hover:text-accent"
            >
              Explore Design work in the meantime <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>

        <ArchitectureWaitlistForm />
      </MotionReveal>
    </section>
  );
}
