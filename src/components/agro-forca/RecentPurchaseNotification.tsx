import { useEffect, useRef, useState } from "react";

/**
 * Notificações de prova social/confiança.
 *
 * - Desenvolvimento (import.meta.env.DEV): exibe compradores fictícios,
 *   sempre identificados como "Demonstração", apenas para testar aparência
 *   e animações.
 * - Produção: exibe notificações comerciais informativas com benefícios
 *   verdadeiros já presentes na página (frete grátis, garantia, kits e
 *   checkout seguro). Nunca simula compradores ou vendas inexistentes.
 *
 * Integração futura com pedidos reais: substituir a fonte de itens por uma
 * chamada ao backend/webhook da Yampi retornando apenas pedidos com
 * pagamento confirmado, já anonimizados (primeiro nome + cidade/UF).
 * Nunca expor credenciais da Yampi no frontend.
 */

type NotificationItem = {
  id: string;
  title: string;
  productLine: string;
  timeLine?: string;
  image: string;
  imageAlt: string;
  demo?: boolean;
};

const PRODUCT_IMAGE = "/img/mata-safira-frasco.webp";
const KIT_ECONOMICO_IMAGE = "/img/kit-economico.webp";
const KIT_FAMILIA_IMAGE = "/img/kit-familia.webp";
const KIT_MAX_IMAGE = "/img/kit-max.webp";

const COUNT_KEY = "ms_rpn_count";
const DISABLED_KEY = "ms_rpn_disabled";

const FIRST_DELAY_MS = 12000;
const VISIBLE_MS = 5000;
const EXIT_MS = 400;
const INTERVAL_MIN_MS = 25000;
const INTERVAL_MAX_MS = 45000;
const MAX_PER_SESSION = 5;
const IS_DEV = import.meta.env.DEV;

const DEMO_ITEMS: NotificationItem[] = [
  {
    id: "demo-mariana",
    title: "Mariana — São Paulo/SP",
    productLine: "Comprou Kit Econômico",
    image: KIT_ECONOMICO_IMAGE,
    imageAlt: "Kit Econômico Mata Safira",
    demo: true,
  },
  {
    id: "demo-fernanda",
    title: "Fernanda — Brasília/DF",
    productLine: "Comprou Kit Família",
    image: KIT_FAMILIA_IMAGE,
    imageAlt: "Kit Família Mata Safira",
    demo: true,
  },
  {
    id: "demo-juliana",
    title: "Juliana — Goiânia/GO",
    productLine: "Comprou Mata Safira 60g",
    image: PRODUCT_IMAGE,
    imageAlt: "Mata Safira 60g",
    demo: true,
  },
  {
    id: "demo-carlos",
    title: "Carlos — Belo Horizonte/MG",
    productLine: "Comprou Kit Max Economia",
    image: KIT_MAX_IMAGE,
    imageAlt: "Kit Max Economia Mata Safira",
    demo: true,
  },
  {
    id: "demo-amanda",
    title: "Amanda — Curitiba/PR",
    productLine: "Comprou Kit Econômico",
    image: KIT_ECONOMICO_IMAGE,
    imageAlt: "Kit Econômico Mata Safira",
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

export function RecentPurchaseNotification() {
  const [current, setCurrent] = useState<NotificationItem | null>(null);
  const [leaving, setLeaving] = useState(false);
  const timers = useRef<number[]>([]);
  const lastIndex = useRef(-1);
  const shownCount = useRef(0);
  const stopped = useRef(false);

  useEffect(() => {
    const items = IS_DEV ? DEMO_ITEMS : BENEFIT_ITEMS;
    shownCount.current = readSessionNumber(COUNT_KEY);
    stopped.current = isDisabled() || shownCount.current >= MAX_PER_SESSION;

    function clearTimers() {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    }

    function later(fn: () => void, delay: number) {
      timers.current.push(window.setTimeout(fn, delay));
    }

    function scheduleNext(delay: number) {
      if (stopped.current) return;
      later(() => {
        // Evita conflito de espaço com o balão do WhatsApp.
        if (document.querySelector(".fw-balloon")) {
          scheduleNext(4000);
          return;
        }
        showNext();
      }, delay);
    }

    function showNext() {
      if (stopped.current) return;
      if (shownCount.current >= MAX_PER_SESSION) {
        stopped.current = true;
        return;
      }

      let index = Math.floor(Math.random() * items.length);
      while (items.length > 1 && index === lastIndex.current) {
        index = Math.floor(Math.random() * items.length);
      }
      lastIndex.current = index;

      const base = items[index];
      if (!base) return;

      shownCount.current += 1;
      writeSessionValue(COUNT_KEY, String(shownCount.current));

      setLeaving(false);
      setCurrent(base.demo ? { ...base, timeLine: `Há ${randomMinutesAgo()} minutos` } : base);

      later(() => setLeaving(true), VISIBLE_MS);
      later(() => {
        setCurrent(null);
        setLeaving(false);
        scheduleNext(randomInterval());
      }, VISIBLE_MS + EXIT_MS);
    }

    function handleVisibility() {
      clearTimers();
      if (document.hidden) {
        setCurrent(null);
        setLeaving(false);
      } else {
        scheduleNext(randomInterval());
      }
    }

    scheduleNext(FIRST_DELAY_MS);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearTimers();
      document.removeEventListener("visibilitychange", handleVisibility);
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
        {IS_DEV && current.demo ? (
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
