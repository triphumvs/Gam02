import type {
  QuestionCategoryId,
  QuestionDifficulty,
  VisualMotifId,
  VisualSceneTheme,
} from '../../types';
import type { WorldPlaceKey } from './worldPlaces';

/**
 * Compact tuple for a single curated real-world entity in a CategoryAtlas:
 * [key, name, trait, groupIndex (0..4), emoji, placeKey, siteLabel, metricLabel, metricValue, metricUnit, year, yearVerb, motif, diff]
 */
export type EntityTuple = readonly [
  key: string,
  name: string,
  trait: string,
  groupIndex: 0 | 1 | 2 | 3 | 4,
  emoji: string,
  placeKey: WorldPlaceKey,
  siteLabel: string,
  metricLabel: string,
  metricValue: number,
  metricUnit: string,
  year: number,
  yearVerb: string,
  motif: VisualMotifId,
  diff: QuestionDifficulty,
];

/**
 * Compact tuple for an additional category-specific world map landmark:
 * [key, prompt, placeKey, placeName, explanation, diff]
 */
export type MapSpotTuple = readonly [
  key: string,
  prompt: string,
  placeKey: WorldPlaceKey,
  placeName: string,
  explanation: string,
  diff: QuestionDifficulty,
];

export interface CategoryAtlasDef {
  category: QuestionCategoryId;
  categoryLabel: string;
  theme: VisualSceneTheme;
  /** 5 strictly disjoint groups inside this category */
  groups: readonly [string, string, string, string, string];
  /** 5 distinct 3-color studio palettes (one per group) */
  groupPalettes: readonly [
    [string, string, string],
    [string, string, string],
    [string, string, string],
    [string, string, string],
    [string, string, string],
  ];
  /** 35 curated real-world entities (7 per group) */
  entities: readonly EntityTuple[];
  /** Extra category-specific global landmarks for Map Pin trivia */
  extraMaps: readonly MapSpotTuple[];
}
