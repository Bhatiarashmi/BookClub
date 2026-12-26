import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kitaab",
  description:
    "A book club app for a group of friends — a monthly letter, a shared book pile, votes, RSVPs, and private notes.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
