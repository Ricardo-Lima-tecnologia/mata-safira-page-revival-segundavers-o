import { beforeEach, describe, expect, it } from "vitest";

import {
  buildCheckoutUrl,
  CAMPAIGN_STORAGE_KEY,
  extractCampaignParameters,
  readCampaignParameters,
} from "./campaign";

describe("campaign tracking", () => {
  beforeEach(() => localStorage.clear());

  it("keeps only supported, non-empty campaign parameters", () => {
    expect(
      extractCampaignParameters(
        "?utm_source=instagram&utm_medium=&gclid=click-123&ignore=this",
      ),
    ).toEqual({ utm_source: "instagram", gclid: "click-123" });
  });

  it("replaces previously saved parameters when a new campaign arrives", () => {
    readCampaignParameters("?utm_source=facebook&utm_campaign=black-friday", localStorage);
    const current = readCampaignParameters("?utm_source=google", localStorage);

    expect(current).toEqual({ utm_source: "google" });
    expect(localStorage.getItem(CAMPAIGN_STORAGE_KEY)).toBe(
      JSON.stringify({ utm_source: "google" }),
    );
  });

  it("adds saved campaign parameters without replacing checkout query values", () => {
    localStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify({ utm_source: "saved" }));

    const result = new URL(
      buildCheckoutUrl(
        "https://checkout.example/product?utm_source=checkout&offer=65",
        "",
        localStorage,
      ),
    );

    expect(result.searchParams.get("utm_source")).toBe("checkout");
    expect(result.searchParams.get("offer")).toBe("65");
  });

  it("reuses stored campaign parameters on a later checkout visit", () => {
    readCampaignParameters("?fbclid=facebook-click", localStorage);

    const result = new URL(
      buildCheckoutUrl("https://checkout.example/product", "", localStorage),
    );

    expect(result.searchParams.get("fbclid")).toBe("facebook-click");
  });

  it("copies campaign parameters and offer data to Yampi checkout metadata", () => {
    readCampaignParameters("?utm_source=facebook&utm_campaign=mata-safira", localStorage);

    const result = new URL(
      buildCheckoutUrl("https://checkout.example/r/TOKEN", "", localStorage, {
        offer: "kit-familia",
      }),
    );

    expect(result.searchParams.get("utm_source")).toBe("facebook");
    expect(result.searchParams.get("metadata[utm_source]")).toBe("facebook");
    expect(result.searchParams.get("metadata[utm_campaign]")).toBe("mata-safira");
    expect(result.searchParams.get("metadata[offer]")).toBe("kit-familia");
  });

  it("does not replace metadata already present in the checkout URL", () => {
    readCampaignParameters("?utm_source=facebook", localStorage);

    const result = new URL(
      buildCheckoutUrl(
        "https://checkout.example/r/TOKEN?metadata%5Butm_source%5D=checkout",
        "",
        localStorage,
      ),
    );

    expect(result.searchParams.get("metadata[utm_source]")).toBe("checkout");
  });
});
