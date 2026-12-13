import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
  type TransitionEvent as ReactTransitionEvent,
} from "react";

import { agroForcaConfig, product } from "@/config/agro-forca";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  FileText,
  Package,
  PackageCheck,
  ShieldCheck,
  Truck,
  VolumeX,
} from "lucide-react";
import { buildCheckoutUrl, readCampaignParameters } from "@/lib/campaign";
import { initializeMetaPixel, trackCheckout } from "@/lib/meta-pixel";
import { FloatingSocialButtons, INSTAGRAM_URL } from "./FloatingSocialButtons";
import { RecentPurchaseNotification } from "./RecentPurchaseNotification";

const galleryCaptions = [
  "Embalagem Mata Safira 60 Gramas · frente",
  "Verso da embalagem · rótulo e instruções",
  "Produto em pó · detalhe",
  "Modo de aplicação · conforme o rótulo",
];

function WhatsAppIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

const benefitItems = [
  { icon: <FileText size={23} strokeWidth={2} />, label: "Produto com rótulo e instruções" },
  { icon: <WhatsAppIcon />, label: "Atendimento por WhatsApp" },
  { icon: <ShieldCheck size={23} strokeWidth={2} />, label: "Compra segura" },
  { icon: <Truck size={23} strokeWidth={2} />, label: "Frete grátis" },
];

const usageSteps = [
  {
    title: "Leia o rótulo",
    text: "Confira as instruções da embalagem.",
    image: "/img/uso-01-rotulo.webp",
    alt: "Pessoa lendo o rótulo do Mata Safira 60 Gramas",
  },
  {
    title: "Prepare o ambiente",
    text: "Retire alimentos, utensílios e animais.",
    image: "/img/uso-02-prepare.webp",
    alt: "Mata Safira sobre bancada de cozinha limpa e sem alimentos",
  },
  {
    title: "Aplique corretamente",
    text: "Siga as quantidades e os locais indicados no rótulo.",
    image: "/img/uso-03-aplique.webp",
    alt: "Aplicação do Mata Safira em pó no rodapé, com luva",
  },
  {
    title: "Guarde com segurança",
    text: "Mantenha longe de crianças e animais.",
    image: "/img/uso-04-guarde.webp",
    alt: "Mata Safira guardado em armário fechado com chave",
  },
];

const testimonials = [
  {
    video: "/video/depoimento-1.mp4",
    stars: 5,
    quote:
      "Olha só o resultado! Coloquei ontem à tarde e hoje de manhã já estava funcionando. Funcionou mesmo, viu!",
    name: "Layane Souza (BA)",
    location: "",
    verified: true,
  },
  {
    video: "/video/depoimento-1.mp4",
    stars: 5,
    quote:
      "Apliquei ontem à tarde e hoje de manhã já consegui perceber o resultado. Funcionou, viu!",
    name: "Amanda Vasques (SP)",
    location: "",
    verified: true,
  },
  {
    video: "/video/depoimento-1.mp4",
    stars: 5,
    quote:
      "Usei o Mata Safira ontem, por volta das 15h, e hoje, às 10h da manhã, já estou vendo resultado!",
    name: "Santos Rodrigues (MG)",
    location: "",
    verified: true,
  },
];

const kitItems = [
  {
    name: "Mata Safira 60g",
    image: "/img/mata-safira-frasco.webp",
    units: "1 unidade de Mata Safira",
    total: "Conteúdo total: 60g",
    de: "R$ 110,00",
    por: "R$ 64,90",
    eco: "R$ 45,10 (41% OFF)",
    checkout: agroForcaConfig.CHECKOUT_YAMPI_URL,
    trackingName: "Mata Safira 60 Gramas",
    value: 64.9,
  },
  {
    name: "Kit Econômico",
    image: "/img/kit-economico.webp",
    units: "2 unidades de Mata Safira",
    total: "Conteúdo total: 120g",
    de: "R$ 129,80",
    por: "R$ 109,90",
    eco: "R$ 19,90 (15% OFF)",
    checkout: agroForcaConfig.KIT_ECONOMICO_URL,
    trackingName: "Mata Safira | Kit Econômico",
    value: 109.9,
  },
  {
    name: "Kit Família",
    image: "/img/kit-familia.webp",
    units: "3 unidades de Mata Safira",
    total: "Conteúdo total: 180g",
    de: "R$ 194,70",
    por: "R$ 149,90",
    eco: "R$ 44,80 (23% OFF)",
    checkout: agroForcaConfig.KIT_FAMILIA_URL,
    trackingName: "Mata Safira | Kit Família",
    value: 149.9,
  },
  {
    name: "Kit Max Economia",
    image: "/img/kit-max.webp",
    units: "5 unidades de Mata Safira",
    total: "Conteúdo total: 300g",
    de: "R$ 324,50",
    por: "R$ 199,90",
    eco: "R$ 124,60 (38% OFF)",
    checkout: agroForcaConfig.KIT_MAX_URL,
    trackingName: "Mata Safira | Kit Max Economia",
    value: 199.9,
  },
];

function PaymentFlags() {
  return (
    <div className="payflags" aria-label="Formas de pagamento aceitas">
      <img src="/img/pagamentos/badges/visa.svg" alt="Visa" width="42" height="28" />
      <img src="/img/pagamentos/badges/mastercard.svg" alt="Mastercard" width="42" height="28" />
      <img
        src="/img/pagamentos/badges/americanexpress.svg"
        alt="American Express"
        width="42"
        height="28"
      />
      <img src="/img/pagamentos/badges/elo.svg" alt="Elo" width="42" height="28" />
      <img src="/img/pagamentos/badges/hipercard.svg" alt="Hipercard" width="42" height="28" />
      <img src="/img/pagamentos/badges/pix.svg" alt="Pix" width="42" height="28" />
    </div>
  );
}

function CheckoutLink({
  children,
  fallbackHref,
  style,
}: {
  children: ReactNode;
  fallbackHref: string;
  style?: CSSProperties;
}) {
  const active = Boolean(agroForcaConfig.CHECKOUT_YAMPI_URL);

  function handleClick(event: ReactMouseEvent<HTMLAnchorElement>) {
    if (!active) return;

    event.preventDefault();
    trackCheckout();
    window.location.href = buildCheckoutUrl(
      agroForcaConfig.CHECKOUT_YAMPI_URL,
      window.location.search,
      window.localStorage,
      { offer: "mata-safira-60g" },
    );
  }

  return (
    <a
      className="btn"
      style={style}
      href={active ? agroForcaConfig.CHECKOUT_YAMPI_URL : fallbackHref}
      data-checkout={active ? "configurado" : "pendente"}
      title={active ? undefined : "Checkout Yampi pendente de configuração"}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}

function GarantiaFaixa() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      setProgress(1);
      return;
    }
    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / 1300, 1);
          setProgress(1 - Math.pow(1 - t, 3));
          if (t < 1) frame = window.requestAnimationFrame(tick);
        };
        frame = window.requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, []);

  const count = (value: number) => Math.round(value * progress);

  return (
    <div className="gfaixa" ref={ref}>
      <div className="gfaixa__in">
        <div className="gfaixa__item">
          <strong>{count(80)}K+</strong>
          <span>Clientes satisfeitos</span>
        </div>
        <div className="gfaixa__item">
          <strong>{count(24)}h</strong>
          <span>Prazo de envio</span>
        </div>
        <div className="gfaixa__item">
          <strong>{count(7)} dias</strong>
          <span>Garantia de compra</span>
        </div>
        <div className="gfaixa__item">
          <strong>Grátis</strong>
          <span>Frete para todo o Brasil</span>
        </div>
      </div>
    </div>
  );
}

export function SalesPage() {
  const [selectedImage, setSelectedImage] = useState(0);
  const [stickyVisible, setStickyVisible] = useState(false);
  const [galleryPaused, setGalleryPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const [sealFailed, setSealFailed] = useState(false);
  const [depIndex, setDepIndex] = useState(0);
  const [depAnimate, setDepAnimate] = useState(true);
  const [depPaused, setDepPaused] = useState(false);
  const depTouchX = useRef<number | null>(null);
  const depVideoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const vslVideoRef = useRef<HTMLVideoElement>(null);
  const [vslMuted, setVslMuted] = useState(true);
  const [playingVideo, setPlayingVideo] = useState<number | null>(null);
  const activeDep = depIndex % testimonials.length;
  const sealRef = useRef<HTMLImageElement>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [stepAnimate, setStepAnimate] = useState(true);
  const [stepsPaused, setStepsPaused] = useState(false);
  const stepsTouchX = useRef<number | null>(null);
  const activeStep = stepIndex % usageSteps.length;
  const selectedCaption = galleryCaptions[selectedImage] || galleryCaptions[0] || "";
  const paymentMethods =
    agroForcaConfig.PAYMENT_METHODS || "[confirmar formas de pagamento no checkout]";

  useEffect(() => {
    const seal = sealRef.current;
    if (seal?.complete && seal.naturalWidth === 0) setSealFailed(true);
  }, []);

  useEffect(() => {
    readCampaignParameters(window.location.search, window.localStorage);
    initializeMetaPixel(agroForcaConfig.META_PIXEL_ID);
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncVideoMotion = () => {
      video.muted = true;
      if (reducedMotion.matches) {
        video.pause();
        return;
      }
      const playPromise = video.play();
      if (playPromise) void playPromise.catch(() => undefined);
    };

    if (reducedMotion.matches) syncVideoMotion();
    reducedMotion.addEventListener("change", syncVideoMotion);
    return () => reducedMotion.removeEventListener("change", syncVideoMotion);
  }, []);

  useEffect(() => {
    const video = vslVideoRef.current;
    if (!video) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    video.muted = true;
    if (!reducedMotion.matches) {
      const playPromise = video.play();
      if (playPromise) void playPromise.catch(() => undefined);
    }

    const syncMutedState = () => setVslMuted(video.muted);
    video.addEventListener("volumechange", syncMutedState);

    let interacted = false;
    const markInteracted = () => {
      interacted = true;
    };
    window.addEventListener("click", markInteracted);
    window.addEventListener("touchstart", markInteracted, { passive: true });
    window.addEventListener("keydown", markInteracted);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || !interacted || !video.muted) return;
        video.muted = false;
        video.volume = 1;
        const playPromise = video.play();
        if (playPromise) void playPromise.catch(() => undefined);
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(video);

    return () => {
      video.removeEventListener("volumechange", syncMutedState);
      observer.disconnect();
      window.removeEventListener("click", markInteracted);
      window.removeEventListener("touchstart", markInteracted);
      window.removeEventListener("keydown", markInteracted);
    };
  }, []);

  function enableVslSound() {
    const video = vslVideoRef.current;
    if (!video) return;
    video.muted = false;
    video.volume = 1;
    const playPromise = video.play();
    if (playPromise) void playPromise.catch(() => undefined);
  }

  useEffect(() => {
    if (galleryPaused) return;
    const timer = window.setInterval(() => {
      setSelectedImage((index) => (index + 1) % galleryCaptions.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [galleryPaused, selectedImage]);

  function handleGalleryTouchStart(event: ReactTouchEvent<HTMLDivElement>) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
    setGalleryPaused(true);
  }

  function handleGalleryTouchEnd(event: ReactTouchEvent<HTMLDivElement>) {
    const startX = touchStartX.current;
    touchStartX.current = null;
    setGalleryPaused(false);
    if (startX === null) return;
    const deltaX = (event.changedTouches[0]?.clientX ?? startX) - startX;
    if (Math.abs(deltaX) < 40) return;
    setSelectedImage((index) =>
      deltaX < 0
        ? (index + 1) % galleryCaptions.length
        : (index - 1 + galleryCaptions.length) % galleryCaptions.length,
    );
  }

  useEffect(() => {
    if (stepsPaused) return;
    const timer = window.setInterval(nextStep, 3000);
    return () => window.clearInterval(timer);
  }, [stepsPaused, stepIndex]);

  function nextStep() {
    setStepAnimate(true);
    setStepIndex((index) => Math.min(index + 1, usageSteps.length));
  }

  function prevStep() {
    if (stepIndex > 0) {
      setStepAnimate(true);
      setStepIndex((index) => index - 1);
      return;
    }
    setStepAnimate(false);
    setStepIndex(usageSteps.length);
    window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => {
        setStepAnimate(true);
        setStepIndex(usageSteps.length - 1);
      }),
    );
  }

  function handleStepsTransitionEnd(event: ReactTransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || stepIndex < usageSteps.length) return;
    setStepAnimate(false);
    setStepIndex(0);
  }

  function handleStepsTouchStart(event: ReactTouchEvent<HTMLDivElement>) {
    stepsTouchX.current = event.touches[0]?.clientX ?? null;
    setStepsPaused(true);
  }

  function handleStepsTouchEnd(event: ReactTouchEvent<HTMLDivElement>) {
    const startX = stepsTouchX.current;
    stepsTouchX.current = null;
    setStepsPaused(false);
    if (startX === null) return;
    const deltaX = (event.changedTouches[0]?.clientX ?? startX) - startX;
    if (Math.abs(deltaX) < 40) return;
    if (deltaX < 0) nextStep();
    else prevStep();
  }

  useEffect(() => {
    if (depPaused || playingVideo !== null || testimonials.length < 2) return;
    const timer = window.setInterval(nextDep, 5000);
    return () => window.clearInterval(timer);
  }, [depPaused, depIndex, playingVideo]);

  function nextDep() {
    setDepAnimate(true);
    setDepIndex((index) => Math.min(index + 1, testimonials.length));
  }

  function prevDep() {
    if (depIndex > 0) {
      setDepAnimate(true);
      setDepIndex((index) => index - 1);
      return;
    }
    setDepAnimate(false);
    setDepIndex(testimonials.length);
    window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => {
        setDepAnimate(true);
        setDepIndex(testimonials.length - 1);
      }),
    );
  }

  function handleDepTransitionEnd(event: ReactTransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || depIndex < testimonials.length) return;
    setDepAnimate(false);
    setDepIndex(0);
  }

  function handleDepTouchStart(event: ReactTouchEvent<HTMLDivElement>) {
    depTouchX.current = event.touches[0]?.clientX ?? null;
    setDepPaused(true);
  }

  function handleDepTouchEnd(event: ReactTouchEvent<HTMLDivElement>) {
    const startX = depTouchX.current;
    depTouchX.current = null;
    setDepPaused(false);
    if (startX === null) return;
    const deltaX = (event.changedTouches[0]?.clientX ?? startX) - startX;
    if (Math.abs(deltaX) < 40) return;
    if (deltaX < 0) nextDep();
    else prevDep();
  }

  function toggleDepVideo(index: number) {
    const video = depVideoRefs.current[index];
    if (!video) return;
    if (playingVideo === index) {
      video.pause();
      setPlayingVideo(null);
      return;
    }
    depVideoRefs.current.forEach((other, i) => {
      if (other && i !== index) other.pause();
    });
    video.muted = false;
    void video.play();
    setPlayingVideo(index);
  }

  useEffect(() => {
    function updateStickyBar() {
      setStickyVisible(window.scrollY > 620);
    }

    window.addEventListener("scroll", updateStickyBar, { passive: true });
    updateStickyBar();
    return () => window.removeEventListener("scroll", updateStickyBar);
  }, []);

  return (
    <>
      <div className="promo">
        <div className="promo__neve" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="promo__t">
          {[0, 1].map((copy) => (
            <div className="promo__seq" key={copy} aria-hidden={copy === 1}>
              <span className="promo__star" aria-hidden="true">
                ✦
              </span>
              <span className="promo__tag">
                <b className="promo__black">BLACK</b>
                <b className="promo__natalina">NATALINA</b>
              </span>
              <span className="promo__star" aria-hidden="true">
                ✦
              </span>
              <span className="promo__gift" aria-hidden="true">
                🎁
              </span>
              <span className="pill pill--gold">Frete grátis</span>
              <span className="promo__star" aria-hidden="true">
                ✦
              </span>
              <span className="promo__item">Oferta especial de Natal</span>
              <span className="promo__star" aria-hidden="true">
                ✦
              </span>
              <span className="promo__item">Envio em até 24h</span>
            </div>
          ))}
        </div>
      </div>

      <header className="hdr">
        <div className="wrap hdr__in">
          <a className="logo" href="#topo" aria-label="Agro Força Agropecuária">
            <img src={agroForcaConfig.LOGO_URL} alt="Agro Força" width="352" height="394" />
            <span className="logo__nome">
              <span className="logo__titulo">
                Agro <span className="logo__titulo-ouro">Força</span>
              </span>
              <span className="logo__apoio">Agropecuária</span>
            </span>
          </a>
          <nav className="nav" aria-label="Navegação principal">
            <a href="#oferta">A oferta</a>
            <a href="#como-usar">Como usar</a>
            <a href="#duvidas">Dúvidas</a>
            <a href={agroForcaConfig.ORDER_TRACKING_URL || "#pedido"}>Rastrear pedido</a>
          </nav>
        </div>
      </header>

      <main id="topo">
        <section className="hero">
          <video
            ref={heroVideoRef}
            className="hero-background-video"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/video/hero-mata-safira-poster.jpg"
            aria-hidden="true"
            tabIndex={-1}
            disablePictureInPicture
          >
            <source src="/video/hero-mata-safira.mp4" type="video/mp4" />
          </video>
          <div className="hero-video-overlay" aria-hidden="true" />
          <div className="wrap hero__content">
            <div>
              <div
                className="gal__main"
                data-image={selectedImage + 1}
                onTouchStart={handleGalleryTouchStart}
                onTouchEnd={handleGalleryTouchEnd}
              >
                {agroForcaConfig.GALLERY_URLS.map((url, index) =>
                  url ? (
                    <img
                      key={url}
                      src={url}
                      alt={index === selectedImage ? selectedCaption : ""}
                      width="1024"
                      height="1280"
                      data-fit={index === 0 ? "cover" : "contain"}
                      className={index === selectedImage ? "is-active" : undefined}
                      fetchPriority={index === 0 ? "high" : undefined}
                      loading={index === 0 ? "eager" : "lazy"}
                      decoding="async"
                    />
                  ) : null,
                )}
                <span id="galCap" className="so-leitor" aria-live="polite">
                  {selectedCaption}
                </span>
              </div>
            </div>

            <div className="buy">
              <p className="eyebrow" style={{ margin: 0 }}>
                Mata Safira
                <br />· 60 Gramas
              </p>
              <h1>
                Sua casa merece proteção e <span className="serif">tranquilidade</span>
              </h1>
              <p className="buy__sub">
                <strong className="buy__sub-destaque">Mata Safira 60 Gramas</strong> é uma solução em pó para
                auxiliar no controle de baratas em ambientes domésticos, com aplicação prática conforme
                as orientações do fabricante.
              </p>

              <div className="price-anchor">
                <span className="price-anchor__old">R$ 110,00</span>
                <span className="price-anchor__off">41% OFF</span>
                <span className="price-anchor__por">Por apenas</span>
              </div>
              <div className="price">
                <strong>{product.priceDisplay}</strong>
                <span className="pill pill--gold">Oferta especial</span>
              </div>
              <PaymentFlags />
              <p className="checkout-seguro">
                <ShieldCheck size={15} strokeWidth={2} aria-hidden="true" />
                Checkout seguro
              </p>

              <a className="btn" href="#ofertas">
                Comprar agora
              </a>
            </div>
          </div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee__t">
            {[0, 1].map((copy) => (
              <div className="marquee__seq" key={copy}>
                {[0, 1, 2].map((rep) =>
                  benefitItems.map((item) => (
                    <span className="marquee__item" key={`${rep}-${item.label}`}>
                      <span className="marquee__icon">{item.icon}</span>
                      <span className="marquee__txt">{item.label}</span>
                    </span>
                  )),
                )}
              </div>
            ))}
          </div>
        </div>

        <section className="sec sec--alt sec--editorial">
          <div className="wrap">
            <h2>
              Conheça o <span className="serif serif--ouro">Mata Safira</span>
            </h2>
            <p className="lead">
              Uma solução em pó desenvolvida para auxiliar no controle de baratas, com praticidade
              na aplicação e utilização conforme as orientações do rótulo.
            </p>
            <div className="vsl">
              <video
                ref={vslVideoRef}
                controls
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                src={agroForcaConfig.VSL_VIDEO_URL}
              />
              {vslMuted ? (
                <button
                  type="button"
                  className="vsl__sound"
                  onClick={enableVslSound}
                  aria-label="Ativar som do vídeo"
                >
                  <span className="vsl__sound-pill">
                    <VolumeX size={17} strokeWidth={2.2} aria-hidden="true" />
                    Toque para ativar o som
                  </span>
                </button>
              ) : null}
            </div>
          </div>
        </section>

        <section className="sec sec--pedido">
          <div className="wrap">
            <p className="eyebrow">Detalhes do pedido</p>
            <h2 className="pedido__title">
              O que chega no seu <span className="serif serif--ouro">pedido?</span>
            </h2>
            <div className="pedido__panel">
              <div className="pedido__media">
                <img
                  src="/img/pedido-envio.webp"
                  alt="Mata Safira 60 Gramas — embalagem original pronta para envio"
                  width="1024"
                  height="1280"
                  loading="lazy"
                  decoding="async"
                />
                <div className="pedido__media-txt">
                  <b>Mata Safira 60 Gramas</b>
                  <span>Embalagem original</span>
                </div>
              </div>
              <div className="pedido__list">
                <div className="pedido__row">
                  <span className="pedido__icon">
                    <Package size={24} strokeWidth={2} />
                  </span>
                  <span className="pedido__txt">
                    <b>1 unidade do Mata Safira</b>
                    <small>Embalagem original de 60 Gramas.</small>
                  </span>
                </div>
                <div className="pedido__row">
                  <span className="pedido__icon">
                    <FileText size={24} strokeWidth={2} />
                  </span>
                  <span className="pedido__txt">
                    <b>Rótulo e instruções</b>
                    <small>Orientações de uso e advertências do fabricante.</small>
                  </span>
                </div>
                <div className="pedido__row">
                  <span className="pedido__icon">
                    <Truck size={24} strokeWidth={2} />
                  </span>
                  <span className="pedido__txt">
                    <b>Frete grátis</b>
                    <small>Grátis para todo o Brasil.</small>
                  </span>
                </div>
                <div className="pedido__row">
                  <span className="pedido__icon">
                    <PackageCheck size={24} strokeWidth={2} />
                  </span>
                  <span className="pedido__txt">
                    <b>Envio</b>
                    <small>Em até 24h úteis após a confirmação.</small>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="sec sec--alt sec--ed" id="como-usar">
          <div className="wrap">
            <p className="eyebrow">Modo de uso</p>
            <h2>
              Como utilizar o <span className="serif">Mata Safira</span>
            </h2>
            <div
              className="uso"
              style={{ marginTop: 34 }}
              role="region"
              aria-roledescription="carrossel"
              aria-label="Etapas de uso do Mata Safira"
              onMouseEnter={() => setStepsPaused(true)}
              onMouseLeave={() => setStepsPaused(false)}
              onTouchStart={handleStepsTouchStart}
              onTouchEnd={handleStepsTouchEnd}
            >
              <div className="uso__view">
                <div
                  className={`uso__track ${stepAnimate ? "" : "uso__track--sem-transicao"}`.trim()}
                  style={{ "--i": stepIndex } as CSSProperties}
                  onTransitionEnd={handleStepsTransitionEnd}
                >
                  {[...usageSteps, ...usageSteps].map((step, index) => {
                    const clone = index >= usageSteps.length;
                    const number = String((index % usageSteps.length) + 1).padStart(2, "0");
                    return (
                      <article className="uso__card" key={index} aria-hidden={clone}>
                        <div className="uso__media">
                          <img
                            src={step.image}
                            alt={clone ? "" : step.alt}
                            width="1024"
                            height="1280"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                        <div className="uso__body">
                          <h3>
                            <span className="uso__num">{number}</span> — {step.title}
                          </h3>
                          <p>{step.text}</p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
              <div className="uso__nav">
                <button type="button" className="uso__seta" aria-label="Etapa anterior" onClick={prevStep}>
                  <ChevronLeft size={20} strokeWidth={2} />
                </button>
                <div className="uso__dots" aria-hidden="true">
                  {usageSteps.map((step, index) => (
                    <span key={step.title} className={index === activeStep ? "on" : undefined} />
                  ))}
                </div>
                <button type="button" className="uso__seta" aria-label="Próxima etapa" onClick={nextStep}>
                  <ChevronRight size={20} strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="warn" style={{ marginTop: 28 }}>
              <h3>Cuidados essenciais</h3>
              <ul>
                <li>Não aplique sobre alimentos, utensílios ou superfícies de preparo.</li>
                <li>Em caso de contato com a pele ou os olhos, lave com água em abundância.</li>
                <li>Em caso de intoxicação, procure atendimento médico e leve a embalagem.</li>
              </ul>
              <p style={{ color: "#FFFFFF", fontSize: 15, marginTop: 12 }}>
                Siga as orientações do fabricante. O produto não substitui a limpeza ou o controle
                profissional de pragas.
              </p>
            </div>
          </div>
        </section>

        <GarantiaFaixa />

        <section className="sec garantia" id="garantia">
          <div className="wrap">
            <h2 className="garantia__title">
              Sua garantia de <span className="garantia__serif">7 dias</span>
            </h2>
            <p className="garantia__desc">Mais tranquilidade e segurança para realizar sua compra.</p>
            <div className={`garantia__panel ${sealFailed ? "garantia__panel--sem-selo" : ""}`.trim()}>
              <div className="garantia__selo-col" hidden={sealFailed}>
                <img
                  ref={sealRef}
                  onError={() => setSealFailed(true)}
                  className="garantia-selo"
                  src={agroForcaConfig.GUARANTEE_SEAL_URL}
                  alt="Selo de garantia de 7 dias"
                  width="185"
                  height="185"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="garantia__info">
                <h3>Sua compra protegida.</h3>
                <p>
                  Você tem até <b>7 dias corridos</b> após o recebimento do Mata Safira para
                  solicitar o cancelamento da compra e o <b>reembolso integral</b>.
                </p>
                <p>Basta entrar em contato com nossa equipe de atendimento.</p>
                <p className="garantia__seg">
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z"
                      fill="#FFCB1F"
                    />
                    <path
                      d="m8.5 12 2.5 2.5 4.5-5"
                      fill="none"
                      stroke="#0A2917"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Compra com segurança
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="sec sec--ed depo" id="depoimentos">
          <div className="wrap">
            <p className="eyebrow">Experiências reais</p>
            <h2>
              Quem comprou, <span className="serif">recomenda.</span>
            </h2>
            <p className="lead">Confira as experiências de quem já comprou o Mata Safira.</p>
            <div
              className="depo__car"
              style={{ marginTop: 34 }}
              role="region"
              aria-roledescription="carrossel"
              aria-label="Depoimentos de clientes"
              onMouseEnter={() => setDepPaused(true)}
              onMouseLeave={() => setDepPaused(false)}
              onTouchStart={handleDepTouchStart}
              onTouchEnd={handleDepTouchEnd}
            >
              <div className="depo__view">
                <div
                  className={`depo__track ${depAnimate ? "" : "depo__track--sem-transicao"}`.trim()}
                  style={{ "--i": depIndex } as CSSProperties}
                  onTransitionEnd={handleDepTransitionEnd}
                >
                  {Array.from(
                    { length: Math.max(testimonials.length * 2, 3) },
                    (_, i) => testimonials[i % testimonials.length]!,
                  ).map((item, index) => {
                    const clone = index >= testimonials.length;
                    const playing = playingVideo === index;
                    return (
                      <article className="depo__card" key={index} aria-hidden={clone}>
                        <div className="depo__media">
                          <video
                            ref={(el) => {
                              depVideoRefs.current[index] = el;
                            }}
                            src={item.video}
                            playsInline
                            preload="metadata"
                            onEnded={() => setPlayingVideo(null)}
                            onPause={() => setPlayingVideo((v) => (v === index ? null : v))}
                            onClick={() => toggleDepVideo(index)}
                          />
                          {!playing && (
                            <button
                              type="button"
                              className="depo__play"
                              aria-label={`Assistir depoimento ${(index % testimonials.length) + 1}`}
                              onClick={() => toggleDepVideo(index)}
                            >
                              <Play size={26} strokeWidth={0} fill="currentColor" />
                            </button>
                          )}
                        </div>
                        <div className="depo__body">
                          <div
                            className="depo__stars"
                            role="img"
                            aria-label={`Avaliação: ${item.stars} de 5 estrelas`}
                          >
                            {Array.from({ length: 5 }, (_, i) => (
                              <span key={i} className={i < item.stars ? "on" : undefined}>
                                ★
                              </span>
                            ))}
                          </div>
                          <p className="depo__quote">{item.quote}</p>
                          <hr className="depo__hr" />
                          {item.name && <p className="depo__name">{item.name}</p>}
                          {item.location && <p className="depo__loc">{item.location}</p>}
                          {item.verified && (
                            <p className="depo__verif">
                              <ShieldCheck size={15} strokeWidth={2.4} />
                              Compra verificada
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
              <div className="depo__nav">
                <button type="button" className="depo__seta" aria-label="Depoimento anterior" onClick={prevDep}>
                  <ChevronLeft size={20} strokeWidth={2} />
                </button>
                <div className="depo__dots" aria-hidden="true">
                  {testimonials.map((item, index) => (
                    <span key={item.video} className={index === activeDep ? "on" : undefined} />
                  ))}
                </div>
                <button type="button" className="depo__seta" aria-label="Próximo depoimento" onClick={nextDep}>
                  <ChevronRight size={20} strokeWidth={2} />
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="sec sec--ed kits" id="ofertas">
          <div className="wrap">
            <p className="eyebrow">Ofertas exclusivas</p>
            <h2>
              Pessoas também estão <span className="serif">comprando</span>
            </h2>
            <p className="lead">Escolha seu kit e aproveite condições especiais.</p>
            <div className="kits__grid" style={{ marginTop: 34 }}>
              {kitItems.map((kit) => {
                const active = Boolean(kit.checkout);
                return (
                  <article className="kits__card" key={kit.name}>
                    <div className="kits__media">
                      <img
                        src={kit.image}
                        alt={`${kit.name} — ${kit.units}`}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="kits__body">
                      <h3>{kit.name}</h3>
                      <p className="kits__units">{kit.units}</p>
                      <p className="kits__total">{kit.total}</p>
                      <p className="kits__de">De: {kit.de}</p>
                      <p className="kits__por">
                        Por: <strong>{kit.por}</strong>
                      </p>
                      <p className="kits__eco"><span className="kits__eco-label">Economia:</span> {kit.eco}</p>
                      <a
                        className="kits__btn"
                        href={active ? kit.checkout : "#ofertas"}
                        data-checkout={active ? "configurado" : "pendente"}
                        title={active ? undefined : "Checkout pendente de configuração"}
                        onClick={(event) => {
                          if (!active) {
                            event.preventDefault();
                            return;
                          }
                          event.preventDefault();
                          trackCheckout({
                            contentName: kit.trackingName,
                            value: kit.value,
                            numItems: 1,
                          });
                          window.location.href = buildCheckoutUrl(
                            kit.checkout,
                            window.location.search,
                            window.localStorage,
                            { offer: kit.name },
                          );
                        }}
                      >
                        Comprar agora
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="sec sec--ed" id="oferta">
          <div className="wrap" style={{ maxWidth: 820 }}>
            <p className="eyebrow">Oferta especial</p>
            <h2>
              Mata Safira <span className="serif">60 Gramas</span>
            </h2>
            <p className="lead" style={{ marginTop: 14 }}>
              Cuide do seu ambiente com praticidade e responsabilidade. Você recebe uma unidade de
              60 Gramas, na embalagem original, com as orientações de utilização.
            </p>
            <div className="price-anchor" style={{ marginTop: 26 }}>
              <span className="price-anchor__old">R$ 110,00</span>
              <span className="price-anchor__off">41% OFF</span>
              <span className="price-anchor__por">Por apenas</span>
            </div>
            <div className="price">
              <strong>{product.priceDisplay}</strong>
              <span className="pill pill--gold">Frete grátis</span>
            </div>
            <CheckoutLink fallbackHref="#pedido" style={{ marginTop: 22 }}>
              Comprar agora
            </CheckoutLink>
            <div className="oferta__info" style={{ marginTop: 22 }}>
              <span className="oferta__item">
                <ShieldCheck size={18} strokeWidth={2} aria-hidden="true" />
                Checkout seguro
              </span>
              <span className="oferta__sep" aria-hidden="true" />
              <span className="oferta__item">
                <Package size={18} strokeWidth={2} aria-hidden="true" />
                Envio em 24h
              </span>
              <span className="oferta__sep" aria-hidden="true" />
              <PaymentFlags />
            </div>
          </div>
        </section>

        <section className="sec sec--alt sec--ed" id="duvidas">
          <div className="wrap faq">
            <p className="eyebrow">Dúvidas</p>
            <h2 style={{ marginBottom: 26 }}>Perguntas frequentes</h2>
            <details>
              <summary>Qual a quantidade do produto?</summary>
              <p>Cada embalagem contém 60 Gramas.</p>
            </details>
            <details>
              <summary>Para que serve o Mata Safira?</summary>
              <p>
                O produto é apresentado como uma solução para o controle de baratas, devendo ser
                utilizado conforme as indicações do fabricante.
              </p>
            </details>
            <details>
              <summary>Como devo aplicar o produto?</summary>
              <p>Siga exclusivamente as instruções presentes no rótulo da embalagem.</p>
            </details>
            <details>
              <summary>Em quanto tempo o produto apresenta resultados?</summary>
              <p>
                O tempo de ação pode variar conforme as condições do ambiente e as especificações
                do fabricante.
              </p>
            </details>
            <details>
              <summary>Como faço para comprar?</summary>
              <p>Clique no botão de compra e siga as instruções apresentadas no checkout.</p>
            </details>
            <details>
              <summary>O frete é grátis mesmo?</summary>
              <p>
                Sim. Frete grátis para todo o Brasil, sem valor mínimo. O pedido sai em até 24h
                úteis após a confirmação do pagamento.
              </p>
            </details>
          </div>
        </section>

        <section className="sec cta sec--ed">
          <div className="wrap cta__in">
            <p className="eyebrow" style={{ margin: 0 }}>
              Mais tranquilidade
            </p>
            <h2>
              Mais <span className="serif">tranquilidade</span> para o seu ambiente
            </h2>
            <p className="lead">
              Conheça o Mata Safira e faça seu pedido na Agro Força Agropecuária.
            </p>
            <div className="price-anchor" style={{ justifyContent: "center" }}>
              <span className="price-anchor__old">R$ 110,00</span>
              <span className="price-anchor__off">41% OFF</span>
              <span className="price-anchor__por">Por apenas</span>
            </div>
            <div className="price" style={{ justifyContent: "center" }}>
              <strong>{product.priceDisplay}</strong>
              <span className="pill pill--gold">Frete grátis</span>
            </div>
            <CheckoutLink fallbackHref="#pedido" style={{ maxWidth: 420 }}>
              Comprar agora
            </CheckoutLink>
          </div>
        </section>
      </main>

      <footer className="foot sec--ed" id="pedido">
        <div className="wrap">
          <div className="foot__grid">
            <div>
              <h4>Agro Força Agropecuária</h4>
              <p style={{ margin: 0, lineHeight: 1.7 }}>
                Razão social: {agroForcaConfig.COMPANY_LEGAL_NAME || "[preencher]"}
                <br />
                CNPJ: {agroForcaConfig.COMPANY_CNPJ || "[preencher]"}
                <br />
                Endereço: {agroForcaConfig.COMPANY_ADDRESS || "[preencher]"}
              </p>
            </div>
            <div>
              <h4>Atendimento</h4>
              <a href={agroForcaConfig.WHATSAPP_URL || "#"}>
                WhatsApp {agroForcaConfig.WHATSAPP_NUMBER || "[número]"}
              </a>
              <a href={agroForcaConfig.EMAIL_ADDRESS ? `mailto:${agroForcaConfig.EMAIL_ADDRESS}` : "#"}>
                E-mail {agroForcaConfig.EMAIL_ADDRESS || "[endereço]"}
              </a>
              <p style={{ margin: 0 }}>Seg a sex, 8h às 18h</p>
              <a
                className="foot__insta"
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                  <circle cx="12" cy="12" r="4.25" />
                  <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" stroke="none" />
                </svg>
                <span>Acompanhe nosso Instagram @agro_forca</span>
              </a>
            </div>
            <div>
              <h4>Políticas</h4>
              <a href={agroForcaConfig.PRIVACY_POLICY_URL || "#"}>Política de Privacidade</a>
              <a href={agroForcaConfig.DELIVERY_POLICY_URL || "#"}>Política de Entrega</a>
              <a href={agroForcaConfig.RETURNS_POLICY_URL || "#"}>Trocas e Devoluções</a>
              <a href={agroForcaConfig.TERMS_URL || "#"}>Termos de Uso</a>
            </div>
            <div>
              <h4>Pagamento</h4>
              <p style={{ margin: 0, lineHeight: 1.8 }}>
                {paymentMethods}
                <br />
                Checkout seguro
              </p>
            </div>
          </div>
          <div className="foot__legal">
            <h4>Informações importantes</h4>
            <p style={{ margin: 0 }}>
              Leia o rótulo antes de utilizar o produto. Respeite todas as recomendações e precauções
              do fabricante. Mantenha fora do alcance de crianças e animais domésticos.
            </p>
            <p style={{ margin: "10px 0 0" }}>
              Registro do produto no órgão competente:{" "}
              {agroForcaConfig.PRODUCT_REGISTRATION || "inserir o número oficial antes da publicação"}.
            </p>
          </div>
          <div className="foot__copy">
            © 2026 <span>AGROFORÇA</span> — Todos os direitos reservados.
          </div>
        </div>
      </footer>

      <div className={`sticky ${stickyVisible ? "on" : ""}`.trim()} id="sticky">
        <div className="sticky__p">
          Mata Safira 60 Gramas<b>{product.priceDisplay}</b>
        </div>
        <CheckoutLink fallbackHref="#pedido">Comprar</CheckoutLink>
      </div>

      <FloatingSocialButtons />
      <RecentPurchaseNotification />
    </>
  );
}
