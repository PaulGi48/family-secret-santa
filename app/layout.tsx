import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Family Secret Santa 2026",
  description: "A little Christmas magic, thoughtfully matched."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
