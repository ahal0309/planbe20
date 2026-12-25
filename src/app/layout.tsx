import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import PublicShell from "@/components/PublicShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Plan Bē Architectural Design Studio | Architects & Interior Designers in Kochi",
    template: "%s | Plan Bē Architectural Design Studio",
  },
  description:
    "Plan Bē Architectural Design Studio is a Kochi-based architecture, interior, and landscape design practice crafting climate-responsive, timeless homes and commercial spaces across Kerala.",
  keywords: [
    "Plan Bē Architectural Design Studio",
    "Architects in Kochi",
    "Interior Designers in Kerala",
    "Residential Architecture Kerala",
    "Landscape Design Kochi",
    "Contemporary Homes Kerala",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Plan Bē Architectural Design Studio",
    title: "Plan Bē Architectural Design Studio | Architects & Interior Designers in Kochi",
    description:
      "Kochi-based architecture, interior, and landscape design studio crafting climate-responsive, timeless residential and commercial spaces across Kerala.",
    images: [
      {
        url: "/logo_new.jpeg",
        width: 1200,
        height: 630,
        alt: "Plan Bē Architectural Design Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Plan Bē Architectural Design Studio | Architects & Interior Designers in Kochi",
    description:
      "Kochi-based architecture, interior, and landscape design studio crafting climate-responsive, timeless spaces across Kerala.",
    images: ["/logo_new.jpeg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/logo_new.jpeg",
    apple: "/logo_new.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} light`} suppressHydrationWarning>
      <body className="antialiased min-h-screen flex flex-col bg-surface text-ink font-sans selection:bg-ochre selection:text-white" suppressHydrationWarning>
        <PublicShell>{children}</PublicShell>
      </body>
    </html>
  );
}
