import type { Metadata, Viewport } from "next";
import { Quicksand, Lora } from "next/font/google";
import { PwaRegistrar } from "@/components/InstallAppButton";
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
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "Chacha's Diary",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#6c4b39",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${quicksand.variable} ${lora.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream-fur text-[#3B251B] font-sans selection:bg-[#D8B89E] selection:text-[#3B251B]">
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}
