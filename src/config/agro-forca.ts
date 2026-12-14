const productImage = import.meta.env["VITE_PRODUCT_IMAGE_URL"] || "/img/mata-safira-frasco.webp";

export const agroForcaConfig = {
  CHECKOUT_YAMPI_URL:
    import.meta.env["VITE_CHECKOUT_YAMPI_URL"] ||
    "https://agroforca3.pay.yampi.com.br/r/NNXLR3830N",
  SITE_URL: import.meta.env["VITE_SITE_URL"] || "",
  LOGO_URL: import.meta.env["VITE_LOGO_URL"] || "/img/agro-forca-escudo.webp",
  GUARANTEE_SEAL_URL:
    import.meta.env["VITE_GUARANTEE_SEAL_URL"] || "/img/selo-garantia-7-dias.webp",
  KIT_ECONOMICO_URL:
    import.meta.env["VITE_KIT_ECONOMICO_URL"] ||
    "https://agroforca3.pay.yampi.com.br/r/J4S4GFQMZ7",
  KIT_FAMILIA_URL:
    import.meta.env["VITE_KIT_FAMILIA_URL"] ||
    "https://agroforca3.pay.yampi.com.br/r/82RKBFP7SQ",
  KIT_MAX_URL:
    import.meta.env["VITE_KIT_MAX_URL"] ||
    "https://agroforca3.pay.yampi.com.br/r/JXJAAFH2J2",
  PRODUCT_IMAGE_URL: productImage,
  VSL_VIDEO_URL: import.meta.env["VITE_VSL_VIDEO_URL"] || "/video/mata-safira-vsl.mp4",
  GALLERY_URLS: [
    import.meta.env["VITE_GALLERY_1_URL"] || "/img/galeria-1.webp",
    import.meta.env["VITE_GALLERY_2_URL"] || "/img/galeria-2.webp",
    import.meta.env["VITE_GALLERY_3_URL"] || "/img/galeria-3.webp",
    import.meta.env["VITE_GALLERY_4_URL"] || "/img/galeria-4.webp",
    import.meta.env["VITE_GALLERY_5_URL"] || "",
  ],
  OFFER_VALID_UNTIL: import.meta.env["VITE_OFFER_VALID_UNTIL"] || "",
  PAYMENT_METHODS: import.meta.env["VITE_PAYMENT_METHODS"] || "",
  ORDER_TRACKING_URL: import.meta.env["VITE_ORDER_TRACKING_URL"] || "",
  WHATSAPP_NUMBER: import.meta.env["VITE_WHATSAPP_NUMBER"] || "",
  WHATSAPP_URL: import.meta.env["VITE_WHATSAPP_URL"] || "",
  EMAIL_ADDRESS: import.meta.env["VITE_EMAIL_ADDRESS"] || "",
  COMPANY_LEGAL_NAME: import.meta.env["VITE_COMPANY_LEGAL_NAME"] || "",
  COMPANY_CNPJ: import.meta.env["VITE_COMPANY_CNPJ"] || "",
  COMPANY_ADDRESS: import.meta.env["VITE_COMPANY_ADDRESS"] || "",
  PRODUCT_REGISTRATION: import.meta.env["VITE_PRODUCT_REGISTRATION"] || "",
  PRIVACY_POLICY_URL: import.meta.env["VITE_PRIVACY_POLICY_URL"] || "",
  DELIVERY_POLICY_URL: import.meta.env["VITE_DELIVERY_POLICY_URL"] || "",
  RETURNS_POLICY_URL: import.meta.env["VITE_RETURNS_POLICY_URL"] || "",
  TERMS_URL: import.meta.env["VITE_TERMS_URL"] || "",
  META_PIXEL_ID: import.meta.env["VITE_META_PIXEL_ID"] || "4657225074518472",
};

export const product = {
  name: "Mata Safira 60 Gramas",
  price: 64.9,
  priceDisplay: "R$ 64,90",
  currency: "BRL",
  seller: "Agro Força Agropecuária",
};
