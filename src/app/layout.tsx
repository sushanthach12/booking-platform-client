import { ReduxProvider } from "@/components/providers/redux-provider";
import { BASE_METADATA } from "@/constant/metadata";
import type { Metadata } from "next";
import { Geist_Mono, Inter, Schibsted_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import "../lib/utils/reflect-metadata";
import "./globals.css";

/** Body / UI text. */
const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"],
});
/** Headings and display accents. */
const display = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  ...BASE_METADATA,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${sans.variable} ${mono.variable} ${display.variable} ${sans.className} antialiased`}
      >
        <ReduxProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </ReduxProvider>
      </body>
    </html>
  );
}
