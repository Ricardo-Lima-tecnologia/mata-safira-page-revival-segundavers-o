/**
 * Mapeamento de pedidos da API Yampi para entradas anonimizadas de prova
 * social. Funções puras, sem acesso a rede ou env — a rota servidora em
 * `src/routes/api/purchases/recent.ts` cuida do fetch e das credenciais.
 */

// Apenas status em que o dinheiro já entrou. Excluídos de propósito:
// waiting_payment (pix pendente), created, authorized (pré-autorizado em
// análise), refused, cancelled e qualquer estorno/chargeback.
export const PAID_STATUSES = new Set([
  "paid",
  "handling_products",
  "invoiced",
  "ready_for_shipping",
  "ready_for_pickup",
  "on_carriage",
  "shipment_exception",
  "delivered",
]);

// Compras mais antigas que isso não viram notificação ("há 5 dias" enfraquece
// a prova social em vez de fortalecer).
export const MAX_AGE_MS = 72 * 60 * 60 * 1000;

export type Purchase = {
  id: number;
  firstName: string;
  city: string | null;
  uf: string | null;
  productKey: "main" | "economico" | "familia" | "max";
  quantity: number;
  minutesAgo: number;
};

export function dig(obj: unknown, ...path: string[]): unknown {
  let cur = obj;
  for (const key of path) {
    if (typeof cur !== "object" || cur === null) return undefined;
    cur = (cur as Record<string, unknown>)[key];
  }
  return cur;
}

export function productKeyFromTitle(title: string): Purchase["productKey"] {
  const t = title.toLowerCase();
  if (t.includes("max")) return "max";
  if (t.includes("família") || t.includes("familia")) return "familia";
  if (t.includes("econômico") || t.includes("economico")) return "economico";
  return "main";
}

// Yampi entrega datas no horário de São Paulo ("2026-12-10 21:55:47.000000"),
// sem fuso. Brasil não tem horário de verão: fixo UTC-3.
export function parseYampiDate(raw: unknown): number | null {
  if (typeof raw !== "string") return null;
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
  if (!match) return null;
  const [, y, mo, d, h, mi, s] = match;
  return Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h) + 3, Number(mi), Number(s));
}

export function firstNameOf(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const first = raw.trim().split(/\s+/)[0] || "";
  if (!first) return "";
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
}

export function mapOrderToPurchase(order: unknown, now: number): Purchase | null {
  const status = dig(order, "status", "data", "alias");
  if (typeof status !== "string" || !PAID_STATUSES.has(status)) return null;

  const created = parseYampiDate(dig(order, "created_at", "date"));
  if (!created) return null;
  const age = now - created;
  if (age < 0 || age > MAX_AGE_MS) return null;

  const firstName = firstNameOf(dig(order, "customer", "data", "first_name"));
  if (!firstName) return null;

  // Endereço de entrega do próprio pedido (presente na listagem) tem
  // prioridade; endereços do cadastro do cliente são o fallback.
  let addr: Record<string, unknown> | null = null;
  const shipping = dig(order, "shipping_address");
  if (typeof shipping === "object" && shipping !== null) {
    const inner = dig(shipping, "data");
    addr = (typeof inner === "object" && inner !== null ? inner : shipping) as Record<string, unknown>;
    if (typeof addr["city"] !== "string") addr = null;
  }
  if (!addr) {
    const addresses = dig(order, "customer", "data", "addresses", "data");
    addr = Array.isArray(addresses) ? (addresses[0] as Record<string, unknown>) : null;
  }
  const city =
    addr && typeof addr["city"] === "string" && (addr["city"] as string).trim()
      ? (addr["city"] as string).trim()
      : null;
  const uf =
    addr && typeof addr["uf"] === "string" && (addr["uf"] as string).trim()
      ? (addr["uf"] as string).trim().toUpperCase()
      : null;

  const items = dig(order, "items", "data");
  if (!Array.isArray(items) || items.length === 0) return null;
  let quantity = 0;
  let productKey: Purchase["productKey"] = "main";
  let maxPrice = -1;
  for (const item of items) {
    const q = Number((item as Record<string, unknown>)["quantity"]) || 0;
    quantity += q;
    // Produto principal do pedido = item de maior valor (relevante com order bump).
    const price = Number((item as Record<string, unknown>)["price"]) || 0;
    if (price >= maxPrice) {
      maxPrice = price;
      const title = dig(item, "sku", "data", "title");
      productKey = productKeyFromTitle(typeof title === "string" ? title : "");
    }
  }
  if (quantity < 1) quantity = 1;

  const id = Number((order as Record<string, unknown>)["id"]);
  if (!id) return null;

  return {
    id,
    firstName,
    city,
    uf,
    productKey,
    quantity,
    minutesAgo: Math.max(1, Math.floor(age / 60000)),
  };
}
