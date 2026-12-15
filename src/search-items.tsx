import { Action, ActionPanel, Detail, Icon, List } from "@raycast/api";
import { useFetch } from "@raycast/utils";
import { useState } from "react";
import { itemSearchUrl } from "./lib/api";
import { componentMarkdown, itemOverviewMarkdown, wikiUrlForItem } from "./lib/format";
import { cdnImageUrl, itemImageSource } from "./lib/images";
import type { WarframeItem } from "./types";

function ComponentsBrowser({ item }: { item: WarframeItem }) {
  const wikiUrl = wikiUrlForItem(item);
  const components = item.components ?? [];

  return (
    <List isShowingDetail navigationTitle={`${item.name} Components`} searchBarPlaceholder="Filter components…">
      {components.length === 0 ? (
        <List.EmptyView icon={Icon.Box} title="No components" description="This item has no listed components." />
      ) : (
        <List.Section title="Components" subtitle={`${components.length}`}>
          {components.map((component, index) => {
            const componentImage = cdnImageUrl(component.imageName);
            const countLabel = component.itemCount && component.itemCount > 1 ? `×${component.itemCount}` : undefined;

            return (
              <List.Item
                key={component.uniqueName || `${component.name}-${index}`}
                id={component.uniqueName || `component-${index}`}
                title={component.name}
                subtitle={countLabel}
                icon={itemImageSource(component, Icon.Box)}
                accessories={
                  component.drops?.[0]?.location
                    ? [{ text: component.drops[0].location, tooltip: "Primary drop location" }]
                    : undefined
                }
                detail={
                  <List.Item.Detail
                    markdown={componentMarkdown(component)}
                    metadata={
                      <List.Item.Detail.Metadata>
                        {componentImage ? (
                          <List.Item.Detail.Metadata.Label
                            title="Image"
                            icon={{ source: componentImage }}
                            text={component.name}
                          />
                        ) : null}
                        {countLabel ? <List.Item.Detail.Metadata.Label title="Required" text={countLabel} /> : null}
                        {component.drops?.length ? (
                          <List.Item.Detail.Metadata.Label title="Drop sources" text={String(component.drops.length)} />
                        ) : (
                          <List.Item.Detail.Metadata.Label title="Drop sources" text="None listed" />
                        )}
                        {component.drops?.slice(0, 5).map((drop, dropIndex) => (
                          <List.Item.Detail.Metadata.Label
                            key={`${drop.location}-${dropIndex}`}
                            title={dropIndex === 0 ? "Locations" : " "}
                            text={`${drop.location || "Unknown"}${
                              typeof drop.chance === "number"
                                ? ` (${(drop.chance * (drop.chance <= 1 ? 100 : 1)).toFixed(1)}%)`
                                : ""
                            }`}
                          />
                        ))}
                      </List.Item.Detail.Metadata>
                    }
                  />
                }
                actions={
                  <ActionPanel>
                    <Action.CopyToClipboard title="Copy Component Name" content={component.name} />
                    {component.drops?.length ? (
                      <Action.CopyToClipboard
                        title="Copy Drop Locations"
                        content={component.drops
                          .map((drop) => drop.location)
                          .filter(Boolean)
                          .join("\n")}
                      />
                    ) : null}
                    {componentImage ? <Action.OpenInBrowser title="Open Component Image" url={componentImage} /> : null}
                    <Action.OpenInBrowser title="Open Wiki" url={wikiUrl} />
                    <Action.CopyToClipboard title="Copy Item Name" content={item.name} />
                  </ActionPanel>
                }
              />
            );
          })}
        </List.Section>
      )}
    </List>
  );
}

function ItemDetail({ item }: { item: WarframeItem }) {
  const wikiUrl = wikiUrlForItem(item);
  const imageUrl = cdnImageUrl(item.imageName);
  const hasComponents = (item.components?.length ?? 0) > 0;

  return (
    <Detail
      navigationTitle={item.name}
      markdown={itemOverviewMarkdown(item)}
      metadata={
        <Detail.Metadata>
          {imageUrl ? <Detail.Metadata.Label title="Image" icon={{ source: imageUrl }} text={item.name} /> : null}
          {item.category ? <Detail.Metadata.Label title="Category" text={item.category} /> : null}
          {item.type ? <Detail.Metadata.Label title="Type" text={item.type} /> : null}
          {typeof item.masteryReq === "number" ? (
            <Detail.Metadata.Label title="Mastery" text={String(item.masteryReq)} />
          ) : null}
          {typeof item.tradable === "boolean" ? (
            <Detail.Metadata.Label title="Tradable" text={item.tradable ? "Yes" : "No"} />
          ) : null}
          {typeof item.health === "number" ? <Detail.Metadata.Label title="Health" text={String(item.health)} /> : null}
          {typeof item.shield === "number" ? <Detail.Metadata.Label title="Shield" text={String(item.shield)} /> : null}
          {typeof item.armor === "number" ? <Detail.Metadata.Label title="Armor" text={String(item.armor)} /> : null}
          {typeof item.power === "number" ? <Detail.Metadata.Label title="Energy" text={String(item.power)} /> : null}
          {typeof item.damage === "number" ? <Detail.Metadata.Label title="Damage" text={String(item.damage)} /> : null}
          {hasComponents ? <Detail.Metadata.Label title="Components" text={String(item.components!.length)} /> : null}
          <Detail.Metadata.Label
            title="Drop sources"
            text={String(
              (item.drops?.length ?? 0) +
                (item.components?.reduce((total, component) => total + (component.drops?.length ?? 0), 0) ?? 0),
            )}
          />
          <Detail.Metadata.Separator />
          <Detail.Metadata.Link title="Wiki" target={wikiUrl} text="Open on Wiki" />
        </Detail.Metadata>
      }
      actions={
        <ActionPanel>
          {hasComponents ? (
            <Action.Push title="Browse Components" icon={Icon.Box} target={<ComponentsBrowser item={item} />} />
          ) : null}
          <Action.OpenInBrowser title="Open Wiki" url={wikiUrl} />
          <Action.CopyToClipboard title="Copy Name" content={item.name} />
          <Action.CopyToClipboard title="Copy Unique Name" content={item.uniqueName} />
          {imageUrl ? <Action.OpenInBrowser title="Open Image" url={imageUrl} /> : null}
        </ActionPanel>
      }
    />
  );
}

export default function Command() {
  const [searchText, setSearchText] = useState("");
  const query = searchText.trim();
  const { isLoading, data, error } = useFetch<WarframeItem[]>(itemSearchUrl(query || "_"), {
    execute: query.length >= 2,
    keepPreviousData: true,
    parseResponse: async (response) => {
      if (!response.ok) {
        throw new Error(`Failed to search items (${response.status})`);
      }
      return (await response.json()) as WarframeItem[];
    },
  });

  const items = query.length >= 2 ? (data ?? []) : [];

  return (
    <List
      isLoading={isLoading && query.length >= 2}
      searchBarPlaceholder="Search Warframes, weapons, mods…"
      onSearchTextChange={setSearchText}
      throttle
      filtering={false}
    >
      {error ? (
        <List.EmptyView icon={Icon.Warning} title="Couldn't load items" description={error.message} />
      ) : query.length < 2 ? (
        <List.EmptyView
          icon={Icon.MagnifyingGlass}
          title="Search the Warframe database"
          description="Type at least 2 characters to search items."
        />
      ) : items.length === 0 && !isLoading ? (
        <List.EmptyView
          icon={Icon.MagnifyingGlass}
          title="No items found"
          description={`Nothing matched “${query}”.`}
        />
      ) : (
        items.map((item) => {
          const imageUrl = cdnImageUrl(item.imageName);

          return (
            <List.Item
              key={item.uniqueName}
              title={item.name}
              subtitle={[item.category, item.type].filter(Boolean).join(" · ")}
              icon={itemImageSource(item)}
              accessories={[
                ...(typeof item.masteryReq === "number" ? [{ text: `MR ${item.masteryReq}` }] : []),
                ...(item.tradable ? [{ tag: { value: "Tradable", color: "#4EA8DE" } }] : []),
              ]}
              actions={
                <ActionPanel>
                  <Action.Push title="Show Details" icon={Icon.Eye} target={<ItemDetail item={item} />} />
                  <Action.OpenInBrowser title="Open Wiki" url={wikiUrlForItem(item)} />
                  <Action.CopyToClipboard title="Copy Name" content={item.name} />
                  {imageUrl ? <Action.OpenInBrowser title="Open Image" url={imageUrl} /> : null}
                </ActionPanel>
              }
            />
          );
        })
      )}
    </List>
  );
}
