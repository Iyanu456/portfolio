import "@/components/christmas/christmas.css";
import { holidayFontVariables } from "@/components/christmas/holiday-fonts";

export default function GenericChristmasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className={holidayFontVariables}>{children}</div>;
}
