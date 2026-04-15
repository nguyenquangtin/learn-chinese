export interface CharacterData {
  char: string;
  pinyin: string;
  han_viet: string;
  meaning_en: string;
  meaning_vi: string;
  hsk_level: number;
  frequency_rank: number;
  radical: { char: string; meaning: string };
  components: { char: string; type: string }[];
  decomposition: string;
  related: { char: string; relationship: string }[];
  is_radical: boolean;
}

export interface RadicalData {
  char: string;
  pinyin: string;
  han_viet: string;
  meaning_en: string;
  stroke_count: number;
  kangxi_number: number;
}

export type EdgeType = 'component-of' | 'shared-radical' | 'semantic-group';

export interface CharacterEdge {
  source: string;
  target: string;
  type: EdgeType;
}
