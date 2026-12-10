# Garagem Miniatura

Marketplace brasileiro de Hot Wheels 1:64 com **intermediador de pagamento** (custódia).

O comprador paga, o valor fica retido, o vendedor envia, o comprador confirma — só então o vendedor recebe, descontada a taxa da loja (7% de cada transação). Entrada e saída de estoque ficam no kardex em Inventário.

## Como usar

1. Publique o app como **privado** ou **equipe** (o login vem do Cursor; cada pessoa compra e vende com a própria identidade).
2. Para cobrança real, cadastre no Apps > App Secrets:
   - `MERCADOPAGO_ACCESS_TOKEN` — access token de produção ou teste do [Mercado Pago](https://www.mercadopago.com.br/developers)
   - `MERCADOPAGO_WEBHOOK_SECRET` — chave secreta do webhook (notificações de pagamento)
3. Sem esses secrets, o checkout é **simulado** e o catálogo mistura anúncios de amostra. Nada é cobrado.

Outros intermediadores possíveis no mesmo módulo (`src/lib/payments.ts`): PagSeguro ou Stripe Connect.

## Fluxo

1. Vendedor publica a miniatura.
2. Comprador paga (Mercado Pago ou simulado). Status: **pago · em custódia**.
3. Vendedor informa rastreio.
4. Comprador confirma o recebimento → saldo na carteira do vendedor.
5. Se houver problema, o comprador abre disputa e um admin da equipe decide: liberar ou reembolsar.

## Local

```bash
npm install
env -u DATABASE_URL npm run dev
```

O visualizador local é simulado (`Dev Viewer`). O app publicado usa o login real do Cursor.

## Firestore e deploy no Firebase

O marketplace usa **Cloud Firestore** quando roda no Firebase App Hosting (credencial padrão da Cloud Run) ou quando você define as secrets `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` e `FIREBASE_PRIVATE_KEY`. Sem isso, o app segue no Postgres/PGlite.

1. Entre no Firebase (o agente precisa do login Google).
2. Crie ou escolha um projeto e ative o Firestore (Enterprise ou Standard).
3. O plano **Blaze** é obrigatório para App Hosting: https://console.firebase.google.com/project/_/overview?purchaseBillingPlan=metered
4. Associe o projeto e faça o deploy:

```bash
npx -y firebase-tools@latest use --add
npx -y firebase-tools@latest deploy --only firestore
npx -y firebase-tools@latest deploy --only apphosting
```

As rules em `firestore.rules` recusam acesso do browser: só o servidor Next.js (Admin SDK) lê e grava, com a identidade do Cursor.
