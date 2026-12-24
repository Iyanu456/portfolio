import "@/components/christmas/christmas.css";
import { holidayFontVariables } from "@/components/christmas/holiday-fonts";

export default function AdminChristmasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className={holidayFontVariables}>{children}</div>;
}
