const STEPS = [
  { n: "01", t: "Você paga", d: "PIX, cartão ou saldo. O valor não vai direto ao vendedor." },
  { n: "02", t: "Fica retido", d: "O intermediador segura o pagamento em custódia." },
  { n: "03", t: "O vendedor envia", d: "Com código de rastreio. Você acompanha o pedido." },
  { n: "04", t: "Você confirma", d: "Aí sim liberamos o valor. 7% da transação fica na pista." },
];

export function EscrowSteps() {
  return (
    <ol className="grid gap-3 sm:grid-cols-4">
      {STEPS.map((step) => (
        <li key={step.n} className="cardboard rounded-md p-4">
          <div className="font-display text-3xl text-flame">{step.n}</div>
          <div className="mt-1 font-semibold">{step.t}</div>
          <p className="mt-1 text-sm text-ink/70">{step.d}</p>
        </li>
      ))}
    </ol>
  );
}
