import type { Metadata } from "next";
import gct from "@/leads/gct";
import Ideas from "./Ideas";

export const metadata: Metadata = {
  title: "Ideias de peças para os clientes da GCT",
  description: "Peças físicas que a GCT pode oferecer aos clientes. Peça uma amostra.",
  robots: { index: false, follow: false },
};

// Página aberta pelo NFC das peças (?utm_content=agenda | roda). Fora do menu público.
export default function GctPage() {
  const ideas = (gct.pieces ?? [])
    .filter((p) => p.scene)
    .map((p) => ({ id: p.id, title: p.copy?.title ?? p.name, text: p.teaser, scene: p.scene! }));
  return <Ideas ideas={ideas} />;
}
