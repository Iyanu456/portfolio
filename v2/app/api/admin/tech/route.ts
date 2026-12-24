import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import {
  ensureStarterTechProjects,
  getTechProjectsCollection,
  serializeTechProject,
  type TechProject,
} from "@/lib/tech-projects";

export const runtime = "nodejs";

const clean = (value: unknown, max = 3000) => String(value ?? "").trim().slice(0, max);
const cleanUrl = (value: unknown) => {
  const raw = clean(value, 2048);
  if (!raw) return "";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return /^https?:\/\//i.test(raw) ? raw : "";
};

function normalize(body: Record<string, unknown>) {
  const techStack = Array.isArray(body.techStack)
    ? [...new Set(body.techStack.map((item) => clean(item, 40)).filter(Boolean))].slice(0, 12)
    : [];
  return {
    name: clean(body.name, 120),
    year: clean(body.year, 40) || "Web App",
    description: clean(body.description, 2000),
    techStack,
    liveUrl: cleanUrl(body.liveUrl),
    githubUrl: cleanUrl(body.githubUrl),
    featured: body.featured === true,
    status: (body.status === "DRAFT" ? "DRAFT" : "PUBLISHED") as "DRAFT" | "PUBLISHED",
    sortOrder: Number.isFinite(Number(body.sortOrder)) ? Math.max(0, Math.min(9999, Number(body.sortOrder))) : 0,
  };
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const collection = await ensureStarterTechProjects();
    const records = await collection.find({}).sort({ sortOrder: 1, updatedAt: -1 }).toArray();
    return NextResponse.json(records.map(serializeTechProject));
  } catch {
    return NextResponse.json({ error: "Could not load tech projects." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const data = normalize(body && typeof body === "object" ? body : {});
  if (!data.name) return NextResponse.json({ error: "Project name is required." }, { status: 400 });
  if (!data.description) return NextResponse.json({ error: "Project description is required." }, { status: 400 });

  try {
    const collection = await getTechProjectsCollection();
    const now = new Date();
    const record: TechProject = { ...data, createdAt: now, updatedAt: now };
    const result = await collection.insertOne(record);
    return NextResponse.json(serializeTechProject({ ...record, _id: result.insertedId }), { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not save tech project." }, { status: 503 });
  }
}
