import { Great_Vibes, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";

export const holidayScriptFont = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-holiday-script",
  display: "swap",
});

export const holidayDisplayFont = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-holiday-display",
  display: "swap",
});

export const holidayBodyFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-holiday-body",
  display: "swap",
});

export const holidayFontVariables = `${holidayScriptFont.variable} ${holidayDisplayFont.variable} ${holidayBodyFont.variable}`;
