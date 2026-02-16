import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { GoogleOAuthProvider } from '@react-oauth/google';
import "./globals.css";
// Dynamically import ThreeBackground to avoid SSR issues with Canvas
import React from "react";
import PageTransition from '@/components/PageTransition';
import ClientThreeBackground from '@/components/ClientThreeBackground';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Finance - Smart Wealth Management",
  description: "Manage your personal finances with AI-driven insights",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Use the user's provided Client ID
  const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "178812653359-ue6hti2qmtr955m1jo2bue1egimd5f7f.apps.googleusercontent.com";

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
          <ClientThreeBackground />
          <PageTransition>
            {children}
          </PageTransition>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
