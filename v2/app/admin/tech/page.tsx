import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import AdminTech from "@/components/admin-tech";

export default async function AdminTechPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return <AdminTech />;
}
