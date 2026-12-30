import {
  type BiomeStyle,
  EXTENDED_WORLD_HEIGHT,
  EXTENDED_WORLD_WIDTH,
  GRID_COLS,
  GRID_ROWS,
  TILE_SIZE,
  type TileKind,
  type WorldMapDefinition,
  isTileWalkable,
} from './worldMaps';

interface BiomePalette {
  baseA: string;
  baseB: string;
  pathMain: string;
  pathEdge: string;
  pathSpeck: string;
  plazaMain: string;
  plazaLine: string;
  waterDeep: string;
  waterLight: string;
  stoneDark: string;
  stoneMid: string;
  stoneLight: string;
  treeTrunk: string;
  treeDark: string;
  treeMid: string;
  treeLight: string;
  roofA: string;
  roofB: string;
}

const PALETTES: Record<BiomeStyle, BiomePalette> = {
  forest: {
    baseA: '#4a9e4e',
    baseB: '#429146',
    pathMain: '#d9b578',
    pathEdge: '#b89052',
    pathSpeck: '#e8cb96',
    plazaMain: '#e0be82',
    plazaLine: '#c49d5e',
    waterDeep: '#2e86c1',
    waterLight: '#6ec6f0',
    stoneDark: '#5d6d7e',
    stoneMid: '#85929e',
    stoneLight: '#aeb6bf',
    treeTrunk: '#6e4726',
    treeDark: '#1f6128',
    treeMid: '#2e8537',
    treeLight: '#58b856',
    roofA: '#c0392b',
    roofB: '#2980b9',
  },
  town: {
    baseA: '#58a856',
    baseB: '#4e9c4c',
    pathMain: '#e0c799',
    pathEdge: '#bfa16f',
    pathSpeck: '#efe0be',
    plazaMain: '#d9d3c7',
    plazaLine: '#b5ada0',
    waterDeep: '#2e86c1',
    waterLight: '#76d7ea',
    stoneDark: '#566573',
    stoneMid: '#808b96',
    stoneLight: '#abb2b9',
    treeTrunk: '#6e4726',
    treeDark: '#23692c',
    treeMid: '#379440',
    treeLight: '#64c462',
    roofA: '#d1493b',
    roofB: '#3478b5',
  },
  mountain: {
    baseA: '#607d67',
    baseB: '#54705b',
    pathMain: '#b8bcc2',
    pathEdge: '#868c94',
    pathSpeck: '#d5d8dc',
    plazaMain: '#c6cad0',
    plazaLine: '#99a0a8',
    waterDeep: '#2678b5',
    waterLight: '#6bc4f0',
    stoneDark: '#4d5866',
    stoneMid: '#748294',
    stoneLight: '#a3b1c2',
    treeTrunk: '#5c3c20',
    treeDark: '#1b4f34',
    treeMid: '#266e49',
    treeLight: '#3c9465',
    roofA: '#566573',
    roofB: '#34495e',
  },
  canyon: {
    baseA: '#d99b5e',
    baseB: '#cf8e50',
    pathMain: '#f0cc8b',
    pathEdge: '#cf9e59',
    pathSpeck: '#f7deae',
    plazaMain: '#ebd09b',
    plazaLine: '#cca668',
    waterDeep: '#2e95b8',
    waterLight: '#73d6e8',
    stoneDark: '#8c3f26',
    stoneMid: '#b55a38',
    stoneLight: '#d97b52',
    treeTrunk: '#5e3c24',
    treeDark: '#2d7a36',
    treeMid: '#43a047',
    treeLight: '#73c46a',
    roofA: '#b55a38',
    roofB: '#8c3f26',
  },
  frost: {
    baseA: '#d6ebf7',
    baseB: '#c5e0f0',
    pathMain: '#eef7fc',
    pathEdge: '#9ec5de',
    pathSpeck: '#ffffff',
    plazaMain: '#e0f0fa',
    plazaLine: '#b2d2e8',
    waterDeep: '#3a90c7',
    waterLight: '#9be0f7',
    stoneDark: '#5b728a',
    stoneMid: '#829cb5',
    stoneLight: '#b9d1e6',
    treeTrunk: '#4d3a2c',
    treeDark: '#285c6e',
    treeMid: '#3d7e91',
    treeLight: '#e3f4fc',
    roofA: '#5b728a',
    roofB: '#3b5166',
  },
  island: {
    baseA: '#f2d38d',
    baseB: '#e8c579',
    pathMain: '#f7e0a8',
    pathEdge: '#d9b56c',
    pathSpeck: '#fff0c7',
    plazaMain: '#f5dc9d',
    plazaLine: '#d6b065',
    waterDeep: '#1b85c9',
    waterLight: '#59c9f0',
    stoneDark: '#69727a',
    stoneMid: '#8c969e',
    stoneLight: '#b8c1c7',
    treeTrunk: '#875a30',
    treeDark: '#237832',
    treeMid: '#37a346',
    treeLight: '#6ad166',
    roofA: '#9e6234',
    roofB: '#7a4923',
  },
  marsh: {
    baseA: '#4e754f',
    baseB: '#446945',
    pathMain: '#9e855c',
    pathEdge: '#735e3e',
    pathSpeck: '#b89f76',
    plazaMain: '#8f7752',
    plazaLine: '#6e5838',
    waterDeep: '#2e5e57',
    waterLight: '#599687',
    stoneDark: '#47524c',
    stoneMid: '#68756e',
    stoneLight: '#8a9991',
    treeTrunk: '#4a3b2c',
    treeDark: '#2d4d31',
    treeMid: '#416b44',
    treeLight: '#5f8c5e',
    roofA: '#6b4f35',
    roofB: '#4d3724',
  },
  autumn: {
    baseA: '#8db34b',
    baseB: '#7fa341',
    pathMain: '#deb16f',
    pathEdge: '#b88848',
    pathSpeck: '#edd098',
    plazaMain: '#e3bb7b',
    plazaLine: '#bf9352',
    waterDeep: '#2c82b5',
    waterLight: '#6cc2e8',
    stoneDark: '#5e5a56',
    stoneMid: '#857f78',
    stoneLight: '#ada69e',
    treeTrunk: '#694024',
    treeDark: '#b83b1d',
    treeMid: '#e06b26',
    treeLight: '#f5b038',
    roofA: '#9c4c27',
    roofB: '#733419',
  },
  ruins: {
    baseA: '#4c9652',
    baseB: '#428748',
    pathMain: '#b8c2ba',
    pathEdge: '#838f86',
    pathSpeck: '#d5ded7',
    plazaMain: '#c4cfc6',
    plazaLine: '#929e95',
    waterDeep: '#2b8ac4',
    waterLight: '#73d4f0',
    stoneDark: '#536159',
    stoneMid: '#7c8c82',
    stoneLight: '#a6b8ad',
    treeTrunk: '#5e4228',
    treeDark: '#1f5e2c',
    treeMid: '#318540',
    treeLight: '#5cb362',
    roofA: '#6e7d74',
    roofB: '#536159',
  },
  manor: {
    baseA: '#263a5c',
    baseB: '#1f314f',
    pathMain: '#637599',
    pathEdge: '#415070',
    pathSpeck: '#7e91b5',
    plazaMain: '#58698c',
    plazaLine: '#3d4c6b',
    waterDeep: '#1d447d',
    waterLight: '#497ec7',
    stoneDark: '#2f384a',
    stoneMid: '#4c5870',
    stoneLight: '#717f9c',
    treeTrunk: '#332b38',
    treeDark: '#142647',
    treeMid: '#1f3b6b',
    treeLight: '#355994',
    roofA: '#3d485e',
    roofB: '#283042',
  },
  falls: {
    baseA: '#4da153',
    baseB: '#439149',
    pathMain: '#d9b578',
    pathEdge: '#b58d4e',
    pathSpeck: '#ebd09b',
    plazaMain: '#e0bf84',
    plazaLine: '#bd9659',
    waterDeep: '#2480c4',
    waterLight: '#72d1f7',
    stoneDark: '#695140',
    stoneMid: '#91725b',
    stoneLight: '#b89479',
    treeTrunk: '#6b4526',
    treeDark: '#1f6129',
    treeMid: '#2e873a',
    treeLight: '#58ba5c',
    roofA: '#8c4b32',
    roofB: '#5c3120',
  },
  volcano: {
    baseA: '#473d47',
    baseB: '#3d343d',
    pathMain: '#7a6c75',
    pathEdge: '#574c54',
    pathSpeck: '#998993',
    plazaMain: '#6e6069',
    plazaLine: '#4f444b',
    waterDeep: '#d94816',
    waterLight: '#ffaa2b',
    stoneDark: '#2b242b',
    stoneMid: '#4a3e47',
    stoneLight: '#6b5b66',
    treeTrunk: '#3b2b2b',
    treeDark: '#4a3232',
    treeMid: '#63413d',
    treeLight: '#855349',
    roofA: '#543e47',
    roofB: '#3b2b32',
  },
  coast: {
    baseA: '#52a354',
    baseB: '#479449',
    pathMain: '#debe83',
    pathEdge: '#b89456',
    pathSpeck: '#edd5a4',
    plazaMain: '#e3c68d',
    plazaLine: '#bf9d60',
    waterDeep: '#1d76bd',
    waterLight: '#5ec0ed',
    stoneDark: '#5b6670',
    stoneMid: '#828e99',
    stoneLight: '#aab5bf',
    treeTrunk: '#6e4726',
    treeDark: '#21662b',
    treeMid: '#318c3d',
    treeLight: '#5bbd5e',
    roofA: '#d93829',
    roofB: '#f2f4f7',
  },
  meadow: {
    baseA: '#64b85c',
    baseB: '#59ab51',
    pathMain: '#e6c587',
    pathEdge: '#bf9b5a',
    pathSpeck: '#f5dca8',
    plazaMain: '#ebd096',
    plazaLine: '#c7a463',
    waterDeep: '#2e8bc4',
    waterLight: '#73d0f2',
    stoneDark: '#5e6b73',
    stoneMid: '#86949c',
    stoneLight: '#b0bdc4',
    treeTrunk: '#6e4726',
    treeDark: '#236b2c',
    treeMid: '#369440',
    treeLight: '#66c963',
    roofA: '#c0392b',
    roofB: '#2980b9',
  },
  maze: {
    baseA: '#54a654',
    baseB: '#4b964b',
    pathMain: '#d4cfc2',
    pathEdge: '#a8a294',
    pathSpeck: '#eae6dc',
    plazaMain: '#dedad0',
    plazaLine: '#b5b0a3',
    waterDeep: '#2e8bc4',
    waterLight: '#78d5f5',
    stoneDark: '#5a636b',
    stoneMid: '#818b94',
    stoneLight: '#aab4bd',
    treeTrunk: '#5c3c20',
    treeDark: '#1b5922',
    treeMid: '#2c8233',
    treeLight: '#53b352',
    roofA: '#8c969e',
    roofB: '#5a636b',
  },
  snowpass: {
    baseA: '#cfe5f5',
    baseB: '#bfd9ed',
    pathMain: '#edf6fc',
    pathEdge: '#9ec2db',
    pathSpeck: '#ffffff',
    plazaMain: '#e0effa',
    plazaLine: '#b2cfe3',
    waterDeep: '#2e82bd',
    waterLight: '#7dd2f7',
    stoneDark: '#566c82',
    stoneMid: '#7d96b0',
    stoneLight: '#b0c8de',
    treeTrunk: '#4d3a2c',
    treeDark: '#245263',
    treeMid: '#357387',
    treeLight: '#e6f5fc',
    roofA: '#566c82',
    roofB: '#384a5c',
  },
  cascades: {
    baseA: '#4ba352',
    baseB: '#419448',
    pathMain: '#dbb97b',
    pathEdge: '#b59050',
    pathSpeck: '#edd29d',
    plazaMain: '#e0c287',
    plazaLine: '#bd9859',
    waterDeep: '#1d7fc4',
    waterLight: '#6ed0f7',
    stoneDark: '#586770',
    stoneMid: '#7e8f99',
    stoneLight: '#a9b8c2',
    treeTrunk: '#6b4526',
    treeDark: '#1f6128',
    treeMid: '#2e8739',
    treeLight: '#59ba5c',
    roofA: '#8c4b32',
    roofB: '#5c3120',
  },
  mines: {
    baseA: '#322f42',
    baseB: '#292638',
    pathMain: '#635e7a',
    pathEdge: '#444057',
    pathSpeck: '#7e7899',
    plazaMain: '#58536e',
    plazaLine: '#3f3b52',
    waterDeep: '#24568f',
    waterLight: '#57a8eb',
    stoneDark: '#1e1c29',
    stoneMid: '#38344a',
    stoneLight: '#55506e',
    treeTrunk: '#4a3525',
    treeDark: '#264f8a',
    treeMid: '#3b82d6',
    treeLight: '#80ccff',
    roofA: '#4a4561',
    roofB: '#332f45',
  },
  farm: {
    baseA: '#70b34f',
    baseB: '#63a344',
    pathMain: '#e0ba79',
    pathEdge: '#ba9250',
    pathSpeck: '#f0d29c',
    plazaMain: '#e6c587',
    plazaLine: '#c49d5a',
    waterDeep: '#2b86c2',
    waterLight: '#6ec8f0',
    stoneDark: '#5f676e',
    stoneMid: '#858e96',
    stoneLight: '#adb6bd',
    treeTrunk: '#6e4726',
    treeDark: '#246b2c',
    treeMid: '#379440',
    treeLight: '#65c462',
    roofA: '#cf3c2d',
    roofB: '#d98c36',
  },
  sky: {
    baseA: '#5ea856',
    baseB: '#52994b',
    pathMain: '#d9d4c7',
    pathEdge: '#a8a294',
    pathSpeck: '#ede9de',
    plazaMain: '#e3dfd3',
    plazaLine: '#b8b2a4',
    waterDeep: '#5ba8eb',
    waterLight: '#b3e0ff',
    stoneDark: '#69727a',
    stoneMid: '#919ba3',
    stoneLight: '#bcc5cc',
    treeTrunk: '#6b4526',
    treeDark: '#21692c',
    treeMid: '#339441',
    treeLight: '#63c464',
    roofA: '#8b96a1',
    roofB: '#616b75',
  },
};

function hash2d(r: number, c: number): number {
  const n = Math.sin(r * 127.1 + c * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawGroundBase(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  c: number,
  pal: BiomePalette,
  biome: BiomeStyle
) {
  const h = hash2d(r, c);
  pxRect(ctx, x, y, TILE_SIZE, TILE_SIZE, h > 0.5 ? pal.baseA : pal.baseB);
  // Subtle pixel grass/sand/snow speckles
  if (h > 0.72) {
    pxRect(ctx, x + 9, y + 12, 6, 3, pal.baseB);
    pxRect(ctx, x + 30, y + 33, 6, 3, pal.baseB);
  } else if (h < 0.25 && biome === 'meadow') {
    pxRect(ctx, x + 12, y + 15, 6, 6, '#f7e059');
    pxRect(ctx, x + 30, y + 30, 6, 6, '#f58ca8');
  } else if (h < 0.2 && biome === 'autumn') {
    pxRect(ctx, x + 15, y + 27, 6, 3, '#e06b26');
  }
}

function drawWalkableTile(
  ctx: CanvasRenderingContext2D,
  kind: TileKind,
  x: number,
  y: number,
  r: number,
  c: number,
  grid: TileKind[][],
  pal: BiomePalette,
  biome: BiomeStyle
) {
  const s = TILE_SIZE;
  const u = 3; // 16x16 pixel grid scaled by 3 = 48px

  if (kind === 'bridge') {
    // Draw water/lava/sky underneath bridge
    if (biome === 'sky') {
      pxRect(ctx, x, y, s, s, '#63b0f2');
    } else if (biome === 'volcano') {
      pxRect(ctx, x, y, s, s, pal.waterDeep);
      pxRect(ctx, x + 6, y + 12, s - 12, 6, pal.waterLight);
    } else {
      pxRect(ctx, x, y, s, s, pal.waterDeep);
      pxRect(ctx, x + 6, y + 9, 15, 3, pal.waterLight);
    }
    // Wooden bridge planks
    pxRect(ctx, x + 3, y + 3, s - 6, s - 6, '#8c5a32');
    for (let i = 0; i < 4; i++) {
      pxRect(ctx, x + 6, y + 5 + i * 11, s - 12, 8, '#b57b47');
      pxRect(ctx, x + 6, y + 5 + i * 11, s - 12, 2, '#cf945d');
    }
    // Side rails
    pxRect(ctx, x + 3, y + 3, 5, s - 6, '#5c381b');
    pxRect(ctx, x + s - 8, y + 3, 5, s - 6, '#5c381b');
    return;
  }

  if (kind === 'dock') {
    pxRect(ctx, x, y, s, s, pal.waterDeep);
    pxRect(ctx, x + 3, y + 3, s - 6, s - 6, '#7a4d28');
    for (let i = 0; i < 4; i++) {
      pxRect(ctx, x + 5, y + 4 + i * 11, s - 10, 8, '#a66d3c');
    }
    // Corner pilings
    pxRect(ctx, x + 3, y + 3, 6, 6, '#4d2e15');
    pxRect(ctx, x + s - 9, y + 3, 6, 6, '#4d2e15');
    pxRect(ctx, x + 3, y + s - 9, 6, 6, '#4d2e15');
    pxRect(ctx, x + s - 9, y + s - 9, 6, 6, '#4d2e15');
    return;
  }

  if (kind === 'stairs') {
    pxRect(ctx, x, y, s, s, pal.pathEdge);
    for (let i = 0; i < 4; i++) {
      pxRect(ctx, x + 3, y + 3 + i * 11, s - 6, 8, pal.plazaMain);
      pxRect(ctx, x + 3, y + 9 + i * 11, s - 6, 3, pal.stoneDark);
    }
    // Side stone borders
    pxRect(ctx, x, y, 4, s, pal.stoneMid);
    pxRect(ctx, x + s - 4, y, 4, s, pal.stoneMid);
    return;
  }

  if (kind === 'plaza') {
    pxRect(ctx, x, y, s, s, pal.plazaMain);
    // Crisp tile grid lines
    pxRect(ctx, x, y, s, u, pal.plazaLine);
    pxRect(ctx, x, y, u, s, pal.plazaLine);
    pxRect(ctx, x + s / 2, y + u, u, s - u, pal.plazaLine);
    pxRect(ctx, x + u, y + s / 2, s - u, u, pal.plazaLine);
    if (hash2d(r, c) > 0.65) {
      pxRect(ctx, x + 9, y + 9, 6, 6, pal.pathSpeck);
    }
    return;
  }

  // Default: 'path'
  drawGroundBase(ctx, x, y, r, c, pal, biome);
  pxRect(ctx, x + 2, y + 2, s - 4, s - 4, pal.pathMain);

  // Connect seamlessly to adjacent walkable tiles
  const up = isTileWalkable(grid[r - 1]?.[c] ?? 'stone');
  const down = isTileWalkable(grid[r + 1]?.[c] ?? 'stone');
  const left = isTileWalkable(grid[r]?.[c - 1] ?? 'stone');
  const right = isTileWalkable(grid[r]?.[c + 1] ?? 'stone');

  if (up) pxRect(ctx, x + 2, y, s - 4, 4, pal.pathMain);
  else pxRect(ctx, x + 2, y + 2, s - 4, 3, pal.pathEdge);

  if (down) pxRect(ctx, x + 2, y + s - 4, s - 4, 4, pal.pathMain);
  else pxRect(ctx, x + 2, y + s - 5, s - 4, 3, pal.pathEdge);

  if (left) pxRect(ctx, x, y + 2, 4, s - 4, pal.pathMain);
  else pxRect(ctx, x + 2, y + 2, 3, s - 4, pal.pathEdge);

  if (right) pxRect(ctx, x + s - 4, y + 2, 4, s - 4, pal.pathMain);
  else pxRect(ctx, x + s - 5, y + 2, 3, s - 4, pal.pathEdge);

  // Subtle pebbles on path
  const h = hash2d(r, c);
  if (h > 0.55) {
    pxRect(ctx, x + 12, y + 18, 6, 3, pal.pathSpeck);
    pxRect(ctx, x + 30, y + 27, 6, 3, pal.pathEdge);
  }
}

function drawObstacleTile(
  ctx: CanvasRenderingContext2D,
  kind: TileKind,
  x: number,
  y: number,
  r: number,
  c: number,
  pal: BiomePalette,
  biome: BiomeStyle
) {
  const s = TILE_SIZE;

  if (kind === 'void') {
    // Sky background & fluffy pixel clouds
    pxRect(ctx, x, y, s, s, '#5da9eb');
    if (hash2d(r, c) > 0.68) {
      pxRect(ctx, x + 6, y + 18, 36, 15, '#ffffff');
      pxRect(ctx, x + 12, y + 12, 24, 9, '#ffffff');
      pxRect(ctx, x + 9, y + 30, 30, 6, '#cde7fc');
    }
    return;
  }

  if (kind === 'water' || kind === 'waterfall') {
    pxRect(ctx, x, y, s, s, pal.waterDeep);
    if (kind === 'waterfall') {
      pxRect(ctx, x + 6, y, s - 12, s, pal.waterLight);
      pxRect(ctx, x + 12, y + 6, 6, 24, '#ffffff');
      pxRect(ctx, x + 27, y + 18, 6, 24, '#ffffff');
      pxRect(ctx, x + 6, y + s - 9, s - 12, 6, '#ffffff');
    } else {
      const h = hash2d(r, c);
      if (h > 0.35) {
        pxRect(ctx, x + 9, y + 12, 15, 3, pal.waterLight);
        pxRect(ctx, x + 24, y + 30, 12, 3, pal.waterLight);
      }
    }
    return;
  }

  if (kind === 'lava') {
    pxRect(ctx, x, y, s, s, '#d94816');
    pxRect(ctx, x + 6, y + 9, 18, 6, '#ff801f');
    pxRect(ctx, x + 21, y + 27, 18, 6, '#ffaa2b');
    if (hash2d(r, c) > 0.6) {
      pxRect(ctx, x + 15, y + 18, 9, 6, '#ffd24d');
    }
    return;
  }

  // Ground underneath non-liquid obstacles
  drawGroundBase(ctx, x, y, r, c, pal, biome);

  if (kind === 'tree') {
    // Contact shadow
    pxRect(ctx, x + 9, y + 36, 30, 9, 'rgba(0,0,0,0.22)');
    if (biome === 'island') {
      // Palm tree
      pxRect(ctx, x + 21, y + 21, 6, 21, pal.treeTrunk);
      pxRect(ctx, x + 6, y + 12, 18, 6, pal.treeMid);
      pxRect(ctx, x + 24, y + 12, 18, 6, pal.treeMid);
      pxRect(ctx, x + 12, y + 6, 24, 9, pal.treeLight);
      pxRect(ctx, x + 9, y + 18, 12, 6, pal.treeDark);
      pxRect(ctx, x + 27, y + 18, 12, 6, pal.treeDark);
    } else if (biome === 'mountain' || biome === 'frost' || biome === 'snowpass' || biome === 'manor') {
      // Pine tree (tiered triangles)
      pxRect(ctx, x + 19, y + 34, 10, 10, pal.treeTrunk);
      pxRect(ctx, x + 6, y + 24, 36, 12, pal.treeDark);
      pxRect(ctx, x + 10, y + 15, 28, 12, pal.treeMid);
      pxRect(ctx, x + 16, y + 6, 16, 12, pal.treeLight);
    } else {
      // Lush round RPG tree
      pxRect(ctx, x + 18, y + 30, 12, 14, pal.treeTrunk);
      pxRect(ctx, x + 6, y + 10, 36, 24, pal.treeDark);
      pxRect(ctx, x + 9, y + 6, 30, 22, pal.treeMid);
      pxRect(ctx, x + 12, y + 8, 18, 12, pal.treeLight);
    }
    return;
  }

  if (kind === 'stone') {
    pxRect(ctx, x + 4, y + 8, s - 8, s - 12, pal.stoneDark);
    pxRect(ctx, x + 6, y + 6, s - 12, s - 16, pal.stoneMid);
    pxRect(ctx, x + 10, y + 9, s - 22, 10, pal.stoneLight);
    return;
  }

  if (kind === 'hedge') {
    pxRect(ctx, x + 2, y + 4, s - 4, s - 6, pal.treeDark);
    pxRect(ctx, x + 4, y + 4, s - 8, s - 12, pal.treeMid);
    pxRect(ctx, x + 8, y + 7, s - 18, 8, pal.treeLight);
    return;
  }

  if (kind === 'building') {
    // Wall & roof
    pxRect(ctx, x + 4, y + 6, s - 8, s - 8, '#e8dfd1');
    pxRect(ctx, x + 2, y + 4, s - 4, 20, pal.roofA);
    pxRect(ctx, x + 6, y + 6, s - 12, 6, pal.roofB);
    // Door / window
    pxRect(ctx, x + 18, y + 28, 12, 14, '#5c3c20');
    pxRect(ctx, x + 9, y + 26, 6, 6, '#f5d26b');
    pxRect(ctx, x + 33, y + 26, 6, 6, '#f5d26b');
    return;
  }

  if (kind === 'fountain') {
    pxRect(ctx, x + 4, y + 6, s - 8, s - 10, '#85929e');
    pxRect(ctx, x + 8, y + 10, s - 16, s - 18, '#3498db');
    pxRect(ctx, x + 18, y + 14, 12, 12, '#d5dbdb');
    pxRect(ctx, x + 21, y + 8, 6, 12, '#9be0f7');
    return;
  }

  if (kind === 'cactus') {
    pxRect(ctx, x + 19, y + 8, 10, 34, '#2e8b47');
    pxRect(ctx, x + 10, y + 16, 9, 6, '#2e8b47');
    pxRect(ctx, x + 10, y + 10, 6, 10, '#3cb35a');
    pxRect(ctx, x + 29, y + 18, 9, 6, '#2e8b47');
    pxRect(ctx, x + 32, y + 12, 6, 10, '#3cb35a');
    return;
  }

  if (kind === 'crystal') {
    pxRect(ctx, x + 12, y + 12, 24, 28, '#264f8a');
    pxRect(ctx, x + 16, y + 6, 14, 26, '#3b82d6');
    pxRect(ctx, x + 19, y + 9, 6, 14, '#9be0f7');
    return;
  }

  if (kind === 'fence') {
    pxRect(ctx, x + 6, y + 14, 8, 22, '#7a4b25');
    pxRect(ctx, x + 34, y + 14, 8, 22, '#7a4b25');
    pxRect(ctx, x + 2, y + 18, s - 4, 6, '#a66b38');
    pxRect(ctx, x + 2, y + 28, s - 4, 5, '#8c5629');
    return;
  }

  if (kind === 'crop') {
    pxRect(ctx, x + 4, y + 6, s - 8, s - 12, '#6e4726');
    for (let row = 0; row < 3; row++) {
      pxRect(ctx, x + 8, y + 10 + row * 10, 8, 6, '#58b847');
      pxRect(ctx, x + 20, y + 10 + row * 10, 8, 6, '#f2b838');
      pxRect(ctx, x + 32, y + 10 + row * 10, 8, 6, '#58b847');
    }
  }
}

const CANVAS_DATA_URL_CACHE = new Map<string, string>();

/**
 * Renders an extended 1920x1344 pixel-art world map onto an offscreen canvas
 * and caches its data URL for crisp, zero-lag display in the game viewport & mini-map.
 */
export function getRenderedWorldMapUrl(def: WorldMapDefinition): string {
  const cached = CANVAS_DATA_URL_CACHE.get(def.id);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = EXTENDED_WORLD_WIDTH;
  canvas.height = EXTENDED_WORLD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.imageSmoothingEnabled = false;

  const pal = PALETTES[def.biome];

  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const kind = def.grid[r][c];
      const x = c * TILE_SIZE;
      const y = r * TILE_SIZE;
      if (isTileWalkable(kind)) {
        drawWalkableTile(ctx, kind, x, y, r, c, def.grid, pal, def.biome);
      } else {
        drawObstacleTile(ctx, kind, x, y, r, c, pal, def.biome);
      }
    }
  }

  const url = canvas.toDataURL('image/png');
  CANVAS_DATA_URL_CACHE.set(def.id, url);
  return url;
}
