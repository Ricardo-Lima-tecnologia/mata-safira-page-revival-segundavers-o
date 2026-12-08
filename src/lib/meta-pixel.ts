import { product } from "@/config/agro-forca";

type MetaPixel = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  loaded: boolean;
  version: string;
  push: MetaPixel;
};

declare global {
  interface Window {
    fbq?: MetaPixel;
    _fbq?: MetaPixel;
  }
}

export function initializeMetaPixel(pixelId: string) {
  if (!pixelId || typeof window === "undefined") return;

  if (!window.fbq) {
    const fbq = ((...args: unknown[]) => {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    }) as MetaPixel;

    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.push = fbq;
    window.fbq = fbq;
    window._fbq = fbq;
  }

  if (!document.querySelector("script[data-agro-forca-meta-pixel]")) {
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    script.dataset["agroForcaMetaPixel"] = "true";
    document.head.appendChild(script);
  }

  window.fbq("init", pixelId);
  window.fbq("track", "PageView");
  window.fbq("track", "ViewContent", {
    content_name: product.name,
    value: product.price,
    currency: product.currency,
  });
}

export function trackCheckout() {
  window.fbq?.("track", "InitiateCheckout", {
    content_name: product.name,
    value: product.price,
    currency: product.currency,
    num_items: 1,
  });
}
