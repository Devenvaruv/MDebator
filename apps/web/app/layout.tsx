import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MDebator",
  description: "A competitive character drafting and debate game built for a future four-agent AI voice team."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
