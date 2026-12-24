"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, LoaderCircle, Pencil, Plus, Save, Star, Trash2, X } from "lucide-react";
import type { TechProjectDTO } from "@/lib/tech-projects";

type FormProject = Omit<TechProjectDTO, "id" | "updatedAt">;
const empty: FormProject = {
  name: "",
  year: "Web App",
  description: "",
  techStack: [],
  liveUrl: "",
  githubUrl: "",
  featured: false,
  status: "PUBLISHED",
  sortOrder: 0,
};

export default function AdminTech() {
  const router = useRouter();
  const [projects, setProjects] = useState<TechProjectDTO[]>([]);
  const [form, setForm] = useState<FormProject>(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/tech", { cache: "no-store" });
      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load tech projects.");
      setProjects(data);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load tech projects.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function startEdit(project: TechProjectDTO) {
    setEditingId(project.id);
    setForm({
      name: project.name,
      year: project.year,
      description: project.description,
      techStack: [...project.techStack],
      liveUrl: project.liveUrl,
      githubUrl: project.githubUrl,
      featured: project.featured,
      status: project.status,
      sortOrder: project.sortOrder,
    });
    setTagInput("");
  }

  function resetForm() {
    setEditingId(null);
    setForm(empty);
    setTagInput("");
  }

  async function saveProject(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const endpoint = editingId ? `/api/admin/tech/${editingId}` : "/api/admin/tech";
      const method = editingId ? "PUT" : "POST";
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save project.");
      setNotice(editingId ? `Updated ${data.name}.` : `Added ${data.name}.`);
      resetForm();
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save project.");
    } finally {
      setSaving(false);
    }
  }

  async function removeProject(project: TechProjectDTO) {
    if (!confirm(`Delete “${project.name}”?`)) return;
    const response = await fetch(`/api/admin/tech/${project.id}`, { method: "DELETE" });
    if (response.ok) {
      setNotice(`Deleted ${project.name}.`);
      if (editingId === project.id) resetForm();
      await load();
    } else {
      setError("Could not delete project.");
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-6">
        <div>
          <Link href="/admin" className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-900">
            <ArrowLeft size={13} /> Back to Iyanu Studio
          </Link>
          <p className="mt-3 text-[11px] uppercase tracking-[0.16em] text-[#F05A28]">Web Development &amp; Tech</p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">Tech Portfolio</h1>
        </div>
        <Link href="/tech" target="_blank" className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-4 py-2.5 text-sm hover:bg-neutral-50">
          <ExternalLink size={14} /> View /tech
        </Link>
      </header>

      {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {notice && <p className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Form */}
        <form onSubmit={(e) => void saveProject(e)} className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">{editingId ? "Edit project" : "Add tech project"}</h2>
            {editingId && (
              <button type="button" onClick={resetForm} className="text-xs text-neutral-500 hover:text-neutral-900">
                Cancel edit
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-medium text-neutral-700">
              Project name *
              <input type="text" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm" />
            </label>
            <label className="block text-xs font-medium text-neutral-700">
              Type / Year label
              <input type="text" value={form.year} onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))} placeholder="Web App" className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm" />
            </label>
          </div>

          <label className="block text-xs font-medium text-neutral-700">
            Description *
            <textarea required rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm" />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-medium text-neutral-700">
              Live URL
              <input type="text" value={form.liveUrl} onChange={(e) => setForm((f) => ({ ...f, liveUrl: e.target.value }))} placeholder="https://..." className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm" />
            </label>
            <label className="block text-xs font-medium text-neutral-700">
              GitHub URL
              <input type="text" value={form.githubUrl} onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))} placeholder="https://github.com/..." className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm" />
            </label>
          </div>

          <div>
            <span className="block text-xs font-medium text-neutral-700">Tech stack</span>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && tagInput.trim()) {
                    e.preventDefault();
                    setForm((f) => ({ ...f, techStack: [...new Set([...f.techStack, tagInput.trim()])].slice(0, 12) }));
                    setTagInput("");
                  }
                }}
                placeholder="e.g. Next.js, TypeScript"
                className="flex-1 rounded-lg border border-neutral-200 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!tagInput.trim()) return;
                  setForm((f) => ({ ...f, techStack: [...new Set([...f.techStack, tagInput.trim()])].slice(0, 12) }));
                  setTagInput("");
                }}
                className="rounded-lg border border-neutral-300 px-3 py-2 text-xs font-medium hover:bg-neutral-50"
              >
                <Plus size={14} />
              </button>
            </div>
            {form.techStack.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {form.techStack.map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-xs">
                    {tag}
                    <button type="button" onClick={() => setForm((f) => ({ ...f, techStack: f.techStack.filter((t) => t !== tag) }))}>
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-xs font-medium text-neutral-700">
              Status
              <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value === "DRAFT" ? "DRAFT" : "PUBLISHED" }))} className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm">
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </select>
            </label>
            <label className="block text-xs font-medium text-neutral-700">
              Order
              <input type="number" value={form.sortOrder} onChange={(e) => setForm((f) => ({ ...f, sortOrder: Number(e.target.value) || 0 }))} className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm" />
            </label>
            <label className="flex items-center gap-2 pt-5 text-xs font-medium text-neutral-700">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))} />
              Featured on homepage
            </label>
          </div>

          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white hover:bg-[#F05A28] disabled:opacity-60">
            {saving ? <LoaderCircle size={15} className="animate-spin" /> : <Save size={15} />}
            {editingId ? "Update project" : "Save project"}
          </button>
        </form>

        {/* List */}
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="border-b border-neutral-100 px-5 py-3.5">
            <h2 className="text-sm font-semibold">Saved projects ({projects.length})</h2>
          </div>
          {loading ? (
            <p className="p-6 text-sm text-neutral-500">Loading…</p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {projects.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 px-5 py-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-medium">{p.name}</span>
                      {p.featured && <Star size={13} className="text-amber-500" fill="currentColor" />}
                      <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase ${p.status === "PUBLISHED" ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-600"}`}>
                        {p.status}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-neutral-500">{p.year} · {p.techStack.join(", ")}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => startEdit(p)} className="rounded-lg border border-neutral-200 p-2 hover:bg-neutral-50" aria-label={`Edit ${p.name}`}>
                      <Pencil size={14} />
                    </button>
                    <button type="button" onClick={() => void removeProject(p)} className="rounded-lg border border-neutral-200 p-2 text-neutral-500 hover:bg-red-50 hover:text-red-700" aria-label={`Delete ${p.name}`}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
