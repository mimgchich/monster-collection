/**
 * 怪獸收集・衛星街道版 — 純遊戲邏輯（可 Node import）
 */

/** @typedef {'普通'|'稀有'|'史詩'|'傳說'} Rarity */

/**
 * @typedef {Object} MonsterEvolution
 * @property {string} name
 * @property {string} emoji
 * @property {string} [aura] - CSS class hint: 'aura' | 'crown'
 */

/**
 * @typedef {Object} MonsterDef
 * @property {string} id
 * @property {string} name
 * @property {string} emoji
 * @property {Rarity} rarity
 * @property {string} description
 * @property {MonsterEvolution} stage1
 * @property {MonsterEvolution} stage2
 */

/** @type {MonsterDef[]} */
export const MONSTERS = [
  {
    id: 'yaya',
    name: '芽芽獸',
    emoji: '🌱',
    rarity: '普通',
    description: '剛從路邊小草間探出頭的小怪獸，最愛曬太陽。',
    stage1: { name: '青葉獸', emoji: '🍃' },
    stage2: { name: '森之守護獸', emoji: '🌳', aura: 'aura' },
  },
  {
    id: 'songguo',
    name: '松果熊',
    emoji: '🌰',
    rarity: '普通',
    description: '背著松果到處滾，冬天會囤滿整窩坚果香。',
    stage1: { name: '橡實熊', emoji: '🐻' },
    stage2: { name: '森林掌星熊', emoji: '🐻‍❄️', aura: 'crown' },
  },
  {
    id: 'paopao',
    name: '泡泡螺',
    emoji: '🫧',
    rarity: '普通',
    description: '吹出彩色泡泡護身，下雨天特別活躍。',
    stage1: { name: '漩渦螺', emoji: '🐚' },
    stage2: { name: '海霧歌螺', emoji: '🌀', aura: 'aura' },
  },
  {
    id: 'huohua',
    name: '火花鼠',
    emoji: '🔥',
    rarity: '稀有',
    description: '尾巴像一根小火把，在夜間街道閃閃發光。',
    stage1: { name: '焰尾鼠', emoji: '🐭' },
    stage2: { name: '燼心炎神鼠', emoji: '🐀', aura: 'crown' },
  },
  {
    id: 'yunduo',
    name: '雲朵羊',
    emoji: '☁️',
    rarity: '普通',
    description: '羊毛像棉花糖，風大時會飄高一點走路。',
    stage1: { name: '綿雲羊', emoji: '🐑' },
    stage2: { name: '天穹牧雲獸', emoji: '🌤️', aura: 'aura' },
  },
  {
    id: 'jingshi',
    name: '晶石龜',
    emoji: '💎',
    rarity: '稀有',
    description: '背甲鑲著路燈反射的小晶體，移動慢但很穩。',
    stage1: { name: '稜光龜', emoji: '🐢' },
    stage2: { name: '地脈晶龜王', emoji: '🪨', aura: 'crown' },
  },
  {
    id: 'shandian',
    name: '閃電喵',
    emoji: '⚡',
    rarity: '史詩',
    description: '腳底帶靜電，奔跑時會聽見細小的劈啪聲。',
    stage1: { name: '雷痕喵', emoji: '🐱' },
    stage2: { name: '霆域貓神', emoji: '🐈‍⬛', aura: 'crown' },
  },
  {
    id: 'wuying',
    name: '霧影狐',
    emoji: '🌫️',
    rarity: '稀有',
    description: '清晨薄霧中忽隱忽現，尾巴像一縷流動的煙。',
    stage1: { name: '幽步狐', emoji: '🦊' },
    stage2: { name: '迷途霧王狐', emoji: '👻', aura: 'aura' },
  },
  {
    id: 'chaoxi',
    name: '潮汐蟹',
    emoji: '🦀',
    rarity: '普通',
    description: '喜歡在有水窪的路邊橫行，鉗子會隨月亮變色。',
    stage1: { name: '湧浪蟹', emoji: '🌊' },
    stage2: { name: '港灣巨潮蟹', emoji: '🏖️', aura: 'aura' },
  },
  {
    id: 'xingchen',
    name: '星屑蝶',
    emoji: '✨',
    rarity: '史詩',
    description: '翅膀撒下細碎亮光，據說會帶來好運相遇。',
    stage1: { name: '彗星蝶', emoji: '🦋' },
    stage2: { name: '銀河幻翼蝶', emoji: '💫', aura: 'crown' },
  },
  {
    id: 'rongyan',
    name: '熔岩幼龍',
    emoji: '🌋',
    rarity: '傳說',
    description: '極其罕見，出現在暖氣井或地熱區附近。',
    stage1: { name: '流火龍', emoji: '🐉' },
    stage2: { name: '煌界主宰龍', emoji: '🔥', aura: 'crown' },
  },
  {
    id: 'fengling',
    name: '風鈴鳥',
    emoji: '🔔',
    rarity: '普通',
    description: '飛行時鈴聲清脆，能指引旅人找到隱藏的怪獸。',
    stage1: { name: '清風鈴鶯', emoji: '🐦' },
    stage2: { name: '四方的風詠鳥', emoji: '🕊️', aura: 'aura' },
  },
];

/** @type {Record<Rarity, [number, number]>} 抓到 stage1 / stage2 所需累計隻數 */
export const evolutionThresholds = {
  普通: [3, 8],
  稀有: [3, 6],
  史詩: [2, 5],
  傳說: [2, 4],
};

/**
 * @param {MonsterDef} monster
 * @param {number} totalCaught 該物種累計捕捉隻數
 * @returns {0|1|2} 0=初始型 1=進化型 2=最終型
 */
export function evolutionStage(monster, totalCaught) {
  const [t1, t2] = evolutionThresholds[monster.rarity];
  if (totalCaught >= t2) return 2;
  if (totalCaught >= t1) return 1;
  return 0;
}

/**
 * @param {MonsterDef} monster
 * @param {number} stage
 * @returns {{ name: string, emoji: string, aura?: string }}
 */
export function displayForStage(monster, stage) {
  if (stage >= 2) return { name: monster.stage2.name, emoji: monster.stage2.emoji, aura: monster.stage2.aura };
  if (stage >= 1) return { name: monster.stage1.name, emoji: monster.stage1.emoji };
  return { name: monster.name, emoji: monster.emoji };
}

const EARTH_RADIUS_M = 6371000;

/**
 * @param {number} lat1
 * @param {number} lon1
 * @param {number} lat2
 * @param {number} lon2
 * @returns {number} 公尺
 */
export function haversineMeters(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_M * c;
}

/**
 * @typedef {{ id: string, road?: string, mile?: string, desc?: string, lat: number, lon: number }} TrafficCamLike
 */

/**
 * @param {TrafficCamLike[]} cameras
 * @param {number} south
 * @param {number} west
 * @param {number} north
 * @param {number} east
 * @returns {number}
 */
export function countTrafficCamsInBounds(cameras, south, west, north, east) {
  if (!cameras?.length) return 0;
  let n = 0;
  for (const cam of cameras) {
    if (cam.lat >= south && cam.lat <= north && cam.lon >= west && cam.lon <= east) n += 1;
  }
  return n;
}

/**
 * @param {TrafficCamLike} cam
 * @returns {string}
 */
export function trafficCamShortLabel(cam) {
  const road = cam.road || '';
  const mile = cam.mile || '';
  return `${road}${mile ? ` ${mile}` : ''}`.trim() || cam.id || '路況鏡頭';
}

/**
 * @param {number} distanceM
 * @returns {string}
 */
export function formatTrafficCamDistanceLabel(distanceM) {
  const d = Math.max(0, Number(distanceM) || 0);
  if (d < 1000) return `約 ${Math.round(d)} 公尺`;
  const km = d / 1000;
  return km >= 10 ? `約 ${Math.round(km)} 公里` : `約 ${km.toFixed(1)} 公里`;
}

/**
 * @param {TrafficCamLike[]} cameras
 * @param {number} centerLat
 * @param {number} centerLon
 * @param {number} [limit=5]
 * @returns {{ cam: TrafficCamLike, distanceM: number }[]}
 */
export function nearestTrafficCamsToPoint(cameras, centerLat, centerLon, limit = 5) {
  if (!cameras?.length) return [];
  const lim = Math.max(1, Math.min(50, limit | 0));
  const withDist = cameras.map((cam) => ({
    cam,
    distanceM: haversineMeters(centerLat, centerLon, cam.lat, cam.lon),
  }));
  withDist.sort((a, b) => a.distanceM - b.distanceM);
  return withDist.slice(0, lim);
}

/**
 * @param {number} totalCount
 * @param {number} inViewportCount
 * @param {{ cam: TrafficCamLike, distanceM: number }|null|undefined} nearest
 * @returns {string}
 */
export function formatTrafficCamViewportStatus(totalCount, inViewportCount, nearest) {
  let msg = `宜蘭即時路況 ${totalCount} 支・目前畫面內 ${inViewportCount} 支`;
  if (nearest?.cam) {
    const label = trafficCamShortLabel(nearest.cam);
    const dist = formatTrafficCamDistanceLabel(nearest.distanceM);
    if (inViewportCount === 0) {
      msg += `，最近 ${label} ${dist}，點下方跳過去`;
    } else {
      msg += `，最近 ${label} ${dist}`;
    }
  }
  return msg;
}

/** @type {number} zoom >= 此值時顯示單支 📹 標記 */
export const TRAFFIC_CAM_INDIVIDUAL_ZOOM = 13;

/** Leaflet 路況標記專用 pane 名稱 */
export const TRAFFIC_CAM_MARKER_PANE = 'trafficCamPane';

/** 高於 Leaflet markerPane(600) 與 tooltipPane(650) */
export const TRAFFIC_CAM_MARKER_PANE_ZINDEX = 665;

const TRAFFIC_CAM_BADGE_STYLE =
  'display:flex;align-items:center;justify-content:center;box-sizing:border-box;border-radius:50%;background:linear-gradient(145deg,#fbbf24,#f59e0b);border:3px solid #fff;box-shadow:0 0 0 2px #1e293b,0 3px 12px rgba(0,0,0,0.55);line-height:1;pointer-events:auto;';

/**
 * @param {boolean} [individual=true]
 * @returns {string}
 */
export function trafficCamLeafletIconClassNames(individual = true) {
  return individual
    ? 'leaflet-div-icon traffic-cam-marker traffic-cam-marker-leaflet'
    : 'leaflet-div-icon traffic-cam-cluster-marker traffic-cam-cluster-marker-leaflet';
}

/** @returns {string} 2D 單支標記 HTML（inline 樣式，避免 CSS 快取/覆蓋導致不可見） */
export function trafficCamIndividualMarkerHtml() {
  return `<span style="${TRAFFIC_CAM_BADGE_STYLE}width:44px;height:44px;font-size:20px;" aria-hidden="true">📹</span>`;
}

/**
 * @param {number} count
 * @returns {string}
 */
export function trafficCamClusterMarkerHtml(count) {
  const n = Math.max(1, count | 0);
  return `<span style="${TRAFFIC_CAM_BADGE_STYLE}min-width:48px;height:48px;padding:0 8px;font-size:0.78rem;font-weight:800;color:#1e293b;white-space:nowrap;" aria-hidden="true">📹${n}</span>`;
}

/**
 * @typedef {{ mode: TrafficCamMapDisplayMode|null, zoom: number, clusterCellDeg: number|null, clusterKeys: string[]|null }} TrafficCamMarkerPlanSnapshot
 */

/**
 * 叢集模式是否需要重建標記（單支模式建立後常駐，不因 pan 重建）。
 * @param {TrafficCamMarkerPlanSnapshot|null} prev
 * @param {TrafficCamMarkerPlanSnapshot|null} next
 * @returns {'init'|'mode'|'zoom'|'cell'|'bounds'|null}
 */
export function trafficCamMarkerRebuildReason(prev, next) {
  if (!next || next.mode === 'none') return null;
  if (!prev || prev.mode == null) return 'init';
  if (prev.mode !== next.mode) return 'mode';
  if (next.mode === 'individual') return null;
  if (prev.zoom !== next.zoom) return 'zoom';
  if (prev.clusterCellDeg !== next.clusterCellDeg) return 'cell';
  if (next.mode === 'cluster') {
    const a = (prev.clusterKeys || []).join('\0');
    const b = (next.clusterKeys || []).join('\0');
    if (a !== b) return 'bounds';
  }
  return null;
}

/**
 * @param {TrafficCamMapDisplayMode} mode
 * @param {number} zoom
 * @param {TrafficCamCluster[]} [clusters]
 * @returns {TrafficCamMarkerPlanSnapshot}
 */
export function trafficCamMarkerPlanSnapshot(mode, zoom, clusters = []) {
  const z = Number(zoom) || 0;
  if (mode === 'cluster') {
    const cellDeg = trafficCamGridCellDeg(z);
    const keys = clusters.map((c) => c.key).sort();
    return { mode, zoom: z, clusterCellDeg: cellDeg, clusterKeys: keys };
  }
  if (mode === 'individual') {
    return { mode, zoom: z, clusterCellDeg: null, clusterKeys: null };
  }
  return { mode: /** @type {TrafficCamMapDisplayMode} */ ('none'), zoom: z, clusterCellDeg: null, clusterKeys: null };
}

/**
 * @param {number} zoom
 * @returns {number} 網格邊長（度）
 */
export function trafficCamGridCellDeg(zoom) {
  const z = Number(zoom) || 0;
  if (z >= 12) return 0.045;
  if (z >= 11) return 0.07;
  if (z >= 10) return 0.12;
  if (z >= 9) return 0.2;
  return 0.35;
}

/**
 * @param {TrafficCamLike} cam
 * @param {number} cellDeg
 */
export function trafficCamClusterCellKey(cam, cellDeg) {
  const latIdx = Math.floor(cam.lat / cellDeg);
  const lonIdx = Math.floor(cam.lon / cellDeg);
  return `${latIdx}:${lonIdx}`;
}

/**
 * @typedef {{ key: string, count: number, lat: number, lon: number, cameras: TrafficCamLike[] }} TrafficCamCluster
 */

/**
 * @param {TrafficCamLike[]} cameras
 * @param {number} cellDeg
 * @returns {TrafficCamCluster[]}
 */
export function clusterTrafficCamsByGrid(cameras, cellDeg) {
  if (!cameras?.length || !(cellDeg > 0)) return [];
  /** @type {Map<string, { key: string, cameras: TrafficCamLike[], latSum: number, lonSum: number }>} */
  const buckets = new Map();
  for (const cam of cameras) {
    const key = trafficCamClusterCellKey(cam, cellDeg);
    let b = buckets.get(key);
    if (!b) {
      b = { key, cameras: [], latSum: 0, lonSum: 0 };
      buckets.set(key, b);
    }
    b.cameras.push(cam);
    b.latSum += cam.lat;
    b.lonSum += cam.lon;
  }
  const out = [];
  for (const b of buckets.values()) {
    const n = b.cameras.length;
    out.push({
      key: b.key,
      count: n,
      lat: b.latSum / n,
      lon: b.lonSum / n,
      cameras: b.cameras,
    });
  }
  return out;
}

/**
 * @param {TrafficCamCluster} cluster
 * @param {number} south
 * @param {number} west
 * @param {number} north
 * @param {number} east
 */
export function trafficCamClusterIntersectsBounds(cluster, south, west, north, east) {
  if (!cluster) return false;
  if (
    cluster.lat >= south &&
    cluster.lat <= north &&
    cluster.lon >= west &&
    cluster.lon <= east
  ) {
    return true;
  }
  for (const cam of cluster.cameras) {
    if (cam.lat >= south && cam.lat <= north && cam.lon >= west && cam.lon <= east) return true;
  }
  return false;
}

/**
 * @param {TrafficCamCluster[]} clusters
 * @param {number} south
 * @param {number} west
 * @param {number} north
 * @param {number} east
 * @returns {{ clusterCount: number, camCount: number }}
 */
export function countTrafficCamClustersInBounds(clusters, south, west, north, east) {
  let clusterCount = 0;
  let camCount = 0;
  for (const c of clusters) {
    if (trafficCamClusterIntersectsBounds(c, south, west, north, east)) {
      clusterCount += 1;
      camCount += c.count;
    }
  }
  return { clusterCount, camCount };
}

/**
 * @param {number} currentZoom
 * @param {number} [maxZoom=18]
 */
export function trafficCamClusterClickZoom(currentZoom, maxZoom = 18) {
  const z = Number(currentZoom) || 0;
  return Math.min(maxZoom, Math.max(TRAFFIC_CAM_INDIVIDUAL_ZOOM, z + 2));
}

/**
 * @typedef {'none'|'individual'|'cluster'} TrafficCamMapDisplayMode
 */

/**
 * @param {TrafficCamLike[]} cameras
 * @param {number} zoom
 * @param {number} south
 * @param {number} west
 * @param {number} north
 * @param {number} east
 */
export function buildTrafficCamMapDisplayPlan(cameras, zoom, south, west, north, east) {
  const total = cameras?.length ?? 0;
  if (!total) {
    return {
      mode: /** @type {TrafficCamMapDisplayMode} */ ('none'),
      total: 0,
      inViewCount: 0,
      visibleClusterCount: 0,
      individuals: /** @type {TrafficCamLike[]} */ ([]),
      clusters: /** @type {TrafficCamCluster[]} */ ([]),
    };
  }
  const z = Number(zoom) || 0;
  if (z >= TRAFFIC_CAM_INDIVIDUAL_ZOOM) {
    return {
      mode: 'individual',
      total,
      inViewCount: countTrafficCamsInBounds(cameras, south, west, north, east),
      visibleClusterCount: 0,
      individuals: cameras,
      clusters: [],
    };
  }
  const cellDeg = trafficCamGridCellDeg(z);
  const allClusters = clusterTrafficCamsByGrid(cameras, cellDeg);
  const visible = allClusters.filter((c) =>
    trafficCamClusterIntersectsBounds(c, south, west, north, east),
  );
  const { clusterCount, camCount } = countTrafficCamClustersInBounds(
    allClusters,
    south,
    west,
    north,
    east,
  );
  return {
    mode: 'cluster',
    total,
    inViewCount: camCount,
    visibleClusterCount: clusterCount,
    individuals: [],
    clusters: visible,
  };
}

/**
 * @param {number} totalCount
 * @param {number} inViewportCount
 * @param {{ cam: TrafficCamLike, distanceM: number }|null|undefined} nearest
 * @param {{ clustered?: boolean, visibleClusterCount?: number, in3d?: boolean, mapMarkerCount?: number, markerHint?: string, compositionLabel?: string, freewayLoadFailed?: boolean }} [opts]
 */
export function formatTrafficCamMapMarkerStatus(
  totalCount,
  inViewportCount,
  nearest,
  opts = {},
) {
  const clustered = Boolean(opts.clustered);
  const visibleClusterCount = opts.visibleClusterCount ?? 0;
  const in3d = Boolean(opts.in3d);
  const mapMarkerCount = opts.mapMarkerCount;
  const markerHint = opts.markerHint || '';
  let msg = `宜蘭即時路況・畫面內 ${inViewportCount} 支・共 ${totalCount} 支`;
  if (typeof mapMarkerCount === 'number' && Number.isFinite(mapMarkerCount)) {
    msg += `・地圖標記 ${mapMarkerCount} 個`;
  }
  if (markerHint) msg += `｜${markerHint}`;
  if (clustered) {
    msg += `・群組 ${visibleClusterCount} 個`;
    msg += '｜縮小顯示群組數字，點群組放大，放大後點📹看影像';
  } else {
    msg += '｜點📹看即時影像';
  }
  if (in3d) msg += '（3D 地圖標記）';
  if (nearest?.cam) {
    const label = trafficCamShortLabel(nearest.cam);
    const dist = formatTrafficCamDistanceLabel(nearest.distanceM);
    if (inViewportCount === 0) {
      msg += `，最近 ${label} ${dist}，點下方跳過去`;
    } else {
      msg += `，最近 ${label} ${dist}`;
    }
  }
  const compositionLabel = opts.compositionLabel || '';
  if (compositionLabel) {
    msg = msg.replace(`・共 ${totalCount} 支`, `・共 ${totalCount} 支（${compositionLabel}）`);
  }
  if (opts.freewayLoadFailed) {
    msg += '｜國道清單載入失敗（省道仍可用）';
  }
  return msg;
}

/** 國道5號宜蘭走廊篩選範圍 */
export const FREEWAY5_YILAN_BBOX = {
  minLat: 24.45,
  maxLat: 25.05,
  minLon: 121.5,
  maxLon: 122.0,
};

/** @type {string} */
export const FREEWAY_CCTV_XML_URL =
  'https://tisvcloud.freeway.gov.tw/history/motc20/CCTV.xml';

/**
 * 內建國道5號宜蘭段攝影機（交通部高速公路局開放資料，
 * 政府資料開放授權條款第1版；2027-01-02 整理）。
 * 官方 XML 在瀏覽器 fetch 失敗/CORS 時用這份保證國5標記出現；
 * fetch 成功時改用官方最新清單。
 */
export const EMBEDDED_FREEWAY5_YILAN_CAMS = [
  ['CCTV-N5-S-28.235-M', '28K+235', '坪林交控交流道→頭城交流道 南下', 24.847, 121.7906, '450a785c-8508-4408-bb50-13825ca9a9fb'],
  ['CCTV-N5-N-28.287-M', '28K+287', '頭城交流道→坪林交控交流道 北上（雪隧北上入口）', 24.8469, 121.791, 'ae7589c2-44e0-41f9-a35a-77296f23a1b2'],
  ['CCTV-N5-S-28.642-M', '28K+642', '坪林交控交流道→頭城交流道 南下', 24.8436, 121.7891, 'e7621fc4-0e25-4d70-8033-e76698cd0c64'],
  ['CCTV-N5-S-29.512-M', '29K+512', '坪林交控交流道→頭城交流道 南下', 24.8359, 121.7899, 'a489a16d-7967-4454-bc23-7d7435712eec'],
  ['CCTV-N5-N-30.000-M', '30K+000', '坪林-頭城路段 北上', 24.8304, 121.792, '3b9ea9fd-bfba-4685-b789-6646ed005632'],
  ['CCTV-N5-S-31.633-M', '31K+633', '頭城交流道→宜蘭交流道 南下', 24.8201, 121.7828, '84348cea-3e53-44bc-93b0-606cca0e617c'],
  ['CCTV-N5-N-33.650-M', '33K+650', '宜蘭交流道→頭城交流道 北上', 24.8027, 121.7825, '0d2d6851-aad0-4154-8101-e2afb5db0990'],
  ['CCTV-N5-N-36.119-M', '36K+119', '宜蘭交流道→頭城交流道 北上', 24.7813, 121.7781, 'a080c739-d014-48ad-9602-1b7a897efa37'],
  ['CCTV-N5-S-38.130-M', '38K+130', '頭城交流道→宜蘭交流道 南下', 24.7634, 121.7779, '6509ba80-afd0-4b41-ac52-331b23ebc73e'],
  ['CCTV-N5-N-40.300-M', '40K+300', '羅東交流道→宜蘭交流道 北上', 24.7447, 121.7815, '457d95ef-72e3-4f45-85d9-dca60abc2be3'],
  ['CCTV-N5-S-41.126-M', '41K+126', '宜蘭交流道→羅東交流道 南下', 24.7372, 121.7815, '8bc74fea-bf24-4690-ade1-c51c8a1d4a8c'],
  ['CCTV-N5-N-42.224-M', '42K+224', '羅東交流道→宜蘭交流道 北上', 24.7279, 121.7841, 'fa8afc30-7da4-48ef-97f5-f1204b2dd676'],
  ['CCTV-N5-S-44.432-M', '44K+432', '宜蘭交流道→羅東交流道 南下', 24.7088, 121.7899, 'ddf85939-21d0-4b3b-9ae7-f2a8b5fbae36'],
  ['CCTV-N5-N-46.336-M', '46K+336', '羅東交流道→宜蘭交流道 北上', 24.6921, 121.7908, 'a5fd1297-d774-42c4-a0e4-bb939f4734b9'],
  ['CCTV-N5-S-47.860-M', '47K+860', '羅東交流道→蘇澳交流道 南下', 24.6786, 121.7937, '3382642f-e1da-4243-8495-9693cc3453e6'],
  ['CCTV-N5-N-48.132-M', '48K+132', '蘇澳交流道→羅東交流道 北上', 24.6765, 121.7943, 'ee43e3ad-703f-4b69-a54d-ce408506397f'],
  ['CCTV-N5-N-49.570-M', '49K+570', '蘇澳交流道→羅東交流道 北上', 24.6645, 121.7988, '1ef354ac-7425-4651-a26f-12d13029bd13'],
  ['CCTV-N5-N-51.353-M', '51K+353', '蘇澳交流道→羅東交流道 北上', 24.6499, 121.8046, 'd14dde01-53f8-4e92-a5ea-56caae2e6f9e'],
  ['CCTV-N5-S-53.245-M', '53K+245', '羅東交流道→蘇澳交流道 南下', 24.6329, 121.8066, '56ae9239-1af6-48a8-a88d-65866f971391'],
  ['CCTV-N5-N-54.266-M', '54K+266', '蘇澳服務區→蘇澳交流道 北上', 24.6199, 121.823, 'a9e31dbc-3260-4251-97e5-06adfd2bdfc2'],
].map(([id, mile, desc, lat, lon, cameraUuid]) => {
  const stream = `https://cctvn5.freeway.gov.tw/abs2mjpg/bmjpg?camera=${cameraUuid}`;
  return {
    id,
    road: '國道5號',
    mile,
    desc,
    lat,
    lon,
    stream,
    snapshot: deriveFreewaySnapshotUrl(stream),
    source: 'freeway',
  };
});

export const TRAFFIC_CAM_ATTRIBUTION_PROVINCIAL =
  '影像：交通部公路局（政府資料開放授權條款第1版）';

export const TRAFFIC_CAM_ATTRIBUTION_FREEWAY =
  '影像：交通部高速公路局（政府資料開放授權條款第1版）';

/**
 * @param {TrafficCamLike & { source?: string }} [cam]
 * @returns {string}
 */
export function trafficCamAttribution(cam) {
  if (cam?.source === 'freeway') return TRAFFIC_CAM_ATTRIBUTION_FREEWAY;
  return TRAFFIC_CAM_ATTRIBUTION_PROVINCIAL;
}

/**
 * @param {string} url
 * @param {number} [t]
 * @returns {string}
 */
export function trafficCamSnapshotUrlWithCacheBuster(url, t = Date.now()) {
  if (!url) return '';
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}t=${t}`;
}

/**
 * @param {string} raw
 */
function decodeXmlEntityText(raw) {
  if (!raw) return '';
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, '$1')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .trim();
}

/**
 * @param {string} block
 * @param {string[]} localNames
 */
function xmlBlockField(block, localNames) {
  for (const name of localNames) {
    const re = new RegExp(
      `<([A-Za-z0-9_:-]*:)?${name}\\b[^>]*>([\\s\\S]*?)<\\/([A-Za-z0-9_:-]*:)?${name}>`,
      'i',
    );
    const m = block.match(re);
    if (m) return decodeXmlEntityText(m[2]);
  }
  return '';
}

/**
 * @param {string} roadName
 * @param {string} roadId
 */
function isNationalFreeway5(roadName, roadId) {
  const name = (roadName || '').trim();
  if (name.includes('國道5號') || name.includes('國道五號')) return true;
  const id = (roadId || '').trim().toUpperCase();
  if (id === '5' || id === 'N5' || id === '0005') return true;
  if (/^N?0*5$/.test(id.replace(/\s/g, ''))) return true;
  return false;
}

/**
 * @param {number} lat
 * @param {number} lon
 */
function inFreeway5YilanBbox(lat, lon) {
  return (
    lat >= FREEWAY5_YILAN_BBOX.minLat &&
    lat <= FREEWAY5_YILAN_BBOX.maxLat &&
    lon >= FREEWAY5_YILAN_BBOX.minLon &&
    lon <= FREEWAY5_YILAN_BBOX.maxLon
  );
}

/**
 * @param {string} raw
 * @returns {string}
 */
export function formatFreewayLocationMile(raw) {
  const text = (raw || '').trim();
  if (!text) return '';
  const kmMatch = text.match(/^(\d+)\s*[Kk]\s*\+\s*(\d+)/);
  if (kmMatch) {
    const km = String(parseInt(kmMatch[1], 10));
    const m = String(parseInt(kmMatch[2], 10)).padStart(3, '0');
    return `${km}K+${m}`;
  }
  const decMatch = text.match(/^(\d+(?:\.\d+)?)/);
  const decimal = decMatch ? Number(decMatch[1]) : NaN;
  if (Number.isFinite(decimal)) {
    const km = Math.floor(decimal);
    const meters = Math.round((decimal - km) * 1000);
    return `${km}K+${String(meters).padStart(3, '0')}`;
  }
  return text;
}

/**
 * @param {string} dir
 * @returns {string}
 */
export function formatFreewayRoadDirection(dir) {
  const d = (dir || '').trim();
  if (!d) return '';
  const upper = d.toUpperCase();
  const map = {
    N: '北上',
    S: '南下',
    E: '東向',
    W: '西向',
  };
  if (map[upper]) return map[upper];
  if (/北/.test(d) && !/南北/.test(d)) return d.includes('上') ? d : '北上';
  if (/南/.test(d) && !/南北/.test(d)) return d.includes('下') ? d : '南下';
  if (/東/.test(d)) return d.includes('向') ? d : '東向';
  if (/西/.test(d)) return d.includes('向') ? d : '西向';
  return d;
}

/**
 * @param {string} stream
 * @returns {string}
 */
export function deriveFreewaySnapshotUrl(stream) {
  const s = (stream || '').trim();
  if (!s) return '';
  if (/\/abs2mjpg\/bmjpg\b/i.test(s)) {
    return s.replace(/\/abs2mjpg\/bmjpg\b/i, '/abs2mjpg/jpg');
  }
  if (/\/live-view\/mjpg\/video\.cgi\b/i.test(s)) {
    return s.replace(/\/live-view\/mjpg\/video\.cgi\b/i, '/live-view/jpg/image.cgi');
  }
  if (/video\.cgi/i.test(s)) {
    return s.replace(/video\.cgi/i, 'image.cgi');
  }
  return '';
}

/**
 * @param {string} start
 * @param {string} end
 * @param {string} directionLabel
 */
function buildFreewayCamDesc(start, end, directionLabel) {
  const parts = [];
  const s = (start || '').trim();
  const e = (end || '').trim();
  if (s && e && s !== e) parts.push(`${s}→${e}`);
  else if (s) parts.push(s);
  else if (e) parts.push(e);
  if (directionLabel) parts.push(directionLabel);
  return parts.join(' ');
}

/**
 * @param {string} xmlText
 * @returns {Array<{ id: string, road: string, mile: string, desc: string, lat: number, lon: number, stream: string, snapshot: string, source: 'freeway' }>}
 */
export function parseFreewayCctvXml(xmlText) {
  if (!xmlText || typeof xmlText !== 'string') return [];
  const blocks = xmlText.match(/<CCTV\b[\s\S]*?<\/CCTV>/gi) || [];
  const out = [];
  for (const block of blocks) {
    const id = xmlBlockField(block, ['CCTVID', 'cctvId', 'CctvId']);
    const roadName = xmlBlockField(block, ['RoadName', 'roadName']);
    const roadId = xmlBlockField(block, ['RoadID', 'RoadId', 'roadId']);
    if (!isNationalFreeway5(roadName, roadId)) continue;
    const lat = Number(xmlBlockField(block, ['PositionLat', 'positionLat', 'Lat']));
    const lon = Number(xmlBlockField(block, ['PositionLon', 'positionLon', 'Lon', 'Lng']));
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    if (!inFreeway5YilanBbox(lat, lon)) continue;
    const stream = xmlBlockField(block, ['VideoStreamURL', 'videoStreamURL', 'StreamURL']).trim();
    if (!/^https?:\/\//i.test(stream)) continue;
    const mile = formatFreewayLocationMile(xmlBlockField(block, ['LocationMile', 'locationMile']));
    const start = xmlBlockField(block, ['Start', 'start']);
    const end = xmlBlockField(block, ['End', 'end']);
    const dirRaw = xmlBlockField(block, ['RoadDirection', 'roadDirection']);
    const directionLabel = formatFreewayRoadDirection(dirRaw);
    const desc = buildFreewayCamDesc(start, end, directionLabel);
    const snapshot = deriveFreewaySnapshotUrl(stream);
    out.push({
      id: id || stream,
      road: roadName.includes('國道') ? roadName : '國道5號',
      mile,
      desc,
      lat,
      lon,
      stream,
      snapshot,
      source: 'freeway',
    });
  }
  return out;
}

/**
 * @param {string} mile
 * @returns {number|null}
 */
function trafficCamMileKmNumber(mile) {
  const text = (mile || '').trim();
  if (!text) return null;
  const m = text.match(/(\d+)\s*[Kk]\s*\+\s*(\d+)/);
  if (m) return parseInt(m[1], 10) + parseInt(m[2], 10) / 1000;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
}

/**
 * @param {string} a
 * @param {string} b
 */
function trafficCamMilesNear(a, b) {
  const ka = trafficCamMileKmNumber(a);
  const kb = trafficCamMileKmNumber(b);
  if (ka == null || kb == null) return false;
  return Math.abs(ka - kb) <= 0.6;
}

/**
 * @param {TrafficCamLike[]} provincial
 * @param {TrafficCamLike[]} freeway
 * @returns {TrafficCamLike[]}
 */
export function mergeTrafficCams(provincial, freeway) {
  const prov = Array.isArray(provincial) ? provincial : [];
  const fw = Array.isArray(freeway) ? freeway : [];
  /** @type {TrafficCamLike[]} */
  const merged = [];
  const seenId = new Set();
  const seenStream = new Set();

  const pushCam = (cam) => {
    if (!cam) return;
    const id = (cam.id || '').trim();
    const stream = (cam.stream || '').trim();
    if (id && seenId.has(id)) return;
    if (stream && seenStream.has(stream)) return;
    if (id) seenId.add(id);
    if (stream) seenStream.add(stream);
    merged.push(cam);
  };

  for (const cam of fw) pushCam(cam);

  for (const cam of prov) {
    const road = (cam.road || '').trim();
    const isProvincialN5 = road.includes('國道5號') || road.includes('國道五號');
    if (isProvincialN5) {
      const dupFreeway = fw.some(
        (f) =>
          f.source === 'freeway' &&
          haversineMeters(cam.lat, cam.lon, f.lat, f.lon) <= 50 &&
          trafficCamMilesNear(cam.mile, f.mile),
      );
      if (dupFreeway) continue;
    }
    const id = (cam.id || '').trim();
    const stream = (cam.stream || '').trim();
    if (id && seenId.has(id)) continue;
    if (stream && seenStream.has(stream)) continue;
    pushCam(cam);
  }
  return merged;
}

/**
 * @param {number} lat1
 * @param {number} lon1
 * @param {number} lat2
 * @param {number} lon2
 * @returns {string} 八方位中文
 */
export function bearingLabel(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  let brng = (toDeg(Math.atan2(y, x)) + 360) % 360;
  const sectors = ['北', '東北', '東', '東南', '南', '西南', '西', '西北'];
  const idx = Math.round(brng / 45) % 8;
  return sectors[idx];
}

/**
 * @param {Rarity} rarity
 * @param {'普通球'|'高級球'} ball
 * @param {number} timingQuality 0~1，越接近 1 時機越好
 * @returns {number} 0~1 成功率
 */
export function catchChance(rarity, ball, timingQuality) {
  const q = Math.max(0, Math.min(1, timingQuality));
  const baseByRarity = { 普通: 0.55, 稀有: 0.38, 史詩: 0.26, 傳說: 0.16 };
  const ballMul = ball === '高級球' ? 1.35 : 1;
  const timingMul = 0.35 + 0.65 * q;
  const chance = baseByRarity[rarity] * ballMul * timingMul;
  return Math.max(0.05, Math.min(0.95, chance));
}

/** 捕捉範圍半徑（公尺） */
export const CATCH_RADIUS_M = 60;

/** 附近生成怪獸數量 */
export const SPAWN_COUNT = 7;

/** 生成距離範圍（公尺） */
export const SPAWN_MIN_M = 25;
export const SPAWN_MAX_M = 180;

/**
 * 簡易可重現 RNG（mulberry32）
 * @param {number} seed
 */
export function createRng(seed) {
  let t = seed >>> 0;
  return function rng() {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 在玩家周圍生成偏移（緯度經度）
 * @param {number} count
 * @param {() => number} rng 0~1
 * @param {number} [centerLat]
 * @returns {{ dLat: number, dLon: number, distM: number }[]}
 */
export function spawnOffsets(count, rng, centerLat = 25.04) {
  const cosLat = Math.cos((centerLat * Math.PI) / 180);
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const angle = rng() * Math.PI * 2;
    const distM = SPAWN_MIN_M + rng() * (SPAWN_MAX_M - SPAWN_MIN_M);
    const dNorth = distM * Math.cos(angle);
    const dEast = distM * Math.sin(angle);
    const dLat = dNorth / 111320;
    const dLon = dEast / (111320 * cosLat);
    out.push({ dLat, dLon, distM });
  }
  return out;
}

export function getMonsterById(id) {
  return MONSTERS.find((m) => m.id === id) ?? null;
}

/** 手動行走速度（公尺/秒） */
export const WALK_SPEED_MPS = 12;

/** 點按方向鍵單步距離（公尺） */
export const TAP_STEP_M = 6;

/** 手動移動速度倍率選項 */
export const MOVE_SPEED_MULTIPLIERS = [1, 10, 100];

/**
 * 正規化移動速度倍率（僅接受 1 / 10 / 100）
 * @param {unknown} value
 * @returns {1|10|100}
 */
export function normalizeMoveSpeedMultiplier(value) {
  const n = value === '' || value == null ? NaN : Number(value);
  if (MOVE_SPEED_MULTIPLIERS.includes(n)) return /** @type {1|10|100} */ (n);
  return 1;
}

const METERS_PER_DEG_LAT = 111320;

/**
 * @param {Set<string>|string[]} keys 'up'|'down'|'left'|'right'
 * @returns {{ nx: number, ny: number }|null} 正規化方向；無按鍵為 null
 */
export function movementVectorFromKeys(keys) {
  const set = keys instanceof Set ? keys : new Set(keys);
  let nx = 0;
  let ny = 0;
  if (set.has('up')) ny += 1;
  if (set.has('down')) ny -= 1;
  if (set.has('left')) nx -= 1;
  if (set.has('right')) nx += 1;
  if (nx === 0 && ny === 0) return null;
  const len = Math.hypot(nx, ny) || 1;
  return { nx: nx / len, ny: ny / len };
}

/**
 * @param {number} lat
 * @param {number} lng
 * @param {{ nx: number, ny: number }} vec 正規化方向
 * @param {number} meters 移動距離（公尺）
 * @returns {{ lat: number, lng: number }}
 */
export function stepPosition(lat, lng, vec, meters) {
  const cosLat = Math.cos((lat * Math.PI) / 180);
  const north = vec.ny * meters;
  const east = vec.nx * meters;
  return {
    lat: lat + north / METERS_PER_DEG_LAT,
    lng: lng + east / (METERS_PER_DEG_LAT * cosLat),
  };
}

/** Mapillary 搜尋 bbox 邊長上限（度）；實際邊長為 2×deltaDeg */
export const MAPILLARY_BBOX_MAX_SPAN_DEG = 0.01;

/**
 * Mapillary API v4 用的 bbox 字串：west,south,east,north
 * @param {number} lat
 * @param {number} lon
 * @param {number} deltaDeg 玩家位置 ±deltaDeg（邊長 2×deltaDeg，須 < 0.01°）
 * @returns {string}
 */
export function bboxFor(lat, lon, deltaDeg) {
  const west = lon - deltaDeg;
  const south = lat - deltaDeg;
  const east = lon + deltaDeg;
  const north = lat + deltaDeg;
  return `${west},${south},${east},${north}`;
}

/** 單一 tile 半寬（度）；整體邊長 2×此值，須 < MAPILLARY_BBOX_MAX_SPAN_DEG */
export const MAPILLARY_TILE_HALF_SPAN_DEG = MAPILLARY_BBOX_MAX_SPAN_DEG / 2 - 1e-7;

/** 街景搜尋由近到遠的半徑（公尺） */
export const MAPILLARY_SEARCH_RADIUS_STEPS_M = [250, 500, 1000, 2000];

/**
 * 將公尺半徑換算為以該緯度為準的南北、東西半寬（度）
 * @param {number} lat
 * @param {number} radiusM
 */
export function metersRadiusToHalfSpanDeg(lat, radiusM) {
  const dLat = radiusM / METERS_PER_DEG_LAT;
  const cosLat = Math.cos((lat * Math.PI) / 180);
  const dLon = radiusM / (METERS_PER_DEG_LAT * cosLat);
  return { dLat, dLon };
}

/**
 * 以 grid 切出多個 bbox 字串，覆蓋中心點半徑內正方形；每 tile 邊長 < 0.01°
 * @param {number} lat
 * @param {number} lon
 * @param {number} radiusM
 * @returns {string[]}
 */
export function tileBboxesForRadius(lat, lon, radiusM) {
  const { dLat, dLon } = metersRadiusToHalfSpanDeg(lat, radiusM);
  const south = lat - dLat;
  const north = lat + dLat;
  const west = lon - dLon;
  const east = lon + dLon;
  const step = MAPILLARY_TILE_HALF_SPAN_DEG * 2;
  const bboxes = [];
  for (let y = south; y < north - 1e-15; y += step) {
    const tileNorth = Math.min(north, y + step);
    for (let x = west; x < east - 1e-15; x += step) {
      const tileEast = Math.min(east, x + step);
      bboxes.push(`${x},${y},${tileEast},${tileNorth}`);
    }
  }
  return bboxes;
}

/**
 * @param {number} west
 * @param {number} south
 * @param {number} east
 * @param {number} north
 */
export function bboxSpanDeg(west, south, east, north) {
  return { lonSpan: east - west, latSpan: north - south };
}

/**
 * @param {MapillaryImageLike[]} images
 * @returns {MapillaryImageLike[]}
 */
export function dedupeMapillaryImages(images) {
  const seen = new Set();
  const out = [];
  for (const img of images) {
    if (!img?.id || seen.has(img.id)) continue;
    seen.add(img.id);
    out.push(img);
  }
  return out;
}

/**
 * 街景 API 回應是否仍對應最新請求序（較新請求已到則捨棄舊結果）
 * @param {number} fetchSeq 本次 fetch 開始時的序號
 * @param {number} latestSeq 目前最新序號
 */
export function streetApplyResultAllowed(fetchSeq, latestSeq) {
  return fetchSeq === latestSeq;
}

/**
 * @typedef {Object} MapillaryImageLike
 * @property {string} id
 * @property {{ coordinates: [number, number] }} [geometry]
 * @property {{ coordinates: [number, number] }} [computed_geometry]
 */

/**
 * Mapillary 影像座標：computed_geometry 優先，否則 geometry
 * @param {MapillaryImageLike|object|null|undefined} img
 * @returns {[number, number]|null} [經度, 緯度]
 */
export function imageCoordinates(img) {
  const computed = img?.computed_geometry?.coordinates;
  if (Array.isArray(computed) && computed.length >= 2) return [computed[0], computed[1]];
  const geom = img?.geometry?.coordinates;
  if (Array.isArray(geom) && geom.length >= 2) return [geom[0], geom[1]];
  return null;
}

/**
 * Mapillary token 分類。Client token 為 MLY|<數字 app id>|<secret>；
 * Client secret 也可能以 MLY| 開頭（例如 MLY||<secret>），Graph API 會接受但回空資料。
 * 只回傳結構與長度，不回傳內容。
 * @param {string|null|undefined} token
 * @returns {{ ok: boolean, kind: 'empty'|'client'|'secret_like'|'non_client'|'mly_malformed', appIdLength: number, secretLength: number }}
 */
export function classifyMapillaryToken(token) {
  const t = (typeof token === 'string' ? token : '').trim();
  if (!t) return { ok: false, kind: 'empty', appIdLength: 0, secretLength: 0 };
  if (!t.startsWith('MLY|')) {
    return { ok: false, kind: 'non_client', appIdLength: 0, secretLength: 0 };
  }
  const parts = t.split('|');
  if (parts.length !== 3 || !parts[2]) {
    return {
      ok: false,
      kind: 'mly_malformed',
      appIdLength: parts[1]?.length ?? 0,
      secretLength: parts[2]?.length ?? 0,
    };
  }
  const appIdLength = parts[1].length;
  const secretLength = parts[2].length;
  if (/^\d+$/.test(parts[1])) {
    return { ok: true, kind: 'client', appIdLength, secretLength };
  }
  return { ok: false, kind: 'secret_like', appIdLength, secretLength };
}

/**
 * 組 Mapillary /images 搜尋 URL（純函式，供測試）。
 * 官方範例以 access_token 網址參數查詢；header 模式不把 token 放進網址。
 */
export function mapillaryImagesUrl({ bbox, token, fields, limit, authMode }) {
  const url = new URL('https://graph.mapillary.com/images');
  if (authMode === 'query') url.searchParams.set('access_token', token);
  url.searchParams.set('fields', fields);
  url.searchParams.set('bbox', bbox);
  url.searchParams.set('limit', String(limit));
  return url.toString();
}

/**
 * 單一半徑的 bbox tiles 查詢，含授權 fallback（fetchTile 可注入 mock）。
 * 先用官方範例的 access_token 網址參數；若 401/403 或 HTTP 200 空資料，
 * 再用 Authorization 標頭查同一批 tiles，避免「標頭 200 空資料」擋住另一種授權。
 * @param {string[]} bboxes
 * @param {(bbox: string, authMode: 'query'|'header') => Promise<{ok:boolean,status:number,data:object[],apiError?:string|null,authModeUsed?:string}>} fetchTile
 * @param {'query'|'header'|null} [preferredAuth]
 */
export async function fetchMapillaryRadiusWithAuthFallback(bboxes, fetchTile, preferredAuth = null) {
  const modes = preferredAuth ? [preferredAuth] : ['query', 'header'];
  const attempts = [];
  let lastResults = [];
  for (const mode of modes) {
    const results = await Promise.all(
      bboxes.map(async (bbox) => {
        try {
          return await fetchTile(bbox, mode);
        } catch {
          return { ok: false, status: 0, data: [], apiError: null, authModeUsed: mode };
        }
      }),
    );
    lastResults = results;
    const images = dedupeMapillaryImages(results.flatMap((r) => (r.ok ? r.data ?? [] : [])));
    const okResults = results.filter((r) => r.ok);
    const httpStatus = okResults.length
      ? okResults[okResults.length - 1].status
      : results[results.length - 1]?.status ?? 0;
    attempts.push({ authMode: mode, httpStatus, count: images.length });
    if (images.length) {
      return { images, authMode: mode, attempts, results };
    }
  }
  return { images: [], authMode: preferredAuth || 'query', attempts, results: lastResults };
}

/** 台北 101 探測基準座標（已知有 Mapillary 覆蓋） */
export const STREET_PROBE_TAIPEI101_LAT = 25.0342;
export const STREET_PROBE_TAIPEI101_LON = 121.5659;
/** 探測 bbox 半寬（度）；邊長 2×0.0025 = 0.005° < 0.01° */
export const STREET_PROBE_HALF_SPAN_DEG = 0.0025;

/**
 * 街景 A/B 探測用單一 bbox（west,south,east,north），含中心且邊長 < 0.01°。
 * @param {number} lat
 * @param {number} lon
 * @param {number} [halfSpanDeg]
 */
export function streetProbeBbox(lat, lon, halfSpanDeg = STREET_PROBE_HALF_SPAN_DEG) {
  const west = lon - halfSpanDeg;
  const east = lon + halfSpanDeg;
  const south = lat - halfSpanDeg;
  const north = lat + halfSpanDeg;
  return `${west},${south},${east},${north}`;
}

/**
 * A 組授權嘗試後，B 組應沿用的授權方式（有張數的那次；皆空則網址參數）。
 * @param {{ authMode: string, count: number }[]} attempts
 * @returns {'query'|'header'}
 */
export function resolveProbeAuthMode(attempts) {
  const hit = (attempts ?? []).find((a) => a.count > 0);
  const mode = hit?.authMode;
  return mode === 'header' ? 'header' : 'query';
}

/**
 * 台北101街景探測結論（純邏輯）。
 * @param {{ aCount: number, bCount: number, aStatus: number, bStatus: number }} p
 * @returns {'token_ok_coverage'|'fields_issue'|'token_issue'|'http_error'}
 */
export function classifyStreetProbeResult({ aCount, bCount, aStatus, bStatus }) {
  const ac = aCount ?? 0;
  const bc = bCount ?? 0;
  const as = aStatus ?? 0;
  const bs = bStatus ?? 0;
  const httpErr = (s, count) =>
    count <= 0 && (s === 0 || s === 401 || s === 403 || s === 429 || s >= 500);

  if (ac > 0 && bc > 0) return 'token_ok_coverage';
  if (ac > 0 && bc === 0) return 'fields_issue';

  if (httpErr(as, ac) || httpErr(bs, bc)) return 'http_error';
  if (ac === 0 && bc === 0) return 'token_issue';
  return 'token_issue';
}

/**
 * 探測結論白話文案（不含 token）。
 * @param {'token_ok_coverage'|'fields_issue'|'token_issue'|'http_error'} kind
 * @param {{ httpStatus?: number, apiErrorMessage?: string|null }} [ctx]
 */
export function streetProbeConclusionMessage(kind, ctx = {}) {
  const status = ctx.httpStatus ?? 0;
  const apiSnippet = ctx.apiErrorMessage
    ? String(ctx.apiErrorMessage).slice(0, 120)
    : '';
  if (kind === 'token_ok_coverage') {
    return '這台裝置的 token 正常，台北101查得到；東京查不到是當地覆蓋或座標附近無照片，換大馬路/市區再試。';
  }
  if (kind === 'fields_issue') {
    return 'token 正常，但完整 fields 查不到（程式問題），請截圖回報。';
  }
  if (kind === 'token_issue') {
    return (
      '台北101也查不到：這台裝置存的 token/app 有問題（可能貼錯、貼到別的 app、READ 未開、或 token 已失效）。' +
      '請到 mapillary.com/dashboard/developers 點 Access Token 欄 View 重新複製 Client Token（MLY|數字|…）在這台裝置貼上儲存；' +
      '不要貼 Client secret。手機查得到不代表電腦這份正確，token 只存在各裝置。'
    );
  }
  if (status === 429) {
    return '查詢太頻繁，請稍停幾秒再按測試或關閉街景後重開。';
  }
  if (status === 401 || status === 403) {
    return (
      `HTTP ${status}：token 無效或未授權。請到 mapillary.com/dashboard/developers 點 Access Token 欄 View ` +
      '重新複製 Client Token（MLY|數字|…）在這台裝置貼上儲存；不要貼 Client secret。'
    );
  }
  if (status >= 500) {
    return `HTTP ${status}：Mapillary 服務暫時異常，請稍後再試。${apiSnippet ? `（${apiSnippet}）` : ''}`;
  }
  if (status === 0) {
    return `網路或連線錯誤，無法完成探測。${apiSnippet ? `（${apiSnippet}）` : ''}`;
  }
  return `探測 HTTP ${status} 失敗。${apiSnippet ? `（${apiSnippet}）` : ''}`;
}

/**
 * 探測診斷列（不含 token 內容）
 */
export function formatStreetProbeDiagnostic(d) {
  const coord = `測試座標 ${d.lat.toFixed(4)}°, ${d.lon.toFixed(4)}°`;
  const kindLabel =
    d.tokenKind === 'client'
      ? '疑似 Client token'
      : d.tokenKind === 'secret_like'
        ? '疑似 Client secret'
        : d.tokenKind === 'mly_malformed'
          ? 'MLY 格式異常'
          : d.tokenKind === 'non_client'
            ? '非 Client token'
            : d.tokenKind === 'empty'
              ? '（空）'
              : 'Token';
  const seg =
    d.appIdLength != null && d.secretLength != null && (d.appIdLength > 0 || d.secretLength > 0)
      ? `（app段${d.appIdLength}/尾段${d.secretLength}）`
      : '';
  const tok = `Token：${kindLabel}，長度 ${d.tokenLength}${seg}`;
  const fmtAttempts = (label, attempts) => {
    if (!attempts?.length) return '';
    const s = attempts
      .map((a) => `${a.authMode === 'query' ? '網址' : '標頭'}:${a.httpStatus}/${a.count}`)
      .join(' ');
    return `${label} ${s}`;
  };
  const parts = [coord, tok, fmtAttempts('A組', d.aAttempts), fmtAttempts('B組', d.bAttempts)];
  if (d.apiErrorCode != null || d.apiErrorMessage) {
    const codePart =
      d.apiErrorCode != null
        ? `API code ${d.apiErrorCode}${d.apiErrorSubcode != null ? `/subcode ${d.apiErrorSubcode}` : ''}`
        : 'API';
    const msg = d.apiErrorMessage ? String(d.apiErrorMessage).slice(0, 120) : '';
    parts.push(msg ? `${codePart}: ${msg}` : codePart);
  }
  return parts.filter(Boolean).join(' · ');
}

/**
 * 街景查詢診斷列（純文字，供 UI 與測試；不含 token 內容）
 */
export function formatStreetDebug(d) {
  const coord = `查詢座標 ${d.lat.toFixed(4)}°, ${d.lon.toFixed(4)}°`;
  const kindLabel =
    d.tokenKind === 'client'
      ? '疑似 Client token'
      : d.tokenKind === 'secret_like'
        ? '疑似 Client secret'
        : d.tokenKind === 'mly_malformed'
          ? 'MLY 格式異常'
          : d.tokenMly
            ? 'MLY|是'
            : '非 Client token';
  const seg =
    d.appIdLength != null && d.secretLength != null && (d.appIdLength > 0 || d.secretLength > 0)
      ? `（app段${d.appIdLength}/尾段${d.secretLength}）`
      : '';
  const tok = `Token：${kindLabel}，長度 ${d.tokenLength}${seg}`;
  const counts = (d.radiusCounts ?? [])
    .map(({ radiusM, count, usableCount }) => {
      if (usableCount != null && usableCount !== count) {
        return `${radiusM}m:API${count}/可用${usableCount}`;
      }
      return `${radiusM}m:${count}`;
    })
    .join(' ');
  const parts = [coord, tok];
  if (d.authAttempts?.length) {
    const attempts = d.authAttempts
      .map((a) => `${a.authMode === 'query' ? '網址' : '標頭'}:${a.httpStatus}/${a.count}`)
      .join(' ');
    parts.push(`授權嘗試 ${attempts}`);
  } else {
    const auth = d.authMode === 'query' ? '網址' : d.authMode === 'header' ? '標頭' : '—';
    const http = d.httpStatus != null ? `HTTP ${d.httpStatus}` : 'HTTP —';
    parts.push(`授權：${auth}`, http);
  }
  if (counts) parts.push(counts);
  if (d.apiErrorMessage || d.apiErrorCode != null) {
    const raw = d.apiErrorMessage ? String(d.apiErrorMessage) : '';
    const msg = raw.length > 200 ? `${raw.slice(0, 200)}…` : raw;
    if (d.apiErrorCode != null) {
      const prefix = `API code ${d.apiErrorCode}${
        d.apiErrorSubcode != null ? `/subcode ${d.apiErrorSubcode}` : ''
      }`;
      parts.push(msg ? `${prefix}: ${msg}` : prefix);
    } else if (msg) {
      parts.push(`API：${msg}`);
    }
  }
  return parts.join(' · ');
}

/**
 * @param {MapillaryImageLike[]} images
 * @param {number} lat
 * @param {number} lon
 * @returns {{ image: MapillaryImageLike, distanceM: number }|null}
 */
export function nearestImage(images, lat, lon) {
  if (!images?.length) return null;
  let best = null;
  let bestD = Infinity;
  for (const img of images) {
    const coords = imageCoordinates(img);
    if (!coords) continue;
    const imgLon = coords[0];
    const imgLat = coords[1];
    const d = haversineMeters(lat, lon, imgLat, imgLon);
    if (d < bestD) {
      bestD = d;
      best = img;
    }
  }
  if (!best) return null;
  return { image: best, distanceM: bestD };
}

/**
 * 街景查詢位置門檻：距上次查詢點超過 minMeters 才應重新查（首次無上次點則 true）
 * @param {number|null|undefined} lastLat
 * @param {number|null|undefined} lastLon
 * @param {number} lat
 * @param {number} lon
 * @param {number} [minMeters=25]
 */
export function shouldRefreshStreet(lastLat, lastLon, lat, lon, minMeters = 25, force = false) {
  if (force) return true;
  if (lastLat == null || lastLon == null) return true;
  return haversineMeters(lastLat, lastLon, lat, lon) >= minMeters;
}

/** Nominatim reverse 查詢：同位置半徑（公尺）內視為未移動 */
export const REVERSE_GEO_SAME_POINT_M = 3;

/** 移動未達此距離且未逾時則不重新查縣市 */
export const REVERSE_GEO_NEAR_RADIUS_M = 500;

/** 與 REVERSE_GEO_NEAR_RADIUS_M 配對的最短間隔（毫秒） */
export const REVERSE_GEO_NEAR_MAX_AGE_MS = 30000;

/** 兩次 Nominatim 請求最小間隔（毫秒） */
export const REVERSE_GEO_MIN_REQUEST_INTERVAL_MS = 1100;

/**
 * @param {number} multiplier
 * @returns {number} 手動按住移動的 km/h
 */
export function manualSpeedKmh(multiplier) {
  return WALK_SPEED_MPS * normalizeMoveSpeedMultiplier(multiplier) * 3.6;
}

/**
 * @param {number} kmh
 * @returns {string} 例如「速率 43.2 km/h」
 */
export function formatSpeedKmh(kmh) {
  if (!Number.isFinite(kmh) || kmh <= 0) return '速率 0 km/h';
  if (kmh < 100) return `速率 ${kmh.toFixed(1)} km/h`;
  return `速率 ${Math.round(kmh)} km/h`;
}

const REVERSE_MAIN_KEYS = ['county', 'city', 'state', 'town', 'municipality'];
const REVERSE_DISTRICT_KEYS = ['city_district', 'district', 'borough', 'town', 'municipality'];
const REVERSE_IGNORE_KEYS = new Set(['suburb', 'neighbourhood', 'quarter', 'hamlet', 'village']);

/** 噴射客機巡航約 250 m/s（≈900 km/h） */
export const FLIGHT_SPEED_MPS = 250;

/**
 * @param {string} v
 * @returns {boolean}
 */
function reverseLabelRejected(v) {
  if (!v || typeof v !== 'string') return true;
  const t = v.trim();
  if (!t) return true;
  if (t.includes('次分區')) return true;
  if (/[里村鄰]$/.test(t)) return true;
  return false;
}

/**
 * @param {string|null|undefined} country
 * @param {string} main
 */
function isTaiwanPlace(country, main) {
  const c = typeof country === 'string' ? country.trim() : '';
  if (c === '臺灣' || c === '台灣' || c === 'Taiwan') return true;
  if (!c && main && /[縣市]$/.test(main)) return true;
  return false;
}

/**
 * 從 Nominatim address 組縣市／國家 HUD 標籤
 * @param {Record<string, string>|null|undefined} address
 * @param {string|null|undefined} displayName
 * @returns {string}
 */
export function pickCountyLabel(address, displayName) {
  const addr = address && typeof address === 'object' ? address : null;

  const pickFromKeys = (keys, skipMain) => {
    if (!addr) return '';
    for (const k of keys) {
      if (REVERSE_IGNORE_KEYS.has(k)) continue;
      const v = addr[k];
      if (typeof v !== 'string') continue;
      const t = v.trim();
      if (reverseLabelRejected(t)) continue;
      if (skipMain && t === skipMain) continue;
      return t;
    }
    return '';
  };

  if (!addr) {
    if (!displayName) return '';
    const first = String(displayName).split(',')[0].trim();
    if (reverseLabelRejected(first)) return '';
    return first;
  }

  const main = pickFromKeys(REVERSE_MAIN_KEYS, '');
  const district = pickFromKeys(REVERSE_DISTRICT_KEYS, main);
  const countryRaw = typeof addr.country === 'string' ? addr.country.trim() : '';
  const country = reverseLabelRejected(countryRaw) ? '' : countryRaw;

  if (main && isTaiwanPlace(country, main)) {
    if (district) return `${main}・${district}`;
    return main;
  }

  if (country && main && country !== main) return `${country}・${main}`;
  if (country) return country;
  if (main) return main;

  if (displayName) {
    const first = String(displayName).split(',')[0].trim();
    if (reverseLabelRejected(first)) return '';
    return first;
  }
  return '';
}

/**
 * @param {number} lng
 * @returns {number}
 */
function normalizeLng(lng) {
  let x = lng;
  while (x > 180) x -= 360;
  while (x < -180) x += 360;
  return x;
}

/**
 * @param {number} lat
 * @param {number} lng
 * @returns {[number, number, number]}
 */
function latLngToUnit(lat, lng) {
  const latR = (lat * Math.PI) / 180;
  const lngR = (lng * Math.PI) / 180;
  const cl = Math.cos(latR);
  return [cl * Math.cos(lngR), cl * Math.sin(lngR), Math.sin(latR)];
}

/**
 * @param {[number, number, number]} v
 * @returns {{ lat: number, lng: number }}
 */
function unitToLatLng(v) {
  const [x, y, z] = v;
  const len = Math.hypot(x, y, z);
  if (len < 1e-12) return { lat: 0, lng: 0 };
  const nx = x / len;
  const ny = y / len;
  const nz = z / len;
  const lat = (Math.asin(Math.max(-1, Math.min(1, nz))) * 180) / Math.PI;
  const lng = normalizeLng((Math.atan2(ny, nx) * 180) / Math.PI);
  return { lat, lng };
}

/**
 * 球面大圓航線座標（端點精確）
 * @param {{ lat: number, lng: number }} start
 * @param {{ lat: number, lng: number }} end
 * @param {number} [segments]
 * @returns {{ lat: number, lng: number }[]}
 */
export function greatCircleCoords(start, end, segments) {
  const sLat = Number(start.lat);
  const sLng = normalizeLng(Number(start.lng));
  const eLat = Number(end.lat);
  const eLng = normalizeLng(Number(end.lng));
  if (![sLat, sLng, eLat, eLng].every(Number.isFinite)) {
    return [
      { lat: Number.isFinite(sLat) ? sLat : 0, lng: Number.isFinite(sLng) ? sLng : 0 },
      { lat: Number.isFinite(eLat) ? eLat : 0, lng: Number.isFinite(eLng) ? eLng : 0 },
    ];
  }
  const distM = haversineMeters(sLat, sLng, eLat, eLng);
  if (distM < 1) {
    return [
      { lat: sLat, lng: sLng },
      { lat: eLat, lng: eLng },
    ];
  }
  let n = segments;
  if (!Number.isFinite(n) || n < 2) {
    n = Math.round(distM / 40_000);
    n = Math.max(64, Math.min(256, n));
  }
  n = Math.max(2, Math.floor(n));

  let va = latLngToUnit(sLat, sLng);
  let vb = latLngToUnit(eLat, eLng);
  let dot = va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2];
  dot = Math.max(-1, Math.min(1, dot));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  const coords = [];
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    let lat;
    let lng;
    if (sinOmega < 1e-10) {
      lat = sLat + (eLat - sLat) * t;
      lng = normalizeLng(sLng + (eLng - sLng) * t);
    } else {
      const a = Math.sin((1 - t) * omega) / sinOmega;
      const b = Math.sin(t * omega) / sinOmega;
      const vx = a * va[0] + b * vb[0];
      const vy = a * va[1] + b * vb[1];
      const vz = a * va[2] + b * vb[2];
      const pt = unitToLatLng([vx, vy, vz]);
      lat = pt.lat;
      lng = pt.lng;
    }
    if (i === 0) {
      lat = sLat;
      lng = sLng;
    } else if (i === n) {
      lat = eLat;
      lng = eLng;
    }
    coords.push({ lat, lng });
  }
  return coords;
}

/**
 * 跨 ±180° 經線時切段，避免 2D/3D 畫線橫掃全圖
 * @param {{ lat: number, lng: number }[]} coords
 * @returns {{ lat: number, lng: number }[][]}
 */
export function splitRouteAtAntimeridian(coords) {
  if (!coords?.length) return [];
  if (coords.length === 1) return [[coords[0]]];

  const segments = [];
  let cur = [coords[0]];
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const next = coords[i];
    const dlng = Math.abs(next.lng - prev.lng);
    if (dlng > 180) {
      if (cur.length >= 1) segments.push(cur);
      cur = [next];
    } else {
      cur.push(next);
    }
  }
  if (cur.length) segments.push(cur);
  return segments.length ? segments : [coords];
}

/**
 * @param {{ lat: number, lng: number }} a
 * @param {{ lat: number, lng: number }} b
 * @returns {number} 0..360，北 0、東 90
 */
export function bearingDegrees(a, b) {
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const dLon = ((b.lng - a.lng) * Math.PI) / 180;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  let brng = (Math.atan2(y, x) * 180) / Math.PI;
  brng = (brng + 360) % 360;
  return brng;
}

/**
 * @param {number} progress 0..1 沿路進度
 * @returns {number} 0..1 巡航高度係數
 */
export function flightAltitudeFactor(progress) {
  const p = Math.max(0, Math.min(1, progress));
  if (p <= 0 || p >= 1) return 0;
  return Math.sin(Math.PI * p);
}

/**
 * @param {number} progress
 * @returns {string}
 */
export function flightPhaseLabel(progress) {
  const p = progress;
  if (p <= 0) return '待起飛';
  if (p < 0.08) return '起飛中';
  if (p <= 0.92) return '巡航中';
  if (p < 1) return '降落中';
  return '已降落';
}

/**
 * @param {number} multiplier
 * @returns {number} km/h
 */
export function flightSpeedKmh(multiplier) {
  return FLIGHT_SPEED_MPS * normalizeMoveSpeedMultiplier(multiplier) * 3.6;
}

/**
 * @param {'flight'|'road'|'trail'} mode
 * @param {number} multiplier
 * @returns {number} m/s
 */
/** 步道速度選項（km/h）與 localStorage 鍵 */
export const TRAIL_SPEED_OPTIONS_KMH = [5, 15, 45];
export const TRAIL_SPEED_STORAGE_KEY = 'monster-trail-speed-kmh';
export const TRAIL_DEFAULT_SPEED_KMH = 5;
/** 步道手動點按沿路位移（公尺） */
export const TRAIL_TAP_STEP_M = 20;

/**
 * @param {number|null|undefined} kmh
 * @returns {number} 5、15 或 45
 */
export function normalizeTrailSpeedKmh(kmh) {
  const n = Number(kmh);
  if (TRAIL_SPEED_OPTIONS_KMH.includes(n)) return n;
  return TRAIL_DEFAULT_SPEED_KMH;
}

/**
 * @param {number} kmh
 * @returns {number} m/s
 */
export function trailSpeedMps(kmh) {
  return normalizeTrailSpeedKmh(kmh) / 3.6;
}

/**
 * @param {number} kmh
 * @returns {number} km/h（正規化後）
 */
export function trailSpeedKmh(kmh) {
  return normalizeTrailSpeedKmh(kmh);
}

/**
 * @param {'flight'|'road'|'trail'} mode
 * @param {number} multiplier
 * @param {number} [trailKmh=TRAIL_DEFAULT_SPEED_KMH]
 * @returns {number} m/s
 */
export function routeSpeedMps(mode, multiplier, trailKmh = TRAIL_DEFAULT_SPEED_KMH) {
  if (mode === 'flight') return FLIGHT_SPEED_MPS * normalizeMoveSpeedMultiplier(multiplier);
  if (mode === 'trail') return trailSpeedMps(trailKmh);
  return WALK_SPEED_MPS * normalizeMoveSpeedMultiplier(multiplier);
}

/**
 * @param {'flight'|'road'|'trail'} mode
 * @param {number} multiplier
 * @param {number} [trailKmh=TRAIL_DEFAULT_SPEED_KMH]
 * @returns {number} 單次點按沿路距離（公尺）
 */
export function routeTapStepM(mode, multiplier, trailKmh = TRAIL_DEFAULT_SPEED_KMH) {
  const mult = normalizeMoveSpeedMultiplier(multiplier);
  if (mode === 'flight') return 5000 * mult;
  if (mode === 'trail') return TRAIL_TAP_STEP_M;
  return TAP_STEP_M * mult;
}

/** 步道街景輪播：每張停留毫秒 */
export const trailPhotoDwellMs = 8000;

/** 街景切換淡入淡出毫秒 */
export const trailCrossfadeMs = 1500;

/** 步道行走中重新抓取街景的最小路線進度位移（公尺） */
export const TRAIL_STREET_REFETCH_M = 200;

/** 步道 Mapillary 搜尋半徑步進（公尺，與街景模式一致） */
export const MAPILLARY_SEARCH_RADIUS_TRAIL_STEPS_M = [250, 500, 1000, 2000];

/**
 * 步道輪播用：須有縮圖且可解析座標（geometry 或 computed_geometry）。
 * @param {MapillaryImageLike|null|undefined} img
 */
export function isUsableTrailImage(img) {
  if (!img?.thumb_1024_url) return false;
  return imageCoordinates(img) != null;
}

/**
 * @param {MapillaryImageLike[]|null|undefined} images
 * @returns {MapillaryImageLike[]}
 */
export function filterUsableMapillaryImages(images) {
  return (images ?? []).filter(isUsableTrailImage);
}

/** 步道沿路預取位移（公尺，相對目前位置） */
export const TRAIL_PREFETCH_AHEAD_M = [0, 100, 300, 600];

/**
 * 步道預取樣本沿路距離（clamp 至路線終點）
 * @param {number} routeDoneM
 * @param {number} routeTotalM
 * @param {number[]} [aheadOffsetsM]
 */
export function trailPrefetchDistanceSamples(
  routeDoneM,
  routeTotalM,
  aheadOffsetsM = TRAIL_PREFETCH_AHEAD_M,
) {
  const done = Math.max(0, routeDoneM);
  const total = Math.max(0, routeTotalM);
  const remaining = Math.max(0, total - done);
  const seen = new Set();
  /** @type {{ distanceM: number, offsetM: number, clampedOffset: boolean }[]} */
  const out = [];
  for (const off of aheadOffsetsM) {
    const clampedOffset = off > remaining;
    const dist = done + Math.min(off, remaining);
    const key = dist.toFixed(3);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ distanceM: dist, offsetM: off, clampedOffset });
  }
  return out;
}

/**
 * @param {{ lat: number, lng: number }[]} coords
 * @param {number[]} cumDist
 * @param {number} routeDoneM
 * @param {number} routeTotalM
 * @param {number[]} [aheadOffsetsM]
 */
export function trailPrefetchRoutePoints(
  coords,
  cumDist,
  routeDoneM,
  routeTotalM,
  aheadOffsetsM = TRAIL_PREFETCH_AHEAD_M,
) {
  return trailPrefetchDistanceSamples(routeDoneM, routeTotalM, aheadOffsetsM).map((s) => ({
    ...s,
    ...positionAtRouteDistance(coords, cumDist, s.distanceM),
  }));
}

/**
 * @param {MapillaryImageLike[][]} lists
 * @returns {MapillaryImageLike[]}
 */
export function mergeMapillaryImageLists(...lists) {
  return dedupeMapillaryImages(lists.flat().filter(Boolean));
}

/** 步道對位：路線兩側最大允許橫向距離（公尺） */
export const TRAIL_PHOTO_MAX_LATERAL_M = 80;
/** 沿路選圖：容許略落後於 routeDoneM 的公尺數 */
export const TRAIL_PHOTO_ROUTE_TOLERANCE_M = 10;
/** 橫向強偏好：路線 30 公尺內優先於 30–80 公尺 */
export const TRAIL_PHOTO_STRONG_LATERAL_M = 30;
/** 步道對位：允許落在目前進度後方距離（公尺） */
export const TRAIL_PHOTO_ALONG_BEHIND_M = 30;
/** 步道對位：允許落在目前進度前方距離（公尺） */
export const TRAIL_PHOTO_ALONG_AHEAD_M = 180;
/** 步道對位：有罗盘角時，超過此方位差（度）排除；全不符合時保留最佳並標記 */
export const TRAIL_PHOTO_MAX_HEADING_DIFF_DEG = 75;

/**
 * @param {number} refLat
 */
function localMetersScale(refLat) {
  const latR = (refLat * Math.PI) / 180;
  return { mPerLat: 110_540, mPerLng: 111_320 * Math.cos(latR) };
}

/**
 * @param {number} lat
 * @param {number} lng
 * @param {number} refLat
 * @param {number} refLng
 * @param {{ mPerLat: number, mPerLng: number }} scale
 */
function latLngToLocalM(lat, lng, refLat, refLng, scale) {
  return {
    x: (lng - refLng) * scale.mPerLng,
    y: (lat - refLat) * scale.mPerLat,
  };
}

/**
 * @param {number} px
 * @param {number} py
 * @param {number} ax
 * @param {number} ay
 * @param {number} bx
 * @param {number} by
 */
function projectPointOntoSegmentLocal(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  if (len2 < 1e-12) {
    return { t: 0, lateralM: Math.hypot(px - ax, py - ay), x: ax, y: ay };
  }
  let t = ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const x = ax + t * dx;
  const y = ay + t * dy;
  return { t, lateralM: Math.hypot(px - x, py - y), x, y };
}

/**
 * @param {MapillaryImageLike|object} img
 * @returns {number|null}
 */
export function imageCompassAngle(img) {
  const raw = img?.compass_angle;
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  return ((n % 360) + 360) % 360;
}

/**
 * @param {number} a 0..360
 * @param {number} b 0..360
 * @returns {number} 0..180
 */
export function headingDiffDegrees(a, b) {
  const da = ((a % 360) + 360) % 360;
  const db = ((b % 360) + 360) % 360;
  let d = Math.abs(da - db);
  if (d > 180) d = 360 - d;
  return d;
}

/**
 * @param {{ lat: number, lng: number }[]} coords
 * @param {number[]} cum
 * @param {number} distM
 * @param {number} [routeTotalM]
 * @returns {number} 0..360
 */
export function routeBearingAtDistance(coords, cum, distM, routeTotalM) {
  const total = routeTotalM ?? cum[cum.length - 1] ?? 0;
  const eps = Math.min(3, Math.max(1, total * 0.001));
  const a = positionAtRouteDistance(coords, cum, distM);
  const b = positionAtRouteDistance(coords, cum, Math.min(total, distM + eps));
  return bearingDegrees(a, b);
}

/**
 * 將 Mapillary 影像座標投影到路線折線（最近線段、本地公尺）
 * @param {MapillaryImageLike|object} img
 * @param {{ lat: number, lng: number }[]} routeCoords
 * @param {number[]} routeCumDist
 * @returns {{ routeDistanceM: number, lateralM: number, segmentIndex: number }|null}
 */
export function projectTrailImageOntoRoute(img, routeCoords, routeCumDist) {
  const ic = imageCoordinates(img);
  if (!ic || !routeCoords?.length || !routeCumDist?.length) return null;
  const imgLng = ic[0];
  const imgLat = ic[1];
  if (![imgLat, imgLng].every(Number.isFinite)) return null;

  let best = null;
  for (let i = 1; i < routeCoords.length; i += 1) {
    const refLat = (routeCoords[i - 1].lat + routeCoords[i].lat) / 2;
    const refLng = (routeCoords[i - 1].lng + routeCoords[i].lng) / 2;
    const scale = localMetersScale(refLat);
    const a = latLngToLocalM(routeCoords[i - 1].lat, routeCoords[i - 1].lng, refLat, refLng, scale);
    const b = latLngToLocalM(routeCoords[i].lat, routeCoords[i].lng, refLat, refLng, scale);
    const p = latLngToLocalM(imgLat, imgLng, refLat, refLng, scale);
    const proj = projectPointOntoSegmentLocal(p.x, p.y, a.x, a.y, b.x, b.y);
    const segLen = (routeCumDist[i] ?? 0) - (routeCumDist[i - 1] ?? 0);
    const routeDistanceM = (routeCumDist[i - 1] ?? 0) + proj.t * segLen;
    if (!best || proj.lateralM < best.lateralM) {
      best = { routeDistanceM, lateralM: proj.lateralM, segmentIndex: i };
    }
  }
  return best;
}

/**
 * @typedef {Object} TrailRoutePhotoEntry
 * @property {MapillaryImageLike} image
 * @property {number} distanceM 橫向距路線（公尺）
 * @property {number} routeDistanceM 沿路距離
 * @property {number} alongOffsetM 相對目前 routeDoneM
 * @property {number|null} headingDiffDeg
 * @property {boolean} [headingMisaligned]
 */

/**
 * @typedef {Object} TrailRoutePhotoNearest
 * @property {MapillaryImageLike} image
 * @property {number} lateralM
 * @property {number} alongOffsetM
 * @property {number} routeDistanceM
 */

/**
 * @param {TrailRoutePhotoEntry} a
 * @param {TrailRoutePhotoEntry} b
 */
function compareTrailRoutePhotoEntries(a, b) {
  const aBehind = a.alongOffsetM < 0 ? 1 : 0;
  const bBehind = b.alongOffsetM < 0 ? 1 : 0;
  if (aBehind !== bBehind) return aBehind - bBehind;
  if (a.alongOffsetM !== b.alongOffsetM) return a.alongOffsetM - b.alongOffsetM;
  if (a.distanceM !== b.distanceM) return a.distanceM - b.distanceM;
  const ah = a.headingDiffDeg ?? 180;
  const bh = b.headingDiffDeg ?? 180;
  return ah - bh;
}

/**
 * 依路線進度篩選／排序步道街景（非直線距離玩家）
 * @param {MapillaryImageLike[]} images
 * @param {{ lat: number, lng: number }[]} routeCoords
 * @param {number[]} routeCumDist
 * @param {number} routeDoneM
 * @param {{
 *   maxLateralM?: number,
 *   alongBehindM?: number,
 *   alongAheadM?: number,
 *   maxHeadingDiffDeg?: number,
 * }} [options]
 * @returns {{
 *   qualified: TrailRoutePhotoEntry[],
 *   nearest: TrailRoutePhotoNearest|null,
 *   allHeadingMisaligned?: boolean,
 * }}
 */
export function selectTrailRoutePhotos(images, routeCoords, routeCumDist, routeDoneM, options = {}) {
  const maxLateral = options.maxLateralM ?? TRAIL_PHOTO_MAX_LATERAL_M;
  const behindM = options.alongBehindM ?? TRAIL_PHOTO_ALONG_BEHIND_M;
  const aheadM = options.alongAheadM ?? TRAIL_PHOTO_ALONG_AHEAD_M;
  const maxHeading = options.maxHeadingDiffDeg ?? TRAIL_PHOTO_MAX_HEADING_DIFF_DEG;
  const done = Math.max(0, Number(routeDoneM) || 0);
  const totalM = routeCumDist?.length ? routeCumDist[routeCumDist.length - 1] : 0;

  /** @type {TrailRoutePhotoEntry[]} */
  const inWindow = [];
  /** @type {TrailRoutePhotoNearest|null} */
  let nearest = null;

  for (const img of images ?? []) {
    const proj = projectTrailImageOntoRoute(img, routeCoords, routeCumDist);
    if (!proj) continue;
    const alongOffsetM = proj.routeDistanceM - done;
    if (!nearest || proj.lateralM < nearest.lateralM) {
      nearest = {
        image: img,
        lateralM: proj.lateralM,
        alongOffsetM,
        routeDistanceM: proj.routeDistanceM,
      };
    }
    if (proj.lateralM > maxLateral) continue;
    if (alongOffsetM < -behindM || alongOffsetM > aheadM) continue;

    const routeBearing = routeBearingAtDistance(routeCoords, routeCumDist, proj.routeDistanceM, totalM);
    const compass = imageCompassAngle(img);
    /** @type {TrailRoutePhotoEntry} */
    const entry = {
      image: img,
      distanceM: proj.lateralM,
      routeDistanceM: proj.routeDistanceM,
      alongOffsetM,
      headingDiffDeg: compass != null ? headingDiffDegrees(compass, routeBearing) : null,
    };
    inWindow.push(entry);
  }

  if (!inWindow.length) {
    return { qualified: [], nearest };
  }

  const withCompass = inWindow.filter((e) => e.headingDiffDeg != null);
  let qualified = inWindow;
  if (withCompass.length > 0) {
    const aligned = inWindow.filter((e) => e.headingDiffDeg == null || e.headingDiffDeg <= maxHeading);
    if (aligned.length > 0) {
      qualified = aligned;
    } else {
      qualified = inWindow
        .map((e) => ({ ...e, headingMisaligned: true }))
        .sort(compareTrailRoutePhotoEntries);
      return { qualified, nearest, allHeadingMisaligned: true };
    }
  }

  qualified.sort(compareTrailRoutePhotoEntries);
  return { qualified, nearest };
}

/**
 * @param {TrailRoutePhotoEntry} a
 * @param {TrailRoutePhotoEntry} b
 */
function compareTrailPickCandidates(a, b) {
  const aAhead = a.alongOffsetM >= 0 ? 0 : 1;
  const bAhead = b.alongOffsetM >= 0 ? 0 : 1;
  if (aAhead !== bAhead) return aAhead - bAhead;
  const aAbs = Math.abs(a.alongOffsetM);
  const bAbs = Math.abs(b.alongOffsetM);
  if (aAbs !== bAbs) return aAbs - bAbs;
  if (a.distanceM !== b.distanceM) return a.distanceM - b.distanceM;
  return (a.headingDiffDeg ?? 180) - (b.headingDiffDeg ?? 180);
}

/**
 * @param {TrailRoutePhotoEntry[]} candidates
 * @param {number} [strongLateralM]
 */
function trailPickLateralPool(candidates, strongLateralM = TRAIL_PHOTO_STRONG_LATERAL_M) {
  const strong = (candidates ?? []).filter((e) => e.distanceM <= strongLateralM);
  if (strong.length) return strong;
  return (candidates ?? []).filter((e) => e.distanceM <= TRAIL_PHOTO_MAX_LATERAL_M);
}

/**
 * 依路線進度選一張步道街景（單向前進、不前後輪播）
 * @param {TrailRoutePhotoEntry[]} qualified
 * @param {number} routeDoneM
 * @param {{
 *   lastShownAlongM?: number|null,
 *   lastShownImageId?: string,
 *   allowBackward?: boolean,
 *   routeToleranceM?: number,
 *   strongLateralM?: number,
 * }} [options]
 * @returns {TrailRoutePhotoEntry|null}
 */
export function pickTrailPhotoForRouteDistance(qualified, routeDoneM, options = {}) {
  const routeToleranceM = options.routeToleranceM ?? TRAIL_PHOTO_ROUTE_TOLERANCE_M;
  const strongLateralM = options.strongLateralM ?? TRAIL_PHOTO_STRONG_LATERAL_M;
  const allowBackward = options.allowBackward === true;
  const lastShownAlongM = options.lastShownAlongM;
  const lastShownImageId = options.lastShownImageId ?? '';
  const done = Math.max(0, Number(routeDoneM) || 0);
  const list = qualified ?? [];

  const findById = (id) => (id ? list.find((e) => e.image?.id === id) ?? null : null);

  let alongFiltered = list.filter((e) => e.alongOffsetM >= -routeToleranceM);
  if (!allowBackward && lastShownAlongM != null && Number.isFinite(lastShownAlongM)) {
    alongFiltered = alongFiltered.filter(
      (e) => e.routeDistanceM >= lastShownAlongM - routeToleranceM,
    );
  }

  const pool = trailPickLateralPool(alongFiltered, strongLateralM);
  if (!pool.length) {
    const keep = findById(lastShownImageId);
    if (keep) return keep;
    return null;
  }

  const sorted = [...pool].sort(compareTrailPickCandidates);

  if (lastShownImageId) {
    const current = findById(lastShownImageId);
    if (current && current.alongOffsetM >= -routeToleranceM) {
      const stillOk = done < current.routeDistanceM + routeToleranceM;
      if (stillOk) return current;

      const monotonicMin = allowBackward
        ? -Infinity
        : Math.max(
            current.routeDistanceM,
            lastShownAlongM != null && Number.isFinite(lastShownAlongM)
              ? lastShownAlongM
              : current.routeDistanceM,
          );

      const forward = sorted.filter(
        (e) =>
          e.image?.id !== lastShownImageId &&
          e.routeDistanceM >= monotonicMin - routeToleranceM,
      );
      if (forward.length) return forward[0];
      return current;
    }
  }

  return sorted[0] ?? null;
}

/**
 * 定時停留後僅沿路与距離向前一張（不循環）
 * @param {TrailRoutePhotoEntry[]} qualified
 * @param {TrailRoutePhotoEntry|null} currentEntry
 * @param {{ routeToleranceM?: number, strongLateralM?: number }} [options]
 */
export function nextTrailPhotoAlongForward(qualified, currentEntry, options = {}) {
  if (!currentEntry || !qualified?.length) return null;
  const routeToleranceM = options.routeToleranceM ?? TRAIL_PHOTO_ROUTE_TOLERANCE_M;
  const strongLateralM = options.strongLateralM ?? TRAIL_PHOTO_STRONG_LATERAL_M;
  const curM = currentEntry.routeDistanceM;

  let candidates = qualified.filter(
    (e) => e.routeDistanceM > curM + 0.5 && e.alongOffsetM >= -routeToleranceM,
  );
  candidates = trailPickLateralPool(candidates, strongLateralM);
  if (!candidates.length) return null;
  candidates.sort((a, b) => {
    if (a.routeDistanceM !== b.routeDistanceM) return a.routeDistanceM - b.routeDistanceM;
    return compareTrailPickCandidates(a, b);
  });
  return candidates[0];
}

/**
 * @param {MapillaryImageLike[]} images
 * @param {number} lat
 * @param {number} lon
 * @returns {{ image: MapillaryImageLike, distanceM: number }[]}
 */
export function sortTrailImagesByPosition(images, lat, lon) {
  const withDist = [];
  for (const img of images ?? []) {
    const coords = imageCoordinates(img);
    if (!coords) continue;
    withDist.push({
      image: img,
      distanceM: haversineMeters(lat, lon, coords[1], coords[0]),
    });
  }
  withDist.sort((a, b) => a.distanceM - b.distanceM);
  return withDist;
}

/**
 * 是否應依路線進度重新預取步道街景
 * @param {number|null|undefined} lastDoneM
 * @param {number} doneM
 * @param {number} [thresholdM]
 */
export function shouldRefetchTrailRouteDistance(lastDoneM, doneM, thresholdM = TRAIL_STREET_REFETCH_M) {
  if (lastDoneM == null || !Number.isFinite(lastDoneM)) return true;
  return doneM - lastDoneM >= thresholdM;
}

/** 步道 OSRM profile 嘗試順序（foot 優先，開車備援） */
export function trailProfileFallbackOrder() {
  return ['foot', 'driving'];
}

/**
 * 步道街景列表下一索引（僅向前、到底停止，不循環）
 * @param {number} current 目前索引
 * @param {number} count 照片總數
 */
export function trailStreetRotationIndex(current, count) {
  if (!Number.isFinite(count) || count <= 0) return 0;
  const c = Number.isFinite(current) ? Math.floor(current) : 0;
  if (c + 1 >= count) return c;
  return c + 1;
}

/**
 * 是否應依新位置重新抓取步道街景
 */
export function shouldRefetchTrailStreet(lastLat, lastLng, lat, lng, thresholdM = TRAIL_STREET_REFETCH_M) {
  if (lastLat == null || lastLng == null) return true;
  return haversineMeters(lastLat, lastLng, lat, lng) >= thresholdM;
}

/**
 * 路線起點是否應使用目前玩家座標（勾選／留空／仍為「目前位置」占位文字）
 * @param {boolean} startCurrentChecked
 * @param {string} [rawStartValue]
 */
export function routeStartUsesCurrentLocation(startCurrentChecked, rawStartValue) {
  if (startCurrentChecked) return true;
  const raw = String(rawStartValue ?? '').trim();
  if (!raw) return true;
  if (/^目前位置/.test(raw)) return true;
  return false;
}

/**
 * 路線 geocode 查詢字串（台灣中文地名補上脈絡，不帶 viewbox／不綁目前座標）
 * @param {string} query
 */
export function nominatimRouteSearchQuery(query) {
  const s = String(query).trim();
  if (!s) return s;
  if (isJapanStyleAddress(s)) {
    const trimmed = s.replace(/日本\s*$/g, '').replace(/,?\s*Japan\s*$/i, '').trim();
    if (/japan|日本/i.test(s)) return trimmed.endsWith(', Japan') ? trimmed : `${trimmed}, Japan`;
    return trimmed;
  }
  if (
    /機場|airport|paris|tokyo|osaka|seoul|beijing|shanghai|hong\s*kong|macau|singapore|usa|uk|france|japan|korea/i.test(
      s,
    )
  ) {
    return s;
  }
  if (/[\u4e00-\u9fff]/.test(s) && !/台灣|臺灣|taiwan/i.test(s)) {
    return `${s}, 台灣`;
  }
  return s;
}

const JP_PREF_ROMaji =
  /\b(tokyo|osaka|kyoto|hokkaido|kanagawa|chiba|saitama|aichi|hyogo|fukuoka|hokkaido|okinawa|nara|shiga|mie|gifu|ishikawa|toyama|fukui|yamanashi|nagano|niigata|yamagata|akita|iwate|miyagi|fukushima|ibaraki|tochigi|gunma|yamaguchi|shimane|tottori|okayama|hiroshima|kochi|ehime|kagawa|tokushima|saga|nagasaki|kumamoto|oita|miyazaki|kagoshima)\b/i;

/**
 * 是否為需產生多變體的日本地址（單純「Tokyo」等國外地標不算）
 * @param {string} raw
 */
export function isJapanStyleAddress(raw) {
  const s = String(raw).trim();
  if (!s) return false;
  if (/ch[oōō]me|丁目|〒/i.test(s)) return true;
  if (/日本\s*$|,?\s*Japan\s*$/i.test(s)) return true;
  if (/\b\d{3}-\d{4}\b/.test(s) && (JP_PREF_ROMaji.test(s) || /都|府|県|市|区|日本/.test(s))) return true;
  if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(s) && /都|府|県|市|区|町|丁目|日本/.test(s)) return true;
  if (/,/.test(s) && JP_PREF_ROMaji.test(s) && /\b(city|ward|ku|prefecture)\b/i.test(s)) return true;
  return false;
}

/**
 * @param {string} query
 */
export function normalizeJapanAddressInput(query) {
  let s = String(query).trim();
  s = s.replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));
  s = s.replace(/\u3000/g, ' ');
  s = s.replace(/〒\s*/g, '');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

/**
 * @typedef {Object} JapanAddressParts
 * @property {boolean} isJapanStyle
 * @property {string|null} district
 * @property {string|null} chomeNum
 * @property {string|null} block
 * @property {string|null} city
 * @property {string|null} wardShort
 * @property {string|null} prefecture
 * @property {string|null} postalcode
 * @property {string} workNormalized
 */

/**
 * @param {string} query
 * @returns {JapanAddressParts}
 */
export function parseJapanAddress(query) {
  const workNormalized = normalizeJapanAddressInput(query);
  const base = {
    isJapanStyle: isJapanStyleAddress(query),
    district: null,
    chomeNum: null,
    block: null,
    city: null,
    wardShort: null,
    prefecture: null,
    postalcode: null,
    workNormalized,
  };
  if (!base.isJapanStyle) return base;

  let work = workNormalized.replace(/日本\s*$/g, '').replace(/,?\s*Japan\s*$/gi, '').trim();
  const postalM = work.match(/\b(\d{3}-\d{4})\b/);
  const postalcode = postalM ? postalM[1] : null;
  work = work.replace(/\b\d{3}-\d{4}\b/g, ' ').replace(/\s+/g, ' ').trim();

  const segments = work
    .split(',')
    .map((seg) => seg.trim())
    .filter(Boolean);

  let district = null;
  let chomeNum = null;
  let block = null;
  let city = null;
  let prefecture = null;

  const chomeLeadRe =
    /^(\d+)[\s\-–—]*(?:ch[oōō]me|Chome|CHOME|丁目)[\s\-–—]*(\d+(?:[\-–—]\d+)*)\s*(.*)$/i;

  if (segments.length >= 1) {
    const first = segments[0];
    const cm = first.match(chomeLeadRe);
    if (cm) {
      chomeNum = cm[1];
      block = cm[2];
      const tail = cm[3].trim();
      district = tail || null;
    } else {
      const inline = first.match(
        /^(.*?\b\d+[\s\-–—]*(?:ch[oōō]me|丁目)[\s\-–—]*\d+(?:[\-–—]\d+)*)\s*(.+)$/i,
      );
      if (inline) {
        const cm2 = inline[1].match(chomeLeadRe);
        if (cm2) {
          chomeNum = cm2[1];
          block = cm2[2];
          district = inline[2].trim() || null;
        } else {
          district = first;
        }
      } else {
        district = first;
      }
    }
  }

  if (segments.length >= 2) {
    const last = segments[segments.length - 1];
    if (JP_PREF_ROMaji.test(last) || /都|府|県/.test(last)) {
      prefecture = last.trim();
      if (segments.length >= 3) {
        city = segments[segments.length - 2];
      } else if (segments.length === 2 && !district) {
        district = segments[0];
      }
    } else if (segments.length >= 2) {
      city = segments[segments.length - 1];
      if (segments.length >= 3) {
        prefecture = segments[segments.length - 2];
        city = segments[segments.length - 2];
      }
    }
  }

  if (segments.length >= 3 && !prefecture) {
    prefecture = segments[segments.length - 1];
    city = segments[segments.length - 2];
  }

  const wardShort = city
    ? city
        .replace(/\s*[-‑]?(?:ku|區|区)\s*$/i, '')
        .replace(/\s*City\s*$/i, '')
        .replace(/\s*Ward\s*$/i, '')
        .trim()
    : null;

  return {
    ...base,
    district,
    chomeNum,
    block,
    city,
    wardShort,
    prefecture,
    postalcode,
  };
}

/**
 * @param {JapanAddressParts} parts
 */
function japanChomeSpaced(parts) {
  if (!parts.chomeNum || !parts.block) return null;
  const dist = parts.district ? ` ${parts.district}` : '';
  return `${parts.chomeNum} Chome ${parts.block}${dist}`.trim();
}

/**
 * @param {JapanAddressParts} parts
 */
function japanChomeHyphen(parts) {
  if (!parts.chomeNum || !parts.block) return null;
  const dist = parts.district ? ` ${parts.district}` : '';
  return `${parts.chomeNum}-chome-${parts.block}${dist}`.trim();
}

/**
 * @param {JapanAddressParts} parts
 */
function japanStreetParam(parts) {
  if (parts.district && parts.chomeNum && parts.block) {
    return `${parts.district} ${parts.chomeNum}-${parts.block}`;
  }
  if (parts.district && parts.block) return `${parts.district} ${parts.block}`;
  return parts.district;
}

/**
 * @param {string} raw
 * @returns {NominatimSearchVariant[]}
 */
function buildJapanNominatimVariants(raw) {
  const parts = parseJapanAddress(raw);
  const list = [];
  const seen = new Set();

  const tailJapan = (chunks) => {
    const items = chunks.filter(Boolean);
    items.push('Japan');
    return items.join(', ');
  };

  pushNominatimVariant(list, seen, { label: '原查詢', q: nominatimRouteSearchQuery(raw) });

  const spaced = japanChomeSpaced(parts);
  const hyphen = japanChomeHyphen(parts);
  const adminMid = [parts.city, parts.prefecture].filter(Boolean);

  if (spaced && adminMid.length) {
    pushNominatimVariant(list, seen, {
      label: '丁目空格格式',
      q: tailJapan([spaced, ...adminMid]),
    });
  }
  if (hyphen && adminMid.length && hyphen !== spaced) {
    pushNominatimVariant(list, seen, {
      label: '丁目連字格式',
      q: tailJapan([hyphen, ...adminMid]),
    });
  }

  if (parts.district && (parts.city || parts.prefecture)) {
    pushNominatimVariant(list, seen, {
      label: `町域＋市區府縣（${parts.district}）`,
      q: tailJapan([parts.district, parts.city, parts.prefecture]),
    });
  }

  if (parts.district && parts.wardShort && parts.prefecture) {
    pushNominatimVariant(list, seen, {
      label: `町域＋區名（${parts.district}）`,
      q: tailJapan([parts.district, parts.wardShort, parts.prefecture]),
    });
  }

  const street = japanStreetParam(parts);
  if (street && parts.city && parts.prefecture) {
    pushNominatimVariant(list, seen, {
      label: `結構化（${street}）`,
      params: {
        street,
        city: parts.city,
        state: parts.prefecture,
        country: 'Japan',
      },
    });
  }

  if (parts.district && parts.wardShort && parts.prefecture && street !== parts.district) {
    pushNominatimVariant(list, seen, {
      label: `結構化町域（${parts.district}）`,
      params: {
        street: parts.district,
        city: parts.wardShort,
        state: parts.prefecture,
        country: 'Japan',
      },
    });
  }

  return list;
}

/**
 * 全形數字轉半形、去除開頭郵遞區號、壓縮空白
 * @param {string} query
 */
export function normalizeTaiwanAddressInput(query) {
  let s = String(query).trim();
  s = s.replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));
  s = s.replace(/\u3000/g, ' ').replace(/\s+/g, '');
  s = s.replace(/^\d{3,6}/, '');
  return s.trim();
}

const TW_MUNICIPALITIES =
  /^(台北市|臺北市|新北市|桃園市|台中市|臺中市|台南市|臺南市|高雄市|基隆市|新竹市|嘉義市)/;

/**
 * @typedef {Object} TaiwanAddressParts
 * @property {boolean} isTaiwanStyle
 * @property {boolean} isIntersection
 * @property {string|null} county
 * @property {string|null} town
 * @property {string|null} village
 * @property {string|null} street
 * @property {string|null} streetWithNumber
 * @property {string|null} number
 * @property {string[]|null} roads
 * @property {string} normalized
 */

/**
 * 解析台灣地址部件（含路口）
 * @param {string} query
 * @returns {TaiwanAddressParts}
 */
export function parseTaiwanAddress(query) {
  const normalized = normalizeTaiwanAddressInput(query);
  const base = {
    isTaiwanStyle: false,
    isIntersection: false,
    county: null,
    town: null,
    village: null,
    street: null,
    streetWithNumber: null,
    number: null,
    roads: null,
    normalized,
  };
  if (!normalized) return base;

  let s = normalized;
  let county = null;
  let town = null;
  let village = null;

  const countyCounty = s.match(/^(.+?縣)/);
  if (countyCounty) {
    county = countyCounty[1];
    s = s.slice(county.length);
  } else {
    const muni = s.match(TW_MUNICIPALITIES);
    if (muni) {
      county = muni[1];
      s = s.slice(county.length);
    }
  }

  const townM = s.match(/^(.+?(?:鎮|鄉|區|市))/);
  if (townM) {
    town = townM[1];
    s = s.slice(town.length);
  }

  const villM = s.match(/^(.+?(?:里|村|鄰))/);
  if (villM) {
    village = villM[1];
    s = s.slice(village.length);
  }

  const roadTail = /(?:路|街|大道)/;
  const interM = s.match(/^(.+?(?:路|街|大道))(?:與|和|[×xX])(.+?(?:路|街|大道))(?:口)?$/);
  if (interM) {
    const roads = [interM[1], interM[2]];
    return {
      ...base,
      isTaiwanStyle: true,
      isIntersection: true,
      county,
      town,
      village,
      roads,
      normalized,
    };
  }

  const streetM = s.match(/^(.+?(?:路|街|大道))(\d+號?)?$/);
  if (streetM) {
    const street = streetM[1];
    const numRaw = streetM[2] || null;
    const number = numRaw ? numRaw.replace(/號$/, '') : null;
    const streetWithNumber = number ? `${street}${number}號` : street;
    return {
      ...base,
      isTaiwanStyle: true,
      county,
      town,
      village,
      street,
      streetWithNumber,
      number,
      normalized,
    };
  }

  const taiwanHint =
    !!county ||
    !!town ||
    /[縣市鎮鄉區里村]/.test(normalized) ||
    (/[\u4e00-\u9fff]/.test(normalized) && roadTail.test(normalized));

  return {
    ...base,
    isTaiwanStyle: taiwanHint,
    county,
    town,
    village,
    normalized,
  };
}

/**
 * @typedef {Object} NominatimSearchVariant
 * @property {string} label
 * @property {string} [q]
 * @property {Record<string, string>} [params]
 */

const NOMINATIM_VARIANT_MAX = 8;

/**
 * @param {NominatimSearchVariant[]} list
 * @param {Set<string>} seen
 * @param {NominatimSearchVariant} variant
 */
function pushNominatimVariant(list, seen, variant) {
  if (list.length >= NOMINATIM_VARIANT_MAX) return;
  const key = variant.q
    ? `q:${variant.q}`
    : `p:${Object.keys(variant.params || {})
        .sort()
        .map((k) => `${k}=${variant.params[k]}`)
        .join('&')}`;
  if (seen.has(key)) return;
  seen.add(key);
  list.push(variant);
}

/**
 * @param {{ county?: string|null, town?: string|null }} admin
 */
function adminCommaTail(admin) {
  const parts = [];
  if (admin.town) parts.push(admin.town);
  if (admin.county) parts.push(admin.county);
  parts.push('台灣');
  return parts.join(', ');
}

/**
 * 由精確到寬鬆的 Nominatim 嘗試清單（約最多 8 項）
 * @param {string} query
 * @returns {NominatimSearchVariant[]}
 */
export function nominatimSearchVariants(query) {
  const raw = String(query).trim();
  if (!raw) return [];

  if (isJapanStyleAddress(raw)) {
    return buildJapanNominatimVariants(raw);
  }

  const foreignSkipTaiwan =
    /機場|airport|paris|tokyo|osaka|seoul|beijing|shanghai|hong\s*kong|macau|singapore|usa|uk|france|japan|korea/i.test(
      raw,
    );

  if (foreignSkipTaiwan) {
    return [{ label: '原查詢', q: nominatimRouteSearchQuery(raw) }];
  }

  const parts = parseTaiwanAddress(raw);
  const list = [];
  const seen = new Set();
  const admin = { county: parts.county, town: parts.town };

  if (!parts.isTaiwanStyle) {
    pushNominatimVariant(list, seen, { label: '原查詢', q: nominatimRouteSearchQuery(raw) });
    return list;
  }

  if (parts.isIntersection && parts.roads?.length === 2) {
    const [r1, r2] = parts.roads;
    const tail = adminCommaTail(admin);
    pushNominatimVariant(list, seen, {
      label: `${r1} ${r2}`,
      q: tail ? `${r1} ${r2}, ${tail}` : nominatimRouteSearchQuery(`${r1} ${r2}`),
    });
    pushNominatimVariant(list, seen, {
      label: `${r1}與${r2}`,
      q: tail ? `${r1}與${r2}, ${tail}` : nominatimRouteSearchQuery(`${r1}與${r2}`),
    });
    pushNominatimVariant(list, seen, {
      label: '完整路口描述',
      q: nominatimRouteSearchQuery(parts.normalized),
    });
    if (admin.town || admin.county) {
      pushNominatimVariant(list, seen, {
        label: r1,
        q: `${r1}, ${adminCommaTail(admin)}`,
      });
      pushNominatimVariant(list, seen, {
        label: r2,
        q: `${r2}, ${adminCommaTail(admin)}`,
      });
    }
    if (admin.town && admin.county) {
      pushNominatimVariant(list, seen, {
        label: `結構化（${r1}）`,
        params: { street: r1, city: admin.town, county: admin.county, country: '台灣' },
      });
    }
    return list;
  }

  if (parts.street) {
    const { street, streetWithNumber, village } = parts;
    const noVillage =
      [parts.county, parts.town, streetWithNumber].filter(Boolean).join('') || parts.normalized;
    const noNumber = [parts.county, parts.town, street].filter(Boolean).join('');
    const roadAdminQ = `${street}, ${adminCommaTail(admin)}`;

    pushNominatimVariant(list, seen, {
      label: '完整地址',
      q: nominatimRouteSearchQuery(parts.normalized),
    });
    if (village) {
      pushNominatimVariant(list, seen, {
        label: '省略里村鄰',
        q: nominatimRouteSearchQuery(noVillage),
      });
    }
    if (parts.number) {
      pushNominatimVariant(list, seen, {
        label: `僅路名（${street}）`,
        q: nominatimRouteSearchQuery(noNumber),
      });
    }
    if (admin.town || admin.county) {
      pushNominatimVariant(list, seen, {
        label: `路名＋行政區（${street}）`,
        q: roadAdminQ,
      });
    }
    if (admin.town && admin.county) {
      pushNominatimVariant(list, seen, {
        label: `結構化（${streetWithNumber || street}）`,
        params: {
          street: streetWithNumber || street,
          city: admin.town,
          county: admin.county,
          country: '台灣',
        },
      });
      if (parts.number) {
        pushNominatimVariant(list, seen, {
          label: `結構化路名（${street}）`,
          params: { street, city: admin.town, county: admin.county, country: '台灣' },
        });
      }
    }
    return list;
  }

  pushNominatimVariant(list, seen, { label: '原查詢', q: nominatimRouteSearchQuery(raw) });
  if (parts.normalized !== raw) {
    pushNominatimVariant(list, seen, {
      label: '去除郵遞區號',
      q: nominatimRouteSearchQuery(parts.normalized),
    });
  }
  return list;
}

/**
 * 從使用者輸入擷取 geocode 比對用 token（含常見中文兩字片段）
 * @param {string} query
 * @returns {string[]}
 */
export function geocodeQueryMatchTokens(query) {
  const q = String(query).trim();
  if (!q) return [];
  const parts = q.split(/[\s,，、/]+/).filter(Boolean);
  const tokens = new Set();
  for (const part of parts) {
    if (part.length >= 2) tokens.add(part);
    if (/^[\u4e00-\u9fff]+$/.test(part) && part.length > 2) {
      for (let i = 0; i <= part.length - 2; i += 1) {
        tokens.add(part.slice(i, i + 2));
      }
    }
  }
  return [...tokens];
}

/**
 * @param {string[]} tokens
 * @param {{ display_name?: string, importance?: number|string }} result
 */
export function scoreNominatimSearchResult(tokens, result) {
  const name = String(result?.display_name ?? '');
  const nameLower = name.toLowerCase();
  let tokenScore = 0;
  for (const tok of tokens) {
    const t = tok.toLowerCase();
    if (t.length >= 2 && nameLower.includes(t)) tokenScore += 10;
  }
  let regionBonus = 0;
  if (/台灣|臺灣|taiwan/i.test(name)) regionBonus += 6;
  if (/宜蘭|yilan/i.test(name) && tokens.some((t) => /羅東|luodong/i.test(t))) regionBonus += 4;
  if (/japan|日本/i.test(name)) regionBonus += 5;
  if (
    JP_PREF_ROMaji.test(name) &&
    tokens.some((t) => /tokyo|taito|kiyokawa|asakusa|osaka|kyoto/i.test(t))
  ) {
    regionBonus += 4;
  }
  const imp = Number(result?.importance);
  const importanceScore = Number.isFinite(imp) ? imp : 0;
  return tokenScore + regionBonus + importanceScore;
}

/**
 * Nominatim search 多筆結果時挑最符合查詢 token 與台灣脈絡者
 * @param {string} query
 * @param {Array<{ display_name?: string, lat?: string, lon?: string, importance?: number|string }>} results
 */
export function pickBestNominatimSearchResult(query, results) {
  if (!results?.length) return null;
  if (results.length === 1) return results[0];
  const tokens = geocodeQueryMatchTokens(query);
  let best = results[0];
  let bestScore = scoreNominatimSearchResult(tokens, best);
  for (let i = 1; i < results.length; i += 1) {
    const r = results[i];
    const s = scoreNominatimSearchResult(tokens, r);
    if (s > bestScore) {
      bestScore = s;
      best = r;
    }
  }
  return best;
}

/**
 * 是否應對新座標發起 reverse geocode（不含請求間隔；間隔見 reverseGeocodeMinIntervalElapsed）
 * @param {{ lastLat?: number|null, lastLng?: number|null, lastAt?: number|null, lat: number, lng: number, now: number }} p
 */
export function shouldReverseGeocode(p) {
  const { lastLat, lastLng, lastAt, lat, lng, now } = p;
  if (lastLat == null || lastLng == null || lastAt == null) return true;
  const dist = haversineMeters(lastLat, lastLng, lat, lng);
  if (dist < REVERSE_GEO_SAME_POINT_M) return false;
  const age = now - lastAt;
  if (dist < REVERSE_GEO_NEAR_RADIUS_M && age < REVERSE_GEO_NEAR_MAX_AGE_MS) return false;
  return true;
}

/**
 * @param {number|null|undefined} lastRequestAt
 * @param {number} now
 */
export function reverseGeocodeMinIntervalElapsed(lastRequestAt, now) {
  if (lastRequestAt == null) return true;
  return now - lastRequestAt >= REVERSE_GEO_MIN_REQUEST_INTERVAL_MS;
}

/**
 * reverse geocode 回應是否仍對應本次請求序
 * @param {number} fetchSeq
 * @param {number} latestSeq
 */
export function reverseGeocodeApplyAllowed(fetchSeq, latestSeq) {
  return fetchSeq === latestSeq;
}

/**
 * OSRM 公開路由 URL（lng,lat 順序；geometries=geojson）
 * @param {'foot'|'driving'} profile 步行 foot、開車 driving
 * @param {{ lat: number, lng: number }} start
 * @param {{ lat: number, lng: number }} end
 */
export function osrmRouteUrl(profile, start, end) {
  const p = profile === 'driving' ? 'driving' : 'foot';
  const { lng: slng, lat: slat } = start;
  const { lng: elng, lat: elat } = end;
  return `https://router.project-osrm.org/route/v1/${p}/${slng},${slat};${elng},${elat}?overview=full&geometries=geojson`;
}

/**
 * @param {object|null|undefined} json OSRM 回應
 * @returns {{ coords: {lat:number,lng:number}[], distanceM: number, durationS: number }|null}
 */
export function parseOsrmRoute(json) {
  if (!json || typeof json !== 'object') return null;
  if (json.code !== 'Ok') return null;
  const route = json.routes?.[0];
  const raw = route?.geometry?.coordinates;
  if (!Array.isArray(raw) || raw.length < 2) return null;
  const coords = [];
  for (const pair of raw) {
    if (!Array.isArray(pair) || pair.length < 2) return null;
    const lng = Number(pair[0]);
    const lat = Number(pair[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    coords.push({ lat, lng });
  }
  if (coords.length < 2) return null;
  return {
    coords,
    distanceM: Number(route.distance) || 0,
    durationS: Number(route.duration) || 0,
  };
}

/**
 * @param {{ lat: number, lng: number }[]} coords
 * @returns {number[]} 與 coords 同長；cum[0]=0
 */
export function routeCumulativeDistances(coords) {
  if (!coords?.length) return [0];
  const cum = [0];
  for (let i = 1; i < coords.length; i += 1) {
    const seg = haversineMeters(coords[i - 1].lat, coords[i - 1].lng, coords[i].lat, coords[i].lng);
    cum.push(cum[i - 1] + seg);
  }
  return cum;
}

/**
 * @param {{ lat: number, lng: number }[]} coords
 * @param {number[]} cum routeCumulativeDistances 結果
 * @param {number} distM 沿路距離（公尺，會 clamp 0..總長）
 */
export function positionAtRouteDistance(coords, cum, distM) {
  if (!coords?.length) return { lat: 0, lng: 0 };
  const total = cum[cum.length - 1] ?? 0;
  const d = Math.max(0, Math.min(distM, total));
  if (d <= 0) return { lat: coords[0].lat, lng: coords[0].lng };
  for (let i = 1; i < coords.length; i += 1) {
    if (cum[i] >= d) {
      const segLen = cum[i] - cum[i - 1];
      const t = segLen > 1e-9 ? (d - cum[i - 1]) / segLen : 0;
      let dlng = coords[i].lng - coords[i - 1].lng;
      if (dlng > 180) dlng -= 360;
      if (dlng < -180) dlng += 360;
      return {
        lat: coords[i - 1].lat + (coords[i].lat - coords[i - 1].lat) * t,
        lng: normalizeLng(coords[i - 1].lng + dlng * t),
      };
    }
  }
  const last = coords[coords.length - 1];
  return { lat: last.lat, lng: last.lng };
}

function formatRouteDistLabel(m) {
  const v = Math.max(0, m);
  if (v < 1000) return `${Math.round(v)} 公尺`;
  return `${(v / 1000).toFixed(1)} 公里`;
}

/**
 * @param {number} doneM 已走距離
 * @param {number} totalM 總長
 * @returns {string}
 */
export function formatRouteProgress(doneM, totalM) {
  const total = Math.max(0, totalM);
  const done = Math.max(0, Math.min(doneM, total));
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const remain = Math.max(0, total - done);
  return `進度 ${pct}%・已走 ${formatRouteDistLabel(done)}・剩 ${formatRouteDistLabel(remain)}・總長 ${formatRouteDistLabel(total)}`;
}

/**
 * 路線模式：↑/→ 前進、↓/← 後退（沿路徑）
 * @param {Set<string>|string[]} keys
 * @returns {-1|0|1}
 */
export function movementRouteDirectionFromKeys(keys) {
  const set = keys instanceof Set ? keys : new Set(keys);
  let dir = 0;
  if (set.has('up') || set.has('right')) dir += 1;
  if (set.has('down') || set.has('left')) dir -= 1;
  if (dir > 0) return 1;
  if (dir < 0) return -1;
  return 0;
}

export const TRAIL_RECORDS_STORAGE_KEY = 'monster-trail-records-v1';
export const CAMERA_RECORDS_STORAGE_KEY = 'monster-camera-records-v1';
export const TRAIL_RECORDS_MAX = 50;
export const CAMERA_RECORDS_MAX = 50;
export const TRAIL_RECORD_NAME_MAX_LEN = 48;

/**
 * @param {string|null|undefined} raw localStorage 字串
 * @returns {unknown[]}
 */
export function parseRecordsJson(raw) {
  if (raw == null || raw === '') return [];
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/**
 * @param {unknown} v
 * @returns {string}
 */
export function normalizeRecordText(v) {
  return String(v ?? '').trim();
}

/**
 * @param {string} profile
 * @returns {string}
 */
export function routeProfileModeLabel(profile) {
  switch (normalizeRecordText(profile)) {
    case 'driving':
      return '開車';
    case 'flight':
      return '✈ 飛機';
    case 'trail':
      return '🥾 步道';
    case 'foot':
    default:
      return '步行';
  }
}

/**
 * @typedef {Object} TrailRecordDraft
 * @property {string} [start]
 * @property {string} [end]
 * @property {boolean} [startCurrent]
 * @property {string} [profile]
 * @property {string} [name]
 */

/**
 * @param {TrailRecordDraft} draft
 * @returns {{ ok: boolean, message: string }}
 */
export function validateTrailRecordDraft(draft) {
  const end = normalizeRecordText(draft?.end);
  if (!end) return { ok: false, message: '請填寫終點後再儲存。' };
  const startCurrent = Boolean(draft?.startCurrent);
  const start = normalizeRecordText(draft?.start);
  if (!startCurrent && !start) {
    return { ok: false, message: '請填寫起點，或勾選「起點用目前位置」。' };
  }
  return { ok: true, message: '' };
}

/**
 * @param {TrailRecordDraft} draft
 * @param {number} [maxLen]
 * @returns {string}
 */
export function autoTrailRecordName(draft, maxLen = TRAIL_RECORD_NAME_MAX_LEN) {
  const startCurrent = Boolean(draft?.startCurrent);
  const start = startCurrent ? '目前位置' : normalizeRecordText(draft?.start) || '起點';
  const end = normalizeRecordText(draft?.end) || '終點';
  let name = `${start} → ${end}`;
  if (name.length > maxLen) name = `${name.slice(0, Math.max(1, maxLen - 1))}…`;
  return name;
}

/**
 * @param {TrailRecordDraft} entry
 * @returns {string}
 */
export function trailRecordDedupeKey(entry) {
  const startCurrent = Boolean(entry?.startCurrent);
  const start = startCurrent ? '' : normalizeRecordText(entry?.start);
  const end = normalizeRecordText(entry?.end);
  const profile = normalizeRecordText(entry?.profile) || 'foot';
  return `${startCurrent ? '1' : '0'}|${start}|${end}|${profile}`;
}

/**
 * @param {unknown[]} records
 * @param {TrailRecordDraft & { savedAt?: number }} entry
 * @param {number} [max]
 * @returns {Object[]}
 */
export function upsertTrailRecord(records, entry, max = TRAIL_RECORDS_MAX) {
  const key = trailRecordDedupeKey(entry);
  const list = Array.isArray(records) ? records.filter((r) => trailRecordDedupeKey(r) !== key) : [];
  const normalized = {
    start: normalizeRecordText(entry.start),
    end: normalizeRecordText(entry.end),
    profile: normalizeRecordText(entry.profile) || 'foot',
    startCurrent: Boolean(entry.startCurrent),
    name: normalizeRecordText(entry.name) || autoTrailRecordName(entry),
    savedAt: Number.isFinite(entry.savedAt) ? entry.savedAt : Date.now(),
  };
  list.unshift(normalized);
  return list.slice(0, max);
}

/**
 * @param {unknown[]} records
 * @param {number} index
 * @returns {Object[]}
 */
export function removeTrailRecordAt(records, index) {
  const list = Array.isArray(records) ? [...records] : [];
  if (index < 0 || index >= list.length) return list;
  list.splice(index, 1);
  return list;
}

/**
 * @param {unknown} raw
 * @returns {Object|null}
 */
export function normalizeCameraRecordEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = normalizeRecordText(/** @type {{ id?: string }} */ (raw).id);
  const lat = Number(/** @type {{ lat?: number }} */ (raw).lat);
  const lon = Number(/** @type {{ lon?: number }} */ (raw).lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const stream = normalizeRecordText(/** @type {{ stream?: string }} */ (raw).stream);
  const snapshot = normalizeRecordText(/** @type {{ snapshot?: string }} */ (raw).snapshot);
  if (!id && !stream && !snapshot) return null;
  const road = normalizeRecordText(/** @type {{ road?: string }} */ (raw).road);
  const mile = normalizeRecordText(/** @type {{ mile?: string }} */ (raw).mile);
  const desc = normalizeRecordText(/** @type {{ desc?: string }} */ (raw).desc);
  const sourceRaw = normalizeRecordText(/** @type {{ source?: string }} */ (raw).source);
  const source =
    sourceRaw === 'freeway' || sourceRaw === 'provincial' ? sourceRaw : sourceRaw ? sourceRaw : '';
  const name =
    normalizeRecordText(/** @type {{ name?: string }} */ (raw).name) ||
    desc ||
    trafficCamShortLabel({ road, mile, desc, id });
  return {
    id,
    road,
    mile,
    desc,
    lat,
    lon,
    stream,
    snapshot,
    name,
    ...(source ? { source } : {}),
    savedAt: Number.isFinite(/** @type {{ savedAt?: number }} */ (raw).savedAt)
      ? /** @type {{ savedAt: number }} */ (raw).savedAt
      : Date.now(),
  };
}

/**
 * @param {{ id?: string, lat: number, lon: number }} entry
 * @returns {string}
 */
export function cameraRecordDedupeKey(entry) {
  const id = normalizeRecordText(entry?.id);
  if (id) return `id:${id}`;
  const lat = Math.round(entry.lat * 1e5);
  const lon = Math.round(entry.lon * 1e5);
  return `coord:${lat},${lon}`;
}

/**
 * @param {unknown[]} records
 * @param {unknown} entry
 * @param {number} [max]
 * @returns {Object[]}
 */
export function upsertCameraRecord(records, entry, max = CAMERA_RECORDS_MAX) {
  const norm = normalizeCameraRecordEntry(entry);
  if (!norm) return (Array.isArray(records) ? records : []).map(normalizeCameraRecordEntry).filter(Boolean);
  const key = cameraRecordDedupeKey(norm);
  const list = (Array.isArray(records) ? records : [])
    .map(normalizeCameraRecordEntry)
    .filter(Boolean)
    .filter((r) => cameraRecordDedupeKey(r) !== key);
  list.unshift({ ...norm, savedAt: Date.now() });
  return list.slice(0, max);
}

/**
 * @param {unknown[]} records
 * @param {number} index
 * @returns {Object[]}
 */
export function removeCameraRecordAt(records, index) {
  const list = Array.isArray(records) ? [...records] : [];
  if (index < 0 || index >= list.length) return list;
  list.splice(index, 1);
  return list;
}

/**
 * @param {{ lat: number, lon: number, road?: string, mile?: string }} entry
 * @returns {string}
 */
export function formatCameraRecordCoordsLine(entry) {
  const label = trafficCamShortLabel(entry);
  const lat = Number(entry.lat);
  const lon = Number(entry.lon);
  const coords =
    Number.isFinite(lat) && Number.isFinite(lon)
      ? `${lat.toFixed(4)}, ${lon.toFixed(4)}`
      : '';
  return coords ? `${label} · ${coords}` : label;
}

// --- 走路測試（原地踏步計步）---

export const WALK_SENSITIVITY_STORAGE_KEY = 'monster-walk-sensitivity-v1';
export const WALK_STEP_LENGTH_STORAGE_KEY = 'monster-walk-step-length-v1';
export const WALK_DEFAULT_LIFT_PCT = 4;
export const WALK_STRIDE_M = 0.65;
export const WALK_STEP_LENGTH_MIN_M = 0.4;
export const WALK_STEP_LENGTH_MAX_M = 1.0;
export const WALK_STEP_LENGTH_STEP_M = 0.05;
export const WALK_FACING_PAUSE_MS = 2000;
export const WALK_FORWARD_FACING_LABEL = '面向鏡頭';
export const WALK_STEP_REFRACTORY_MS = 280;
export const WALK_CADENCE_IDLE_MS = 2500;
export const WALK_CADENCE_MAX_STEPS = 8;

/** MediaPipe Pose 索引（與 tasks-vision 一致） */
export const POSE_NOSE = 0;
export const POSE_L_SHOULDER = 11;
export const POSE_R_SHOULDER = 12;
export const POSE_L_HIP = 23;
export const POSE_R_HIP = 24;
export const POSE_L_KNEE = 25;
export const POSE_R_KNEE = 26;
export const POSE_L_ANKLE = 27;
export const POSE_R_ANKLE = 28;

const WALK_RELEASE_FACTOR = 0.55;
const WALK_MIN_TORSO = 0.04;

/**
 * @param {Array<{x:number,y:number,z?:number,visibility?:number}>|null|undefined} landmarks
 * @returns {number}
 */
export function walkTorsoLengthNorm(landmarks) {
  if (!landmarks || landmarks.length < 29) return WALK_MIN_TORSO;
  const ls = landmarks[POSE_L_SHOULDER];
  const rs = landmarks[POSE_R_SHOULDER];
  const lh = landmarks[POSE_L_HIP];
  const rh = landmarks[POSE_R_HIP];
  if (!ls || !rs || !lh || !rh) return WALK_MIN_TORSO;
  const sx = (ls.x + rs.x) / 2;
  const sy = (ls.y + rs.y) / 2;
  const hx = (lh.x + rh.x) / 2;
  const hy = (lh.y + rh.y) / 2;
  return Math.max(WALK_MIN_TORSO, Math.hypot(sx - hx, sy - hy));
}

/**
 * @param {Array<{x:number,y:number,visibility?:number}>} landmarks
 * @returns {{normLiftPct:number, liftedSide:'L'|'R'|null, ankleUsable:boolean}}
 */
export function walkAnalyzeLegLift(landmarks) {
  if (!landmarks || landmarks.length < 29) {
    return { normLiftPct: 0, liftedSide: null, ankleUsable: false };
  }
  const la = landmarks[POSE_L_ANKLE];
  const ra = landmarks[POSE_R_ANKLE];
  const lk = landmarks[POSE_L_KNEE];
  const rk = landmarks[POSE_R_KNEE];
  const torso = walkTorsoLengthNorm(landmarks);
  const ankleVisMin = 0.35;
  const ankleOk =
    (la?.visibility ?? 1) >= ankleVisMin && (ra?.visibility ?? 1) >= ankleVisMin;
  let yL = la?.y;
  let yR = ra?.y;
  if (!ankleOk && lk && rk) {
    yL = lk.y;
    yR = rk.y;
  }
  if (yL == null || yR == null) {
    return { normLiftPct: 0, liftedSide: null, ankleUsable: ankleOk };
  }
  const diff = yR - yL;
  const normLiftPct = (Math.abs(diff) / torso) * 100;
  let liftedSide = null;
  if (normLiftPct > 0.5) {
    liftedSide = diff > 0 ? 'L' : 'R';
  }
  return { normLiftPct, liftedSide, ankleUsable: ankleOk };
}

/**
 * @param {number[]} stepTimesMs 升序時間戳
 * @param {number} tMs 現在
 * @returns {number} 步/分；久無步伐則 0
 */
export function walkCadenceSpm(stepTimesMs, tMs) {
  const times = Array.isArray(stepTimesMs) ? stepTimesMs : [];
  if (!times.length) return 0;
  const last = times[times.length - 1];
  if (tMs - last > WALK_CADENCE_IDLE_MS) return 0;
  if (times.length === 1) {
    const age = tMs - times[0];
    if (age <= 0) return 0;
    return Math.min(240, (60000 / age));
  }
  const use = times.slice(-WALK_CADENCE_MAX_STEPS);
  const span = use[use.length - 1] - use[0];
  if (span <= 0) return 0;
  return ((use.length - 1) / span) * 60000;
}

/**
 * @param {number} cadenceSpm
 * @returns {number}
 */
/**
 * @param {number} cadenceSpm
 * @param {number} [stepLengthM]
 * @returns {number}
 */
export function walkEstimateSpeedKmh(cadenceSpm, stepLengthM = WALK_STRIDE_M) {
  if (!Number.isFinite(cadenceSpm) || cadenceSpm <= 0) return 0;
  const stride = normalizeWalkStepLengthM(stepLengthM);
  return (cadenceSpm / 60) * stride * 3.6;
}

/**
 * @param {number} v
 * @returns {number}
 */
export function normalizeWalkStepLengthM(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return WALK_STRIDE_M;
  const clamped = Math.max(WALK_STEP_LENGTH_MIN_M, Math.min(WALK_STEP_LENGTH_MAX_M, n));
  const steps = Math.round(clamped / WALK_STEP_LENGTH_STEP_M);
  return Math.round(steps * WALK_STEP_LENGTH_STEP_M * 100) / 100;
}

/**
 * @param {string} facingLabel
 * @returns {boolean}
 */
export function isWalkFacingForward(facingLabel) {
  return facingLabel === WALK_FORWARD_FACING_LABEL;
}

/**
 * @param {Array<{visibility?:number}>|null|undefined} landmarks
 * @param {number} [ankleVisMin]
 * @returns {boolean}
 */
export function walkFeetVisibleInFrame(landmarks, ankleVisMin = 0.35) {
  if (!landmarks?.length || landmarks.length < 29) return false;
  const ls = landmarks[POSE_L_SHOULDER];
  const rs = landmarks[POSE_R_SHOULDER];
  const la = landmarks[POSE_L_ANKLE];
  const ra = landmarks[POSE_R_ANKLE];
  if (!ls || !rs || !la || !ra) return false;
  if ((ls.visibility ?? 0) < 0.25 || (rs.visibility ?? 0) < 0.25) return false;
  return (la.visibility ?? 0) >= ankleVisMin && (ra.visibility ?? 0) >= ankleVisMin;
}

/**
 * 將步伐換算為沿路線前進距離（夾在路線終點）。
 * @param {number} steps
 * @param {number} stepLengthM
 * @param {number} routeDoneM
 * @param {number} routeTotalM
 */
export function computeWalkRouteAdvanceFromSteps(steps, stepLengthM, routeDoneM, routeTotalM) {
  const n = Math.max(0, Math.floor(Number(steps)) || 0);
  const len = normalizeWalkStepLengthM(stepLengthM);
  const deltaM = n * len;
  const prev = Number(routeDoneM) || 0;
  const total = Math.max(0, Number(routeTotalM) || 0);
  const next = Math.max(0, Math.min(total, prev + deltaM));
  return {
    routeDoneM: next,
    advancedM: next - prev,
    deltaRequestedM: deltaM,
    atEnd: total > 0 && next >= total - 0.5,
  };
}

/**
 * 單步前進（步道在家走路）。
 * @param {number} stepLengthM
 * @param {number} routeDoneM
 * @param {number} routeTotalM
 */
export function applyOneWalkStepToRoute(routeDoneM, routeTotalM, stepLengthM) {
  return computeWalkRouteAdvanceFromSteps(1, stepLengthM, routeDoneM, routeTotalM);
}

/**
 * 面向／雙腳可見度決定是否推進路線（純邏輯，供 UI 與測試）。
 * 步伐仍可由偵測器累計，但 advanceAllowed 為 false 時不呼叫 advanceRouteDistance。
 * @param {{facingLabel:string, feetVisible:boolean, badFacingSinceMs:number|null, nowMs:number, facingHoldMs?:number}} p
 */
export function evaluateWalkTrailAdvanceGate(p) {
  const nowMs = p.nowMs;
  const holdMs = p.facingHoldMs ?? WALK_FACING_PAUSE_MS;
  if (!p.feetVisible) {
    return {
      advanceAllowed: false,
      pauseReason: 'feet',
      badFacingSinceMs: null,
      statusHint: '請全身入鏡（看得到雙腳）・步伐不推進路線',
    };
  }
  if (!isWalkFacingForward(p.facingLabel)) {
    const since = p.badFacingSinceMs ?? nowMs;
    const elapsed = nowMs - since;
    if (elapsed >= holdMs) {
      return {
        advanceAllowed: false,
        pauseReason: 'facing',
        badFacingSinceMs: since,
        statusHint: '轉回面向鏡頭繼續・步伐不推進路線',
      };
    }
    return {
      advanceAllowed: true,
      pauseReason: null,
      badFacingSinceMs: since,
      statusHint: '',
    };
  }
  return {
    advanceAllowed: true,
    pauseReason: null,
    badFacingSinceMs: null,
    statusHint: '',
  };
}

/**
 * 身體朝向（合成測試以圖像座標定義；前鏡頭 UI 鏡像顯示時，標籤對應「照鏡子」感受）。
 * @param {Array<{x:number,y:number,z?:number,visibility?:number}>|null|undefined} landmarks
 * @returns {{label:string, angleDeg:number}}
 */
export function classifyBodyFacing(landmarks) {
  if (!landmarks || landmarks.length < 29) {
    return { label: '面向鏡頭', angleDeg: 0 };
  }
  const ls = landmarks[POSE_L_SHOULDER];
  const rs = landmarks[POSE_R_SHOULDER];
  const nose = landmarks[POSE_NOSE];
  if (!ls || !rs || !nose) return { label: '面向鏡頭', angleDeg: 0 };

  const torso = walkTorsoLengthNorm(landmarks);
  const shoulderWidth = Math.abs(rs.x - ls.x);
  const widthRatio = shoulderWidth / torso;
  const midSx = (ls.x + rs.x) / 2;
  const midSy = (ls.y + rs.y) / 2;
  const noseOffsetX = (nose.x - midSx) / Math.max(shoulderWidth, 0.02);
  const zDiff = (rs.z ?? 0) - (ls.z ?? 0);

  if (widthRatio < 0.42) {
    return { label: '側身', angleDeg: 90 };
  }

  let score = 0;
  score += noseOffsetX * 1.4;
  score += zDiff * 2.2;

  if (Math.abs(score) < 0.22) {
    return { label: '面向鏡頭', angleDeg: 0 };
  }
  if (score > 0) {
    return { label: '向右轉', angleDeg: 28 };
  }
  return { label: '向左轉', angleDeg: -28 };
}

/**
 * @param {{liftThreshold?: number}} [opts] liftThreshold 為抬腳門檻（%，越小越靈敏）
 */
export function createWalkStepDetector(opts = {}) {
  let liftThreshold = Number(opts.liftThreshold);
  if (!Number.isFinite(liftThreshold)) liftThreshold = WALK_DEFAULT_LIFT_PCT;

  /** @type {'L'|'R'|null} */
  let lastStepSide = null;
  let lastStepTimeMs = -Infinity;
  let armed = true;
  /** @type {number[]} */
  let stepTimes = [];
  let steps = 0;
  /** @type {{label:string, angleDeg:number}} */
  let lastFacing = { label: '面向鏡頭', angleDeg: 0 };

  /**
   * @param {{tMs:number, landmarks:Array<{x:number,y:number,z?:number,visibility?:number}>}} frame
   * @returns {{type:'step', side:'L'|'R', index:number, tMs:number}|null}
   */
  function pushFrame(frame) {
    const tMs = frame.tMs;
    const landmarks = frame.landmarks;
    lastFacing = classifyBodyFacing(landmarks);

    const { normLiftPct, liftedSide, ankleUsable } = walkAnalyzeLegLift(landmarks);
    if (!ankleUsable && normLiftPct < liftThreshold * 0.8) {
      return null;
    }

    const releaseThr = liftThreshold * WALK_RELEASE_FACTOR;
    if (normLiftPct < releaseThr) {
      armed = true;
      return null;
    }

    if (!armed || !liftedSide) return null;
    if (liftedSide === lastStepSide) return null;
    if (tMs - lastStepTimeMs < WALK_STEP_REFRACTORY_MS) return null;
    if (normLiftPct < liftThreshold) return null;

    armed = false;
    lastStepSide = liftedSide;
    lastStepTimeMs = tMs;
    steps += 1;
    stepTimes.push(tMs);
    if (stepTimes.length > WALK_CADENCE_MAX_STEPS) {
      stepTimes = stepTimes.slice(-WALK_CADENCE_MAX_STEPS);
    }

    return { type: 'step', side: liftedSide, index: steps, tMs };
  }

  function reset() {
    lastStepSide = null;
    lastStepTimeMs = -Infinity;
    armed = true;
    stepTimes = [];
    steps = 0;
    lastFacing = { label: '面向鏡頭', angleDeg: 0 };
  }

  /** @param {number} v */
  function setLiftThreshold(v) {
    const n = Number(v);
    if (Number.isFinite(n)) liftThreshold = n;
  }

  /**
   * @param {number} tMs
   * @returns {{steps:number, cadenceSpm:number, speedKmh:number, facing:{label:string, angleDeg:number}}}
   */
  function stats(tMs) {
    const cadenceSpm = walkCadenceSpm(stepTimes, tMs);
    return {
      steps,
      cadenceSpm,
      speedKmh: walkEstimateSpeedKmh(cadenceSpm),
      facing: lastFacing,
    };
  }

  return { pushFrame, reset, setLiftThreshold, stats };
}