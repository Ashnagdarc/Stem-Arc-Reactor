import type { Metadata } from "next";

import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});
import "./globals.css";



export const metadata: Metadata = {
  metadataBase: new URL("https://particle-sphere-demo.vercel.app"),
  title: "Particle Sphere",
  description: "A premium interactive 3D particle sphere built with React Three Fiber and Next.js",
  openGraph: {
    title: "Particle Sphere",
    description: "A premium interactive 3D particle sphere built with React Three Fiber and Next.js",
    url: "https://your-domain.com",
    images: [{ url: "/og-image.png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Particle Sphere",
    description: "A premium interactive 3D particle sphere built with React Three Fiber and Next.js",
    images: [{ url: "/og-image.png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">

      <body
        className={`${inter.variable} antialiased bg-gradient-to-b from-gray-900 to-black`}
      >
        {children}
      </body>
    </html>
  );
}
