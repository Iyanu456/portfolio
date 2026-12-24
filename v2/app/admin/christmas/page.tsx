import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import AdminChristmas from "@/components/admin-christmas";

export default async function AdminChristmasPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return <AdminChristmas />;
}
