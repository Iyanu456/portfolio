import Link from "next/link";
import { ArrowUpRight, Code2, Layers3, PenLine, Shapes } from "lucide-react";
import MotionReveal from "@/components/motion-reveal";
import { ContactTrigger } from "@/components/contact-modal";
import { getPublicDesignProjects } from "@/lib/public-design-projects";
import { getPublicTechProjects } from "@/lib/tech-projects";

export const dynamic = "force-dynamic";

const disciplines = [
  {
    number: "01",
    title: "Design",
    href: "/design",
    cta: "Explore design work",
    status: "Portfolio live",
    icon: Shapes,
    description:
      "Visual identities, brand systems, campaign direction, and digital experiences crafted with clarity and character.",
  },
  {
    number: "02",
    title: "Architecture",
    href: "/architecture",
    cta: "Join early access waitlist",
    status: "Under construction",
    icon: Layers3,
    description:
      "Spatial thinking, architectural concepts, and studies on how people inhabit light, structure, and place.",
  },
  {
    number: "03",
    title: "Web Development & Tech",
    href: "/tech",
    cta: "Explore tech portfolio",
    status: "Portfolio live",
    icon: Code2,
    description:
      "Full-stack web applications, accessible product interfaces, and technical experiments built to solve real problems.",
  },
];

const featuredBuilds = [
  {
    name: "SketchCV",
    category: "Web App · React & Tailwind",
    summary: "A clean resume builder that helps people compose and download polished CVs effortlessly.",
  },
  {
    name: "LlamaGPT",
    category: "AI Interface · Next.js",
    summary: "A conversational AI web interface powered by Meta's Llama 2 with streamlined user flows.",
  },
];

export default async function HomePage() {
  const [designProjects, techProjects] = await Promise.all([
    getPublicDesignProjects().catch(() => []),
    getPublicTechProjects().catch(() => []),
  ]);
  const highlightedDesign = designProjects.slice(0, 2);
  const highlightedTech = techProjects.slice(0, 2);

  return (
    <div className="motion-page">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-24">
        <MotionReveal className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <p className="text-[11px] uppercase tracking-[0.18em] text-accent">
            Iyanu Oyerinde · Design · Architecture · Web &amp; Tech
          </p>
          <h1 className="mt-5 text-balance text-[clamp(2.8rem,8.4vw,6.8rem)] font-medium leading-[0.93] tracking-editorial">
            Shaping ideas
            <br />
            across <span className="font-serif italic font-normal">form, space</span>
            <br />
            and code<span className="text-accent">.</span>
          </h1>
          <p className="mt-7 max-w-2xl text-balance text-base leading-7 text-neutral-700 sm:text-lg sm:leading-8">
            I&apos;m a designer, architectural thinker, and web developer building thoughtful visual identities, spatial concepts, and human-centered software for ambitious teams and ideas.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/work"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent"
            >
              Explore Portfolio <ArrowUpRight size={15} />
            </Link>
            <ContactTrigger className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-ink">
              Get in touch
            </ContactTrigger>
            <Link
              href="/blog"
              className="text-sm text-neutral-600 underline decoration-line underline-offset-4 transition-colors hover:text-ink"
            >
              Read the blog
            </Link>
          </div>
        </MotionReveal>
      </section>

      {/* Three Core Disciplines */}
      <section className="border-y border-line bg-white/55">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <MotionReveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-accent">01 / Disciplines</p>
              <h2 className="mt-3 text-3xl font-medium tracking-editorial sm:text-4xl">
                Three lenses, one practice
              </h2>
            </div>
            <Link
              href="/work"
              className="inline-flex items-center gap-1.5 text-sm text-neutral-600 transition-colors hover:text-accent"
            >
              Full portfolio overview <ArrowUpRight size={15} />
            </Link>
          </MotionReveal>

          <div className="grid gap-5 md:grid-cols-3">
            {disciplines.map((item, idx) => {
              const Icon = item.icon;
              return (
                <MotionReveal key={item.title} delay={idx * 60}>
                  <Link
                    href={item.href}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-paper p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/35 hover:shadow-quiet sm:p-7"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono text-neutral-400">{item.number}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                            item.status === "Under construction"
                              ? "border border-amber-300/70 bg-amber-50 text-amber-800"
                              : "border border-line bg-white text-neutral-500"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div className="mt-6 flex items-center justify-between">
                        <Icon size={20} strokeWidth={1.6} className="text-accent" />
                        <ArrowUpRight
                          size={16}
                          className="text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                        />
                      </div>

                      <h3 className="mt-4 text-2xl font-medium tracking-editorial text-ink transition-colors group-hover:text-accent">
                        {item.title}
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-neutral-600">{item.description}</p>
                    </div>

                    <span className="mt-7 inline-flex items-center gap-1.5 text-xs font-semibold text-ink transition-colors group-hover:text-accent">
                      {item.cta} <ArrowUpRight size={13} />
                    </span>
                  </Link>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Portfolio Snapshot: Design + Web & Tech */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <MotionReveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-accent">02 / Selected highlights</p>
            <h2 className="mt-3 text-3xl font-medium tracking-editorial sm:text-4xl">
              Recent work across design &amp; code
            </h2>
          </div>
          <div className="flex items-center gap-5 text-sm">
            <Link href="/design" className="text-neutral-600 transition-colors hover:text-accent">
              All design →
            </Link>
            <Link href="/tech" className="text-neutral-600 transition-colors hover:text-accent">
              All tech →
            </Link>
          </div>
        </MotionReveal>

        <div className="grid gap-5 md:grid-cols-2">
          {highlightedDesign.map((project, idx) => (
            <MotionReveal key={project.slug} delay={idx * 60}>
              <Link
                href={`/design/${project.slug}`}
                className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-6 transition-all hover:border-ink/35 hover:shadow-quiet sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span className="uppercase tracking-[0.12em] text-accent">Design · {project.category}</span>
                    <span>{project.year}</span>
                  </div>
                  <h3 className="mt-3 text-xl font-medium tracking-editorial text-ink transition-colors group-hover:text-accent">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-neutral-600">{project.summary}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 transition-colors group-hover:text-accent">
                  View case study <ArrowUpRight size={13} />
                </span>
              </Link>
            </MotionReveal>
          ))}

          {highlightedTech.map((build, idx) => (
            <MotionReveal key={build.id || build.name} delay={(idx + 2) * 60}>
              <Link
                href="/tech"
                className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-6 transition-all hover:border-ink/35 hover:shadow-quiet sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span className="uppercase tracking-[0.12em] text-accent">Tech · {build.year}</span>
                    <Code2 size={14} />
                  </div>
                  <h3 className="mt-3 text-xl font-medium tracking-editorial text-ink transition-colors group-hover:text-accent">
                    {build.name}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-neutral-600">{build.description}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 transition-colors group-hover:text-accent">
                  Explore in Web &amp; Tech <ArrowUpRight size={13} />
                </span>
              </Link>
            </MotionReveal>
          ))}
        </div>
      </section>

      {/* Writing & Contact Strip */}
      <section className="border-t border-line bg-white/45">
        <MotionReveal className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-5 py-14 sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-accent">
              <PenLine size={12} /> Writing &amp; Ideas
            </p>
            <h2 className="mt-2 text-2xl font-medium tracking-editorial sm:text-3xl">
              Curious about how I think?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-600">
              I also keep a personal publication exploring design, architecture, technology, and culture.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink"
            >
              Visit the Blog <ArrowUpRight size={14} />
            </Link>
            <Link
              href="/shelf"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent"
            >
              Browse The Shelf <ArrowUpRight size={14} />
            </Link>
          </div>
        </MotionReveal>
      </section>
    </div>
  );
}
