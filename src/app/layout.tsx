import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import GoogleAnalytics from "@/components/analytics/google-analytics";
import { Toaster } from "@/components/ui/sonner";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: {
    default: "VYBN | Premium Streetwear",
    template: "%s | VYBN"
  },
  description: "Elevated streetwear for the modern generation. Shop the latest drops of oversize tees, hoodies, and accessories.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://vybn.store",
    siteName: "VYBN",
    title: "VYBN | Premium Streetwear",
    description: "Elevated streetwear for the modern generation.",
    images: [
      {
        url: "https://vybn.store/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "VYBN Streetwear"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "VYBN | Premium Streetwear",
    description: "Elevated streetwear for the modern generation.",
    creator: "@vybnstore"
  },
  icons: {
    icon: '/vybn-logo.jpg',
    apple: '/vybn-logo.jpg',
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={outfit.variable}>
      <body
        className={`antialiased min-h-screen flex flex-col font-sans`}
      >
        {process.env.NEXT_PUBLIC_GA_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
        )}
        {children}
        <Toaster position="top-right" duration={3000} richColors />
      </body>
    </html>
  );
}
