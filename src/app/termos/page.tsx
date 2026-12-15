import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="font-display text-4xl sm:text-5xl">Termos</h1>
      <p className="text-sm text-ink/80">
        Amostra da Garagem Miniatura. Catálogo 1:64 com várias lojas na mesma peça. Pedido sem conta
        gera um código GM-#### numa página pública. Conta de amostra guarda o pedido em Meus pedidos.
        Pagamento aqui é simulado — sem Mercado Pago.
      </p>
      <p className="text-sm text-ink/80">
        Entrar ou criar conta só segue depois do aceite. Estoque só sai quando o pedido vai para a
        lista a separar. Problema ou cancelamento devolve as peças.
      </p>
      <Link href="/entrar" className="text-xs uppercase tracking-widest text-chrome hover:text-flame">
        Voltar ao entrar
      </Link>
    </div>
  );
}
