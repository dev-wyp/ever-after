import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "May & Oliver | A day to remember",
  description:
    "A little invitation to celebrate a lifetime of love. Join May and Oliver in the gardens of Villa Edera.",
  openGraph: {
    title: "May & Oliver | A day to remember",
    description:
      "With full hearts, May and Oliver invite you to celebrate their wedding.",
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
