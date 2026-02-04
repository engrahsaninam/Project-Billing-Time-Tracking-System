import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Billing & Time Tracking",
  description: "Track project time logs and billing",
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
