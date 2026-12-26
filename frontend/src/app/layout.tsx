import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { AuthProvider } from "@/components/providers/auth-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { ActivityProvider } from "@/components/providers/activity-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SecurePixel — Image Ownership & Duplicate Detection",
    template: "%s · SecurePixel",
  },
  description:
    "Open-source image ownership protection with invisible watermarking, perceptual hashing, and CLIP-powered duplicate detection.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        <ToastProvider>
          <AuthProvider>
            <ActivityProvider>{children}</ActivityProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
