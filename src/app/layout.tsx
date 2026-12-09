import type { Metadata } from "next";
import { Outfit, Teko } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";
import { Header } from "@/components/Header";
import { optionalViewer } from "@/lib/viewer";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const teko = Teko({
  subsets: ["latin"],
  variable: "--font-teko",
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Pista 164 — marketplace de Hot Wheels",
  description:
    "Compre e venda Hot Wheels 1:64 com pagamento intermediado. O valor fica retido até a confirmação da entrega.",
};

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const viewer = await optionalViewer(headers());

  return (
    <html lang="pt-BR">
      <body className={`${outfit.variable} ${teko.variable} font-sans antialiased`}>
        <Header viewer={viewer} />
        <main className="mx-auto min-h-[calc(100vh-4rem)] w-full max-w-6xl px-4 pb-20 pt-8">{children}</main>
        <footer className="border-t border-black/10 px-4 py-6 text-center text-xs text-chrome">
          Pista 164 · intermediador de pagamento para coleção 1:64 · taxa 8,5% + R$ 1,50 na liberação
        </footer>
      </body>
    </html>
  );
}
