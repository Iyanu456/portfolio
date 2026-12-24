import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Code2, Layers3, Shapes } from "lucide-react";
import MotionReveal from "@/components/motion-reveal";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Explore selected work across Design, Architecture, and Web Development & Tech by Iyanu Oyerinde.",
  alternates: { canonical: "/work" },
  openGraph: {
    title: "Portfolio — Iyanu Oyerinde",
    description:
      "Explore selected work across Design, Architecture, and Web Development & Tech by Iyanu Oyerinde.",
    url: "/work",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Portfolio — Iyanu Oyerinde",
    description:
      "Explore selected work across Design, Architecture, and Web Development & Tech by Iyanu Oyerinde.",
  },
};

const areas = [
  {
    id: "design",
    href: "/design",
    icon: Shapes,
    title: "Design",
    cta: "Explore design work",
    badge: "Portfolio live",
    copy: "Visual identities, graphic design, campaign direction, and digital experiences.",
  },
  {
    id: "architecture",
    href: "/architecture",
    icon: Layers3,
    title: "Architecture",
    cta: "Join early access waitlist",
    badge: "Under construction",
    copy: "Spatial thinking, architectural work, and ways people experience place.",
  },
  {
    id: "technology",
    href: "/tech",
    icon: Code2,
    title: "Web Development & Tech",
    cta: "Explore web & tech portfolio",
    badge: "Portfolio live",
    copy: "Full-stack web applications, software engineering, product ideas, and interactive builds.",
  },
];

export default function WorkPage() {
  return (
    <section className="motion-page mx-auto min-h-[70vh] max-w-6xl px-5 pb-24 pt-16 sm:px-8 sm:pb-32 sm:pt-24">
      <MotionReveal>
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <p className="text-[11px] uppercase tracking-[0.16em] text-accent">
            Selected work · Across disciplines
          </p>
          <h1 className="mt-5 text-balance text-4xl font-medium leading-[0.92] tracking-editorial md:text-6xl xl:text-8xl">
            Portfolio<span className="text-accent">.</span>
          </h1>
          <div className="mt-7 max-w-xl">
            <p className="text-base leading-7 text-neutral-600 sm:text-lg sm:leading-8">
              Choose a discipline below to explore case studies, live software builds, and upcoming architectural studies.
            </p>
            <Link
              href="/blog"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium hover:text-accent"
            >
              Or read essays on the blog <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </MotionReveal>

      <div className="mt-16 divide-y divide-line border-t border-line pt-5 sm:mt-14">
        {areas.map(({ id, href, icon: Icon, title, cta, badge, copy }, i) => (
          <MotionReveal key={title} delay={i * 60} className="py-7" id={id}>
            <Link
              href={href}
              className="group block rounded-xl outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-neutral-400">0{i + 1}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                      badge === "Under construction"
                        ? "border border-amber-300/70 bg-amber-50 text-amber-800"
                        : "border border-line bg-white text-neutral-500"
                    }`}
                  >
                    {badge}
                  </span>
                </div>
                <span className="flex items-center gap-3 text-neutral-400 transition-colors group-hover:text-accent">
                  <Icon size={18} strokeWidth={1.5} className="text-accent" />
                  <ArrowUpRight
                    size={15}
                    className="opacity-50 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  />
                </span>
              </div>
              <h2 className="mt-7 text-2xl font-medium tracking-editorial transition-colors group-hover:text-accent sm:text-3xl">
                {title}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">{copy}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-neutral-500 transition-colors group-hover:text-accent">
                {cta} <ArrowUpRight size={13} />
              </span>
            </Link>
          </MotionReveal>
        ))}
      </div>
    </section>
  );
}
