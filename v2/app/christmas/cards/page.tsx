import type { Metadata } from "next";
import ChristmasCardStudio from "@/components/christmas-card-studio";
import { getCardMakerSettings } from "@/lib/christmas-card-maker";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Make a Christmas Card",
  description: "Create a personal Christmas card and download a free preview or a full-size HD version.",
  robots: { index: false, follow: false },
};

export default async function ChristmasCardsPage() {
  const settings = await getCardMakerSettings().catch(() => ({ hdPriceNgn: 1000, freeWidth: 1080, freeHeight: 1350, freeQuality: 45, messageMaxLength: 240, updatedAt: new Date().toISOString() }));
  return <ChristmasCardStudio settings={settings} />;
}
