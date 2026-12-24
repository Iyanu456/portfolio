import type { Metadata } from "next";
import { resolveGenericHolidayCard } from "@/lib/christmas";
import HolidayGiftExperience from "@/components/christmas/holiday-gift-experience";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "A Christmas Gift from Iyanu",
  description: "Iyanu left a little Christmas gift for you. Tap to unwrap it.",
  robots: { index: false, follow: false },
};

export default async function GenericChristmasPage() {
  const { card, settings } = await resolveGenericHolidayCard();
  return <HolidayGiftExperience card={card} year={settings.year} />;
}
