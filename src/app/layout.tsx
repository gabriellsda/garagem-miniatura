import type { Metadata } from "next";
import { Outfit, Teko } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";
import { Header } from "@/components/Header";
import { STORE_NAME, STORE_TAGLINE } from "@/lib/brand";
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
  title: `${STORE_NAME} — ${STORE_TAGLINE}`,
  description:
    "Compre e venda miniaturas de carro 1:64 com pagamento intermediado. O valor fica retido até a confirmação da entrega.",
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
          {STORE_NAME} · miniaturas de carro 1:64 · pagamento em custódia · taxa 7%
        </footer>
      </body>
    </html>
  );
}
