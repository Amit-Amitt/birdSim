import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "../components/Providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BirdSIM | Premium eSIM Platform",
  description: "Instant connectivity anywhere in the world. High-speed global eSIMs for travelers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#020205]`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

