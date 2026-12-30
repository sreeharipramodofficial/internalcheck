export const GRID_COLS = 40;
export const GRID_ROWS = 28;
export const TILE_SIZE = 48;
export const EXTENDED_WORLD_WIDTH = GRID_COLS * TILE_SIZE; // 1920
export const EXTENDED_WORLD_HEIGHT = GRID_ROWS * TILE_SIZE; // 1344

export type TileKind =
  | 'path'
  | 'plaza'
  | 'bridge'
  | 'stairs'
  | 'dock'
  | 'tree'
  | 'water'
  | 'waterfall'
  | 'lava'
  | 'stone'
  | 'building'
  | 'fountain'
  | 'hedge'
  | 'cactus'
  | 'crystal'
  | 'fence'
  | 'crop'
  | 'void';

export type BiomeStyle =
  | 'forest'
  | 'town'
  | 'mountain'
  | 'canyon'
  | 'frost'
  | 'island'
  | 'marsh'
  | 'autumn'
  | 'ruins'
  | 'manor'
  | 'falls'
  | 'volcano'
  | 'coast'
  | 'meadow'
  | 'maze'
  | 'snowpass'
  | 'cascades'
  | 'mines'
  | 'farm'
  | 'sky';

export interface WorldMapDefinition {
  id: string;
  biome: BiomeStyle;
  grid: TileKind[][];
}

const CHAR_TO_TILE: Record<string, TileKind> = {
  '.': 'path',
  ',': 'plaza',
  '=': 'bridge',
  '^': 'stairs',
  d: 'dock',
  T: 'tree',
  '~': 'water',
  W: 'waterfall',
  L: 'lava',
  '#': 'stone',
  H: 'building',
  F: 'fountain',
  G: 'hedge',
  C: 'cactus',
  '*': 'crystal',
  f: 'fence',
  c: 'crop',
  V: 'void',
};

export function isTileWalkable(kind: TileKind): boolean {
  return (
    kind === 'path' ||
    kind === 'plaza' ||
    kind === 'bridge' ||
    kind === 'stairs' ||
    kind === 'dock'
  );
}

function parseGrid(rows: string[]): TileKind[][] {
  const result: TileKind[][] = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    const raw = rows[r] ?? '';
    const row: TileKind[] = [];
    for (let c = 0; c < GRID_COLS; c++) {
      const ch = raw[c] ?? '#';
      row.push(CHAR_TO_TILE[ch] ?? 'stone');
    }
    result.push(row);
  }
  return result;
}

// Each map is 40 columns x 28 rows, extending the 20 reference biomes into
// full explorable RPG worlds with connected paths, bridges, stairs, and solid obstacles.
const RAW_MAPS: Record<string, { biome: BiomeStyle; rows: string[] }> = {
  // 1. Emerald Forest — winding dirt paths, big ancient trees, wooden bridges, pond & clearing
  'map-01': {
    biome: 'forest',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TT#TTTTT...TTTTTTTTTTTTT...TTTTTTTTTTT#T',
      'TTTTTT.....TTTTT~~~TTTT.....TTTTT##TTTTT',
      'TTTTT...,,..TTT~~~~~TTT..,,,..TTTTTTTTTT',
      'TTTT...,,,,..T~~~~~~~T..,,,,...TTTTTTTTT',
      'TTT....,,,,...~~~=~~~...,,,,....TTTTTTTT',
      'TTT..T..==..TTTT===TTTT..==..T..TTTTTTTT',
      'TTT..T......TTTT...TTTT......T..TTT~~~TT',
      'TTTT....TT......,,,......TT.....TT~~~~~T',
      'TTTTT..TTTT....,,,,,....TTTT...TTT~~~~~T',
      'TTTTT..TTTT...,,,,,,,...TTTT..TTTTT~~~TT',
      'TTTT...TTT....,,,,,,,....TTT....TTT...TT',
      'TTT....TT..#..,,,,,,,..#..TT.....==...TT',
      'TTT..........,,,,,,,,,...............TTT',
      'TTT..,,,,...,,,,,,,,,,,...,,,,......TTTT',
      'TTT..,,,,....,,,,,,,,,....,,,,...TTTTTTT',
      'TTTT..==..TT..,,,,,,,..TT..==...TTTTTTTT',
      'TTTT......TT...,,,,,...TT......TTTTTTTTT',
      'TTTTT....TTTT...,,,...TTTT....TTT###TTTT',
      'TTTTTT..TTTTT.........TTTTT..TTTT###TTTT',
      'TTTTT...TTT~~~..,,,..~~~TTT...TTTTTTTTTT',
      'TTTT....TT~~~~~..^..~~~~~TT....TTTTTTTTT',
      'TTTT..#..T~~~~~.....~~~~~T..#...TTTTTTTT',
      'TTTTT.....~~~~.......~~~~......TTTTTTTTT',
      'TTTTTT......,,,.....,,,.......TTTTTTTTTT',
      'TTTTTTT....,,,,,...,,,,,.....TTTTTTTTTTT',
      'TTTTTTTTT..................TTTTTTTTTTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
  },

  // 2. Town Square — cross-shaped paved plaza, central fountain, 4 houses, hedges & trees
  'map-02': {
    biome: 'town',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TTGGGGGG....TTTTTTTTTTTT....GGGGGGGGTTTT',
      'TTGHHHHG....GGGGGGGGGGGG....GHHHHHHGTTTT',
      'TTGHHHHG....................GHHHHHHGTTTT',
      'TTGHHHHG...,,,,,,,,,,,,,,...GHHHHHHGTTTT',
      'TTGGGGGG...,,,,,,,,,,,,,,...GGGGGGGGTTTT',
      'TTT........,,,........,,,............TTT',
      'TTT..,,,,..,,,..TTTT..,,,..,,,,.....TTTT',
      'TT...,,,,..,,,..TTTT..,,,..,,,,..TT..TTT',
      'TT...,,,,..,,,........,,,..,,,,..TT..TTT',
      'TT.........,,,,,,,,,,,,,,............TTT',
      'TTTTT......,,,,,,,,,,,,,,......TTTTTTTTT',
      'TTGGGGGG...,,,,,FFFF,,,,,...GGGGGGGGTTTT',
      'TTGHHHHG...,,,,,FFFF,,,,,...GHHHHHHGTTTT',
      'TTGHHHHG...,,,,,FFFF,,,,,...GHHHHHHGTTTT',
      'TTGHHHHG...,,,,,,,,,,,,,,...GHHHHHHGTTTT',
      'TTGGGGGG...,,,,,,,,,,,,,,...GGGGGGGGTTTT',
      'TTT........,,,........,,,............TTT',
      'TTT..,,,,..,,,..GGGG..,,,..,,,,.....TTTT',
      'TT...,,,,..,,,..GGGG..,,,..,,,,..TT..TTT',
      'TT...,,,,..,,,........,,,..,,,,..TT..TTT',
      'TT.........,,,,,,,,,,,,,,............TTT',
      'TTGGGGGG...,,,,,,,,,,,,,,...GGGGGGGGTTTT',
      'TTGHHHHG....................GHHHHHHGTTTT',
      'TTGHHHHG....GGGGGGGGGGGG....GHHHHHHGTTTT',
      'TTGGGGGG....TTTTTTTTTTTT....GGGGGGGGTTTT',
      'TTTTTTTT................................',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
  },

  // 3. Mountain Gate — central stone path + stairs to mountain cave, wooden bridge over river, pines
  'map-03': {
    biome: 'mountain',
    rows: [
      '########################################',
      '#####TTTT#######HHHHHH#######TTTT#######',
      '####TTTTTT######HHHHHH######TTTTTT######',
      '###TTT##TTT.....^^^^^^.....TTT##TTT#####',
      '##TTTT##TTT....,,,,,,,,....TTT##TTTT####',
      '##TTT....TT....,,,,,,,,....TT....TTT####',
      '##TT..##..T....,,,..,,,....T..##..TT####',
      '##T..####......,,,..,,,.......####.T####',
      '##T..####..,,,....^^....,,,...####.T####',
      '##TT..##...,,,...,,,,...,,,....##..T####',
      '###T.......,,,...,,,,...,,,........T####',
      '###==..TT........,,,,........TT..==#####',
      '~~~==~~~~~~..TTT.^^^^.TTT..~~~~~~==~~~~~',
      '~~~==~~~~~~..TTT.====.TTT..~~~~~~==~~~~~',
      '~~~~~~~~~~~......====......~~~~~~~~~~~~~',
      '###==..TT....,,,.====.,,,....TT..==#####',
      '##TTT......,,,,,......,,,,,......TTT####',
      '##TT..###..,,,,,..^^..,,,,,..###..TT####',
      '##T..####..,,,...,,,,...,,,..####..T####',
      '##T..####..,,,...,,,,...,,,..####..T####',
      '##TT..##.........,,,,.........##..TT####',
      '###T.......TTT...,,,,...TTT.......TT####',
      '###TT....TTTTT...,,,,...TTTTT....TTT####',
      '####TTT..TTTT....^^^^....TTTT..TTTT#####',
      '#####TTTTTT.....,,,,,,.....TTTTTTT######',
      '######TTTT......,,,,,,......TTTTT#######',
      '#######..........................#######',
      '########################################',
    ],
  },

  // 4. Sunlit Canyon — winding sandy canyon path between red rock mesas, cacti & oasis pond
  'map-04': {
    biome: 'canyon',
    rows: [
      '########################################',
      '###CCCCCC##################CCCCCC#######',
      '##C......##################......C######',
      '##...,,...#####......#####...,,...######',
      '##..,,,,...###...,,...###...,,,,..######',
      '##..,,,,....#...,,,,...#....,,,,..C#####',
      '###..,,,..C.....,,,,.....C..,,,...######',
      '####..,,,,,,,..,,,,,,..,,,,,,,...#######',
      '#####..,,,,,,..,,,,,,..,,,,,,..#########',
      '###C....,,,......^^......,,,.....C######',
      '##...###.......,,,,,,.......###...######',
      '##..#####..C...,,,,,,...C..#####..######',
      '##..#####......,,,,,,......#####..C#####',
      '##...###...,,,........,,,...###....#####',
      '###.......,,,,..~~~~..,,,,........######',
      '####..C...,,,,.~~~~~~.,,,,...C...#######',
      '#####.....,,,..~~~~~~..,,,......########',
      '######....,,,...~~~~...,,,....##########',
      '####C.....,,,..........,,,.....C########',
      '###...##..,,,,,,,..,,,,,,,..##...#######',
      '##...###..,,,,,,,..,,,,,,,..###...######',
      '##..####....,,,......,,,....####..######',
      '##...##..C..,,,..^^..,,,..C..##...######',
      '###.........,,,.####.,,,..........######',
      '####..C....,,,,.####.,,,,....C...#######',
      '#####......,,,,......,,,,.......########',
      '######........................##########',
      '########################################',
    ],
  },

  // 5. Frost Cavern — snow paths, ice cave at top, frozen ponds, snow pines & icy cliffs
  'map-05': {
    biome: 'frost',
    rows: [
      '########################################',
      '####TTTTT#######HHHHHH#######TTTTT######',
      '###TTTTTTT######HHHHHH######TTTTTTT#####',
      '##TTT###TTT.....^^^^^^.....TTT###TTT####',
      '##TT..#..TT....,,,,,,,,....TT..#..TT####',
      '##T.......T....,,,,,,,,....T.......T####',
      '##T..,,,.......,,,..,,,.......,,,..T####',
      '##T..,,,..TTT..,,,..,,,..TTT..,,,..T####',
      '##TT..,,,,,,......^^......,,,,,,..TT####',
      '###T..,,,,,,.....,,,,.....,,,,,,..T#####',
      '###TT....,,,.....,,,,.....,,,....TT#####',
      '####TT.......TT..,,,,..TT.......TT######',
      '##~~~~~..TT..TT..====..TT..TT..~~~~~####',
      '#~~~~~~~.....TT..====..TT.....~~~~~~~###',
      '#~~~~~~~..#......====......#..~~~~~~~###',
      '##~~~~~..###..,,,====,,,..###..~~~~~####',
      '###TT....###..,,,....,,,..###....TT#####',
      '##TT..T.......,,,.^^.,,,.......T..TT####',
      '##T..TTT..,,,....,,,,....,,,..TTT..T####',
      '##T..TTT..,,,....,,,,....,,,..TTT..T####',
      '##TT..#...,,,....,,,,....,,,...#..TT####',
      '###T..........TT.,,,,.TT..........T#####',
      '###TT...TTT..TTT.^^^^.TTT..TTT...TT#####',
      '####TT..TTT......,,,,......TTT..TT######',
      '#####TTTTT......,,,,,,......TTTTT#######',
      '######TTT.......,,,,,,.......TTT########',
      '#######.........................########',
      '########################################',
    ],
  },

  // 6. Tropical Island — sandy beaches, wooden docks & bridges across turquoise sea, palm trees & cabin
  'map-06': {
    biome: 'island',
    rows: [
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~TTTTT~~~~~~~~~~TT~~~~~~~~~~TTTTT~~~~',
      '~~~TTTTTTT~~~~~~~~TTTT~~~~~~~~TTTTTTT~~~',
      '~~TTTTHHTTT~~~~~~TTTTTT~~~~~~TTTTHHTTT~~',
      '~~TT.HHH.TT~~~~~~TTTTTT~~~~~~TT.HHH.TT~~',
      '~~T..,,,..T======..,,,..=====T..,,,..T~~',
      '~~TT.,,,,.TT~~~~~~,,,,~~~~~~TT.,,,,.TT~~',
      '~~~T..,,,..T~~~~~~,,,,~~~~~~T..,,,..T~~~',
      '~~~~TT..,,,..TT~~~,,,,~~~TT..,,,..TT~~~~',
      '~~~~~T..,,,,..T~~~,,,,~~~T..,,,,..T~~~~~',
      '~~~~~TT..,,,,.....,,,,.....,,,,..TT~~~~~',
      '~~~~~~TT..,,,,,,,,,,,,,,,,,,,,..TT~~~~~~',
      '~~~~~~~T...,,,,,,,,,,,,,,,,,,...T~~~~~~~',
      '~~~~~~~TT..,,,....TTTT....,,,..TT~~~~~~~',
      '~~~~~~~~T..,,,...TTTTTT...,,,..T~~~~~~~~',
      '~~~~~~~~~..,,,....TTTT....,,,..~~~~~~~~~',
      '~~~~~~~~~..,,,.....dd.....,,,..~~~~~~~~~',
      '~~~~~~~~~~..==.....dd.....==..~~~~~~~~~~',
      '~~~~~~~~~~..dd.....dd.....dd..~~~~~~~~~~',
      '~~~~~~~TT...dd....dddd....dd...TT~~~~~~~',
      '~~~~~~TTTT..dd...dddddd...dd..TTTT~~~~~~',
      '~~~~~~TTTT..dddddd,,,,dddddd..TTTT~~~~~~',
      '~~~~~~TTTT...,,,,..dd..,,,,...TTTT~~~~~~',
      '~~~~~~~TT.....,,...dd...,,.....TT~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~dd~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~dddd~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    ],
  },

  // 7. Misty Marsh — wooden boardwalks & bridges crisscrossing swamp water, dead trees & marsh islands
  'map-07': {
    biome: 'marsh',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TT~~~~~~~..TTTTT~~~~~~~~TTTTT..~~~~~~~TT',
      'T~~~~~~~~...TTT~~~~~~~~~~TTT...~~~~~~~~T',
      'T~~~TT~~~..,,,,..======..,,,,..~~~TT~~~T',
      'T~~TTTT~~..,,,,..======..,,,,..~~TTTT~~T',
      'T~~~TT~~~...==............==...~~~TT~~~T',
      'TT~~~~~~~~..==..TTTTTTTT..==..~~~~~~~~TT',
      'TTT~~~~~~~..==..TT~~~~TT..==..~~~~~~~TTT',
      'TT....,,,,..==..T~~~~~~T..==..,,,,....TT',
      'TT....,,,,......T~~~~~~T......,,,,....TT',
      'TTT..======..TT..~~~~~~..TT..======..TTT',
      'TTTT.======..TT....==....TT..======.TTTT',
      'TT~~~..==........======........==..~~~TT',
      'T~~~~..==..,,,,..======..,,,,..==..~~~~T',
      'T~~~~..==..,,,,....==....,,,,..==..~~~~T',
      'T~~TT..==...==...TTTTTT...==...==..TT~~T',
      'T~~TT.......==...T~~~~T...==.......TT~~T',
      'TT~~~~...,,,,,,..T~~~~T..,,,,,,...~~~~TT',
      'TTT~~~...,,,,,,....==....,,,,,,...~~~TTT',
      'TT~~~..T..====..TT.==.TT..====..T..~~~TT',
      'T~~~~..T..====..TT.==.TT..====..T..~~~~T',
      'T~~~.......==.....,,,,.....==.......~~~T',
      'T~~..,,,,..==.....,,,,.....==..,,,,..~~T',
      'TT...,,,,.........,,,,.........,,,,...TT',
      'TTT...==...TTT............TTT...==...TTT',
      'TTTT......TTTTT..,,,,,,..TTTTT......TTTT',
      'TTTTTT...........,,,,,,...........TTTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
  },

  // 8. Autumn Grove — winding golden dirt paths, autumn trees, cabin, wooden fences & pond
  'map-08': {
    biome: 'autumn',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TTT...TTTTTTTTTTTT....TTTTTTTTTTTT...TTT',
      'TT.....TTTT...TTT..HH..TTT...TTTT.....TT',
      'TT..,,,..TT...TT..HHHH..TT...TT..,,,..TT',
      'TT..,,,..ff.......HHHH.......ff..,,,..TT',
      'TTT..,,,....,,,,..,,,,..,,,,....,,,..TTT',
      'TTTT..,,,,..,,,,..,,,,..,,,,..,,,,..TTTT',
      'TTTT...,,,...,,,........,,,...,,,...TTTT',
      'TTT..T..==..TT....TTTT....TT..==..T..TTT',
      'TT..TT......TT...TTTTTT...TT......TT..TT',
      'TT..TTT..,,,,.....TTTT.....,,,,..TTT..TT',
      'TT.......,,,,..ff......ff..,,,,.......TT',
      'TTT..ff..,,,,..............,,,,..ff..TTT',
      'TTTT......,,,,,,,,....,,,,,,,,......TTTT',
      'TTT...TT...,,,,,,,....,,,,,,,...TT...TTT',
      'TT...TTTT...,,,..~~~~~~..,,,...TTTT...TT',
      'TT..TTTTTT..,,,.~~~~~~~~.,,,..TTTTTT..TT',
      'TT...TTTT...,,,.~~~~~~~~.,,,...TTTT...TT',
      'TTT...TT....,,,..~~~~~~..,,,....TT...TTT',
      'TTTT......,,,,............,,,,......TTTT',
      'TTT..ff...,,,,...,,,,,,...,,,,...ff..TTT',
      'TT........,,,....,,,,,,....,,,........TT',
      'TT..TT...,,,..TT...==...TT..,,,...TT..TT',
      'TT..TTT..==..TTT...==...TTT..==..TTT..TT',
      'TTT.........TTTT..,,,,..TTTT.........TTT',
      'TTTTT.....TTTTTT..,,,,..TTTTTT.....TTTTT',
      'TTTTTTT..........................TTTTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
  },

  // 9. Ruins Courtyard — stone staircases, ancient temple at top, twin waterfalls & mossy pillars
  'map-09': {
    biome: 'ruins',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TT#WW#TTTTTTTT###HHHHHH###TTTTTTTT#WW#TT',
      'TT#WW#TTTTTTT####HHHHHH####TTTTTTT#WW#TT',
      'TT#WW#TT.........^^^^^^.........TT#WW#TT',
      'TT#WW#T...#.....,,,,,,,,.....#...T#WW#TT',
      'TT#WW#....#.....,,,,,,,,.....#....#WW#TT',
      'TT~~~~..,,,,....,,,..,,,....,,,,..~~~~TT',
      'TT~~~~..,,,,..#.,,,..,,,.#..,,,,..~~~~TT',
      'TT~~~~...^^.......^^^^.......^^...~~~~TT',
      'TT~~~~..,,,,.....,,,,,,.....,,,,..~~~~TT',
      'TT~~~~..,,,,..#..,,,,,,..#..,,,,..~~~~TT',
      'TT~~~~...==......,,,,,,......==...~~~~TT',
      'TT~~~~...==..TT..........TT..==...~~~~TT',
      'TTT..#.......TT..,,,,,,..TT.......#..TTT',
      'TT....,,,,.......,,,,,,.......,,,,....TT',
      'TT....,,,,..#....,,,,,,....#..,,,,....TT',
      'TT..#..^^...#..,,,....,,,..#...^^..#..TT',
      'TT....,,,,.....,,,.FF.,,,.....,,,,....TT',
      'TT....,,,,.....,,,.FF.,,,.....,,,,....TT',
      'TTT....,,,..#..,,,....,,,..#..,,,....TTT',
      'TTTT...,,,.....,,,,,,,,,,.....,,,...TTTT',
      'TTT..T..^^..T...,,,,,,,,...T..^^..T..TTT',
      'TT..TT..==..TT...,,,,,,...TT..==..TT..TT',
      'TT......==.......^^^^^^.......==......TT',
      'TTT....,,,,.....,,,,,,,,.....,,,,....TTT',
      'TTTT...,,,,.....,,,,,,,,.....,,,,...TTTT',
      'TTTTTT............................TTTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
  },

  // 10. Moonlit Manor — dark night forest, winding path to lit manor, spooky pond
  'map-10': {
    biome: 'manor',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TTTTTT...TTTTTTTTTTT#########TTTTTTTTTTT',
      'TTTTT.....TTTTTTTTTT#HHHHHHH#TTTTTTTTTTT',
      'TTTT..,,,..TTTTTTTTT#HHHHHHH#TTTTTTTTTTT',
      'TTT...,,,...TTTTTTT..,,,,,,,..TTTTTTTTTT',
      'TTT..,,,,....TTTT....,,,,,,,....TTTTTTTT',
      'TTT..,,,,..T..TT.....,,,.,,,.....TTTTTTT',
      'TTTT..,,,..T......ff.,,,.,,,..ff..TTTTTT',
      'TTTT...,,,,,,........,,,,,,,.......TTTTT',
      'TTT....,,,,,,..TTT...,,,,,,,...TTT..TTTT',
      'TT..T...,,,....TTT.....===.....TTT...TTT',
      'TT..TT..,,,..ff........===........T..TTT',
      'TT..TT.......,,,,...,,,,,,,,..ff..T..TTT',
      'TTT.....TT...,,,,...,,,,,,,,......TTTTTT',
      'TTTT...TTTT...,,,.....,,,,....TT...TTTTT',
      'TTTTT..TTTT...,,,.....,,,,...TTTT..TTTTT',
      'TTTT...TTT...,,,,..T..,,,,...TTTT..TTTTT',
      'TTT....TT....,,,,..T...==.....TT....TTTT',
      'TTT..,,,,..ff.,,,......==..~~~~~~...TTTT',
      'TT...,,,,.....,,,..TT..==.~~~~~~~~..TTTT',
      'TT...,,,,..TT.,,,..TT.....~~~~~~~~...TTT',
      'TTT...==...TT..,,,,,,,,...~~~~~~~~...TTT',
      'TTTT..==.......,,,,,,,,....~~~~~~...TTTT',
      'TTTT..,,,..TT...,,,,,,..............TTTT',
      'TTTT..,,,..TTT..,,,,,,..TTT...,,,,..TTTT',
      'TTTTT......TTT..........TTTT..,,,,..TTTT',
      'TTTTTTT...........................,TTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
  },

  // 11. Cliffside Falls — upper plateau pond, central waterfall, wooden stairs & lower cliff path
  'map-11': {
    biome: 'falls',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TT#TTTTTTTTT~~~~~~~~~~~TTTTTTTTTTTTT##TT',
      'TT##TTT....~~~~~~~~~~~~~.....TTTTTT###TT',
      'TTT#T.....,,,..~~~~~..,,,......TTT####TT',
      'TTT....,,,,,,.........,,,,,,....TT###TTT',
      'TT....,,,,,,,...,,,...,,,,,,,....TTTTTTT',
      'TT..T..,,,.....,,,,,.....,,,..T...TTTTTT',
      'TT..T..,,,..##..,,,..##..,,,..T....TTTTT',
      'TTT....,,,..##..^^^..##..,,,.......TTTTT',
      'TTTT#######WW########WW#######..^^..TTTT',
      'TTTT#######WW########WW#######..^^..TTTT',
      'TTTT#######WW########WW#######..,,,..TTT',
      'TTT........WW........WW.........,,,...TT',
      'TT...,,,,..WW..,,,,..WW..,,,,...,,,...TT',
      'TT...,,,,..WW..,,,,..WW..,,,,....==...TT',
      'TT..T.,,,..~~...==...~~...,,,..T.==..TTT',
      'TTT.T..==..~~...==...~~...==..TT.==..TTT',
      'TTT....==..~~..,,,,..~~...==.....,,,..TT',
      'TTTT...==..~~..,,,,..~~...,,,....,,,..TT',
      'TTT...,,,,.~~..,,,,..~~...,,,..T..==..TT',
      'TT....,,,,......^^........,,,..T..==..TT',
      'TT..T..,,,.....,,,,......,,,,.....,,,.TT',
      'TT..TT..,,,,,,..,,,,..,,,,,,..TT..,,,.TT',
      'TTT.TT...,,,,,..,,,,..,,,,,...TT......TT',
      'TTTTT.....,,,..........,,,.....TTTT..TTT',
      'TTTTTT.......,,,,..,,,,.......TTTTTTTTTT',
      'TTTTTTT........................TTTTTTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
  },

  // 12. Volcano Ridge — obsidian rock paths & wooden bridges over molten lava river, volcano peak
  'map-12': {
    biome: 'volcano',
    rows: [
      '########################################',
      '####LLLLLLL########HHHHHHHH########LLLL#',
      '#####LLLLL#########HHHHHHHH#########LL##',
      '######LLL....###...^^^^^^^^...###.......',
      '###.......#..###...,,,,,,,,...###...#..#',
      '##...,,,..#........,,,,,,,,........##..#',
      '##..,,,,....,,,,...,,,..,,,...,,,,.##..#',
      '##..,,,,..#.,,,,...,,,..,,,...,,,,.....#',
      '###..,,,..#..,,,......^^......,,,..##..#',
      '####..,,,,,,,........,,,,........###..##',
      '##LLLLLL==LLLLLL....,,,,,,....LLLLL==LL#',
      '#LLLLLLL==LLLLLLL...,,,,,,...LLLLLL==LL#',
      '#LLLLLLL==LLLLLLL.....==.....LLLLLL==LL#',
      '##LLLL..,,,..LLLL..#..==..#..LLLL..,,,.#',
      '###.....,,,........#..==..#........,,,.#',
      '##...#..,,,,..###....,,,,....###..,,,,.#',
      '##..##..,,,,..###....,,,,....###..,,,,.#',
      '##..##...,,,.......,,,,,,,,.......,,,..#',
      '###.......,,,..#...,,,,,,,,...#...,,,..#',
      '####..##..===..#......^^......#...===..#',
      '###LLLLL..===..LLLL..,,,,..LLLLL..===..#',
      '##LLLLLL..,,,..LLLL..,,,,..LLLLL..,,,..#',
      '##LLLL....,,,........,,,,.........,,,..#',
      '###......,,,,..###..........###..,,,,..#',
      '####..#..,,,,..####..,,,,..####..,,,,..#',
      '#####.##.......####..,,,,..####.......##',
      '######.............................#####',
      '########################################',
    ],
  },

  // 13. Lighthouse Coast — cliffside paths & stairs up to lighthouse, wooden pier into ocean
  'map-13': {
    biome: 'coast',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTT~~~~~~~~~~~~~~~~',
      'TT...TTTTTTTTTTT..HHHH..~~~~~~~~~~~~~~~~',
      'T.....TTTTTTTTT...HHHH...~~~~~~~~~~~~~~~',
      'T..,,,..TTTTTTT...,,,,...~~~~~~~~~~~~~~~',
      'T..,,,...TTTTT....,,,,....~~~~~~~~~~~~~~',
      'TT..,,,....TT..#..,,,,..#..~~~~~~~~~~~~~',
      'TTT..,,,,......#...^^...#..~~~~~~~~~~~~~',
      'TTTT..,,,,...,,,,..,,,.....~~~~~~~~~~~~~',
      'TTT....,,,...,,,,..,,,..##..~~~~~~~~~~~~',
      'TT..T...,,,...,,,.......##..~~~~~~~~~~~~',
      'TT..TT..,,,...,,,..###......~~~~~~~~~~~~',
      'TT..TT...^^........###..,,,..~~~~~~~~~~~',
      'TTT.....,,,,..TT........,,,...~~~~~~~~~~',
      'TTTT...,,,,,..TT..,,,,..,,,...~~~~~~~~~~',
      'TTT....,,,,,......,,,,...==...~~~~~~~~~~',
      'TT..#...,,,...#...,,,,...==...~~~~~~~~~~',
      'TT..##..,,,..###...^^....dd...~~~~~~~~~~',
      'TT..##.......###..,,,,...dd...~~~~~~~~~~',
      'TTT.....,,,,......,,,,...dd...~~~~~~~~~~',
      'TTTT...,,,,,..TT..,,,,...dd...~~~~~~~~~~',
      'TTT....,,,,,..TT...==....dd...~~~~~~~~~~',
      'TT..T...,,,........==...dddd..~~~~~~~~~~',
      'TT..TT..,,,..###..dddddddddd..~~~~~~~~~~',
      'TT..TT.......###..dddddddddd..~~~~~~~~~~',
      'TTT....,,,,,......,,,,..dd....~~~~~~~~~~',
      'TTTT...,,,,,......,,,,..dd....~~~~~~~~~~',
      'TTTTTT........................~~~~~~~~~~',
      'TTTTTTTTTTTTTTTTTTTTTTTT~~~~~~~~~~~~~~~~',
    ],
  },

  // 14. Flower Meadow — sunny winding dirt paths, wooden stairs, flower gardens & pond
  'map-14': {
    biome: 'meadow',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TTT....TTTTTTTTTT......TTTTTTTTTT....TTT',
      'TT......TTTTTTTT........TTTTTTTT......TT',
      'TT..,,,..TTTTT....,,,,....TTTTT..,,,..TT',
      'TT..,,,...TTT....,,,,,,....TTT...,,,..TT',
      'TTT..,,,,........,,,,,,........,,,,..TTT',
      'TTTT..,,,,..TTT...,,,,...TTT..,,,,..TTTT',
      'TTT....,,,..TTT....^^....TTT..,,,....TTT',
      'TT..T..,,,........,,,,........,,,..T..TT',
      'TT..T...,,,,,,,...,,,,...,,,,,,,...T..TT',
      'TT......,,,,,,,...,,,,...,,,,,,,......TT',
      'TTT..ff....,,,............,,,....ff..TTT',
      'TTTT.......,,,..TT....TT..,,,.......TTTT',
      'TTT...,,,,......TT~~~~TT......,,,,...TTT',
      'TT....,,,,..ff...~~~~~~...ff..,,,,....TT',
      'TT..T..,,,.......~~~~~~.......,,,..T..TT',
      'TT..T..,,,...TT...~~~~...TT...,,,..T..TT',
      'TTT....,,,,..TT..........TT..,,,,....TTT',
      'TTTT...,,,,.......,,,,.......,,,,...TTTT',
      'TTT.....,,,..ff...,,,,...ff..,,,.....TTT',
      'TT..TT...,,,,,,,..,,,,..,,,,,,,..TT...TT',
      'TT..TT...,,,,,,,...^^...,,,,,,,..TT...TT',
      'TTT.......,,,.....,,,,.....,,,.......TTT',
      'TTTT..ff..,,,..T..,,,,..T..,,,..ff..TTTT',
      'TTTTT.........TT..,,,,..TT.........TTTTT',
      'TTTTTT......TTTT........TTTT......TTTTTT',
      'TTTTTTT..........................TTTTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
  },

  // 15. Garden Hedge Maze — symmetric green hedge maze with stone cross-paths & central fountain
  'map-15': {
    biome: 'maze',
    rows: [
      'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
      'GG....................................GG',
      'GG.GGGGGG.GGGGGGGG....GGGGGGGG.GGGGGG.GG',
      'GG.G....G.G......G....G......G.G....G.GG',
      'GG.G.GG.G.G.GGGG.G....G.GGGG.G.G.GG.G.GG',
      'GG...GG.....G..G........G..G.....GG...GG',
      'GGGG.GGGGGG.G..G.GGGGGG.G..G.GGGGGG.GGGG',
      'GG...G......G....G....G....G......G...GG',
      'GG.G.G.GGGGGG.GG.G.GG.G.GG.GGGGGG.G.G.GG',
      'GG.G...G......GG...GG...GG......G...G.GG',
      'GG.GGGGG.GGGG.GGGG....GGGG.GGGG.GGGGG.GG',
      'GG.......G................G...........GG',
      'GG.GGGGGG..GGGG..,,,,,,..GGGG..GGGGGG.GG',
      'GG.G.......G.....,,FF,,.....G.......G.GG',
      'GG.G.GGGG..G.....,,FF,,.....G..GGGG.G.GG',
      'GG...G...........,,,,,,...........G...GG',
      'GG.GGGGG.GGGG.GGGG....GGGG.GGGG.GGGGG.GG',
      'GG.G...G......GG...GG...GG......G...G.GG',
      'GG.G.G.GGGGGG.GG.G.GG.G.GG.GGGGGG.G.G.GG',
      'GG...G......G....G....G....G......G...GG',
      'GGGG.GGGGGG.G..G.GGGGGG.G..G.GGGGGG.GGGG',
      'GG...GG.....G..G........G..G.....GG...GG',
      'GG.G.GG.G.G.GGGG.G....G.GGGG.G.G.GG.G.GG',
      'GG.G....G.G......G....G......G.G....G.GG',
      'GG.GGGGGG.GGGGGGGG....GGGGGGGG.GGGGGG.GG',
      'GG....................................GG',
      'GG................,,,,................GG',
      'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
    ],
  },

  // 16. Snowy Pass — mountain snow trail, stairs & wooden bridge over icy river, snow pines
  'map-16': {
    biome: 'snowpass',
    rows: [
      '########################################',
      '###TTTTT######............######TTTTT###',
      '##TTTTTTT#####...,,,,,,...#####TTTTTTT##',
      '##TTT#TTT....#...,,,,,,...#....TTT#TTT##',
      '##TT...TT........,,..,,,.......TT...TT##',
      '##T..,,,...TTT...,,..,,,..TTT...,,,..T##',
      '##T..,,,...TTT.....^^.....TTT...,,,..T##',
      '##TT..,,,,,,......,,,,......,,,,,,..TT##',
      '###T..,,,,,,..##..,,,,..##..,,,,,,..T###',
      '###TT....,,,..##..,,,,..##..,,,....TT###',
      '####TT.......TTT........TTT.......TT####',
      '###~~~~~..TT..TT..====..TT..TT..~~~~~###',
      '##~~~~~~......TT..====..TT......~~~~~~##',
      '##~~~~~~..#.......====.......#..~~~~~~##',
      '###~~~~~..##..,,,.====.,,,..##..~~~~~###',
      '####TT........,,,......,,,........TT####',
      '###TT..TTT....,,,..^^..,,,....TTT..TT###',
      '##TT..TTTTT..,,,,.####.,,,,..TTTTT..TT##',
      '##T...TTTTT..,,,,.####.,,,,..TTTTT...T##',
      '##T..#..,,,...,,,......,,,...,,,..#..T##',
      '##TT.##..,,,......,,,,......,,,..##.TT##',
      '###T......,,,,,,,.====.,,,,,,,......T###',
      '###TT..T...,,,,,,.====.,,,,,,...T..TT###',
      '####TT.TT....,,,..,,,,..,,,....TT.TT####',
      '#####TTTTT.......,,,,,,.......TTTTT#####',
      '######TTTTT......,,,,,,......TTTTT######',
      '#######..........................#######',
      '########################################',
    ],
  },

  // 17. Twin Cascades — lush islands connected by wooden bridges over twin waterfalls & rivers
  'map-17': {
    biome: 'cascades',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TT#WW#TTTTTTT...TTTTTTTT...TTTTTTT#WW#TT',
      'TT#WW#TTTTTT.....TTTTTT.....TTTTTT#WW#TT',
      'TT#WW#TT....,,,,..TTTT..,,,,....TT#WW#TT',
      'TT#WW#T.....,,,,...TT...,,,,.....T#WW#TT',
      'TT~~~~...T...==..........==...T...~~~~TT',
      'TT~~~~..TT...==...,,,,...==...TT..~~~~TT',
      'TT~~~~..TT..,,,,..,,,,..,,,,..TT..~~~~TT',
      'TT~~~~......,,,,...^^...,,,,......~~~~TT',
      'TT~~~~~~.....==...,,,,...==.....~~~~~~TT',
      'TTT~~~~~~~...==...,,,,...==...~~~~~~~TTT',
      'TTTT~~~~~~~..==..........==..~~~~~~~TTTT',
      'TT....,,,,..~~~~..====..~~~~..,,,,....TT',
      'TT....,,,,..~~~~..====..~~~~..,,,,....TT',
      'TT..T..,,,..~~~~..,,,,..~~~~..,,,..T..TT',
      'TT..T..,,,..~~~~..,,,,..~~~~..,,,..T..TT',
      'TTT....,,,..~~~~...^^...~~~~..,,,....TTT',
      'TTTT...==...~~~~..,,,,..~~~~...==...TTTT',
      'TTT....==...~~~~..,,,,..~~~~...==....TTT',
      'TT..T..==..~~~~~..====..~~~~~..==..T..TT',
      'TT..T.....~~~~~~..====..~~~~~~.....T..TT',
      'TTT....,,,..~~~~..,,,,..~~~~..,,,....TTT',
      'TTTT..,,,,..~~~~..,,,,..~~~~..,,,,..TTTT',
      'TTT...,,,,........,,,,........,,,,...TTT',
      'TT.....,,,...TT..........TT...,,,.....TT',
      'TTT.........TTTT..,,,,..TTTT.........TTT',
      'TTTTT.............,,,,.............TTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
  },

  // 18. Crystal Mines — dark cavern rock paths, wooden mine bridges, stairs & glowing crystal clusters
  'map-18': {
    biome: 'mines',
    rows: [
      '########################################',
      '###****#####......####......#####****###',
      '##******###...,,...##...,,...###******##',
      '##**..**##...,,,,......,,,,...##**..**##',
      '##......#....,,,,..**..,,,,....#......##',
      '##..,,,.....,,,...****...,,,.....,,,..##',
      '##..,,,..#..,,,....**....,,,..#..,,,..##',
      '###..,,,.#...^^..........^^...#..,,,.###',
      '####..,,,,,,,....,,,,,,....,,,,,,,..####',
      '###*...,,,,,,....,,,,,,....,,,,,,...*###',
      '##**....,,,...#...,,,,...#...,,,....**##',
      '##**..#.......#...====...#.......#..**##',
      '###..###..,,,.....====.....,,,..###..###',
      '##...###..,,,..*..====..*..,,,..###...##',
      '##..,,,,..,,,.**..,,,,..**.,,,..,,,,..##',
      '##..,,,,...^^..*..,,,,..*..^^...,,,,..##',
      '###..,,,..,,,,....,,,,....,,,,..,,,..###',
      '####..#...,,,,..#......#..,,,,...#..####',
      '##**.....,,,...###....###...,,,.....**##',
      '##***..#..,,,..###.^^.###..,,,..#..***##',
      '##***..##..,,,,,,,.,,.,,,,,,,..##..***##',
      '###*...##...,,,,,,.,,.,,,,,,...##...*###',
      '###...........,,,......,,,...........###',
      '####..**..#...,,,..**..,,,...#..**..####',
      '#####****.##..,,,,****,,,,..##.****#####',
      '######**..###..,,,,,,,,,,..###..**######',
      '#######..........................#######',
      '########################################',
    ],
  },

  // 19. Market Farmstead — village dirt roads, red-roofed houses, windmill, crop plots & farm pond
  'map-19': {
    biome: 'farm',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TTGGGGGG....TTTTT......TTTTT....GGGGGGTT',
      'TTGHHHHG....TTTT..HHHH..TTTT....GHHHHGTT',
      'TTGHHHHG..........HHHH..........GHHHHGTT',
      'TTGGGGGG...,,,,...,,,,...,,,,...GGGGGGTT',
      'TTT........,,,,...,,,,...,,,,........TTT',
      'TT..cccc...,,,............,,,...cccc..TT',
      'TT..cccc...,,,..ff....ff..,,,...cccc..TT',
      'TT..cccc....,,,,,,....,,,,,,....cccc..TT',
      'TTT..ff.....,,,,,,....,,,,,,.....ff..TTT',
      'TTT.........,,,..........,,,.........TTT',
      'TT...,,,,...,,,...TTTT...,,,...,,,,...TT',
      'TT...,,,,..ff.....TTTT.....ff..,,,,...TT',
      'TTT...,,,.........,,,,.........,,,...TTT',
      'TTTT..,,,,,,,,....,,,,....,,,,,,,,..TTTT',
      'TTT...,,,,,,,,..ff,,,,ff..,,,,,,,,...TTT',
      'TT..cccc..,,,..............,,,..~~~~..TT',
      'TT..cccc..,,,..TT......TT..,,,.~~~~~~.TT',
      'TT..cccc..,,,..TT..==..TT..,,,.~~~~~~.TT',
      'TTT..ff...,,,......==......,,,..~~~~..TT',
      'TTTT......,,,,,,,..==..,,,,,,,.......TTT',
      'TTT...TT..,,,,,,,..==..,,,,,,,..TT...TTT',
      'TT...TTTT..,,,.....^^.....,,,..TTTT...TT',
      'TT...TTTT..,,,....,,,,....,,,..TTTT...TT',
      'TTT.........,,,...,,,,...,,,.........TTT',
      'TTTT..cccc..,,,..........,,,..cccc..TTTT',
      'TTTTT............................TTTTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
  },

  // 20. Sky Citadel — floating sky islands connected by rope bridges & stone stairs to sky temple
  'map-20': {
    biome: 'sky',
    rows: [
      'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV',
      'VVVVVVVVVVVVVVVV..HHHH..VVVVVVVVVVVVVVVV',
      'VVVVVVVVVVVVVVV...HHHH...VVVVVVVVVVVVVVV',
      'VVVVVVVVVVVVVV..T.,,,,.T..VVVVVVVVVVVVVV',
      'VVV..TTTT..VVV..,,,,,,,,..VVV..TTTT..VVV',
      'VV...,,,,...VV...,,,,,,...VV...,,,,...VV',
      'VV..,,,,,,..==....^^^^....==..,,,,,,..VV',
      'VV..,,,,,,..==...,,,,,,...==..,,,,,,..VV',
      'VV...,,,,...VV...,,,,,,...VV...,,,,...VV',
      'VVV..T..T..VVVV...,,,,...VVVV..T..T..VVV',
      'VVVV..==..VVVVVV...==...VVVVVV..==..VVVV',
      'VVVV..==..VVVVVV...==...VVVVVV..==..VVVV',
      'VVV..,,,,..VVVV..,,,,,,..VVVV..,,,,..VVV',
      'VV..,,,,,,..VV...,,,,,,...VV..,,,,,,..VV',
      'VV..,,,,,,..==...,,FF,,...==..,,,,,,..VV',
      'VV...,,,,...==...,,FF,,...==...,,,,...VV',
      'VVV..T..T..VVV...,,,,,,...VVV..T..T..VVV',
      'VVVV..==..VVVVV...^^^^...VVVVV..==..VVVV',
      'VVVV..==..VVVVV...====...VVVVV..==..VVVV',
      'VVV..,,,,..VVVV...====...VVVV..,,,,..VVV',
      'VV..,,,,,,..VV...,,,,,,...VV..,,,,,,..VV',
      'VV..,,,,,,..==...,,,,,,...==..,,,,,,..VV',
      'VV...,,,,...==....,,,,....==...,,,,...VV',
      'VVV..TTTT..VVVV...,,,,...VVVV..TTTT..VVV',
      'VVVVVVVVVVVVVVV..T,,,,T..VVVVVVVVVVVVVVV',
      'VVVVVVVVVVVVVVVV..,,,,..VVVVVVVVVVVVVVVV',
      'VVVVVVVVVVVVVVVVV......VVVVVVVVVVVVVVVVV',
      'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV',
    ],
  },
};

const PARSED_CACHE = new Map<string, WorldMapDefinition>();

export function getWorldMapDefinition(mapId: string): WorldMapDefinition {
  const cached = PARSED_CACHE.get(mapId);
  if (cached) return cached;
  const raw = RAW_MAPS[mapId] ?? RAW_MAPS['map-01'];
  const def: WorldMapDefinition = {
    id: mapId,
    biome: raw.biome,
    grid: parseGrid(raw.rows),
  };
  PARSED_CACHE.set(mapId, def);
  return def;
}

export function pctToWorldPx(xPct: number, yPct: number): { x: number; y: number } {
  return {
    x: (xPct / 100) * EXTENDED_WORLD_WIDTH,
    y: (yPct / 100) * EXTENDED_WORLD_HEIGHT,
  };
}

export function worldPxToPct(x: number, y: number): { x: number; y: number } {
  return {
    x: (x / EXTENDED_WORLD_WIDTH) * 100,
    y: (y / EXTENDED_WORLD_HEIGHT) * 100,
  };
}

/**
 * Checks whether a world pixel coordinate (at the character's feet) is walkable.
 * Samples a small circular/diamond foot hitbox so the character cannot clip into
 * trees, stones, water, lava, buildings, hedges, or cliffs.
 */
export function isWorldPxWalkable(
  grid: TileKind[][],
  wx: number,
  wy: number,
  footRadius = 11
): boolean {
  const offsets: [number, number][] = [
    [0, 0],
    [-footRadius, 0],
    [footRadius, 0],
    [0, -footRadius * 0.75],
    [0, footRadius * 0.75],
    [-footRadius * 0.7, -footRadius * 0.55],
    [footRadius * 0.7, -footRadius * 0.55],
    [-footRadius * 0.7, footRadius * 0.55],
    [footRadius * 0.7, footRadius * 0.55],
  ];

  for (const [ox, oy] of offsets) {
    const px = wx + ox;
    const py = wy + oy;
    if (
      px < TILE_SIZE * 0.4 ||
      px >= EXTENDED_WORLD_WIDTH - TILE_SIZE * 0.4 ||
      py < TILE_SIZE * 0.4 ||
      py >= EXTENDED_WORLD_HEIGHT - TILE_SIZE * 0.4
    ) {
      return false;
    }
    const col = Math.floor(px / TILE_SIZE);
    const row = Math.floor(py / TILE_SIZE);
    const tile = grid[row]?.[col];
    if (!tile || !isTileWalkable(tile)) {
      return false;
    }
  }
  return true;
}

/**
 * Moves the character in world pixels with axis-separated collision + corner sliding.
 * Returns the new (xPct, yPct) and whether movement was blocked on an obstacle.
 */
export function moveWithCollision(
  grid: TileKind[][],
  curXPct: number,
  curYPct: number,
  dxPx: number,
  dyPx: number
): { x: number; y: number; blocked: boolean } {
  const start = pctToWorldPx(curXPct, curYPct);
  let nx = start.x;
  let ny = start.y;
  let blocked = false;

  // Try X axis
  if (dxPx !== 0) {
    if (isWorldPxWalkable(grid, nx + dxPx, ny)) {
      nx += dxPx;
    } else {
      blocked = true;
      // Gentle vertical nudge to help slide smoothly around tile corners
      for (const nudge of [4, -4, 8, -8]) {
        if (isWorldPxWalkable(grid, nx + dxPx, ny + nudge)) {
          nx += dxPx * 0.7;
          ny += nudge * 0.5;
          blocked = false;
          break;
        }
      }
    }
  }

  // Try Y axis
  if (dyPx !== 0) {
    if (isWorldPxWalkable(grid, nx, ny + dyPx)) {
      ny += dyPx;
    } else {
      blocked = true;
      // Gentle horizontal nudge to help slide smoothly around tile corners
      for (const nudge of [4, -4, 8, -8]) {
        if (isWorldPxWalkable(grid, nx + nudge, ny + dyPx)) {
          ny += dyPx * 0.7;
          nx += nudge * 0.5;
          blocked = false;
          break;
        }
      }
    }
  }

  const pct = worldPxToPct(nx, ny);
  return { x: pct.x, y: pct.y, blocked };
}

/**
 * Snaps any (xPct, yPct) coordinate to the center of the nearest walkable path/plaza tile
 * using BFS, ensuring start positions and quest stations are never placed inside obstacles.
 */
export function snapToNearestWalkable(
  grid: TileKind[][],
  xPct: number,
  yPct: number
): { x: number; y: number } {
  const startPx = pctToWorldPx(xPct, yPct);
  if (isWorldPxWalkable(grid, startPx.x, startPx.y)) {
    return { x: xPct, y: yPct };
  }

  const startCol = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(startPx.x / TILE_SIZE)));
  const startRow = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(startPx.y / TILE_SIZE)));

  const visited = new Set<number>();
  const queue: [number, number][] = [[startRow, startCol]];
  visited.add(startRow * GRID_COLS + startCol);

  const dirs: [number, number][] = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    if (isTileWalkable(grid[r][c])) {
      const cx = (c + 0.5) * TILE_SIZE;
      const cy = (r + 0.5) * TILE_SIZE;
      return worldPxToPct(cx, cy);
    }
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < GRID_ROWS && nc >= 0 && nc < GRID_COLS) {
        const key = nr * GRID_COLS + nc;
        if (!visited.has(key)) {
          visited.add(key);
          queue.push([nr, nc]);
        }
      }
    }
  }

  return { x: 50, y: 50 };
}

/**
 * Finds a shortest walkable path of (xPct, yPct) waypoints between two coordinates
 * using BFS over the walkable tile grid, so tap-to-walk navigates around trees,
 * stones, water, and hedges instead of getting stuck.
 */
export function findWalkablePath(
  grid: TileKind[][],
  fromXPct: number,
  fromYPct: number,
  toXPct: number,
  toYPct: number
): { x: number; y: number }[] {
  const snappedTarget = snapToNearestWalkable(grid, toXPct, toYPct);
  const fromPx = pctToWorldPx(fromXPct, fromYPct);
  const toPx = pctToWorldPx(snappedTarget.x, snappedTarget.y);

  const sc = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(fromPx.x / TILE_SIZE)));
  const sr = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(fromPx.y / TILE_SIZE)));
  const tc = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(toPx.x / TILE_SIZE)));
  const tr = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(toPx.y / TILE_SIZE)));

  if (sr === tr && sc === tc) {
    return [snappedTarget];
  }

  const total = GRID_ROWS * GRID_COLS;
  const parent = new Int32Array(total).fill(-1);
  const visited = new Uint8Array(total);
  const queue: number[] = [];

  const startKey = sr * GRID_COLS + sc;
  const targetKey = tr * GRID_COLS + tc;
  visited[startKey] = 1;
  queue.push(startKey);

  const dirs: [number, number][] = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];

  let found = false;
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    if (cur === targetKey) {
      found = true;
      break;
    }
    const r = Math.floor(cur / GRID_COLS);
    const c = cur % GRID_COLS;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) continue;
      const nKey = nr * GRID_COLS + nc;
      if (visited[nKey]) continue;
      if (!isTileWalkable(grid[nr][nc]) && nKey !== targetKey) continue;
      visited[nKey] = 1;
      parent[nKey] = cur;
      queue.push(nKey);
    }
  }

  if (!found) {
    return [snappedTarget];
  }

  const tilePath: [number, number][] = [];
  let cur = targetKey;
  while (cur !== -1 && cur !== startKey) {
    tilePath.push([Math.floor(cur / GRID_COLS), cur % GRID_COLS]);
    cur = parent[cur];
  }
  tilePath.reverse();

  // Convert tile centers to percentage waypoints (skip intermediate collinear tiles for smooth walking)
  const waypoints: { x: number; y: number }[] = [];
  for (let i = 0; i < tilePath.length; i++) {
    const [r, c] = tilePath[i];
    const isLast = i === tilePath.length - 1;
    if (!isLast && i > 0) {
      const [pr, pc] = tilePath[i - 1];
      const [nr, nc] = tilePath[i + 1];
      if (r - pr === nr - r && c - pc === nc - c) {
        continue; // collinear waypoint, skip for smoother movement
      }
    }
    if (isLast) {
      waypoints.push(snappedTarget);
    } else {
      waypoints.push(worldPxToPct((c + 0.5) * TILE_SIZE, (r + 0.5) * TILE_SIZE));
    }
  }

  return waypoints.length > 0 ? waypoints : [snappedTarget];
}
