export enum TerrainType {
  Grass = 0,
  Forest = 1,
  Water = 2,
  Road = 3,
}

export const TERRAIN_WALKABLE: Record<TerrainType, boolean> = {
  [TerrainType.Grass]: true,
  [TerrainType.Forest]: false,
  [TerrainType.Water]: false,
  [TerrainType.Road]: true,
};

// Hex colors for procedural rendering
export const TERRAIN_COLOR: Record<TerrainType, number> = {
  [TerrainType.Grass]: 0x4a7c59,
  [TerrainType.Forest]: 0x2d5a27,
  [TerrainType.Water]: 0x1a6b8a,
  [TerrainType.Road]: 0x8a7c5a,
};
