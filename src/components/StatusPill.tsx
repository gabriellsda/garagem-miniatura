import { ORDER_STATUS_LABEL } from "@/lib/catalog";

const TONE: Record<string, string> = {
  pending_payment: "bg-lemon/30 text-ink",
  packing: "bg-asphalt text-lemon",
  held: "bg-asphalt text-lemon",
  shipped: "bg-[#1d3557] text-cream",
  in_transit: "bg-[#264653] text-cream",
  completed: "bg-[#2a9d8f] text-white",
  problem: "bg-flame text-cream",
  disputed: "bg-flame text-cream",
  refunded: "bg-chrome/30 text-ink",
  cancelled: "bg-chrome/20 text-ink/70",
};

export function StatusPill({ status }: { status: string }) {
  return (
    <span className={`badge ${TONE[status] ?? "bg-chrome/20"}`}>
      {ORDER_STATUS_LABEL[status] ?? status}
    </span>
  );
}
