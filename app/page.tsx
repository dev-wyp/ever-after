import type { Metadata } from "next";
import { SilkRibbonTemplate } from "@/components/public/silk-ribbon-template";
import { silkRibbonDemo } from "@/lib/silk-ribbon-demo";

export const metadata: Metadata = {
  title: "Wai Yan Phyo & Eaindray Moe Sett | Wedding Invitation",
  description:
    "Explore the Silk Ribbon wedding invitation template by EVER AFTER.",
  openGraph: {
    title: "Wai Yan Phyo & Eaindray Moe Sett | Wedding Invitation",
    description:
      "Explore the Silk Ribbon wedding invitation template by EVER AFTER.",
    type: "website",
    images: [
      {
        url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85",
        width: 1200,
        height: 630,
        alt: "A romantic wedding celebration",
      },
    ],
  },
};

export default function Home() {
  return <SilkRibbonTemplate {...silkRibbonDemo} />;
}
