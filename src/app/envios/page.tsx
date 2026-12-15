import { headers } from "next/headers";
import { EnviosView } from "@/components/EnviosView";
import { activeShop } from "@/lib/shop-session";
import { listAllOrders } from "@/lib/store";
import { optionalViewer } from "@/lib/viewer";
import { ShopEnter } from "@/components/ShopEnter";
import { SAMPLE_SELLERS } from "@/lib/seed-data";

export default async function EnviosPage({ searchParams }: { searchParams: { q?: string } }) {
  const viewer = await optionalViewer(headers());
  const shop = activeShop(viewer);
  if (!shop) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-4xl">Envios</h1>
        <p className="text-sm text-ink/70">Entre como Schubert ou Addario para ver os envios agrupados por cliente.</p>
        <div className="flex flex-wrap gap-3">
          {SAMPLE_SELLERS.map((seller) => (
            <ShopEnter key={seller.id} sellerId={seller.id} name={seller.name} />
          ))}
        </div>
      </div>
    );
  }
  const orders = (await listAllOrders()).filter((order) => order.seller_id === shop.id);
  const needle = searchParams.q?.trim().toLowerCase() ?? "";
  const filtered = needle
    ? orders.filter((order) =>
        `${order.buyer_name} ${order.tracking_code} ${order.address} ${order.public_code}`.toLowerCase().includes(needle),
      )
    : orders;
  return <EnviosView shopName={shop.name} orders={filtered} query={searchParams.q ?? ""} />;
}
