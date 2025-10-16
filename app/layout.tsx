import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";

export const metadata: Metadata = {
  title: "Footy Generator",
  description: "Canva-quality sports content editor for football clubs and media teams"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="bg-slate-950">
      <body className="min-h-screen bg-slate-950 text-slate-100 font-sans">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
