import { ObjectId, type Document } from "mongodb";
import { getCollection } from "@/lib/mongodb";

export type TechProject = Document & {
  _id?: ObjectId;
  name: string;
  year: string;
  description: string;
  techStack: string[];
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  status: "DRAFT" | "PUBLISHED";
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
};

export type TechProjectDTO = {
  id: string;
  name: string;
  year: string;
  description: string;
  techStack: string[];
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  status: "DRAFT" | "PUBLISHED";
  sortOrder: number;
  updatedAt: string;
};

type TechProjectSeed = Omit<TechProjectDTO, "id" | "updatedAt">;

const starterTechProjects: TechProjectSeed[] = [
  {
    name: "SketchCV",
    year: "Web App",
    description:
      "A user-friendly resume builder designed to simplify creating polished, ready-to-download resumes with real-time layout feedback.",
    techStack: ["React", "Vite", "Tailwind CSS"],
    liveUrl: "https://resume-maker-iyanu456s-projects.vercel.app/",
    githubUrl: "https://github.com/Iyanu456/resume-maker",
    featured: true,
    status: "PUBLISHED",
    sortOrder: 1,
  },
  {
    name: "LlamaGPT",
    year: "AI Interface",
    description:
      "A conversational AI web app powered by Meta's Llama 2 model, built with clean streaming interaction and authentication flows.",
    techStack: ["Next.js", "React", "Tailwind CSS", "Replicate API"],
    liveUrl: "https://llama-gpt.vercel.app/login",
    githubUrl: "https://github.com/Iyanu456/llamaGPT",
    featured: true,
    status: "PUBLISHED",
    sortOrder: 2,
  },
  {
    name: "GetLinked Hackathon",
    year: "Frontend Build",
    description:
      "Crafted during the GetLinked pre-hackathon — translating a detailed Figma design system into a crisp, responsive registration experience.",
    techStack: ["Next.js", "React", "Tailwind CSS"],
    liveUrl: "http://getlinked-hackathon-six.vercel.app/",
    githubUrl: "https://github.com/Iyanu456/getlinked-hackathon",
    featured: false,
    status: "PUBLISHED",
    sortOrder: 3,
  },
  {
    name: "NodePair",
    year: "Product Prototype",
    description:
      "Landing page and product prototype for NodePair, a dynamic freelance platform connecting clients and builders.",
    techStack: ["Next.js", "React", "Tailwind CSS"],
    liveUrl: "https://landing-page-xi-jade.vercel.app/",
    githubUrl: "",
    featured: false,
    status: "PUBLISHED",
    sortOrder: 4,
  },
];

export async function getTechProjectsCollection() {
  const collection = await getCollection<TechProject>("tech_projects");
  await collection.createIndex({ status: 1, sortOrder: 1, updatedAt: -1 }).catch(() => undefined);
  return collection;
}

export async function ensureStarterTechProjects() {
  const collection = await getTechProjectsCollection();
  const count = await collection.countDocuments();
  if (count === 0) {
    const now = new Date();
    const docs: TechProject[] = starterTechProjects.map((p) => ({
      ...p,
      createdAt: now,
      updatedAt: now,
    }));
    await collection.insertMany(docs).catch(() => undefined);
  }
  return collection;
}

export function serializeTechProject(record: TechProject): TechProjectDTO {
  return {
    id: record._id ? record._id.toString() : "",
    name: record.name || "",
    year: record.year || "",
    description: record.description || "",
    techStack: Array.isArray(record.techStack) ? record.techStack : [],
    liveUrl: record.liveUrl || "",
    githubUrl: record.githubUrl || "",
    featured: Boolean(record.featured),
    status: record.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
    sortOrder: Number(record.sortOrder || 0),
    updatedAt: record.updatedAt ? new Date(record.updatedAt).toISOString() : new Date().toISOString(),
  };
}

export async function getPublicTechProjects(): Promise<TechProjectDTO[]> {
  try {
    const collection = await ensureStarterTechProjects();
    const records = await collection
      .find({ status: "PUBLISHED" })
      .sort({ sortOrder: 1, featured: -1, updatedAt: -1 })
      .toArray();
    return records.map(serializeTechProject);
  } catch {
    return starterTechProjects.map((p, idx) => ({
      ...p,
      id: `starter-${idx}`,
      updatedAt: new Date().toISOString(),
    }));
  }
}

export function asTechProjectId(id: string): ObjectId | null {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}
