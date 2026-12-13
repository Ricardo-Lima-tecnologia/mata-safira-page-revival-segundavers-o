import { describe, expect, it } from "vitest";

import {
  firstNameOf,
  mapOrderToPurchase,
  parseYampiDate,
  productKeyFromTitle,
} from "./yampi-purchases";

// Formato real observado na API da Yampi (loja agroforca3, dez/2026):
// status.data.alias, customer.data.first_name, customer.data.addresses.data[0].city/uf,
// items.data[].sku.data.title, items.data[].price/quantity, created_at.date em UTC-3.
function buildOrder(overrides: {
  status?: string;
  firstName?: string;
  city?: string | null;
  uf?: string | null;
  skuTitle?: string;
  price?: number;
  quantity?: number;
  createdAt?: string;
  id?: number;
}) {
  return {
    id: overrides.id ?? 182726025,
    created_at: { date: overrides.createdAt ?? "2026-12-10 20:46:54.000000" },
    status: { data: { alias: overrides.status ?? "paid" } },
    shipping_address: {
      city: overrides.city === undefined ? "Brasília" : overrides.city,
      uf: overrides.uf === undefined ? "df" : overrides.uf,
    },
    customer: {
      data: {
        first_name: overrides.firstName ?? "RICARDO",
        addresses: { data: [] },
      },
    },
    items: {
      data: [
        {
          quantity: overrides.quantity ?? 1,
          price: overrides.price ?? 109.9,
          sku: { data: { title: overrides.skuTitle ?? "Mata Safira | Kit Econômico" } },
        },
      ],
    },
  };
}

// Pedido criado em 2026-12-10 20:46:54 (UTC-3) = 2026-12-10 23:46:54 UTC.
// "now" 30 minutos depois.
const NOW = Date.UTC(2026, 11, 10, 23, 46, 54) + 30 * 60000;

describe("mapOrderToPurchase", () => {
  it("mapeia pedido pago com nome, cidade, UF, produto e tempo", () => {
    const result = mapOrderToPurchase(buildOrder({}), NOW);
    expect(result).not.toBeNull();
    expect(result?.firstName).toBe("Ricardo");
    expect(result?.city).toBe("Brasília");
    expect(result?.uf).toBe("DF");
    expect(result?.productKey).toBe("economico");
    expect(result?.quantity).toBe(1);
    expect(result?.minutesAgo).toBe(30);
  });

  it("rejeita pedido cancelado", () => {
    expect(mapOrderToPurchase(buildOrder({ status: "cancelled" }), NOW)).toBeNull();
  });

  it("rejeita pix pendente (waiting_payment)", () => {
    expect(mapOrderToPurchase(buildOrder({ status: "waiting_payment" }), NOW)).toBeNull();
  });

  it("rejeita pré-autorizado em análise (authorized)", () => {
    expect(mapOrderToPurchase(buildOrder({ status: "authorized" }), NOW)).toBeNull();
  });

  it("rejeita pagamento recusado (refused)", () => {
    expect(mapOrderToPurchase(buildOrder({ status: "refused" }), NOW)).toBeNull();
  });

  it("aceita pedido já entregue", () => {
    expect(mapOrderToPurchase(buildOrder({ status: "delivered" }), NOW)).not.toBeNull();
  });

  it("aceita pedido em transporte", () => {
    expect(mapOrderToPurchase(buildOrder({ status: "on_carriage" }), NOW)).not.toBeNull();
  });

  it("rejeita pedido com mais de 72 horas", () => {
    const old = Date.UTC(2026, 11, 10, 23, 46, 54) + 73 * 60 * 60000;
    expect(mapOrderToPurchase(buildOrder({}), old)).toBeNull();
  });

  it("rejeita pedido sem primeiro nome", () => {
    expect(mapOrderToPurchase(buildOrder({ firstName: "" }), NOW)).toBeNull();
  });

  it("tolerar endereço ausente usando apenas o nome", () => {
    const order = buildOrder({});
    (order as Record<string, unknown>)["shipping_address"] = undefined;
    const result = mapOrderToPurchase(order, NOW);
    expect(result).not.toBeNull();
    expect(result?.city).toBeNull();
    expect(result?.uf).toBeNull();
  });

  it("usa endereço do cliente quando o pedido não tem shipping_address", () => {
    const order = buildOrder({});
    (order as Record<string, unknown>)["shipping_address"] = undefined;
    order.customer.data.addresses = { data: [{ city: "Goiânia", uf: "go" }] } as never;
    const result = mapOrderToPurchase(order, NOW);
    expect(result?.city).toBe("Goiânia");
    expect(result?.uf).toBe("GO");
  });
});

describe("parseYampiDate", () => {
  it("interpreta data da Yampi como UTC-3", () => {
    const ts = parseYampiDate("2026-12-10 21:55:47.000000");
    expect(ts).toBe(Date.UTC(2026, 11, 11, 0, 55, 47));
  });

  it("retorna null para formato inválido", () => {
    expect(parseYampiDate("10/12/2026")).toBeNull();
    expect(parseYampiDate(null)).toBeNull();
  });
});

describe("productKeyFromTitle", () => {
  it("identifica cada kit pelo título", () => {
    expect(productKeyFromTitle("Mata Safira | Kit Econômico")).toBe("economico");
    expect(productKeyFromTitle("Mata Safira | Kit Família")).toBe("familia");
    expect(productKeyFromTitle("Mata Safira | Kit Max Economia")).toBe("max");
    expect(productKeyFromTitle("Mata Safira 60 Gramas")).toBe("main");
  });
});

describe("firstNameOf", () => {
  it("capitaliza e pega apenas o primeiro nome", () => {
    expect(firstNameOf("RICARDO")).toBe("Ricardo");
    expect(firstNameOf("maria")).toBe("Maria");
    expect(firstNameOf("  ")).toBe("");
  });
});
