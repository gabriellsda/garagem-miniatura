# Garagem Miniatura

Loja de **miniaturas de carro 1:64** com intermediador de pagamento.

O comprador paga, o valor fica retido, o vendedor envia, o comprador confirma. Só então o vendedor recebe, descontada a taxa da loja (**7%** de cada transação). Entrada e saída de estoque ficam no inventário.

## Stack

- Next.js 14 (App Router) + TypeScript
- Postgres em produção (Grok Build) ou PGlite no desenvolvimento
- Cloud Firestore opcional no Firebase App Hosting
- Identidade Cursor (app privado ou de equipe)
- Mercado Pago no checkout real; simulado só em ambiente local

## Como rodar

```bash
npm install
env -u DATABASE_URL npm run dev
```

Abre em `http://127.0.0.1:3000`. O visualizador local é simulado (`Dev Viewer`). No app publicado, o login é o do Cursor.

## Fluxo da loja

1. Vendedor anuncia a miniatura e dá entrada no estoque.
2. Comprador paga (Mercado Pago ou simulado no local). Status: **pago · em custódia**.
3. Vendedor informa o rastreio (saída de estoque na venda).
4. Comprador confirma o recebimento → saldo na carteira.
5. Disputa: só administrador da equipe libera o pagamento ou reembolsa.

## Secrets

Cadastre em Apps > App Secrets, sem colar valor no chat:

| Nome | Uso |
| --- | --- |
| `MERCADOPAGO_ACCESS_TOKEN` | Checkout real no [Mercado Pago Developers](https://www.mercadopago.com.br/developers) |
| `MERCADOPAGO_WEBHOOK_SECRET` | Assinatura das notificações de pagamento |
| `FIREBASE_PROJECT_ID` | Projeto Firebase, se for usar Firestore fora do App Hosting |
| `FIREBASE_CLIENT_EMAIL` | Service account do Firebase |
| `FIREBASE_PRIVATE_KEY` | Chave da service account |

Sem Mercado Pago, o catálogo local usa dados de amostra e o checkout simulado. Nada é cobrado.

## Firebase (opcional)

No App Hosting o app usa Firestore com a credencial da Cloud Run. Plano Blaze: https://console.firebase.google.com/project/_/overview?purchaseBillingPlan=metered

```bash
npx -y firebase-tools@latest use --add
npx -y firebase-tools@latest deploy --only firestore
npx -y firebase-tools@latest deploy --only apphosting
```

As rules recusam acesso do browser: só o servidor Next.js grava, com a identidade do Cursor.

## Repositório

Privado em Origin: `ovumtec-sda/garagem-miniatura`.
