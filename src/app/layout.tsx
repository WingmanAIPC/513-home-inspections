import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { business } from "@/lib/site/business";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(business.url),
  title: {
    default: "Home Inspector in Fairfield, OH | Serving Cincinnati & Dayton | 513 Home Inspections",
    template: "%s | 513 Home Inspections",
  },
  description:
    "Fairfield OH home inspector. InterNACHI Certified, 5-star rated. Serving Cincinnati, Dayton & SW Ohio. Same-day reports. Call (513) 638-6893.",
  openGraph: {
    type: "website",
    siteName: business.name,
    locale: "en_US",
  },
};

export const viewport: Viewport = {
  themeColor: "#f5f4f0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} ${instrument.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
