import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans, Archivo, Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-display" });
const body = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-body" });
// Identidade da GCT (docs/2026-11-26-gct-identidade-visual.md): títulos Archivo 700 largo, destaque Instrument Serif itálico, texto Manrope.
const gctDisplay = Archivo({ subsets: ["latin"], weight: "variable", axes: ["wdth"], variable: "--font-gct-display" });
const gctSerif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-gct-serif" });
const gctBody = Manrope({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-gct-body" });

export const metadata: Metadata = {
  // defina NEXT_PUBLIC_SITE_URL em produção para as imagens de pré-visualização (OG)
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Camu · Unboxing",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0E0C0A",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable} ${gctDisplay.variable} ${gctSerif.variable} ${gctBody.variable}`}>
      <body>{children}</body>
    </html>
  );
}
