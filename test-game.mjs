import {
  MONSTERS,
  evolutionStage,
  evolutionThresholds,
  haversineMeters,
  bearingLabel,
  catchChance,
  spawnOffsets,
  createRng,
  CATCH_RADIUS_M,
  SPAWN_MIN_M,
  SPAWN_MAX_M,
  WALK_SPEED_MPS,
  TAP_STEP_M,
  movementVectorFromKeys,
  stepPosition,
  bboxFor,
  nearestImage,
  shouldRefreshStreet,
  MAPILLARY_BBOX_MAX_SPAN_DEG,
  MAPILLARY_SEARCH_RADIUS_STEPS_M,
  MAPILLARY_TILE_HALF_SPAN_DEG,
  tileBboxesForRadius,
  metersRadiusToHalfSpanDeg,
  bboxSpanDeg,
  dedupeMapillaryImages,
  streetApplyResultAllowed,
} from './game.js';

let failed = 0;

function assert(cond, msg) {
  if (!cond) {
    console.error('FAIL:', msg);
    failed += 1;
  }
}

assert(MONSTERS.length === 12, '應有 12 種怪獸');

for (const m of MONSTERS) {
  assert(m.stage1?.name && m.stage1?.emoji, `${m.id} 缺 stage1`);
  assert(m.stage2?.name && m.stage2?.emoji, `${m.id} 缺 stage2`);
  const [t1, t2] = evolutionThresholds[m.rarity];
  assert(t1 < t2, `${m.id} 門檻順序`);
  assert(evolutionStage(m, t1 - 1) === 0, `${m.id} 未達 stage1`);
  assert(evolutionStage(m, t1) === 1, `${m.id} 達 stage1`);
  assert(evolutionStage(m, t2) === 2, `${m.id} 達 stage2`);
}

const yaya = MONSTERS.find((m) => m.id === 'yaya');
assert(evolutionThresholds['普通'][0] === 3 && evolutionThresholds['普通'][1] === 8, '芽芽獸門檻 3/8');
assert(evolutionStage(yaya, 3) === 1 && evolutionStage(yaya, 8) === 2, '芽芽獸進化階段');

const legend = MONSTERS.find((m) => m.rarity === '傳說');
assert(evolutionThresholds['傳說'][0] === 2 && evolutionThresholds['傳說'][1] === 4, '傳說門檻 2/4');
assert(evolutionStage(legend, 2) === 1 && evolutionStage(legend, 4) === 2, '傳說進化');

// 台北近似兩點距離：約 1km
const d = haversineMeters(25.033, 121.565, 25.042, 121.565);
assert(d > 900 && d < 1100, `距離計算約 1km，得到 ${d}`);

const label = bearingLabel(25, 121, 26, 122);
assert(['北', '東北', '東', '東南', '南', '西南', '西', '西北'].includes(label), '方位標籤');

for (const r of ['普通', '稀有', '史詩', '傳說']) {
  const bad = catchChance(r, '普通球', 0);
  const good = catchChance(r, '高級球', 1);
  assert(bad >= 0.05 && bad <= 0.95, `${r} 捕捉率低`);
  assert(good >= bad, `${r} 高級球+好時機應更高`);
  assert(good <= 0.95, `${r} 捕捉率上限`);
}

const rng = createRng(42);
const offs = spawnOffsets(7, rng, 25.04);
assert(offs.length === 7, '生成 7 隻偏移');
for (const o of offs) {
  assert(o.distM >= SPAWN_MIN_M && o.distM <= SPAWN_MAX_M, `生成距離 ${o.distM}`);
}

assert(CATCH_RADIUS_M === 60, '捕捉半徑 60m');

assert(WALK_SPEED_MPS >= 10, `行走速度應 >= 10 m/s，得到 ${WALK_SPEED_MPS}`);
assert(TAP_STEP_M > 0, '點按步距應為正數');

const vUp = movementVectorFromKeys(['up']);
assert(vUp && Math.abs(vUp.ny - 1) < 1e-6 && Math.abs(vUp.nx) < 1e-6, '上向量');

const vRight = movementVectorFromKeys(new Set(['right']));
assert(vRight && Math.abs(vRight.nx - 1) < 1e-6 && Math.abs(vRight.ny) < 1e-6, '右向量');

const vLeft = movementVectorFromKeys(['left']);
assert(vLeft && Math.abs(vLeft.nx + 1) < 1e-6, '左向量');

const vDown = movementVectorFromKeys(['down']);
assert(vDown && Math.abs(vDown.ny + 1) < 1e-6, '下向量');

const vDiag = movementVectorFromKeys(['up', 'right']);
assert(vDiag && Math.abs(Math.hypot(vDiag.nx, vDiag.ny) - 1) < 1e-6, '斜走向量長度約 1');

assert(movementVectorFromKeys([]) === null, '無按鍵應為 null');

const baseLat = 25.033964;
const baseLng = 121.564468;
const north12 = stepPosition(baseLat, baseLng, { nx: 0, ny: 1 }, 12);
assert(north12.lat > baseLat && Math.abs(north12.lng - baseLng) < 1e-8, '往北緯度增加');
const distNorth = haversineMeters(baseLat, baseLng, north12.lat, north12.lng);
assert(distNorth > 11.5 && distNorth < 12.5, `往北 12m 約 ${distNorth}`);

const eastStep = stepPosition(baseLat, baseLng, { nx: 1, ny: 0 }, 12);
assert(eastStep.lng > baseLng, '往東經度增加');

const tapNorth = stepPosition(baseLat, baseLng, { nx: 0, ny: 1 }, TAP_STEP_M);
const tapDist = haversineMeters(baseLat, baseLng, tapNorth.lat, tapNorth.lng);
assert(tapDist > TAP_STEP_M - 0.5 && tapDist < TAP_STEP_M + 0.5, `點按一步約 ${TAP_STEP_M}m`);

const latT = 25.033964;
const lonT = 121.564468;
const bboxSmall = bboxFor(latT, lonT, 0.002);
const parts = bboxSmall.split(',').map(Number);
assert(parts.length === 4, 'bbox 四個邊界');
const [west, south, east, north] = parts;
assert(Math.abs(west - (lonT - 0.002)) < 1e-9 && Math.abs(east - (lonT + 0.002)) < 1e-9, 'bbox 東西邊');
assert(Math.abs(south - (latT - 0.002)) < 1e-9 && Math.abs(north - (latT + 0.002)) < 1e-9, 'bbox 南北邊');
assert(east - west < MAPILLARY_BBOX_MAX_SPAN_DEG && north - south < MAPILLARY_BBOX_MAX_SPAN_DEG, 'bbox 邊長 < 0.01°');

const mockImages = [
  { id: 'a', geometry: { coordinates: [lonT + 0.0001, latT + 0.0001] } },
  { id: 'b', geometry: { coordinates: [lonT + 0.001, latT] } },
];
const near = nearestImage(mockImages, latT, lonT);
assert(near && near.image.id === 'a', 'nearest 應挑較近者');
assert(near.distanceM < haversineMeters(latT, lonT, latT + 0.001, lonT), 'nearest 距離合理');
assert(nearestImage([], latT, lonT) === null, '空陣列 nearest 為 null');

assert(shouldRefreshStreet(null, null, latT, lonT) === true, '無上次點應刷新');
assert(shouldRefreshStreet(latT, lonT, latT, lonT, 25) === false, '同點不刷新');
const farLat = latT + 30 / 111320;
assert(shouldRefreshStreet(latT, lonT, farLat, lonT, 25) === true, '超過 25m 應刷新');
const nearLat = latT + 0.0001;
assert(shouldRefreshStreet(latT, lonT, nearLat, lonT, 25) === false, '未達門檻不刷新');
assert(shouldRefreshStreet(latT, lonT, latT, lonT, 25, true) === true, 'force 略過門檻');

assert(MAPILLARY_SEARCH_RADIUS_STEPS_M.length === 4, '四段搜尋半徑');
for (let i = 1; i < MAPILLARY_SEARCH_RADIUS_STEPS_M.length; i += 1) {
  assert(
    MAPILLARY_SEARCH_RADIUS_STEPS_M[i] > MAPILLARY_SEARCH_RADIUS_STEPS_M[i - 1],
    '搜尋半徑應遞增',
  );
}
assert(MAPILLARY_SEARCH_RADIUS_STEPS_M[0] === 250 && MAPILLARY_SEARCH_RADIUS_STEPS_M[3] === 2000, '半徑 250~2000m');

const tokyoLat = 35.681236;
const tokyoLon = 139.767125;
for (const radiusM of MAPILLARY_SEARCH_RADIUS_STEPS_M) {
  const tiles = tileBboxesForRadius(tokyoLat, tokyoLon, radiusM);
  assert(tiles.length >= 1, `半徑 ${radiusM}m 至少一 tile`);
  for (const bbox of tiles) {
    const [w, s, e, n] = bbox.split(',').map(Number);
    const span = bboxSpanDeg(w, s, e, n);
    assert(
      span.lonSpan <= MAPILLARY_BBOX_MAX_SPAN_DEG + 1e-9 && span.latSpan <= MAPILLARY_BBOX_MAX_SPAN_DEG + 1e-9,
      `tile span < 0.01°（${radiusM}m）`,
    );
  }
  const { dLat, dLon } = metersRadiusToHalfSpanDeg(tokyoLat, radiusM);
  const corners = [
    [tokyoLat + dLat, tokyoLon + dLon],
    [tokyoLat + dLat, tokyoLon - dLon],
    [tokyoLat - dLat, tokyoLon + dLon],
    [tokyoLat - dLat, tokyoLon - dLon],
  ];
  for (const [clat, clon] of corners) {
    const inside = tiles.some((bbox) => {
      const [w, s, e, n] = bbox.split(',').map(Number);
      return clon >= w && clon <= e && clat >= s && clat <= n;
    });
    assert(inside, `搜尋區角點應被 tile 覆蓋（${radiusM}m）`);
  }
}

assert(2 * MAPILLARY_TILE_HALF_SPAN_DEG < MAPILLARY_BBOX_MAX_SPAN_DEG, 'tile 邊長上限');

const duped = dedupeMapillaryImages([
  { id: 'x', geometry: { coordinates: [0, 0] } },
  { id: 'x', geometry: { coordinates: [1, 1] } },
  { id: 'y', geometry: { coordinates: [2, 2] } },
]);
assert(duped.length === 2 && duped[0].id === 'x' && duped[1].id === 'y', 'dedupe by id');

assert(streetApplyResultAllowed(3, 3) === true, '同序號可套用');
assert(streetApplyResultAllowed(2, 3) === false, '舊序號應捨棄');

if (failed) {
  console.error(`\n${failed} 項測試失敗`);
  process.exit(1);
}
console.log('全部測試通過 ✓');