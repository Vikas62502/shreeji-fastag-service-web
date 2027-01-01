import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { InstallAppBanner } from "@/components/InstallAppBanner";
import { LanguageProvider } from "@/components/LanguageProvider";
import { MobileTabBar } from "@/components/MobileTabBar";
import { PwaRegister } from "@/components/PwaRegister";
import { SkipLink } from "@/components/SkipLink";
import { company } from "@/lib/company";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: `${company.brandName} | Bajaj FASTag services`,
    template: `%s | ${company.brandName}`,
  },
  description:
    "Create a Bajaj FASTag order and track it with the order code. No customer ID is required.",
  applicationName: company.brandName,
  appleWebApp: {
    capable: true,
    title: "Shreeji FASTag",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#3B2F7E",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} min-h-full antialiased`}
    >
      <body className="flex min-h-dvh flex-col bg-[var(--sj-bg)] text-[var(--sj-text)]">
        <LanguageProvider>
          <SkipLink />
          <Header />
          <div id="main-content" className="flex-1">
            {children}
          </div>
          <Footer />
          <MobileTabBar />
          <PwaRegister />
          <InstallAppBanner />
        </LanguageProvider>
      </body>
    </html>
  );
}
