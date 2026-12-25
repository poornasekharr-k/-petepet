import type { Metadata } from "next";
import localFont from "next/font/local";
import { APP_INFO } from "@petepet/shared";
import "./globals.css";

const plusJakartaSans = localFont({
  src: [
    { path: "../fonts/PlusJakartaSans_400Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/PlusJakartaSans_500Medium.ttf", weight: "500", style: "normal" },
    { path: "../fonts/PlusJakartaSans_600SemiBold.ttf", weight: "600", style: "normal" },
    { path: "../fonts/PlusJakartaSans_700Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const fredoka = localFont({
  src: [
    { path: "../fonts/Fredoka_500Medium.ttf", weight: "500", style: "normal" },
    { path: "../fonts/Fredoka_600SemiBold.ttf", weight: "600", style: "normal" },
    { path: "../fonts/Fredoka_700Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-fredoka",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${APP_INFO.name} — ${APP_INFO.tagline}`,
  description: APP_INFO.tagline,
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${fredoka.variable}`}>
      <body className="min-h-screen bg-petepet-cream font-sans text-petepet-ink antialiased selection:bg-petepet-butter selection:text-petepet-ink">
        {children}
      </body>
    </html>
  );
}
