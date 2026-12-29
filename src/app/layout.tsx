import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { Aurora } from "@/components/aurora";
import { Providers } from "@/components/providers";
import { Shell } from "@/components/shell";
import "./globals.css";

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const serif = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DoConfess",
  description: "Feel free to express yourself",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <meta property="og:title" content="DoConfess" />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body className={`${sans.variable} ${serif.variable} antialiased`}>
        <Aurora />
        <div className="relative z-10">
          <Providers>
            <Shell>{children}</Shell>
          </Providers>
        </div>
      </body>
    </html>
  );
}
