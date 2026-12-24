import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Code2, Download, ExternalLink, Github, Terminal } from "lucide-react";
import MotionReveal from "@/components/motion-reveal";
import { ContactTrigger } from "@/components/contact-modal";
import { getPublicTechProjects } from "@/lib/tech-projects";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Web Development & Tech",
  description:
    "Full-stack web development, software engineering, and technical projects by Iyanu Oyerinde.",
  alternates: { canonical: "/tech" },
};

const skillGroups = [
  {
    label: "Frontend & UI",
    items: ["JavaScript", "TypeScript", "React", "Next.js", "React Native", "Tailwind CSS", "HTML & CSS"],
  },
  {
    label: "Backend & Data",
    items: ["Node.js", "Express", "Flask", "MongoDB", "MySQL", "REST APIs"],
  },
  {
    label: "Tools & Product Craft",
    items: ["Git & GitHub", "Figma", "Responsive Systems", "Accessible UI", "Vercel"],
  },
];

export default async function TechPortfolioPage() {
  const projects = await getPublicTechProjects();
  return (
    <section className="motion-page mx-auto max-w-6xl px-5 pb-24 pt-14 sm:px-8 sm:pb-32 sm:pt-20">
      <MotionReveal>
        <Link
          href="/work"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition-colors hover:text-accent"
        >
          <ArrowLeft size={13} /> Back to Portfolio
        </Link>

        <div className="mt-8 grid gap-8 border-b border-line pb-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-accent">
              03 · Web Development &amp; Tech
            </p>
            <h1 className="mt-4 text-balance text-4xl font-medium leading-[0.94] tracking-editorial md:text-6xl xl:text-7xl">
              Building things for the <span className="font-serif italic font-normal">web</span>
              <span className="text-accent">.</span>
            </h1>
          </div>
          <div>
            <p className="text-base leading-7 text-neutral-600">
              I&apos;m a software engineer focused on building fast, accessible, human-centered web applications and digital products — bridging thoughtful interface craft with dependable full-stack engineering.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <ContactTrigger className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm text-white transition-colors hover:bg-accent">
                Discuss a project <ArrowUpRight size={14} />
              </ContactTrigger>
              <a
                href="/Iyanuoluwa Resume.pdf"
                download="Iyanuoluwa Resume.pdf"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm text-ink transition-colors hover:border-ink"
              >
                <Download size={14} /> Download Resume
              </a>
              <a
                href="https://github.com/iyanu456"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm text-ink transition-colors hover:border-ink"
              >
                <Github size={14} /> GitHub
              </a>
            </div>
          </div>
        </div>
      </MotionReveal>

      {/* Core Stack */}
      <MotionReveal delay={80} className="mt-14">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-accent">Stack &amp; capabilities</p>
            <h2 className="mt-2 text-2xl font-medium tracking-editorial sm:text-3xl">
              Technologies I work with
            </h2>
          </div>
          <Terminal size={20} strokeWidth={1.5} className="hidden text-neutral-400 sm:block" />
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {skillGroups.map((group) => (
            <div key={group.label} className="rounded-2xl border border-line bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-neutral-500">
                {group.label}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-line bg-paper px-3 py-1 text-xs font-medium text-ink"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </MotionReveal>

      {/* Selected Projects */}
      <MotionReveal delay={120} className="mt-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-accent">Selected builds</p>
            <h2 className="mt-2 text-2xl font-medium tracking-editorial sm:text-3xl">
              Software &amp; web projects
            </h2>
          </div>
          <Code2 size={20} strokeWidth={1.5} className="hidden text-neutral-400 sm:block" />
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {projects.map((project, index) => (
            <article
              key={project.name}
              className="group flex flex-col justify-between rounded-2xl border border-line bg-white p-6 transition-all hover:border-ink/30 hover:shadow-quiet sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-neutral-400">
                  <span>0{index + 1}</span>
                  <span className="uppercase tracking-[0.12em]">{project.year}</span>
                </div>
                <h3 className="mt-4 text-2xl font-medium tracking-editorial text-ink transition-colors group-hover:text-accent">
                  {project.name}
                </h3>
                <p className="mt-3 text-sm leading-6 text-neutral-600">{project.description}</p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full bg-paper px-2.5 py-1 text-[11px] font-medium text-neutral-600"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-line pt-4 text-xs font-medium">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-ink transition-colors hover:text-accent"
                >
                  Live preview <ExternalLink size={13} />
                </a>
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-neutral-500 transition-colors hover:text-ink"
                  >
                    <Github size={13} /> Source code
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </MotionReveal>

      {/* Bottom Bridge */}
      <MotionReveal delay={160} className="mt-16 rounded-2xl border border-line bg-white p-7 sm:p-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-accent">Let&apos;s build</p>
            <h2 className="mt-2 text-2xl font-medium tracking-editorial sm:text-3xl">
              Have a product or web idea in mind?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-600">
              I&apos;m open to collaborating on web applications, frontend systems, and creative technical builds.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ContactTrigger className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm text-white transition-colors hover:bg-accent">
              Get in touch <ArrowUpRight size={14} />
            </ContactTrigger>
            <Link
              href="/design"
              className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm text-ink transition-colors hover:border-ink"
            >
              See Design work
            </Link>
          </div>
        </div>
      </MotionReveal>
    </section>
  );
}
