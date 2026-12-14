import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "AudioWatch — Broadcast Audio Observability",
  description:
    "Real-time and post-stream audio quality monitoring, anomaly detection, and Telegram alerting for YouTube broadcasts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-[#0B0C0E] text-[#E8ECEF] font-sans antialiased selection:bg-emerald-500/30">
        {children}
      </body>
    </html>
  );
}
