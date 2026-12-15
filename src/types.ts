export type Platform = "pc" | "ps4" | "xb1" | "swi";

export interface ItemDrop {
  location?: string;
  type?: string;
  chance?: number;
  rarity?: string;
}

export interface ItemComponent {
  uniqueName?: string;
  name: string;
  description?: string;
  imageName?: string;
  itemCount?: number;
  drops?: ItemDrop[];
}

export interface WarframeItem {
  uniqueName: string;
  name: string;
  description?: string;
  type?: string;
  category?: string;
  tradable?: boolean;
  masteryReq?: number;
  health?: number;
  shield?: number;
  armor?: number;
  power?: number;
  damage?: number;
  wikiaUrl?: string;
  imageName?: string;
  components?: ItemComponent[];
  drops?: ItemDrop[];
}

export interface Fissure {
  id: string;
  node: string;
  missionType: string;
  enemy: string;
  tier: string;
  tierNum: number;
  expiry: string;
  isStorm: boolean;
  isHard: boolean;
}

export interface SortieVariant {
  missionType: string;
  modifier: string;
  modifierDescription?: string;
  node: string;
}

export interface Sortie {
  id: string;
  boss: string;
  faction: string;
  expiry: string;
  rewardPool?: string;
  variants: SortieVariant[];
}

export interface ArchonMission {
  node: string;
  type: string;
}

export interface ArchonHunt {
  id: string;
  boss: string;
  faction: string;
  expiry: string;
  rewardPool?: string;
  missions: ArchonMission[];
}

export interface InvasionRewardItem {
  type?: string;
  key?: string;
  count?: number;
}

export interface InvasionSide {
  faction: string;
  reward?: {
    countedItems?: InvasionRewardItem[];
    items?: string[];
    credits?: number;
    thumbnail?: string;
  };
}

export interface Invasion {
  id: string;
  node: string;
  desc: string;
  attacker: InvasionSide;
  defender: InvasionSide;
  completion: number;
  completed: boolean;
  vsInfestation?: boolean;
}

export interface OpenWorldCycle {
  id: string;
  expiry: string;
  state: string;
  timeLeft?: string;
  isDay?: boolean;
  isWarm?: boolean;
}
