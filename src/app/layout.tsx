import type { Metadata } from "next";
import { Quicksand, Lora } from "next/font/google";
import "./globals.css";

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Chacha's Diary",
  description: "Your personal cloud diary for moods, photos, and daily thoughts",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${quicksand.variable} ${lora.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream-fur text-[#3B251B] font-sans selection:bg-[#D8B89E] selection:text-[#3B251B]">
        {children}
      </body>
    </html>
  );
}
