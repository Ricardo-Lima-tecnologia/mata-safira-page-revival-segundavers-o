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

let pixelInitialized = false;

export function initializeMetaPixel(pixelId: string) {
  if (!pixelId || typeof window === "undefined" || pixelInitialized) return;
  pixelInitialized = true;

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
    content_name: "Mata Safira 60g",
    content_type: "product",
    content_ids: ["46947701"],
    currency: "BRL",
    value: 64.9,
  });
}

export type CheckoutTracking = {
  contentName?: string;
  contentId?: string;
  value?: number;
  currency?: string;
  numItems?: number;
};

export function trackCheckout(details: CheckoutTracking = {}) {
  window.fbq?.("track", "InitiateCheckout", {
    content_name: "Mata Safira",
    content_type: "product",
    content_ids: [details.contentId ?? "46947701"],
    currency: "BRL",
    value: details.value ?? 64.9,
    num_items: 1,
  });
}
