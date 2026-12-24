import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { asTechProjectId, getTechProjectsCollection, serializeTechProject } from "@/lib/tech-projects";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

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

export async function PUT(request: Request, { params }: Context) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const _id = asTechProjectId(id);
  if (!_id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const data = normalize(body && typeof body === "object" ? body : {});
  if (!data.name || !data.description) {
    return NextResponse.json({ error: "Name and description are required." }, { status: 400 });
  }
  try {
    const collection = await getTechProjectsCollection();
    const previous = await collection.findOne({ _id });
    if (!previous) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const update = { ...data, updatedAt: new Date() };
    await collection.updateOne({ _id }, { $set: update });
    return NextResponse.json(serializeTechProject({ ...previous, ...update }));
  } catch {
    return NextResponse.json({ error: "Could not update tech project." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const _id = asTechProjectId(id);
  if (!_id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    const collection = await getTechProjectsCollection();
    const result = await collection.deleteOne({ _id });
    return result.deletedCount ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Could not delete tech project." }, { status: 503 });
  }
}
