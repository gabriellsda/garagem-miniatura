import { headers } from "next/headers";
import { ListingForm } from "@/components/ListingForm";
import { sql } from "@/lib/db";
import { optionalViewer } from "@/lib/viewer";

export default async function SellPage() {
  const viewer = await optionalViewer(headers());
  const profile = viewer
    ? await sql<{ city: string }>("select city from profiles where id = $1", [viewer.sub])
    : [];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-[0.24em] text-flame">garagem</p>
        <h1 className="font-display text-5xl leading-none">Anunciar uma peça</h1>
        <p className="mt-2 max-w-xl text-ink/70">
          Informe o estoque na entrada. Cada venda gera uma saída. A pista fica com 7% do valor da
          miniatura na liberação — o frete segue inteiro para você.
        </p>
      </header>
      {viewer ? (
        <ListingForm defaultCity={profile[0]?.city ?? ""} />
      ) : (
        <p className="cardboard rounded-md p-6">Entre pelo Cursor para publicar anúncios.</p>
      )}
    </div>
  );
}
