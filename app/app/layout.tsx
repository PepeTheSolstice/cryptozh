
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CryptoZH | Global Crypto Voting",
  description:
    "Vote for your favorite cryptocurrency. One community, one voice.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
