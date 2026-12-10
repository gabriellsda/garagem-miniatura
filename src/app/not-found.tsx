import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4">
      <h1 className="font-display text-5xl">Peça fora da garagem</h1>
      <p className="text-ink/70">Não encontramos essa página ou você não tem acesso a este pedido.</p>
      <Link href="/" className="inline-block bg-asphalt px-4 py-2 text-sm uppercase tracking-widest text-lemon">
        Voltar ao catálogo
      </Link>
    </div>
  );
}
