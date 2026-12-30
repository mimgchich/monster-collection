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

if (failed) {
  console.error(`\n${failed} 項測試失敗`);
  process.exit(1);
}
console.log('全部測試通過 ✓');