import { createFileRoute } from "@tanstack/react-router";

import { dig, mapOrderToPurchase, type Purchase } from "@/lib/yampi-purchases";

/**
 * GET /api/purchases/recent
 *
 * Retorna compras reais com pagamento confirmado, anonimizadas, para as
 * notificações de prova social. As credenciais da Yampi vivem apenas aqui
 * no servidor (process.env, sem prefixo VITE_) e nunca chegam ao bundle
 * do navegador.
 *
 * Qualquer falha (sem credenciais, API fora, nenhum pedido pago) resulta
 * em `{ purchases: [] }` com status 200 — o frontend cai no fallback de
 * benefícios. Nenhum detalhe interno é exposto.
 */

const CACHE_TTL_MS = 5 * 60 * 1000;
let cache: { at: number; json: string } | null = null;

async function loadPurchases(): Promise<{ purchases: Purchase[]; configured: boolean }> {
  const token = process.env["YAMPI_USER_TOKEN"];
  const secret = process.env["YAMPI_USER_SECRET_KEY"];
  const alias = process.env["YAMPI_STORE_ALIAS"] || "agroforca3";
  const configured = Boolean(token && secret);
  if (!token || !secret) return { purchases: [], configured };

  const url = `https://api.dooki.com.br/v2/${alias}/orders?limit=30&include=items,items.sku,customer,customer.addresses`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      headers: {
        "User-Token": token,
        "User-Secret-Key": secret,
        Accept: "application/json",
      },
      signal: controller.signal,
    });
    if (!res.ok) return { purchases: [], configured };
    const payload: unknown = await res.json();
    const orders = dig(payload, "data");
    if (!Array.isArray(orders)) return { purchases: [], configured };

    const now = Date.now();
    const purchases = orders
      .map((order) => mapOrderToPurchase(order, now))
      .filter((p): p is Purchase => p !== null)
      .sort((a, b) => a.minutesAgo - b.minutesAgo)
      .slice(0, 10);
    return { purchases, configured };
  } catch {
    return { purchases: [], configured };
  } finally {
    clearTimeout(timeout);
  }
}

export const Route = createFileRoute("/api/purchases/recent")({
  server: {
    handlers: {
      GET: async () => {
        const now = Date.now();
        if (!cache || now - cache.at > CACHE_TTL_MS) {
          const result = await loadPurchases();
          cache = { at: now, json: JSON.stringify(result) };
        }
        return new Response(cache.json, {
          status: 200,
          headers: {
            "content-type": "application/json; charset=utf-8",
            "cache-control": "no-store",
          },
        });
      },
    },
  },
});
