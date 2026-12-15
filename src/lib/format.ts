import type { ItemComponent, ItemDrop, Invasion, WarframeItem } from "../types";
import { DETAIL_HERO_WIDTH, markdownImage } from "./images";

export function formatEta(expiry: string | undefined): string {
  if (!expiry) {
    return "Unknown";
  }

  const end = new Date(expiry).getTime();
  if (Number.isNaN(end)) {
    return "Unknown";
  }

  const ms = end - Date.now();
  if (ms <= 0) {
    return "Expired";
  }

  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (days > 0) {
    return `${days}d ${hours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${Math.max(minutes, 1)}m`;
}

export function titleCase(value: string | undefined): string {
  if (!value) {
    return "";
  }

  return value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function formatDrop(drop: ItemDrop): string {
  const chance =
    typeof drop.chance === "number" ? ` (${(drop.chance * (drop.chance <= 1 ? 100 : 1)).toFixed(2)}%)` : "";
  const rarity = drop.rarity ? ` — ${drop.rarity}` : "";
  return `- ${drop.location || "Unknown"}${chance}${rarity}`;
}

export function invasionRewardLabel(invasion: Invasion, side: "attacker" | "defender"): string {
  const reward = invasion[side].reward;
  if (!reward) {
    return "No reward";
  }

  const counted = reward.countedItems?.map((item) => `${item.count ?? 1}x ${item.type || item.key || "Item"}`) ?? [];
  const items = reward.items ?? [];
  const credits = reward.credits ? [`${reward.credits.toLocaleString()} credits`] : [];
  const parts = [...counted, ...items, ...credits];
  return parts.length > 0 ? parts.join(", ") : "No reward";
}

export function itemOverviewMarkdown(item: WarframeItem): string {
  const lines: string[] = [`# ${item.name}`];
  const hero = markdownImage(item.name, item.imageName, { width: DETAIL_HERO_WIDTH });
  if (hero) {
    lines.push("", hero);
  }

  if (item.description) {
    lines.push("", item.description.trim());
  }

  lines.push("", "## Overview");
  if (item.category) lines.push(`- **Category:** ${item.category}`);
  if (item.type) lines.push(`- **Type:** ${item.type}`);
  if (typeof item.masteryReq === "number") lines.push(`- **Mastery Rank:** ${item.masteryReq}`);
  if (typeof item.tradable === "boolean") lines.push(`- **Tradable:** ${item.tradable ? "Yes" : "No"}`);

  const hasFrameStats =
    typeof item.health === "number" ||
    typeof item.shield === "number" ||
    typeof item.armor === "number" ||
    typeof item.power === "number";

  if (hasFrameStats) {
    lines.push("", "## Stats");
    if (typeof item.health === "number") lines.push(`- **Health:** ${item.health}`);
    if (typeof item.shield === "number") lines.push(`- **Shield:** ${item.shield}`);
    if (typeof item.armor === "number") lines.push(`- **Armor:** ${item.armor}`);
    if (typeof item.power === "number") lines.push(`- **Energy:** ${item.power}`);
  }

  if (typeof item.damage === "number") {
    lines.push("", "## Damage", `- **Total:** ${item.damage}`);
  }

  if (item.drops?.length) {
    lines.push("", "## Drop locations");
    for (const drop of item.drops.slice(0, 15)) {
      lines.push(formatDrop(drop));
    }
    if (item.drops.length > 15) {
      lines.push(`- _…and ${item.drops.length - 15} more_`);
    }
  }

  if (item.components?.length) {
    lines.push("", "## Components & drop locations");
    for (const component of item.components) {
      const count = component.itemCount && component.itemCount > 1 ? ` ×${component.itemCount}` : "";
      lines.push("", `### ${component.name}${count}`);
      if (component.drops?.length) {
        for (const drop of component.drops.slice(0, 8)) {
          lines.push(formatDrop(drop));
        }
        if (component.drops.length > 8) {
          lines.push(`- _…and ${component.drops.length - 8} more_`);
        }
      } else {
        lines.push("- _No drop locations listed_");
      }
    }
    lines.push("", `_Press **Browse Components** for images and full drop lists._`);
  }

  return lines.join("\n");
}

export function componentMarkdown(component: ItemComponent): string {
  const count = component.itemCount && component.itemCount > 1 ? ` ×${component.itemCount}` : "";
  const lines: string[] = [`# ${component.name}${count}`];

  if (component.description) {
    lines.push("", component.description.trim());
  } else {
    lines.push("", "_No description available._");
  }

  if (component.drops?.length) {
    lines.push("", "## Drop locations");
    for (const drop of component.drops.slice(0, 20)) {
      lines.push(formatDrop(drop));
    }
    if (component.drops.length > 20) {
      lines.push(`- _…and ${component.drops.length - 20} more_`);
    }
  }

  return lines.join("\n");
}

export function wikiUrlForItem(item: WarframeItem): string {
  if (item.wikiaUrl) {
    return item.wikiaUrl;
  }

  const slug = encodeURIComponent(item.name.replace(/ /g, "_"));
  return `https://wiki.warframe.com/w/${slug}`;
}

export const FISSURE_TIER_ORDER = ["Lith", "Meso", "Neo", "Axi", "Requiem", "Omnia"];
