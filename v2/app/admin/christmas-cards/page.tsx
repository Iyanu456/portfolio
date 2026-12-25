import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import ChristmasCardMakerAdmin from "@/components/christmas-card-maker-admin";

export const metadata = { title: "Christmas card settings" };

export default async function ChristmasCardMakerAdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return <ChristmasCardMakerAdmin />;
}
