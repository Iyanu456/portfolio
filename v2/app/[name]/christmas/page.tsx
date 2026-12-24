import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { resolveCardMetadataName, resolveHolidayCardBySlug } from "@/lib/christmas";
import HolidayGiftExperience from "@/components/christmas/holiday-gift-experience";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ name: string }>;
  searchParams: Promise<{ preview?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { name } = await params;
  const fallbackName = resolveCardMetadataName(name);
  if (!fallbackName) {
    return {
      title: "Not Found",
      robots: { index: false, follow: false },
    };
  }

  // Never leak private message content inside social preview tags.
  return {
    title: `A Christmas Gift for ${fallbackName}`,
    description: `Iyanu left a little Christmas gift for you, ${fallbackName}. Tap to unwrap it.`,
    robots: { index: false, follow: false },
    openGraph: {
      title: `A Christmas Gift for ${fallbackName}`,
      description: `Iyanu left a little Christmas gift for you. Tap to unwrap it.`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `A Christmas Gift for ${fallbackName}`,
      description: `Iyanu left a little Christmas gift for you. Tap to unwrap it.`,
    },
  };
}

export default async function PersonalizedChristmasPage({ params, searchParams }: PageProps) {
  const { name } = await params;
  const query = await searchParams;
  const wantsPreview = query?.preview === "1";
  const allowPreview = wantsPreview && (await isAdmin());

  const resolved = await resolveHolidayCardBySlug(name, { preview: allowPreview });
  if (!resolved) notFound();

  return <HolidayGiftExperience card={resolved.card} year={resolved.settings.year} />;
}
