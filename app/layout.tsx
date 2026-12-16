import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wai Yan Phyo & Eaindray Moe Sett | Wedding Invitation",
  description:
    "A romantic wedding invitation for Wai Yan Phyo and Eaindray Moe Sett, February 6, 2027.",
  openGraph: {
    title: "Wai Yan Phyo & Eaindray Moe Sett | Wedding Invitation",
    description: "Join Wai Yan Phyo and Eaindray Moe Sett on February 6, 2027.",
    type: "website",
    images: [
      {
        url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85",
        width: 1200,
        height: 630,
        alt: "An intimate garden wedding beneath the trees",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
