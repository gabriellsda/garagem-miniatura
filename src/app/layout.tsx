import type { Metadata } from "next";
import { Outfit, Teko } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";
import { Header } from "@/components/Header";
import { STORE_NAME } from "@/lib/brand";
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
  title: `${STORE_NAME} — Hot Wheels e Matchbox 1:64`,
  description:
    "Miniaturas 1:64 de Hot Wheels, Matchbox e premium com pagamento protegido. Veja o catálogo da Garagem Miniatura.",
  openGraph: {
    title: `${STORE_NAME} — Hot Wheels e Matchbox 1:64`,
    description:
      "Miniaturas 1:64 de Hot Wheels, Matchbox e premium com pagamento protegido. Veja o catálogo.",
    locale: "pt_BR",
    type: "website",
    siteName: STORE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: `${STORE_NAME} — Hot Wheels e Matchbox 1:64`,
    description: "Catálogo 1:64 com pagamento protegido. Hot Wheels, Matchbox e premium.",
  },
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
