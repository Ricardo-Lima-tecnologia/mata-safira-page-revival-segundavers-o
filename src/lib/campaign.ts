export const CAMPAIGN_STORAGE_KEY = "agroforca_utms";

export const CAMPAIGN_PARAMETERS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
  "src",
  "sck",
  "fbclid",
  "gclid",
  "ttclid",
  "wbraid",
  "gbraid",
] as const;

export type CampaignParameters = Partial<Record<(typeof CAMPAIGN_PARAMETERS)[number], string>>;

type CampaignStorage = Pick<Storage, "getItem" | "setItem">;

export function extractCampaignParameters(search: string): CampaignParameters {
  const searchParams = new URLSearchParams(search);
  const parameters: CampaignParameters = {};

  for (const parameter of CAMPAIGN_PARAMETERS) {
    const value = searchParams.get(parameter);
    if (value) parameters[parameter] = value;
  }

  return parameters;
}

export function readCampaignParameters(
  search: string,
  storage: CampaignStorage,
): CampaignParameters {
  let saved: CampaignParameters = {};

  try {
    const parsed: unknown = JSON.parse(storage.getItem(CAMPAIGN_STORAGE_KEY) || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      saved = parsed as CampaignParameters;
    }
  } catch {
    saved = {};
  }

  const current = extractCampaignParameters(search);
  if (Object.keys(current).length > 0) {
    saved = current;
    try {
      storage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Tracking remains usable for this page view when storage is unavailable.
    }
  }

  return saved;
}

export function buildCheckoutUrl(
  baseUrl: string,
  search: string,
  storage: CampaignStorage,
): string {
  const url = new URL(baseUrl);
  const parameters = readCampaignParameters(search, storage);

  for (const [key, value] of Object.entries(parameters)) {
    if (value && !url.searchParams.has(key)) url.searchParams.set(key, value);
  }

  return url.toString();
}
