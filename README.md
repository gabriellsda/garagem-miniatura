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

## Firebase (conta do Gabriel)

O repo aponta para o projeto Firebase `garagem-miniatura`. Abra o console na **sua** conta (não a do sócio):

1. Open [console.firebase.google.com](https://console.firebase.google.com/) signed in as Gabriel.
2. Click **Add project** (or select it if it already exists) and name it **Garagem Miniatura** / id `garagem-miniatura`.
3. Upgrade to **Blaze** if App Hosting asks: [billing](https://console.firebase.google.com/project/_/overview?purchaseBillingPlan=metered).
4. Click **Build → Firestore Database → Create database**, then **Build → App Hosting** and connect `gabriellsda/garagem-miniatura`.

As rules recusam acesso do browser: só o servidor Next.js grava. Do not paste service-account keys in chat.

## Vercel

Next.js is detected from this repo. Import the existing GitHub repository (do not create a new one):

1. Open [vercel.com/new](https://vercel.com/new) while signed in to Vercel with the GitHub account that owns `gabriellsda/garagem-miniatura`.
2. Click **Import Git Repository**.
3. Choose **gabriellsda/garagem-miniatura** (install the Vercel GitHub App if asked, then **Authorize** / **Install**).
4. Leave Framework Preset as **Next.js**, then click **Deploy**. Sample catalog is enough for the partner demo. Mercado Pago env names later, if checkout: `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET` — set in the Vercel project, never in chat.

Origin remains the source of truth: `ovumtec-sda/garagem-miniatura`.

## Repositório

Privado em Origin: `ovumtec-sda/garagem-miniatura`.
Público no GitHub: `gabriellsda/garagem-miniatura`.
