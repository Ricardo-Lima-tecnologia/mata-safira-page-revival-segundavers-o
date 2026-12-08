import { createFileRoute } from "@tanstack/react-router";

import { SalesPage } from "@/components/agro-forca/SalesPage";
import { agroForcaConfig, product } from "@/config/agro-forca";

const title = "Mata Safira 60 Gramas — Agro Força Agropecuária";
const description =
  "Mata Safira 60 Gramas, solução em pó para auxiliar no controle de baratas em ambientes domésticos. Frete grátis e envio em 24h.";
const siteUrl = agroForcaConfig.SITE_URL.replace(/\/+$/, "");

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { name: "theme-color", content: "#10381F" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:site_name", content: product.seller },
      { property: "og:type", content: "product" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "product:price:amount", content: product.price.toFixed(2) },
      { property: "product:price:currency", content: product.currency },
      ...(siteUrl ? [{ property: "og:url", content: `${siteUrl}/` }] : []),
      ...(siteUrl
        ? [
            {
              property: "og:image",
              content: new URL(agroForcaConfig.PRODUCT_IMAGE_URL, `${siteUrl}/`).toString(),
            },
            { property: "og:image:type", content: "image/webp" },
            { property: "og:image:alt", content: title },
          ]
        : []),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      ...(siteUrl
        ? [
            {
              name: "twitter:image",
              content: new URL(agroForcaConfig.PRODUCT_IMAGE_URL, `${siteUrl}/`).toString(),
            },
          ]
        : []),
    ],
    links: [
      ...(siteUrl ? [{ rel: "canonical", href: `${siteUrl}/` }] : []),
      {
        rel: "preload",
        as: "image",
        href: agroForcaConfig.PRODUCT_IMAGE_URL,
        type: "image/webp",
        fetchPriority: "high",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description,
          image: siteUrl
            ? new URL(agroForcaConfig.PRODUCT_IMAGE_URL, `${siteUrl}/`).toString()
            : agroForcaConfig.PRODUCT_IMAGE_URL,
          brand: { "@type": "Brand", name: "Mata Safira" },
          offers: {
            "@type": "Offer",
            price: product.price.toFixed(2),
            priceCurrency: product.currency,
            seller: { "@type": "Organization", name: product.seller },
            shippingDetails: {
              "@type": "OfferShippingDetails",
              shippingRate: { "@type": "MonetaryAmount", value: "0", currency: product.currency },
              shippingDestination: { "@type": "DefinedRegion", addressCountry: "BR" },
            },
          },
        }),
      },
    ],
  }),
  component: SalesPage,
});
