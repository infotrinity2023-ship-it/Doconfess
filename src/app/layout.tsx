import type { Metadata } from "next";
import {
  Libre_Baskerville,
  Noto_Serif_Devanagari,
  Playfair_Display,
  Special_Elite,
  UnifrakturMaguntia,
} from "next/font/google";
import { PaperBackdrop } from "@/components/paper-backdrop";
import { Providers } from "@/components/providers";
import { Shell } from "@/components/shell";
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_TITLE, SITE_URL, absoluteUrl } from "@/lib/site";
import "./globals.css";

const body = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-body",
  display: "swap",
});

const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const mast = UnifrakturMaguntia({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mast",
  display: "swap",
});

const typewriter = Special_Elite({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-type",
  display: "swap",
});

const hindi = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "700"],
  variable: "--font-deva",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s · DoConfess",
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  applicationName: "DoConfess",
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: absoluteUrl("/"),
    siteName: "DoConfess",
    type: "website",
    images: [{ url: absoluteUrl("/og.jpg"), width: 1200, height: 630, alt: "DoConfess" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [absoluteUrl("/og.jpg")],
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "DoConfess",
  url: SITE_URL,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      </head>
      <body className={`${body.variable} ${serif.variable} ${mast.variable} ${typewriter.variable} ${hindi.variable} antialiased`}>
        <PaperBackdrop />
        <div className="relative z-10">
          <Providers>
            <Shell>{children}</Shell>
          </Providers>
        </div>
      </body>
    </html>
  );
}
