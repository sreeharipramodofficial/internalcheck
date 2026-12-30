export interface WorldMapInfo {
  id: string;
  label: string;
  src: string;
  accent: string;
}

export const WORLD_MAPS: WorldMapInfo[] = [
  { id: 'map-01', label: 'Emerald Forest', src: '/assets/maps/map_01.png', accent: '#5db868' },
  { id: 'map-02', label: 'Town Square', src: '/assets/maps/map_02.png', accent: '#75b5e8' },
  { id: 'map-03', label: 'Mountain Gate', src: '/assets/maps/map_03.png', accent: '#7ea2c2' },
  { id: 'map-04', label: 'Sunlit Canyon', src: '/assets/maps/map_04.png', accent: '#e3a166' },
  { id: 'map-05', label: 'Frost Cavern', src: '/assets/maps/map_05.png', accent: '#9ed2f5' },
  { id: 'map-06', label: 'Tropical Island', src: '/assets/maps/map_06.png', accent: '#4ec5d9' },
  { id: 'map-07', label: 'Misty Marsh', src: '/assets/maps/map_07.png', accent: '#64a38f' },
  { id: 'map-08', label: 'Autumn Grove', src: '/assets/maps/map_08.png', accent: '#e6974e' },
  { id: 'map-09', label: 'Ruins Courtyard', src: '/assets/maps/map_09.png', accent: '#6dc0d6' },
  { id: 'map-10', label: 'Moonlit Manor', src: '/assets/maps/map_10.png', accent: '#6f8fd6' },
  { id: 'map-11', label: 'Cliffside Falls', src: '/assets/maps/map_11.png', accent: '#58b4e3' },
  { id: 'map-12', label: 'Volcano Ridge', src: '/assets/maps/map_12.png', accent: '#f07848' },
  { id: 'map-13', label: 'Lighthouse Coast', src: '/assets/maps/map_13.png', accent: '#5ea8eb' },
  { id: 'map-14', label: 'Flower Meadow', src: '/assets/maps/map_14.png', accent: '#82c76b' },
  { id: 'map-15', label: 'Garden Hedge Maze', src: '/assets/maps/map_15.png', accent: '#63b86b' },
  { id: 'map-16', label: 'Snowy Pass', src: '/assets/maps/map_16.png', accent: '#a8d6f7' },
  { id: 'map-17', label: 'Twin Cascades', src: '/assets/maps/map_17.png', accent: '#52b4ea' },
  { id: 'map-18', label: 'Crystal Mines', src: '/assets/maps/map_18.png', accent: '#a27df7' },
  { id: 'map-19', label: 'Market Farmstead', src: '/assets/maps/map_19.png', accent: '#d9a45b' },
  { id: 'map-20', label: 'Sky Citadel', src: '/assets/maps/map_20.png', accent: '#88bdf2' },
];

const TOPIC_MAP_BY_ID: Record<string, string> = {
  'ic-lvl-1-intro': 'map-02',              // Town Square (banking houses & fountain)
  'ic-lvl-2-principles': 'map-01',         // Emerald Forest
  'ic-lvl-3-advantages': 'map-14',         // Flower Meadow
  'ic-lvl-4-cash-receipts': 'map-08',      // Autumn Grove
  'ic-lvl-5-cash-sales': 'map-19',         // Market Farmstead
  'ic-lvl-5-counter-sales': 'map-19',      // Market Farmstead (legacy alias)
  'ic-lvl-6-channels': 'map-13',           // Lighthouse Coast
  'ic-lvl-6-agents-online': 'map-13',      // Lighthouse Coast (legacy alias)
  'ic-lvl-7-cash-payments': 'map-09',      // Ruins Courtyard
  'ic-lvl-8-petty-cash': 'map-06',         // Tropical Island
  'ic-lvl-9-wages': 'map-03',              // Mountain Gate
  'ic-lvl-10-purchases': 'map-11',         // Cliffside Falls
  'ic-lvl-11-credit-sales': 'map-04',      // Sunlit Canyon
  'ic-lvl-12-stores-auditor': 'map-20',    // Sky Citadel
  'ic-lvl-13-planning': 'map-15',          // Garden Hedge Maze
  'ic-lvl-14-postal-online': 'map-07',     // Misty Marsh
  'ic-lvl-15-wage-records': 'map-10',      // Moonlit Manor
  'ic-lvl-16-purchase-returns': 'map-12',  // Volcano Ridge
  'ic-lvl-17-sales-returns': 'map-05',     // Frost Cavern
  'ic-lvl-18-stores-receipt-issue': 'map-16', // Snowy Pass
  'ic-lvl-19-stores-records': 'map-17',    // Twin Cascades
  'ic-lvl-20-auditor-position': 'map-18',  // Crystal Mines
};

export function getMapForTopic(topicId: string, levelNumber?: number): WorldMapInfo {
  const mappedId = TOPIC_MAP_BY_ID[topicId];
  if (mappedId) {
    const found = WORLD_MAPS.find((m) => m.id === mappedId);
    if (found) return found;
  }
  const idx = Math.max(0, (levelNumber ?? 1) - 1) % WORLD_MAPS.length;
  return WORLD_MAPS[idx];
}
