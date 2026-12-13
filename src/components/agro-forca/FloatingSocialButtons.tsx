import { useEffect, useRef, useState } from "react";

const WHATSAPP_NUMBER = "5561981011947";
const WHATSAPP_MESSAGE =
  "Olá! Vim pelo site do Mata Safira e gostaria de saber mais sobre o produto e as ofertas disponíveis.";
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export const INSTAGRAM_URL = "https://www.instagram.com/agro_forca?hvrq=ZG94ejNsbHR3OG41";

const BALLOON_SESSION_KEY = "ms_wa_balloon_shown";
const BALLOON_DELAY_MS = 8000;
const BALLOON_VISIBLE_MS = 7000;

function WhatsAppGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

export function FloatingSocialButtons() {
  const [balloonVisible, setBalloonVisible] = useState(false);
  const showTimer = useRef<number | null>(null);
  const hideTimer = useRef<number | null>(null);

  useEffect(() => {
    let alreadyShown = false;
    try {
      alreadyShown = window.sessionStorage.getItem(BALLOON_SESSION_KEY) === "1";
    } catch {
      alreadyShown = false;
    }
    if (alreadyShown) return;

    showTimer.current = window.setTimeout(() => {
      setBalloonVisible(true);
      try {
        window.sessionStorage.setItem(BALLOON_SESSION_KEY, "1");
      } catch {
        // Balão continua funcional mesmo sem storage.
      }
      hideTimer.current = window.setTimeout(() => setBalloonVisible(false), BALLOON_VISIBLE_MS);
    }, BALLOON_DELAY_MS);

    return () => {
      if (showTimer.current !== null) window.clearTimeout(showTimer.current);
      if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
    };
  }, []);

  function closeBalloon() {
    if (hideTimer.current !== null) window.clearTimeout(hideTimer.current);
    setBalloonVisible(false);
  }

  return (
    <div className="fsb" data-testid="floating-social">
      {balloonVisible ? (
        <div className="fw-balloon" role="status">
          <button
            type="button"
            className="fw-balloon__close"
            onClick={closeBalloon}
            aria-label="Fechar balão de atendimento"
          >
            ×
          </button>
          <p className="fw-balloon__title">Ficou com alguma dúvida? 😊</p>
          <p className="fw-balloon__text">Fale conosco pelo WhatsApp.</p>
        </div>
      ) : null}

      <a
        className="fsb__btn fsb__btn--whatsapp"
        href={WHATSAPP_LINK}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Fale conosco pelo WhatsApp"
      >
        <span className="fsb__pulse" aria-hidden="true" />
        <WhatsAppGlyph />
      </a>
    </div>
  );
}
