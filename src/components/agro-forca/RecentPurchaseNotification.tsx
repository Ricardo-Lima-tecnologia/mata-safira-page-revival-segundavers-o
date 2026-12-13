import { useEffect, useRef, useState } from "react";

/**
 * Notificações de prova social/confiança.
 *
 * - Desenvolvimento (import.meta.env.DEV): exibe compradores fictícios,
 *   sempre identificados como "Demonstração", apenas para testar aparência
 *   e animações.
 * - Produção: busca compras reais com pagamento confirmado em
 *   `/api/purchases/recent` (dados anonimizados no servidor: primeiro
 *   nome + cidade/UF + produto). Se não houver compras reais ou a
 *   integração falhar, exibe notificações comerciais informativas com
 *   benefícios verdadeiros já presentes na página. Nunca simula
 *   compradores ou vendas inexistentes em produção.
 */

type NotificationItem = {
  id: string;
  title: string;
  productLine: string;
  timeLine?: string;
  image: string;
  imageAlt: string;
  purchase?: boolean;
  demo?: boolean;
};

type ApiPurchase = {
  id: number;
  firstName: string;
  city: string | null;
  uf: string | null;
  productKey: "main" | "economico" | "familia" | "max";
  quantity: number;
  minutesAgo: number;
};

const PRODUCT_IMAGE = "/img/mata-safira-frasco.webp";
const KIT_ECONOMICO_IMAGE = "/img/kit-economico.webp";
const KIT_FAMILIA_IMAGE = "/img/kit-familia.webp";
const KIT_MAX_IMAGE = "/img/kit-max.webp";

const COUNT_KEY = "ms_rpn_count";
const DISABLED_KEY = "ms_rpn_disabled";

const FIRST_DELAY_MS = 6000;
const VISIBLE_MS = 5000;
const EXIT_MS = 400;
const INTERVAL_MIN_MS = 20000;
const INTERVAL_MAX_MS = 35000;
const MAX_PER_SESSION = 5;
const FETCH_TIMEOUT_MS = 6000;
const IS_DEV = import.meta.env.DEV;

const PRODUCT_PRESENTATION: Record<ApiPurchase["productKey"], { image: string; alt: string }> = {
  main: { image: PRODUCT_IMAGE, alt: "Mata Safira 60g" },
  economico: { image: KIT_ECONOMICO_IMAGE, alt: "Kit Econômico Mata Safira" },
  familia: { image: KIT_FAMILIA_IMAGE, alt: "Kit Família Mata Safira" },
  max: { image: KIT_MAX_IMAGE, alt: "Kit Max Economia Mata Safira" },
};

const DEMO_ITEMS: NotificationItem[] = [
  {
    id: "demo-mariana",
    title: "Mariana — São Paulo/SP",
    productLine: "Comprou o Kit Econômico",
    image: KIT_ECONOMICO_IMAGE,
    imageAlt: "Kit Econômico Mata Safira",
    purchase: true,
    demo: true,
  },
  {
    id: "demo-fernanda",
    title: "Fernanda — Brasília/DF",
    productLine: "Comprou o Kit Família",
    image: KIT_FAMILIA_IMAGE,
    imageAlt: "Kit Família Mata Safira",
    purchase: true,
    demo: true,
  },
  {
    id: "demo-juliana",
    title: "Juliana — Goiânia/GO",
    productLine: "Comprou Mata Safira 60g",
    image: PRODUCT_IMAGE,
    imageAlt: "Mata Safira 60g",
    purchase: true,
    demo: true,
  },
  {
    id: "demo-carlos",
    title: "Carlos — Belo Horizonte/MG",
    productLine: "Comprou o Kit Max Economia",
    image: KIT_MAX_IMAGE,
    imageAlt: "Kit Max Economia Mata Safira",
    purchase: true,
    demo: true,
  },
  {
    id: "demo-amanda",
    title: "Amanda — Curitiba/PR",
    productLine: "Comprou 2 unidades de Mata Safira",
    image: PRODUCT_IMAGE,
    imageAlt: "Mata Safira 60g",
    purchase: true,
    demo: true,
  },
];

const BENEFIT_ITEMS: NotificationItem[] = [
  {
    id: "benefit-frete",
    title: "Aproveite o frete grátis",
    productLine: "Confira as ofertas disponíveis.",
    image: PRODUCT_IMAGE,
    imageAlt: "Mata Safira 60g",
  },
  {
    id: "benefit-garantia",
    title: "Garantia de 7 dias",
    productLine: "Compre com mais tranquilidade.",
    image: PRODUCT_IMAGE,
    imageAlt: "Mata Safira 60g",
  },
  {
    id: "benefit-kits",
    title: "Economize comprando em kits",
    productLine: "Conheça as opções disponíveis.",
    image: KIT_MAX_IMAGE,
    imageAlt: "Kits Mata Safira",
  },
  {
    id: "benefit-seguro",
    title: "Compra segura",
    productLine: "Finalize seu pedido pelo checkout da Yampi.",
    image: PRODUCT_IMAGE,
    imageAlt: "Mata Safira 60g",
  },
];

function randomInterval() {
  return INTERVAL_MIN_MS + Math.floor(Math.random() * (INTERVAL_MAX_MS - INTERVAL_MIN_MS));
}

function randomMinutesAgo() {
  return 3 + Math.floor(Math.random() * 42);
}

function formatTimeLine(minutesAgo: number) {
  if (minutesAgo < 60) return `Há ${minutesAgo} minutos`;
  const hours = Math.floor(minutesAgo / 60);
  return hours === 1 ? "Há 1 hora" : `Há ${hours} horas`;
}

function purchaseLine(p: ApiPurchase) {
  if (p.productKey === "main") {
    return p.quantity > 1
      ? `Comprou ${p.quantity} unidades de Mata Safira`
      : "Comprou Mata Safira 60g";
  }
  if (p.productKey === "economico") return "Comprou o Kit Econômico";
  if (p.productKey === "familia") return "Comprou o Kit Família";
  return "Comprou o Kit Max Economia";
}

function purchaseToItem(p: ApiPurchase): NotificationItem {
  const presentation = PRODUCT_PRESENTATION[p.productKey] || PRODUCT_PRESENTATION.main;
  const location = p.city && p.uf ? ` — ${p.city}/${p.uf}` : p.uf ? ` — ${p.uf}` : "";
  return {
    id: `order-${p.id}`,
    title: `${p.firstName}${location}`,
    productLine: purchaseLine(p),
    timeLine: formatTimeLine(p.minutesAgo),
    image: presentation.image,
    imageAlt: presentation.alt,
    purchase: true,
  };
}

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
  }
  return copy;
}

function readSessionNumber(key: string) {
  try {
    return Number(window.sessionStorage.getItem(key) || "0") || 0;
  } catch {
    return 0;
  }
}

function writeSessionValue(key: string, value: string) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Sem storage o controle passa a ser apenas em memória.
  }
}

function isDisabled() {
  try {
    return window.sessionStorage.getItem(DISABLED_KEY) === "1";
  } catch {
    return false;
  }
}

async function fetchRealPurchases(): Promise<NotificationItem[]> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch("/api/purchases/recent", { signal: controller.signal });
    if (!res.ok) return [];
    const payload = (await res.json()) as { purchases?: ApiPurchase[] };
    if (!Array.isArray(payload.purchases)) return [];
    return payload.purchases.map(purchaseToItem);
  } catch {
    return [];
  } finally {
    window.clearTimeout(timeout);
  }
}

export function RecentPurchaseNotification() {
  const [current, setCurrent] = useState<NotificationItem | null>(null);
  const [leaving, setLeaving] = useState(false);
  const timers = useRef<number[]>([]);
  const lastIndex = useRef(-1);
  const shownCount = useRef(0);
  const stopped = useRef(false);

  useEffect(() => {
    shownCount.current = readSessionNumber(COUNT_KEY);
    stopped.current = isDisabled() || shownCount.current >= MAX_PER_SESSION;

    function clearTimers() {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    }

    function later(fn: () => void, delay: number) {
      timers.current.push(window.setTimeout(fn, delay));
    }

    function scheduleNext(delay: number, items: NotificationItem[], queue: NotificationItem[]) {
      if (stopped.current) return;
      later(() => {
        // Evita conflito de espaço com o balão do WhatsApp.
        if (document.querySelector(".fw-balloon")) {
          scheduleNext(4000, items, queue);
          return;
        }
        showNext(items, queue);
      }, delay);
    }

    function showNext(items: NotificationItem[], queue: NotificationItem[]) {
      if (stopped.current) return;
      if (shownCount.current >= MAX_PER_SESSION) {
        stopped.current = true;
        return;
      }

      // Compras reais primeiro (cada uma uma única vez); depois benefícios em rotação.
      let base: NotificationItem | undefined;
      if (queue.length > 0) {
        base = queue.shift();
      } else {
        let index = Math.floor(Math.random() * items.length);
        while (items.length > 1 && index === lastIndex.current) {
          index = Math.floor(Math.random() * items.length);
        }
        lastIndex.current = index;
        base = items[index];
      }
      if (!base) return;

      shownCount.current += 1;
      writeSessionValue(COUNT_KEY, String(shownCount.current));

      setLeaving(false);
      setCurrent(base.demo ? { ...base, timeLine: `Há ${randomMinutesAgo()} minutos` } : base);

      later(() => setLeaving(true), VISIBLE_MS);
      later(() => {
        setCurrent(null);
        setLeaving(false);
        scheduleNext(randomInterval(), items, queue);
      }, VISIBLE_MS + EXIT_MS);
    }

    function handleVisibility(items: NotificationItem[], queue: NotificationItem[]) {
      clearTimers();
      if (document.hidden) {
        setCurrent(null);
        setLeaving(false);
      } else {
        scheduleNext(randomInterval(), items, queue);
      }
    }

    let disposed = false;
    let visibilityHandler: (() => void) | null = null;
    const mountedAt = Date.now();

    function start(items: NotificationItem[], queue: NotificationItem[]) {
      if (disposed) return;
      const elapsed = Date.now() - mountedAt;
      scheduleNext(Math.max(0, FIRST_DELAY_MS - elapsed), items, queue);
      visibilityHandler = () => handleVisibility(items, queue);
      document.addEventListener("visibilitychange", visibilityHandler);
    }

    if (IS_DEV) {
      start(DEMO_ITEMS, shuffle(DEMO_ITEMS));
    } else {
      fetchRealPurchases().then((purchases) => {
        // Fila: compras reais (uma vez cada) e, ao final, a rotação de benefícios.
        start(BENEFIT_ITEMS, shuffle(purchases));
      });
    }

    return () => {
      disposed = true;
      clearTimers();
      if (visibilityHandler) document.removeEventListener("visibilitychange", visibilityHandler);
    };
  }, []);

  function dismiss() {
    stopped.current = true;
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    writeSessionValue(DISABLED_KEY, "1");
    setLeaving(true);
    timers.current.push(
      window.setTimeout(() => {
        setCurrent(null);
        setLeaving(false);
      }, EXIT_MS),
    );
  }

  if (!current) return null;

  const showPurchaseMeta = current.purchase === true;

  return (
    <aside
      className={`rpn${leaving ? " rpn--leaving" : ""}`}
      role="status"
      aria-live="polite"
      data-testid="recent-purchase-notification"
    >
      <img
        className="rpn__img"
        src={current.image}
        alt={current.imageAlt}
        width="52"
        height="52"
        decoding="async"
      />
      <div className="rpn__body">
        {IS_DEV && current.demo ? <span className="rpn__demo">Demonstração</span> : null}
        <p className="rpn__title">{current.title}</p>
        <p className="rpn__product">{current.productLine}</p>
        {showPurchaseMeta ? (
          <p className="rpn__meta">
            <svg
              className="rpn__check"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M20 6L9 17l-5-5" />
            </svg>
            Compra confirmada
            {current.timeLine ? <span className="rpn__time">{current.timeLine}</span> : null}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        className="rpn__close"
        onClick={dismiss}
        aria-label="Fechar e desativar notificações"
      >
        ×
      </button>
    </aside>
  );
}
