import type { Metadata } from "next";
import { Caveat, Patrick_Hand } from "next/font/google";
import "./globals.css";

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-hand",
  weight: ["400", "500", "600", "700"],
});

const patrickHand = Patrick_Hand({
  subsets: ["latin"],
  variable: "--font-hand-alt",
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "PersonaAI — Talk to your favorite mentor",
  description:
    "Simulate conversations with Hitesh Choudhary or Piyush Garg. Learn in their style.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${caveat.variable} ${patrickHand.variable}`}>
      <body className="grain">{children}</body>
    </html>
  );
}
