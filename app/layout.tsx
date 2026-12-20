import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const title = "Lumen — Light that knows the hour.";
const description =
  "Lumen is a smart table lamp with light modes, saved scenes and a phone app. A fictional product built as a portfolio project.";

export const metadata: Metadata = {
  metadataBase: new URL("https://promo-landing-five.vercel.app"),
  title,
  description,
  openGraph: { type: "website", url: "/", siteName: "Lumen", title, description },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full scroll-pt-12 antialiased`}>
      <body className="min-h-full font-sans">
        <SmoothScroll />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
