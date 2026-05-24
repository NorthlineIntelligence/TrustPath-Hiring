import type { Metadata } from "next";
import { Montserrat, Open_Sans } from "next/font/google";
import "./globals.css";
import Providers from "@/app/providers";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  weight: ["700", "800"]
});

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
  weight: ["400", "600", "700"]
});

export const metadata: Metadata = {
  title: "Northline Intelligence | TrustPath Hiring",
  description: "Transparent hiring intelligence for recruiting teams—prioritization, clarification, and human-owned decisions."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${montserrat.variable} ${openSans.variable}`}>
      <Providers>{children}</Providers>
      </body>
    </html>
  );
}
