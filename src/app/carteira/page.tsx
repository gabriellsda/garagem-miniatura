import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { brl } from "@/lib/money";
import { upsertProfile, walletFor } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";

export default async function CarteiraPage() {
  const viewer = await optionalViewer(headers());
  if (!viewer) redirect("/");
  await upsertProfile(viewer);
  const wallet = await walletFor(viewer.sub);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs uppercase tracking-[0.24em] text-flame">intermediador</p>
        <h1 className="font-display text-5xl">Carteira do vendedor</h1>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="cardboard rounded-md p-6">
          <div className="text-xs uppercase tracking-widest text-chrome">disponível</div>
          <div className="font-display text-5xl text-flame">{brl(wallet.availableCents)}</div>
          <p className="mt-2 text-sm text-ink/70">Já confirmado pelo comprador. Pronto para saque.</p>
        </div>
        <div className="cardboard rounded-md p-6">
          <div className="text-xs uppercase tracking-widest text-chrome">em custódia</div>
          <div className="font-display text-5xl">{brl(wallet.heldCents)}</div>
          <p className="mt-2 text-sm text-ink/70">Pago, mas retido até a entrega ser confirmada.</p>
        </div>
      </div>
      <section className="cardboard rounded-md">
        <h2 className="border-b border-black/10 px-4 py-3 font-semibold">Lançamentos</h2>
        {wallet.entries.length === 0 ? (
          <p className="px-4 py-6 text-sm text-chrome">Nenhuma liberação ainda.</p>
        ) : (
          <ul className="divide-y divide-black/10">
            {wallet.entries.map((entry) => (
              <li key={entry.id} className="flex justify-between gap-4 px-4 py-3 text-sm">
                <div>
                  <div>{entry.note}</div>
                  <div className="text-xs text-chrome">
                    {new Date(entry.created_at).toLocaleString("pt-BR")}
                  </div>
                </div>
                <div className={entry.amount_cents >= 0 ? "text-[#2a9d8f]" : "text-flame"}>
                  {brl(entry.amount_cents)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
