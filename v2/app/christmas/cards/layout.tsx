import "./christmas-card-maker.css";
import { Cinzel_Decorative, Montserrat } from "next/font/google";
import localFont from "next/font/local";

const cinzelDecorative = Cinzel_Decorative({ subsets: ["latin"], weight: "400", variable: "--font-card-cinzel", display: "swap" });
const montserrat = Montserrat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-card-montserrat", display: "swap" });
const rosellinda = localFont({ src: "../../../public/Rosellinda Alyamore.otf", variable: "--font-card-recipient", display: "swap" });

export default function ChristmasCardsLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${cinzelDecorative.variable} ${montserrat.variable} ${rosellinda.variable}`}>{children}</div>;
}
