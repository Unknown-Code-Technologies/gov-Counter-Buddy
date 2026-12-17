import type { Metadata, Viewport } from "next";
import {
  Noto_Sans,
  Noto_Sans_Sinhala,
  Noto_Sans_Tamil,
} from "next/font/google";
import AppShell from "@/components/AppShell";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
import { AppProvider } from "@/context/AppContext";
import "./globals.css";

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const notoSinhala = Noto_Sans_Sinhala({
  variable: "--font-noto-sinhala",
  subsets: ["sinhala"],
  weight: ["400", "500", "600", "700"],
});

const notoTamil = Noto_Sans_Tamil({
  variable: "--font-noto-tamil",
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Counter Buddy — Sri Lankan Government Counter Readiness Coach",
  description:
    "Voice-first pocket guide and offline Counter Pass checklist for Sri Lankan government counters in Sinhala, Tamil, and English.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Counter Buddy",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#064e3b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${notoSans.variable} ${notoSinhala.variable} ${notoTamil.variable} h-full antialiased`}
    >
      <head>
        <link rel="preload" as="image" href="/logo.png" fetchPriority="high" />
      </head>
      <body className="min-h-full bg-stone-50 text-slate-900">
        <AppProvider>
          <ServiceWorkerRegistrar />
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
