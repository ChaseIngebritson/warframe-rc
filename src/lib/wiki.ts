export interface WikiShopInfo {
  marketCost?: number;
  creditCost?: number;
  standingCost?: number;
  bundleName?: string;
  bundleCost?: number;
}

interface WikiParseResponse {
  parse?: {
    title?: string;
    wikitext?: { "*": string };
  };
  error?: { code?: string; info?: string };
}

function wikiPageTitle(itemName: string): string {
  return itemName.trim().replace(/ /g, "_");
}

function firstNumber(match: RegExpMatchArray | null): number | undefined {
  if (!match?.[1]) {
    return undefined;
  }
  const value = Number(match[1]);
  return Number.isFinite(value) ? value : undefined;
}

/**
 * Parse in-game shop costs from Warframe Wiki wikitext.
 * Cosmetics often omit marketCost in warframestat.us but document prices on the wiki.
 */
export function parseWikiShopInfo(wikitext: string): WikiShopInfo {
  const info: WikiShopInfo = {};

  const marketFromLink = wikitext.match(/\[\[\s*Market\s*\]\][^\n{]*\{\{\s*pc\s*\|\s*(\d+)\s*\}\}/i);
  const marketFromAcq = wikitext.match(
    /==\s*Acquisition\s*==[\s\S]*?(?:Market|In-Game Market)[\s\S]*?\{\{\s*pc\s*\|\s*(\d+)\s*\}\}/i,
  );
  const marketBare = wikitext.match(
    /(?:Available in the\s+)?(?:In-Game\s+)?Market[^\n{]*\{\{\s*pc\s*\|\s*(\d+)\s*\}\}/i,
  );

  info.marketCost = firstNumber(marketFromLink) ?? firstNumber(marketFromAcq) ?? firstNumber(marketBare);

  const creditMatch = wikitext.match(/\{\{\s*cc\s*\|\s*(\d+)\s*\}\}/i);
  info.creditCost = firstNumber(creditMatch);

  const standingMatch = wikitext.match(/\{\{\s*sc\s*\|\s*(\d+)\s*\}\}/i);
  info.standingCost = firstNumber(standingMatch);

  const bundleMatch = wikitext.match(
    /\[\[\s*([^\]|]+?Collection[^\]|]*)\s*(?:\|[^\]]*)?\]\][^\n{]*\{\{\s*pc\s*\|\s*(\d+)\s*\}\}/i,
  );
  if (bundleMatch) {
    info.bundleName = bundleMatch[1].trim();
    info.bundleCost = firstNumber(bundleMatch);
  }

  return info;
}

export async function fetchWikiShopInfo(itemName: string): Promise<WikiShopInfo | null> {
  const title = wikiPageTitle(itemName);
  const url =
    `https://wiki.warframe.com/api.php?action=parse&page=${encodeURIComponent(title)}` +
    `&prop=wikitext&format=json&redirects=1`;

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as WikiParseResponse;
  if (payload.error || !payload.parse?.wikitext?.["*"]) {
    return null;
  }

  const info = parseWikiShopInfo(payload.parse.wikitext["*"]);
  if (
    typeof info.marketCost !== "number" &&
    typeof info.creditCost !== "number" &&
    typeof info.standingCost !== "number" &&
    typeof info.bundleCost !== "number"
  ) {
    return null;
  }

  return info;
}
