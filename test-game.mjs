import { readFileSync } from 'node:fs';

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
  imageCoordinates,
  classifyMapillaryToken,
  formatStreetDebug,
  formatStreetProbeDiagnostic,
  streetProbeBbox,
  streetProbeConclusionMessage,
  classifyStreetProbeResult,
  resolveProbeAuthMode,
  STREET_PROBE_TAIPEI101_LAT,
  STREET_PROBE_TAIPEI101_LON,
  STREET_PROBE_HALF_SPAN_DEG,
  mapillaryImagesUrl,
  fetchMapillaryRadiusWithAuthFallback,
  MOVE_SPEED_MULTIPLIERS,
  normalizeMoveSpeedMultiplier,
  manualSpeedKmh,
  formatSpeedKmh,
  pickCountyLabel,
  pickBestNominatimSearchResult,
  routeStartUsesCurrentLocation,
  nominatimRouteSearchQuery,
  normalizeTaiwanAddressInput,
  parseTaiwanAddress,
  nominatimSearchVariants,
  shouldReverseGeocode,
  reverseGeocodeMinIntervalElapsed,
  REVERSE_GEO_MIN_REQUEST_INTERVAL_MS,
  REVERSE_GEO_NEAR_RADIUS_M,
  REVERSE_GEO_NEAR_MAX_AGE_MS,
  osrmRouteUrl,
  parseOsrmRoute,
  routeCumulativeDistances,
  positionAtRouteDistance,
  formatRouteProgress,
  movementRouteDirectionFromKeys,
  greatCircleCoords,
  splitRouteAtAntimeridian,
  bearingDegrees,
  flightAltitudeFactor,
  flightPhaseLabel,
  flightSpeedKmh,
  routeSpeedMps,
  routeTapStepM,
  FLIGHT_SPEED_MPS,
  trailPhotoDwellMs,
  trailCrossfadeMs,
  trailProfileFallbackOrder,
  trailStreetRotationIndex,
  shouldRefetchTrailStreet,
  shouldRefetchTrailRouteDistance,
  TRAIL_STREET_REFETCH_M,
  TRAIL_SPEED_OPTIONS_KMH,
  TRAIL_DEFAULT_SPEED_KMH,
  TRAIL_SPEED_STORAGE_KEY,
  normalizeTrailSpeedKmh,
  trailSpeedMps,
  trailSpeedKmh,
  trailPrefetchDistanceSamples,
  trailPrefetchRoutePoints,
  mergeMapillaryImageLists,
  sortTrailImagesByPosition,
  selectTrailRoutePhotos,
  pickTrailPhotoForRouteDistance,
  nextTrailPhotoAlongForward,
  projectTrailImageOntoRoute,
  TRAIL_PHOTO_ROUTE_TOLERANCE_M,
  TRAIL_PHOTO_STRONG_LATERAL_M,
  TRAIL_PHOTO_MAX_LATERAL_M,
  nearestTrafficCamsToPoint,
  trafficCamShortLabel,
  formatTrafficCamViewportStatus,
  TRAFFIC_CAM_INDIVIDUAL_ZOOM,
  clusterTrafficCamsByGrid,
  trafficCamGridCellDeg,
  buildTrafficCamMapDisplayPlan,
  trafficCamClusterClickZoom,
  formatTrafficCamMapMarkerStatus,
  parseFreewayCctvXml,
  mergeTrafficCams,
  trafficCamAttribution,
  trafficCamSnapshotUrlWithCacheBuster,
  formatFreewayLocationMile,
  formatFreewayRoadDirection,
  deriveFreewaySnapshotUrl,
  FREEWAY_CCTV_XML_URL,
  EMBEDDED_FREEWAY5_YILAN_CAMS,
  TRAFFIC_CAM_ATTRIBUTION_FREEWAY,
  TRAFFIC_CAM_ATTRIBUTION_PROVINCIAL,
  TRAFFIC_CAM_MARKER_PANE,
  TRAFFIC_CAM_MARKER_PANE_ZINDEX,
  trafficCamIndividualMarkerHtml,
  trafficCamClusterMarkerHtml,
  trafficCamMarkerRebuildReason,
  trafficCamMarkerPlanSnapshot,
  TRAIL_RECORDS_STORAGE_KEY,
  CAMERA_RECORDS_STORAGE_KEY,
  TRAIL_RECORDS_MAX,
  CAMERA_RECORDS_MAX,
  parseRecordsJson,
  validateTrailRecordDraft,
  autoTrailRecordName,
  trailRecordDedupeKey,
  upsertTrailRecord,
  removeTrailRecordAt,
  routeProfileModeLabel,
  normalizeCameraRecordEntry,
  cameraRecordDedupeKey,
  upsertCameraRecord,
  removeCameraRecordAt,
  formatCameraRecordCoordsLine,
  TRAIL_PHOTO_ALONG_BEHIND_M,
  TRAIL_PHOTO_ALONG_AHEAD_M,
  TRAIL_PHOTO_MAX_HEADING_DIFF_DEG,
  headingDiffDegrees,
  routeBearingAtDistance,
  TRAIL_TAP_STEP_M,
  MAPILLARY_SEARCH_RADIUS_TRAIL_STEPS_M,
  isUsableTrailImage,
  filterUsableMapillaryImages,
  createWalkStepDetector,
  classifyBodyFacing,
  walkCadenceSpm,
  walkEstimateSpeedKmh,
  walkAnalyzeLegLift,
  WALK_DEFAULT_LIFT_PCT,
  WALK_STRIDE_M,
  WALK_STEP_REFRACTORY_MS,
  WALK_SENSITIVITY_STORAGE_KEY,
  WALK_STEP_LENGTH_STORAGE_KEY,
  WALK_FACING_PAUSE_MS,
  normalizeWalkStepLengthM,
  computeWalkRouteAdvanceFromSteps,
  applyOneWalkStepToRoute,
  evaluateWalkTrailAdvanceGate,
  isWalkFacingForward,
  POSE_L_ANKLE,
  POSE_R_ANKLE,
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

assert(manualSpeedKmh(1) === 43.2, `1倍 手動速率 ${manualSpeedKmh(1)}`);
assert(manualSpeedKmh(10) === 432, `10倍 手動速率 ${manualSpeedKmh(10)}`);
assert(manualSpeedKmh(100) === 4320, `100倍 手動速率 ${manualSpeedKmh(100)}`);

assert(formatSpeedKmh(0) === '速率 0 km/h', '零速率');
assert(formatSpeedKmh(43.2) === '速率 43.2 km/h', '低於 100 一位小數');
assert(formatSpeedKmh(99.94) === '速率 99.9 km/h', '99.x 一位小數');
assert(formatSpeedKmh(100) === '速率 100 km/h', '100 整數');
assert(formatSpeedKmh(4320) === '速率 4320 km/h', '高倍整數');

assert(
  pickCountyLabel({ county: '臺北市', city_district: '信義區' }, '') === '臺北市・信義區',
  '台灣 county + district',
);
assert(
  pickCountyLabel(
    { county: '臺北市', city_district: '信義區', suburb: '三張犁次分區', country: '臺灣' },
    '',
  ) === '臺北市・信義區',
  '忽略 suburb 次分區',
);
assert(pickCountyLabel({ city_district: '三張犁次分區' }, '') === '', '次分區 district 不回傳');
assert(pickCountyLabel({ city: '臺中市' }, '') === '臺中市', 'city 當縣市');
assert(pickCountyLabel({ city: '東京', country: '日本' }, '') === '日本・東京', '國外 國家・城市');
assert(
  pickCountyLabel({ city: 'Paris', state: 'Île-de-France', country: '法國' }, 'Paris, France') === '法國・Paris',
  '國外 法國・Paris',
);
assert(pickCountyLabel({ country: '日本' }, '') === '日本', '僅國家');
assert(pickCountyLabel(null, 'London, Greater London, England') === 'London', '空 address fallback display_name');
assert(
  pickCountyLabel(
    { county: '宜蘭縣', town: '羅東鎮', village: '大新里', country: '台灣' },
    '',
  ) === '宜蘭縣・羅東鎮',
  '宜蘭縣 town 優先於 village',
);
assert(
  pickCountyLabel(
    { county: '宜蘭縣', district: '大新里', town: '羅東鎮', country: '台灣' },
    '',
  ) === '宜蘭縣・羅東鎮',
  '拒絕里當 district、採 town',
);
assert(
  pickCountyLabel(
    { county: '臺北市', city_district: '信義區', suburb: '三張犁次分區', country: '臺灣' },
    '',
  ) === '臺北市・信義區',
  '台北 suburb 不影響區',
);

const twpStart = { lat: 25.08, lng: 121.23 };
const twpEnd = { lat: 35.77, lng: 140.39 };
const gcTwTokyo = greatCircleCoords(twpStart, twpEnd);
const gcCum = routeCumulativeDistances(gcTwTokyo);
const gcTotalKm = gcCum[gcCum.length - 1] / 1000;
assert(gcTotalKm > 1900 && gcTotalKm < 2300, `台北→東京 大圓約 2100km，得到 ${gcTotalKm.toFixed(0)}`);
assert(gcTwTokyo[0].lat === twpStart.lat && gcTwTokyo[0].lng === twpStart.lng, '大圓起點精確');
const gcLast = gcTwTokyo[gcTwTokyo.length - 1];
assert(gcLast.lat === twpEnd.lat && gcLast.lng === twpEnd.lng, '大圓終點精確');
const midIdx = Math.floor(gcTwTokyo.length / 2);
const midLat = gcTwTokyo[midIdx].lat;
assert(midLat > (twpStart.lat + twpEnd.lat) / 2 - 0.01, '大圓中點北偏');
assert(!gcTwTokyo.some((p) => !Number.isFinite(p.lat) || !Number.isFinite(p.lng)), '大圓無 NaN');

const laEnd = { lat: 33.94, lng: -118.41 };
const gcTwLa = greatCircleCoords(twpStart, laEnd);
const laSplits = splitRouteAtAntimeridian(gcTwLa);
assert(laSplits.length >= 2, '台北→洛杉磯 跨日界線至少兩段');
for (const seg of laSplits) {
  if (seg.length < 2) continue;
  const lngs = seg.map((p) => p.lng);
  assert(Math.max(...lngs) - Math.min(...lngs) < 180, '每段經度跨度 < 180');
}

const northB = bearingDegrees({ lat: 25, lng: 121 }, { lat: 26, lng: 121 });
assert(northB >= 0 && northB < 45, `bearing 北約 0°，得到 ${northB}`);
const eastB = bearingDegrees({ lat: 25, lng: 121 }, { lat: 25, lng: 122 });
assert(eastB > 45 && eastB < 135, `bearing 東約 90°，得到 ${eastB}`);

assert(flightAltitudeFactor(0) === 0 && flightAltitudeFactor(1) === 0, 'altitude 端點 0');
assert(flightAltitudeFactor(0.5) > 0.99, 'altitude 中點 1');
assert(flightPhaseLabel(0) === '待起飛' && flightPhaseLabel(0.5) === '巡航中', 'flight phase');
assert(flightPhaseLabel(0.05) === '起飛中' && flightPhaseLabel(0.95) === '降落中', 'phase 起降');
assert(flightSpeedKmh(1) === 900 && flightSpeedKmh(100) === 90000, 'flight speed km/h');
assert(routeSpeedMps('flight', 1) === FLIGHT_SPEED_MPS, 'routeSpeedMps flight');
assert(routeSpeedMps('road', 10) === WALK_SPEED_MPS * 10, 'routeSpeedMps road 10x 不變');
assert(routeSpeedMps('trail', 100, 5) === trailSpeedMps(5), 'trail 忽略全域倍率');
assert(trailSpeedMps(5) === 5 / 3.6, 'trail 5 km/h m/s');
assert(trailSpeedKmh(99) === TRAIL_DEFAULT_SPEED_KMH, 'trail 速度預設 5');
assert(normalizeTrailSpeedKmh(15) === 15, 'trail 15');
assert(TRAIL_SPEED_OPTIONS_KMH.join(',') === '5,15,45', 'trail 速度選項');
assert(routeTapStepM('trail', 100, 45) === TRAIL_TAP_STEP_M, 'trail 點按 20m');
assert(routeTapStepM('flight', 1) === 5000, 'flight tap step');
assert(routeTapStepM('road', 10) === TAP_STEP_M * 10, 'road tap 仍乘倍率');

const nowGeo = 1_700_000_000_000;
assert(
  !shouldReverseGeocode({
    lastLat: 25.03,
    lastLng: 121.56,
    lastAt: nowGeo - 5000,
    lat: 25.0301,
    lng: 121.5601,
    now: nowGeo,
  }),
  '近距離短時間不查',
);
assert(
  shouldReverseGeocode({
    lastLat: 25.03,
    lastLng: 121.56,
    lastAt: nowGeo - 5000,
    lat: 25.08,
    lng: 121.56,
    now: nowGeo,
  }),
  '遠距離應查',
);
assert(
  !reverseGeocodeMinIntervalElapsed(nowGeo - 500, nowGeo),
  '請求間隔太短不查',
);
assert(reverseGeocodeMinIntervalElapsed(nowGeo - REVERSE_GEO_MIN_REQUEST_INTERVAL_MS, nowGeo), '間隔足夠可查');
assert(REVERSE_GEO_NEAR_RADIUS_M === 500 && REVERSE_GEO_NEAR_MAX_AGE_MS === 30000, '節流常數');
assert(TAP_STEP_M > 0, '點按步距應為正數');

const footUrl = osrmRouteUrl('foot', { lat: 25.04, lng: 121.51 }, { lat: 25.05, lng: 121.52 });
assert(footUrl.includes('router.project-osrm.org/route/v1/foot/'), 'OSRM URL profile foot');
assert(footUrl.includes('121.51,25.04;121.52,25.05'), 'OSRM URL lng,lat 順序');
assert(footUrl.includes('geometries=geojson'), 'OSRM URL geometries=geojson');
const driveUrl = osrmRouteUrl('driving', { lat: 1, lng: 2 }, { lat: 3, lng: 4 });
assert(driveUrl.includes('/driving/'), 'OSRM driving profile');

const okOsrm = parseOsrmRoute({
  code: 'Ok',
  routes: [
    {
      distance: 1200,
      duration: 900,
      geometry: { coordinates: [[121.5, 25.0], [121.51, 25.01], [121.52, 25.02]] },
    },
  ],
});
assert(okOsrm && okOsrm.coords.length === 3, 'parseOsrmRoute 座標數');
assert(okOsrm.coords[0].lat === 25.0 && okOsrm.coords[0].lng === 121.5, 'parseOsrmRoute 轉 lat/lng');
assert(okOsrm.distanceM === 1200 && okOsrm.durationS === 900, 'parseOsrmRoute 距離時間');

assert(parseOsrmRoute({ code: 'NoRoute', routes: [] }) === null, 'NoRoute 回 null');
assert(parseOsrmRoute({ code: 'Ok', routes: [] }) === null, '空 routes 回 null');
assert(parseOsrmRoute(null) === null, 'null 回 null');

const rCoords = [
  { lat: 25.0, lng: 121.5 },
  { lat: 25.001, lng: 121.5 },
  { lat: 25.002, lng: 121.5 },
];
const rCum = routeCumulativeDistances(rCoords);
assert(rCum.length === rCoords.length && rCum[0] === 0, '累積距離起點 0');
assert(rCum[2] > rCum[1] && rCum[1] > 0, '累積距離遞增');

const atStart = positionAtRouteDistance(rCoords, rCum, 0);
assert(atStart.lat === 25.0 && atStart.lng === 121.5, '起點位置');
const midDist = rCum[1] / 2;
const atMid = positionAtRouteDistance(rCoords, rCum, midDist);
assert(atMid.lat > 25.0 && atMid.lat < 25.001, '中點內插');
const pastEnd = positionAtRouteDistance(rCoords, rCum, 99999);
assert(pastEnd.lat === 25.002, '超界 clamp 終點');

const datelineCoords = [
  { lat: 0, lng: 179 },
  { lat: 0, lng: -179 },
];
const datelineCum = routeCumulativeDistances(datelineCoords);
const datelineMid = positionAtRouteDistance(datelineCoords, datelineCum, datelineCum[1] / 2);
assert(Math.abs(datelineMid.lng) > 179, '跨日界線中點 |lng|>179');

const progStr = formatRouteProgress(1200, 3500);
assert(progStr.includes('進度') && progStr.includes('%'), 'formatRouteProgress 百分比');
assert(progStr.includes('1.2 公里') && progStr.includes('2.3 公里') && progStr.includes('3.5 公里'), 'formatRouteProgress 公里');
const progM = formatRouteProgress(50, 200);
assert(progM.includes('50 公尺') && progM.includes('150 公尺'), 'formatRouteProgress 公尺');

assert(movementRouteDirectionFromKeys(['up']) === 1, '路線模式上為前進');
assert(movementRouteDirectionFromKeys(['left']) === -1, '路線模式左為後退');
assert(movementRouteDirectionFromKeys(['up', 'down']) === 0, '相反鍵抵消');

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

assert(
  JSON.stringify(MOVE_SPEED_MULTIPLIERS) === JSON.stringify([1, 10, 100]),
  'MOVE_SPEED_MULTIPLIERS 為 [1,10,100]',
);
assert(normalizeMoveSpeedMultiplier(1) === 1 && normalizeMoveSpeedMultiplier(10) === 10, 'normalize 1/10');
assert(normalizeMoveSpeedMultiplier(100) === 100, 'normalize 100');
assert(normalizeMoveSpeedMultiplier('10') === 10 && normalizeMoveSpeedMultiplier('100') === 100, 'normalize 字串');
assert(normalizeMoveSpeedMultiplier(0) === 1, 'normalize 0 回 1');
assert(normalizeMoveSpeedMultiplier(5) === 1, 'normalize 5 回 1');
assert(normalizeMoveSpeedMultiplier('abc') === 1, 'normalize abc 回 1');
assert(normalizeMoveSpeedMultiplier(null) === 1 && normalizeMoveSpeedMultiplier(undefined) === 1, 'normalize null/undefined');

const tap10 = stepPosition(baseLat, baseLng, { nx: 0, ny: 1 }, TAP_STEP_M * 10);
const dist10 = haversineMeters(baseLat, baseLng, tap10.lat, tap10.lng);
assert(dist10 > 59 && dist10 < 61, `10 倍點按約 60m，得到 ${dist10}`);
const tap100 = stepPosition(baseLat, baseLng, { nx: 0, ny: 1 }, TAP_STEP_M * 100);
const dist100 = haversineMeters(baseLat, baseLng, tap100.lat, tap100.lng);
assert(dist100 > 599 && dist100 < 601, `100 倍點按約 600m，得到 ${dist100}`);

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

const compOnly = { id: 'c', computed_geometry: { coordinates: [lonT + 0.00005, latT] } };
const geomOnly = { id: 'g', geometry: { coordinates: [lonT + 0.0002, latT] } };
const both = {
  id: 'b2',
  computed_geometry: { coordinates: [lonT + 0.00001, latT] },
  geometry: { coordinates: [lonT + 0.01, latT] },
};
assert(
  imageCoordinates(compOnly)?.[0] === lonT + 0.00005,
  'imageCoordinates 優先 computed_geometry',
);
assert(imageCoordinates(geomOnly)?.[0] === lonT + 0.0002, 'imageCoordinates fallback geometry');
assert(imageCoordinates({ id: 'x' }) === null, 'imageCoordinates 皆無回 null');
assert(imageCoordinates(both)?.[0] === lonT + 0.00001, 'computed 優於 geometry');

const computedNearest = [
  { id: 'far', geometry: { coordinates: [lonT + 0.01, latT] } },
  { id: 'near', computed_geometry: { coordinates: [lonT + 0.00002, latT + 0.00002] } },
];
const withComputed = nearestImage(computedNearest, latT, lonT);
assert(withComputed && withComputed.image.id === 'near', 'nearest 用 computed_geometry');

assert(classifyMapillaryToken('MLY|123456|abcdef').kind === 'client', 'MLY|數字|secret 為 client');
assert(classifyMapillaryToken('MLY|123456|abcdef').ok === true, 'client ok');
assert(classifyMapillaryToken('MLY||abcdef').kind === 'secret_like', 'MLY||secret 疑似 client secret');
assert(classifyMapillaryToken('MLY|app|secret').kind === 'secret_like', '中段非數字疑似 secret');
assert(classifyMapillaryToken('MLY|onlyone').kind === 'mly_malformed', 'MLY| 缺段格式異常');
assert(classifyMapillaryToken('MLY|123|').kind === 'mly_malformed', 'MLY| 缺尾段格式異常');
assert(classifyMapillaryToken('plain-token').kind === 'non_client', '非 MLY 為 non_client');
assert(classifyMapillaryToken('').kind === 'empty', '空 token');
assert(classifyMapillaryToken('MLY|123456|abcdef').appIdLength === 6, '只回 app id 長度');

const queryUrl = new URL(mapillaryImagesUrl({
  bbox: '2.29,48.85,2.30,48.86', token: 'MLY|123|abc',
  fields: 'id,computed_geometry', limit: 100, authMode: 'query',
}));
assert(queryUrl.origin + queryUrl.pathname === 'https://graph.mapillary.com/images', 'images endpoint');
assert(queryUrl.searchParams.get('access_token') === 'MLY|123|abc', 'query 授權帶 access_token');
assert(queryUrl.searchParams.get('bbox') === '2.29,48.85,2.30,48.86', 'bbox west,south,east,north');
assert(queryUrl.searchParams.get('fields') === 'id,computed_geometry', 'fields');
assert(queryUrl.searchParams.get('limit') === '100', 'limit');
assert(!queryUrl.searchParams.has('organization_id'), '不加 organization_id filter');
const headerUrl = new URL(mapillaryImagesUrl({
  bbox: '2.29,48.85,2.30,48.86', token: 'MLY|123|abc',
  fields: 'id', limit: 100, authMode: 'header',
}));
assert(!headerUrl.searchParams.has('access_token'), 'header 模式 token 不進網址');

// Mock：標頭 200 空資料、網址有資料（舊版 bug 情境的反向驗證由 query 優先命中）
const mockImg = { id: 'paris1', computed_geometry: { coordinates: [2.2945, 48.8583] } };
const queryHits = await fetchMapillaryRadiusWithAuthFallback(['b1'], async (_bbox, mode) =>
  mode === 'query'
    ? { ok: true, status: 200, data: [mockImg], apiError: null, authModeUsed: mode }
    : { ok: true, status: 200, data: [], apiError: null, authModeUsed: mode });
assert(queryHits.images.length === 1 && queryHits.authMode === 'query', 'query 有資料直接採用');
assert(queryHits.attempts.length === 1, 'query 命中不需 fallback');

// Mock：query 200 空資料、header 有資料 -> fallback 救回
const headerHits = await fetchMapillaryRadiusWithAuthFallback(['b1'], async (_bbox, mode) =>
  mode === 'header'
    ? { ok: true, status: 200, data: [mockImg], apiError: null, authModeUsed: mode }
    : { ok: true, status: 200, data: [], apiError: null, authModeUsed: mode });
assert(headerHits.images.length === 1 && headerHits.authMode === 'header', 'query 空資料 fallback header');
assert(headerHits.attempts.map((a) => a.authMode).join(',') === 'query,header', '嘗試順序 query->header');

// Mock：query 401、header 有資料
const auth401 = await fetchMapillaryRadiusWithAuthFallback(['b1'], async (_bbox, mode) =>
  mode === 'header'
    ? { ok: true, status: 200, data: [mockImg], apiError: null, authModeUsed: mode }
    : { ok: false, status: 401, data: [], apiError: 'bad token', authModeUsed: mode });
assert(auth401.images.length === 1, '401 fallback header');

// Mock：兩種授權皆 200 空資料（疑似 secret 情境）-> 空、嘗試有紀錄、不無限迴圈
const bothEmpty = await fetchMapillaryRadiusWithAuthFallback(['b1', 'b2'], async (_bbox, mode) =>
  ({ ok: true, status: 200, data: [], apiError: null, authModeUsed: mode }));
assert(bothEmpty.images.length === 0 && bothEmpty.attempts.length === 2, '兩種授權皆空只試兩次');
assert(bothEmpty.attempts.every((a) => a.httpStatus === 200 && a.count === 0), '診斷嘗試 200/0');

const dbgLine = formatStreetDebug({
  lat: latT,
  lon: lonT,
  tokenMly: true,
  tokenLength: 24,
  authMode: 'header',
  httpStatus: 200,
  radiusCounts: [
    { radiusM: 250, count: 3 },
    { radiusM: 500, count: 0 },
  ],
  apiErrorMessage: null,
});
assert(dbgLine.includes('查詢座標'), '診斷含座標');
assert(dbgLine.includes('HTTP 200'), '診斷含 HTTP 狀態');
assert(dbgLine.includes('250m:3'), '診斷含張數');
assert(dbgLine.includes('授權：標頭'), '診斷含授權方式');

const dbgAttempts = formatStreetDebug({
  lat: 48.8583, lon: 2.2945, tokenMly: false, tokenKind: 'secret_like', tokenLength: 54,
  authMode: 'query', httpStatus: 200,
  radiusCounts: [{ radiusM: 250, count: 0 }, { radiusM: 2000, count: 0 }],
  authAttempts: [
    { authMode: 'query', httpStatus: 200, count: 0 },
    { authMode: 'header', httpStatus: 200, count: 0 },
  ],
  apiErrorMessage: null,
});
assert(dbgAttempts.includes('疑似 Client secret'), '診斷顯示疑似 secret');
assert(dbgAttempts.includes('網址:200/0') && dbgAttempts.includes('標頭:200/0'), '診斷顯示兩種授權嘗試');
assert(!dbgAttempts.includes('abcdef'), '診斷不含 token 內容');

const dbgErr = formatStreetDebug({
  lat: 48.8584,
  lon: 2.2945,
  tokenMly: false,
  tokenLength: 10,
  authMode: 'query',
  httpStatus: 403,
  radiusCounts: [{ radiusM: 250, count: 0 }],
  apiErrorMessage: 'x'.repeat(250),
});
assert(dbgErr.includes('API：') && dbgErr.length < 400, 'API 錯誤截斷 200 字');

const dbgSeg = formatStreetDebug({
  lat: latT,
  lon: lonT,
  tokenKind: 'client',
  tokenLength: 54,
  appIdLength: 17,
  secretLength: 32,
  authMode: 'query',
  httpStatus: 200,
  radiusCounts: [{ radiusM: 250, count: 0 }],
  apiErrorCode: '4',
  apiErrorSubcode: '1349210',
  apiErrorMessage: 'test error',
});
assert(dbgSeg.includes('長度 54（app段17/尾段32）'), '診斷含 app/尾段長度');
assert(dbgSeg.includes('API code 4/subcode 1349210'), '診斷含 code/subcode');
assert(!dbgSeg.includes('MLY|'), '診斷不含 token 原文');

const probeBbox = streetProbeBbox(STREET_PROBE_TAIPEI101_LAT, STREET_PROBE_TAIPEI101_LON);
const [pw, ps, pe, pn] = probeBbox.split(',').map(Number);
assert(pw < pe && ps < pn, 'probe bbox west<east south<north');
assert(
  pe - pw < 0.01 && pn - ps < 0.01,
  'probe bbox 邊長 <0.01',
);
assert(
  STREET_PROBE_TAIPEI101_LON >= pw &&
    STREET_PROBE_TAIPEI101_LON <= pe &&
    STREET_PROBE_TAIPEI101_LAT >= ps &&
    STREET_PROBE_TAIPEI101_LAT <= pn,
  'probe bbox 含中心',
);
assert(STREET_PROBE_HALF_SPAN_DEG === 0.0025, 'probe 半寬 0.0025');

assert(
  classifyStreetProbeResult({ aCount: 3, bCount: 2, aStatus: 200, bStatus: 200 }) === 'token_ok_coverage',
  'probe 雙有照',
);
assert(
  classifyStreetProbeResult({ aCount: 2, bCount: 0, aStatus: 200, bStatus: 200 }) === 'fields_issue',
  'probe fields 問題',
);
assert(
  classifyStreetProbeResult({ aCount: 0, bCount: 0, aStatus: 200, bStatus: 200 }) === 'token_issue',
  'probe token 問題 200/0',
);
assert(
  classifyStreetProbeResult({ aCount: 0, bCount: 0, aStatus: 401, bStatus: 200 }) === 'http_error',
  'probe HTTP 401',
);

assert(resolveProbeAuthMode([{ authMode: 'query', httpStatus: 200, count: 0 }, { authMode: 'header', httpStatus: 200, count: 2 }]) === 'header', 'probe auth 取有張數');
assert(resolveProbeAuthMode([{ authMode: 'query', httpStatus: 200, count: 0 }]) === 'query', 'probe auth 皆空用網址');

const probeDiag = formatStreetProbeDiagnostic({
  lat: STREET_PROBE_TAIPEI101_LAT,
  lon: STREET_PROBE_TAIPEI101_LON,
  tokenKind: 'client',
  tokenLength: 54,
  appIdLength: 17,
  secretLength: 32,
  aAttempts: [{ authMode: 'query', httpStatus: 200, count: 5 }],
  bAttempts: [{ authMode: 'query', httpStatus: 200, count: 5 }],
});
assert(probeDiag.includes('測試座標') && probeDiag.includes('A組'), 'probe 診斷列');
assert(probeDiag.includes('app段17/尾段32'), 'probe 診斷含段長');
assert(streetProbeConclusionMessage('token_ok_coverage').includes('台北101'), 'probe 結論 a');

const indexHtml = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const appJsSource = readFileSync(new URL('./app.js', import.meta.url), 'utf8');
assert(indexHtml.includes('map3d'), 'index.html 含 map3d');
assert(indexHtml.includes('btnToggle3d'), 'index.html 含 btnToggle3d');
assert(/maplibre/i.test(indexHtml), 'index.html 含 maplibre');
assert(appJsSource.includes('pitch: 60'), 'app.js 含 pitch: 60');
assert(trailPhotoDwellMs === 8000, 'trailPhotoDwellMs 8000');
assert(trailCrossfadeMs === 1500, 'trailCrossfadeMs 1500');
assert(trailProfileFallbackOrder().join(',') === 'foot,driving', 'trailProfileFallbackOrder');
assert(trailStreetRotationIndex(0, 5) === 1, 'trail 索引 0→1');
assert(trailStreetRotationIndex(4, 5) === 4, 'trail 索引到底不 wrap');
assert(
  shouldRefetchTrailStreet(25.0, 121.5, 25.0, 121.5, 150) === false,
  'trail refetch 同點',
);
assert(
  shouldRefetchTrailRouteDistance(100, 280, 200) === false,
  'trail 路線 refetch 未達 200m',
);
assert(
  shouldRefetchTrailRouteDistance(100, 310, 200) === true,
  'trail 路線 refetch 超過 200m',
);
assert(TRAIL_STREET_REFETCH_M === 200, 'TRAIL_STREET_REFETCH_M 200');
assert(MAPILLARY_SEARCH_RADIUS_TRAIL_STEPS_M.join(',') === '250,500,1000,2000', 'trail 半徑步進含 2000');

assert(!isUsableTrailImage({ id: 'a', thumb_1024_url: 'https://x/y.jpg' }), '無座標不可輪播');
assert(!isUsableTrailImage({ id: 'b', geometry: { coordinates: [121, 25] } }), '無 thumb 不可輪播');
assert(
  isUsableTrailImage({
    id: 'c',
    computed_geometry: { coordinates: [121.56, 25.03] },
    thumb_1024_url: 'https://x/c.jpg',
  }),
  'computed_geometry+thumb 可用',
);
const filteredUsable = filterUsableMapillaryImages([
  { id: 'bad', thumb_1024_url: 'https://x/1.jpg' },
  {
    id: 'ok',
    geometry: { coordinates: [121.5659, 25.0342] },
    thumb_1024_url: 'https://x/2.jpg',
  },
]);
assert(filteredUsable.length === 1 && filteredUsable[0].id === 'ok', 'filterUsable 濾除無效');

const lat101 = 25.0342;
const lon101 = 121.5659;
const bboxes101 = tileBboxesForRadius(lat101, lon101, 250);
assert(bboxes101.length >= 1, '台北101 250m 至少一 tile');
const pointInAny = bboxes101.some((bbox) => {
  const [west, south, east, north] = bbox.split(',').map(Number);
  return lon101 >= west && lon101 <= east && lat101 >= south && lat101 <= north;
});
assert(pointInAny, '250m bbox 含台北101中心');
for (const bbox of bboxes101) {
  const [west, south, east, north] = bbox.split(',').map(Number);
  assert(west < east, 'bbox west<east');
  assert(south < north, 'bbox south<north');
  const span = bboxSpanDeg(west, south, east, north);
  assert(span.lonSpan < 0.01 && span.latSpan < 0.01, 'bbox span < 0.01');
}
const bbox101 = bboxFor(lat101, lon101, 0.002);
const [w101, s101, e101, n101] = bbox101.split(',').map(Number);
assert(w101 === lon101 - 0.002 && e101 === lon101 + 0.002, 'bboxFor 東西順序');
assert(s101 === lat101 - 0.002 && n101 === lat101 + 0.002, 'bboxFor 南北順序');

let preferredOnlyCalls = 0;
const preferredOnly = await fetchMapillaryRadiusWithAuthFallback(
  ['b1'],
  async (_bbox, mode) => {
    preferredOnlyCalls += 1;
    return { ok: true, status: 200, data: [], apiError: null, authModeUsed: mode };
  },
  'header',
);
assert(preferredOnly.attempts.length === 1 && preferredOnly.attempts[0].authMode === 'header', 'preferredAuth 只試 header');
assert(preferredOnlyCalls === 1, 'preferredAuth 單次 mock');

const dbgFakeToken = formatStreetDebug({
  lat: 25.0342,
  lon: 121.5659,
  tokenMly: true,
  tokenKind: 'client',
  tokenLength: 28,
  authMode: 'query',
  httpStatus: 200,
  radiusCounts: [{ radiusM: 250, count: 0 }, { radiusM: 500, count: 2, usableCount: 1 }],
  authAttempts: [{ authMode: 'query', httpStatus: 200, count: 2 }],
  apiErrorMessage: null,
});
assert(dbgFakeToken.includes('25.0342') && dbgFakeToken.includes('121.5659'), '診斷含座標');
assert(dbgFakeToken.includes('疑似 Client token') || dbgFakeToken.includes('Token：'), '診斷含 token 種類');
assert(dbgFakeToken.includes('授權嘗試') || dbgFakeToken.includes('網址:'), '診斷含授權嘗試');
assert(dbgFakeToken.includes('250m:') && dbgFakeToken.includes('500m:'), '診斷含半徑張數');
assert(!dbgFakeToken.includes('MLY|123456|supersecretvalue'), '診斷不含 token 原文');

const prefetchNearEnd = trailPrefetchDistanceSamples(950, 1000);
assert(prefetchNearEnd.length >= 1, '預取樣本至少目前點');
assert(prefetchNearEnd.every((s) => s.distanceM <= 1000), '預取 clamp 路線終點');
const routePts = trailPrefetchRoutePoints(
  [{ lat: 25, lng: 121 }, { lat: 25.001, lng: 121 }],
  [0, 111],
  50,
  111,
);
assert(routePts.length >= 1 && routePts[0].lat != null, '預取路線點含座標');

const merged = mergeMapillaryImageLists(
  [{ id: 'a' }, { id: 'b' }],
  [{ id: 'b' }, { id: 'c' }],
);
assert(merged.length === 3, 'merge dedupe');
const sorted = sortTrailImagesByPosition(
  [
    { id: 'x', geometry: { coordinates: [121.01, 25.01] } },
    { id: 'y', geometry: { coordinates: [121.0, 25.0] } },
  ],
  25,
  121,
);
assert(sorted[0].image.id === 'y', 'sort 最近優先');

const trailRouteEast = [
  { lat: 25.0, lng: 121.0 },
  { lat: 25.0, lng: 121.01 },
];
const trailCumEast = routeCumulativeDistances(trailRouteEast);
const trailDoneEast = 300;
const onRouteAhead = positionAtRouteDistance(trailRouteEast, trailCumEast, trailDoneEast + 40);
const onRouteAligned = {
  id: 'on-ahead',
  geometry: { coordinates: [onRouteAhead.lng, onRouteAhead.lat] },
  compass_angle: 90,
  thumb_1024_url: 'https://example.com/a.jpg',
};
const farAlongPos = positionAtRouteDistance(trailRouteEast, trailCumEast, trailDoneEast + 250);
const lateral74 = {
  id: 'lat74',
  geometry: {
    coordinates: [farAlongPos.lng, farAlongPos.lat + 74 / 110_540],
  },
  compass_angle: 90,
  thumb_1024_url: 'https://example.com/b.jpg',
};
const farLateral = {
  id: 'lat90',
  geometry: {
    coordinates: [onRouteAhead.lng, onRouteAhead.lat + 90 / 110_540],
  },
  thumb_1024_url: 'https://example.com/c.jpg',
};
const farAlong = positionAtRouteDistance(trailRouteEast, trailCumEast, trailDoneEast + 250);
const farAlongImg = {
  id: 'far-along',
  geometry: { coordinates: [farAlong.lng, farAlong.lat] },
  thumb_1024_url: 'https://example.com/d.jpg',
};
const behindPt = positionAtRouteDistance(trailRouteEast, trailCumEast, trailDoneEast - 50);
const behindImg = {
  id: 'behind',
  geometry: { coordinates: [behindPt.lng, behindPt.lat] },
  thumb_1024_url: 'https://example.com/e.jpg',
};
const opposite = {
  id: 'opp',
  geometry: { coordinates: [onRouteAhead.lng, onRouteAhead.lat] },
  compass_angle: 270,
  thumb_1024_url: 'https://example.com/f.jpg',
};

assert(
  TRAIL_PHOTO_MAX_LATERAL_M === 80 &&
    TRAIL_PHOTO_ALONG_BEHIND_M === 30 &&
    TRAIL_PHOTO_ALONG_AHEAD_M === 180 &&
    TRAIL_PHOTO_MAX_HEADING_DIFF_DEG === 75,
  '步道對位常數',
);

const selAhead = selectTrailRoutePhotos(
  [lateral74, onRouteAligned, farLateral, farAlongImg, behindImg],
  trailRouteEast,
  trailCumEast,
  trailDoneEast,
);
assert(selAhead.qualified[0].image.id === 'on-ahead', '沿路前方對齊優先');
assert(!selAhead.qualified.some((e) => e.image.id === 'lat90'), '>80m 橫向排除');
assert(!selAhead.qualified.some((e) => e.image.id === 'far-along'), '超出前方窗口排除');
assert(!selAhead.qualified.some((e) => e.image.id === 'behind'), '超出後方窗口排除');
assert(!selAhead.qualified.some((e) => e.image.id === 'lat74'), '74m 橫偏但沿路過遠排除');

const selHeading = selectTrailRoutePhotos([opposite, onRouteAligned], trailRouteEast, trailCumEast, trailDoneEast);
assert(
  selHeading.qualified.length === 1 && selHeading.qualified[0].image.id === 'on-ahead',
  '反向拍摄 deprioritized',
);

const onlyOpp = selectTrailRoutePhotos([opposite], trailRouteEast, trailCumEast, trailDoneEast);
assert(onlyOpp.qualified.length === 1 && onlyOpp.qualified[0].headingMisaligned === true, '全错位仍保留最佳');

const noneQual = selectTrailRoutePhotos([farLateral], trailRouteEast, trailCumEast, trailDoneEast);
assert(noneQual.qualified.length === 0, '無合格照');
assert(noneQual.nearest?.image.id === 'lat90' && noneQual.nearest.lateralM > 80, '最近候選回報');

const proj = projectTrailImageOntoRoute(onRouteAligned, trailRouteEast, trailCumEast);
assert(proj && proj.lateralM < 2, '投影橫向近零');

const routeAlongLine = [
  { lat: 25.0, lng: 121.0 },
  { lat: 25.0, lng: 121.01 },
];
const cumAlong = routeCumulativeDistances(routeAlongLine);
function mkAlongPhoto(id, alongM, lateralM) {
  const pos = positionAtRouteDistance(routeAlongLine, cumAlong, alongM);
  return {
    id,
    geometry: { coordinates: [pos.lng, pos.lat + lateralM / 110_540] },
    compass_angle: 90,
    thumb_1024_url: `https://example.com/${id}.jpg`,
  };
}
const alongPhotos = [
  mkAlongPhoto('along-0', 0, 10),
  mkAlongPhoto('along-50', 50, 10),
  mkAlongPhoto('along-100-wide', 100, 40),
  mkAlongPhoto('along-100-near', 100, 20),
  mkAlongPhoto('along-150', 150, 10),
];
const selAlong = selectTrailRoutePhotos(alongPhotos, routeAlongLine, cumAlong, 139);
const at139 = pickTrailPhotoForRouteDistance(selAlong.qualified, 139);
assert(at139?.image?.id === 'along-150', 'routeDoneM=139 選前方最近而非起點');

let lastAlongM = null;
let lastId = '';
const monotonicIds = [];
for (const done of [0, 50, 100, 139]) {
  const sel = selectTrailRoutePhotos(alongPhotos, routeAlongLine, cumAlong, done);
  const p = pickTrailPhotoForRouteDistance(sel.qualified, done, {
    lastShownAlongM: lastAlongM,
    lastShownImageId: lastId,
  });
  assert(p, `沿路選圖 done=${done}`);
  if (lastAlongM != null) {
    assert(p.routeDistanceM >= lastAlongM - TRAIL_PHOTO_ROUTE_TOLERANCE_M, '沿路距離單調');
  }
  monotonicIds.push(p.image.id);
  lastAlongM = p.routeDistanceM;
  lastId = p.image.id;
}
assert(
  monotonicIds.join(',') === 'along-0,along-50,along-100-near,along-150',
  '沿路遞增序列',
);

const sel100 = selectTrailRoutePhotos(alongPhotos, routeAlongLine, cumAlong, 100);
const at100 = pickTrailPhotoForRouteDistance(sel100.qualified, 100);
assert(at100?.image?.id === 'along-100-near', '30m 內橫向優先，排除 40m');

const dwellSel = selectTrailRoutePhotos(alongPhotos, routeAlongLine, cumAlong, 50);
const cur50 = dwellSel.qualified.find((e) => e.image.id === 'along-50');
const dwellNext = nextTrailPhotoAlongForward(dwellSel.qualified, cur50);
assert(dwellNext?.image?.id === 'along-100-near', '停留計時僅向前沿路');
assert(TRAIL_PHOTO_STRONG_LATERAL_M === 30, '強橫向 30m');

const luodongMocks = [
  {
    display_name: '羅東車站前行廣場, 台北市中正區, 臺灣',
    lat: '25.046',
    lon: '121.517',
    importance: 0.55,
  },
  {
    display_name: '羅東車站, 中正南路, 館前里, 羅東鎮, 宜蘭縣, 台灣',
    lat: '24.6780',
    lon: '121.7732',
    importance: 0.52,
  },
];
const pickedLuodong = pickBestNominatimSearchResult('羅東火車站', luodongMocks);
assert(pickedLuodong.lat === '24.6780', 'geocode pick 宜蘭羅東優先於台北錯誤筆');

assert(!routeStartUsesCurrentLocation(false, '羅東火車站'), '有輸入起點則非目前位置');
assert(routeStartUsesCurrentLocation(false, ''), '起點留空用目前位置');
assert(routeStartUsesCurrentLocation(false, '目前位置（25.0, 121.5）'), '占位目前位置視同留空');
assert(routeStartUsesCurrentLocation(true, '羅東火車站'), '勾選起點用目前位置');

assert(nominatimRouteSearchQuery('羅東火車站').includes('台灣'), '中文路線查詢補台灣');
assert(!nominatimRouteSearchQuery('Tokyo').includes('台灣'), '國外地名不強加台灣');

assert(normalizeTaiwanAddressInput('265宜蘭縣羅東鎮') === '宜蘭縣羅東鎮', '正規化去郵遞區號');
assert(normalizeTaiwanAddressInput('２６５宜蘭縣') === '宜蘭縣', '全形數字轉半形並去區號');

const addr190 = parseTaiwanAddress('265宜蘭縣羅東鎮羅莊里站東路190號');
assert(addr190.county === '宜蘭縣' && addr190.town === '羅東鎮' && addr190.village === '羅莊里', '地址行政區與里');
assert(addr190.street === '站東路' && addr190.number === '190', '地址路名與門牌');

const addrCross = parseTaiwanAddress('265宜蘭縣羅東鎮興東路與民權路口');
assert(addrCross.isIntersection && addrCross.roads?.[0] === '興東路' && addrCross.roads?.[1] === '民權路', '路口拆分兩路');

const variants190 = nominatimSearchVariants('265宜蘭縣羅東鎮羅莊里站東路190號');
const labels190 = variants190.map((v) => v.label);
const q190 = variants190.map((v) => v.q).filter(Boolean).join('|');
assert(labels190.includes('完整地址') && labels190.includes('省略里村鄰'), '門牌地址含完整與去里');
assert(labels190.some((l) => l.includes('僅路名')), '門牌地址含去號');
assert(labels190.some((l) => l.includes('路名＋行政區')), '門牌地址含路名加行政區');
assert(q190.includes('宜蘭縣羅東鎮站東路190號'), 'variant 去郵遞區號完整串');
assert(variants190.some((v) => v.params?.street && v.params.city === '羅東鎮'), '門牌地址含結構化參數');
assert(variants190.length <= 8, '門牌 variant 上限 8');

const variantsCross = nominatimSearchVariants('265宜蘭縣羅東鎮興東路與民權路口');
assert(variantsCross.some((v) => v.q?.includes('興東路') && v.q?.includes('民權路')), '路口雙路名查詢');
assert(variantsCross.some((v) => v.q?.includes('興東路與民權路')), '路口與字串查詢');
assert(variantsCross.some((v) => v.label === '興東路' || v.q?.startsWith('興東路,')), '路口單路 fallback');
assert(variantsCross.some((v) => v.params?.street === '興東路' && v.params.city === '羅東鎮'), '路口結構化');

assert(nominatimSearchVariants('羅東火車站').length <= 3, '地標不產生過多變體');
assert(nominatimSearchVariants('Tokyo').length === 1, '國外單一 variant');
assert(!nominatimSearchVariants('Tokyo')[0].q?.includes('台灣'), '國外 variant 不補台灣');

const jpKiyokawa = nominatimSearchVariants(
  '1-chōme-35-9 Kiyokawa, Taito City, Tokyo 111-0022日本',
);
const jpKiyokawaQ = jpKiyokawa.map((v) => v.q).filter(Boolean).join('|');
assert(jpKiyokawa.length > 1 && jpKiyokawa.length <= 8, '日本門牌地址多個 variant');
assert(jpKiyokawaQ.includes('Kiyokawa') && jpKiyokawaQ.includes('Taito'), 'Kiyokawa 簡化變體');
assert(
  jpKiyokawa.filter((v) => v.q).filter((v) => !/\d{3}-\d{4}/.test(v.q)).length >= 2,
  'Kiyokawa 多數 variant 無郵遞區號',
);

const jpAsakusa = nominatimSearchVariants('2 Chome-3-1 Asakusa, Taito City, Tokyo 111-0032日本');
const jpAsakusaQ = jpAsakusa.map((v) => v.q).filter(Boolean).join('|');
assert(jpAsakusa.length > 1 && jpAsakusa.length <= 8, 'Asakusa 日本地址多個 variant');
assert(jpAsakusaQ.includes('Asakusa') && jpAsakusaQ.includes('Taito'), 'Asakusa 簡化變體');
assert(
  jpAsakusa.filter((v) => v.q).filter((v) => !/\d{3}-\d{4}/.test(v.q)).length >= 2,
  'Asakusa 多數 variant 無郵遞區號',
);
assert(
  jpAsakusa.some((v) => v.params?.street && v.params.state === 'Tokyo' && v.params.country === 'Japan'),
  'Asakusa 結構化 Nominatim 參數',
);

assert(appJsSource.includes('在家走路版（1/2）'), 'app.js 含新版本標記');
assert(appJsSource.includes("ASSET_V = '20270102-24'"), 'app.js ASSET_V 20270102-24');
assert(appJsSource.includes('btnTrailHomeWalk') && appJsSource.includes('toggleTrailHomeWalk'), 'app.js 步道在家走路');
assert(appJsSource.includes('WALK_STEP_LENGTH_STORAGE_KEY'), 'app.js 每步距離 storage');
assert(appJsSource.includes('btnWalkTestOpen') && appJsSource.includes('startWalkTestCamera'), 'app.js 走路測試');
assert(
  appJsSource.includes('WALK_SENSITIVITY_STORAGE_KEY') &&
    appJsSource.includes('loadWalkSensitivityFromStorage'),
  'app.js 走路靈敏度 key',
);
assert(appJsSource.includes('parseFreewayCctvXml') && appJsSource.includes('mergeTrafficCams'), 'app.js 國道 XML 解析與合併');
assert(
  appJsSource.includes('FREEWAY_CCTV_XML_URL') && appJsSource.includes('fetchFreewayCctvList'),
  'app.js 國道 XML 網址',
);
assert(FREEWAY_CCTV_XML_URL.includes('motc20/CCTV.xml'), 'game.js 國道 XML 常數');
assert(appJsSource.includes('trafficCamSnapshotUrlWithCacheBuster'), 'app.js 快照 cache buster');
assert(appJsSource.includes('freewayLoadFailed'), 'app.js 國道載入失敗旗標');
assert(appJsSource.includes('EMBEDDED_FREEWAY5_YILAN_CAMS'), 'app.js 內建國道備援');
assert(appJsSource.includes('pickTrailPhotoForRouteDistance'), 'app.js 步道沿路選圖');
assert(appJsSource.includes('已暫停，照片停在目前位置'), 'app.js 暫停照片文案');
assert(appJsSource.includes('matchedVariant'), 'app.js geocode 回傳 matchedVariant');
assert(
  appJsSource.includes('NOMINATIM_SEARCH_INTERVAL_MS') || appJsSource.includes('1100'),
  'app.js Nominatim 請求間隔',
);
assert(appJsSource.includes('selectTrailRoutePhotos'), 'app.js 步道路線選圖');
assert(appJsSource.includes('btnStreetTestTaipei101'), 'app.js 台北101探測按鈕');
assert(appJsSource.includes('resetCountyHudForRouteStart'), 'app.js 路線起點重設縣市 HUD');
assert(appJsSource.includes('pickBestNominatimSearchResult'), 'app.js 使用 geocode 挑選');
assert(
  /finalizeRoutePlanAtStart\([\s\S]*?resetCountyHudForRouteStart\([\s\S]*?resetStreetCacheForNewRoute/.test(
    appJsSource,
  ),
  'finalizeRoutePlanAtStart 含縣市與街景重設',
);
assert(
  /setPlayerAtRouteDistance\(0\)[\s\S]{0,400}finalizeRoutePlanAtStart/.test(appJsSource),
  '路線規劃成功後 setPlayerAtRouteDistance 接 finalizeRoutePlanAtStart',
);
assert(
  appJsSource.includes('TRAIL_SPEED_STORAGE_KEY') || appJsSource.includes(TRAIL_SPEED_STORAGE_KEY),
  'app.js trail speed key',
);
assert(indexHtml.includes('在家走路版（1/2）'), 'index.html 含版本標記');
assert(indexHtml.includes('20270102-24'), 'index.html 靜態資源 v=20270102-24');
assert(indexHtml.includes('id="btnTrailHomeWalk"'), 'index 在家走路按鈕');
assert(indexHtml.includes('id="trailWalkPreview"'), 'index 步道鏡頭預覽');
assert(indexHtml.includes('id="walkTestPanel"'), 'index 走路測試面板');
assert(indexHtml.includes('id="btnWalkCameraStart"'), 'index 走路開啟攝影機');
assert(indexHtml.includes('id="walkSensitivity"'), 'index 走路靈敏度');
assert(indexHtml.includes('id="trafficCamLiveAttrib"'), 'index 路況出處可更新');
assert(indexHtml.includes('id="btnTrailRecordsOpen"'), 'index 步道紀錄按鈕');
assert(indexHtml.includes('id="btnCameraRecordsOpen"'), 'index 攝影機紀錄按鈕');
assert(indexHtml.includes('id="btnTrafficCamRecordSave"'), 'index 記錄這支按鈕');
assert(appJsSource.includes('TRAIL_RECORDS_STORAGE_KEY') && appJsSource.includes('onTrailRecordSave'), 'app trail records');
assert(appJsSource.includes('CAMERA_RECORDS_STORAGE_KEY') && appJsSource.includes('saveCameraRecordFromCam'), 'app camera records');
assert(indexHtml.includes('id="btnTrafficCams"'), 'index 含即時路況按鈕');
assert(indexHtml.includes('id="trafficCamStatus"'), 'index 含路況狀態列');
assert(indexHtml.includes('id="btnStreetTestTaipei101"'), 'index 台北101探測按鈕');
assert(indexHtml.includes('id="streetProbeResult"'), 'index 探測結果區');
assert(indexHtml.includes('id="trailStreetDebug"'), 'index 步道診斷列');
assert(indexHtml.includes('trail-photo-stage'), 'index 街景全螢幕舞台');
assert(indexHtml.includes('trail-status-overlay'), 'index 狀態疊層');
assert(indexHtml.includes('data-trail-kmh="5"'), 'index 步道速度 5');
assert(indexHtml.includes('value="flight"'), 'index.html flight option');
assert(indexHtml.includes('value="trail"'), 'index.html trail option');
assert(indexHtml.includes('id="trailStreetBar"'), 'index trailStreetBar');
assert(!indexHtml.includes('id="btnTrailExit"'), 'index 無獨立退出步道（用路線結束）');
assert(indexHtml.includes('id="trailStreetImgA"') && indexHtml.includes('id="trailStreetImgB"'), 'index 兩張 trail img');
assert(
  appJsSource.includes("routeMode = 'trail'") && appJsSource.includes('enableTrailStreetUi'),
  'app.js routeMode trail 與自動步道 UI',
);
assert(appJsSource.includes('fetchMapillaryImagesNearTrail'), 'app.js trail 專用 Mapillary 查詢');
assert(appJsSource.includes('requestTrailStreetPrefetch'), 'app.js 步道預取佇列');
assert(appJsSource.includes('routePlaying = true') && appJsSource.includes('enterMapFullscreenMode'), 'app.js 步道規劃後自動開始與全螢幕');
assert(appJsSource.includes('greatCircleCoords'), 'app.js greatCircleCoords');
assert(appJsSource.includes('splitRouteAtAntimeridian'), 'app.js splitRouteAtAntimeridian');
assert(appJsSource.includes("id: 'bg'"), 'app.js MapLibre background layer');
assert(appJsSource.includes('ResizeObserver'), 'app.js ResizeObserver');
assert(appJsSource.includes("zoom', '14'"), 'app.js reverse zoom 14');
assert(indexHtml.includes('id="btnRouteOpen"') && indexHtml.includes('id="routePanel"'), 'index 路線入口');
assert(
  indexHtml.includes('id="routeStart"') &&
    indexHtml.includes('id="routeEnd"') &&
    indexHtml.includes('id="routePlan"') &&
    indexHtml.includes('id="routePlayPause"') &&
    indexHtml.includes('id="routeForward"') &&
    indexHtml.includes('id="routeBack"') &&
    indexHtml.includes('id="routeExit"') &&
    indexHtml.includes('id="routeProgress"'),
  'index 路線控制元素',
);
assert(
  appJsSource.includes('router.project-osrm.org') &&
    appJsSource.includes('osrmRouteUrl') &&
    appJsSource.includes('parseOsrmRoute') &&
    appJsSource.includes('advanceRouteDistance'),
  'app 路線與 OSRM',
);
assert(indexHtml.includes('id="moveHud"') && indexHtml.includes('id="hudSpeed"') && indexHtml.includes('id="hudPlace"'), 'index.html moveHud 元素');
assert(
  appJsSource.includes('nominatim.openstreetmap.org/reverse') &&
    appJsSource.includes('accept-language') &&
    appJsSource.includes('zh-TW'),
  'app.js reverse endpoint 與 zh-TW',
);

const styleCss = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
assert(styleCss.includes('trail-photo-stage'), 'style 街景全螢幕');
assert(styleCss.includes('#viewMap.trail-mode .map-street-wrap') && styleCss.includes('right:'), 'style 地圖 inset 右下');
const fsTrailInsetIdx = styleCss.indexOf('body.fs-map #viewMap.trail-mode .map-street-wrap');
assert(fsTrailInsetIdx >= 0, 'style 含 fs trail map-street-wrap 規則');
const fsTrailInsetBlock = styleCss.slice(fsTrailInsetIdx, fsTrailInsetIdx + 700);
assert(
  /top:\s*auto/.test(fsTrailInsetBlock) &&
    /left:\s*auto/.test(fsTrailInsetBlock) &&
    fsTrailInsetBlock.includes('right:') &&
    fsTrailInsetBlock.includes('bottom:'),
  'fs trail inset 含 top/left auto 與 right/bottom',
);

const advanceSliceMatch = appJsSource.match(/function advanceRouteDistance\([\s\S]*?\n\}/);
assert(advanceSliceMatch, 'advanceRouteDistance 函式可切片');
const advanceSlice = advanceSliceMatch[0];
assert(!advanceSlice.includes('showTapStepSpeedBrief'), 'advanceRouteDistance 不呼叫 showTapStepSpeedBrief');
assert(
  advanceSlice.includes('showRouteSpeedBrief') || appJsSource.includes('function showRouteSpeedBrief'),
  'app 含 route-aware 速度 brief',
);
assert(styleCss.includes('trail-status-overlay'), 'style 狀態疊層');
assert(styleCss.includes('body.fs-map'), 'style.css 含 fs-map');
assert(styleCss.includes('body.fs-map') && styleCss.includes('route-controls'), 'style fs-map routeControls');
assert(styleCss.includes('100dvh'), 'style.css 全螢幕地圖 100dvh');
assert(/safe-area-inset-(top|bottom|left|right)/.test(styleCss), 'style.css 含 safe-area 全螢幕疊層');
assert(
  styleCss.includes('body.fs-map .map-search,') && !styleCss.includes('body.fs-map .map-overlay,'),
  '全螢幕隱藏僅 map-search，不隱藏 map-tools（含 btnFullscreen）',
);
assert(
  indexHtml.includes('class="map-overlay map-tools"') && /map-tools[\s\S]*btnFullscreen/.test(indexHtml),
  'btnFullscreen 父層為 map-tools 非單獨 map-search',
);
assert(
  styleCss.includes('body.fs-map .map-tools {') &&
    styleCss.includes('body.fs-map #btnFullscreen {') &&
    styleCss.includes('body.fs-map .dpad {') &&
    styleCss.includes('body.fs-map .move-speed-block {') &&
    styleCss.includes('body.fs-map .nearby-panel {'),
  '全螢幕保留 map-tools／退出、dpad、速度、附近怪獸疊層樣式',
);
assert(styleCss.includes('body.fs-map .move-hud'), 'style.css 含 fs-map moveHud');
assert(appJsSource.includes('退出全螢幕') && indexHtml.includes('btnFullscreen'), '全螢幕退出控制');
assert(appJsSource.includes('fullscreenApiEngaged'), 'app.js 追蹤 Fullscreen API 是否啟用');
assert(appJsSource.includes('clearMapFullscreenFallback'), 'app.js 強制清除 fs-map CSS fallback');
assert(
  /function exitMapFullscreenMode\(\)[\s\S]*?getFullscreenElement\(\)[\s\S]*?if \(apiEl\)/.test(appJsSource) &&
    !/function exitMapFullscreenMode\(\)[\s\S]*?fullscreenApiEngaged && apiEl/.test(appJsSource),
  'exitMapFullscreenMode 無條件依 getFullscreenElement 嘗試退出 API',
);
assert(
  styleCss.includes('body.fs-map .map-tools {') && /body\.fs-map \.map-tools \{[\s\S]*?z-index:\s*2100/.test(styleCss),
  '全螢幕 map-tools 疊層 z-index 2100',
);
assert(
  /body\.fs-map \.map-tools \{[\s\S]*?pointer-events:\s*none/.test(styleCss) &&
    /body\.fs-map #btnFullscreen \{[\s\S]*?pointer-events:\s*auto/.test(styleCss) &&
    /body\.fs-map #btnFullscreen \{[\s\S]*?touch-action:\s*manipulation/.test(styleCss),
  '全螢幕 map-tools 容器不擋點擊、退出鈕可點',
);
assert(
  !styleCss.includes('body.trail-mode-on #viewMap.trail-mode') ||
    !/body\.trail-mode-on #viewMap\.trail-mode[\s\S]*?100dvh/.test(styleCss),
  '步道 100dvh 非 fs-map 時不強制填滿視窗',
);
const trailPhotoBaseIdx = styleCss.indexOf('.trail-photo-stage {');
const trailPhotoBaseBlock = styleCss.slice(trailPhotoBaseIdx, trailPhotoBaseIdx + 220);
assert(
  !trailPhotoBaseBlock.includes('100dvh') &&
    styleCss.includes('body.fs-map #viewMap.trail-mode .trail-photo-stage') &&
    /body\.fs-map #viewMap\.trail-mode \.trail-photo-stage[\s\S]*?100dvh/.test(styleCss),
  '步道街景舞台 100dvh 僅在全螢幕 fs-map',
);
assert(appJsSource.includes('setMapFullscreenClass'), 'app.js CSS fallback 類別');
assert(appJsSource.includes('webkitRequestFullscreen') || appJsSource.includes('webkitFullscreen'), 'app.js webkit 全螢幕前綴');
assert(appJsSource.includes('requestMapFullscreen(viewMap)'), 'app.js 對 viewMap 請求全螢幕');
assert(appJsSource.includes('3D全螢幕'), 'app.js 3D 全螢幕按鈕標籤');
assert(appJsSource.includes('monster-move-speed-multiplier'), 'app.js 含移動速度 localStorage key');
assert(
  appJsSource.includes('routeTapStepM') && appJsSource.includes('routeSpeedMps'),
  'app.js 路線點按與速度依 mode',
);
assert(
  appJsSource.includes('TAP_STEP_M * moveSpeedMultiplier') &&
    appJsSource.includes('WALK_SPEED_MPS * moveSpeedMultiplier'),
  'app.js 自由移動點按與按住距離乘倍率',
);
assert(indexHtml.includes('移動速度'), 'index.html 含移動速度');
assert(indexHtml.includes('data-speed="1"'), 'index.html data-speed 1');
assert(indexHtml.includes('data-speed="10"'), 'index.html data-speed 10');
assert(indexHtml.includes('data-speed="100"'), 'index.html data-speed 100');

assert(
  /function respawnNearby\([^)]*\)\s*\{[\s\S]*?lastRespawnCenterLat = playerLat;[\s\S]*?lastRespawnCenterLng = playerLng;/.test(
    appJsSource,
  ),
  'respawnNearby 結尾更新 lastRespawnCenter',
);
assert(
  /function checkMaybeRespawnByDistance\(\)\s*\{\s*const d[\s\S]*?if \(d > RESPAWN_TRAVEL_M\) respawnNearby\(false\);\s*\}/.test(
    appJsSource,
  ),
  'checkMaybeRespawnByDistance 僅呼叫 respawnNearby、不重複更新中心',
);
assert(
  /watchPosition\([\s\S]*?checkMaybeRespawnByDistance\(\)/.test(appJsSource),
  'GPS watchPosition 成功回呼呼叫 checkMaybeRespawnByDistance',
);

const camerasJsonPath = new URL('./cameras-yilan.json', import.meta.url);
const camerasYilan = JSON.parse(readFileSync(camerasJsonPath, 'utf8'));
assert(camerasYilan.count === 212, 'cameras-yilan.json count=212');
assert(Array.isArray(camerasYilan.cameras) && camerasYilan.cameras.length === 212, 'cameras 陣列 212 支');
const YILAN_CAM_LAT_MIN = 24.35;
const YILAN_CAM_LAT_MAX = 24.92;
const YILAN_CAM_LON_MIN = 121.47;
const YILAN_CAM_LON_MAX = 121.89;
for (const cam of camerasYilan.cameras) {
  assert(
    cam.lat >= YILAN_CAM_LAT_MIN &&
      cam.lat <= YILAN_CAM_LAT_MAX &&
      cam.lon >= YILAN_CAM_LON_MIN &&
      cam.lon <= YILAN_CAM_LON_MAX,
    `鏡頭 ${cam.id} 座標在宜蘭篩選範圍內`,
  );
  assert(/^https:\/\/[^/]+\.thb\.gov\.tw/.test(cam.stream), `鏡頭 ${cam.id} stream 為 thb.gov.tw https`);
  assert(/^https:\/\/[^/]+\.thb\.gov\.tw/.test(cam.snapshot), `鏡頭 ${cam.id} snapshot 為 thb.gov.tw https`);
}
assert(appJsSource.includes('toggleTrafficCams'), 'app.js 含路況 toggle');
assert(appJsSource.includes('refreshTrafficCamMarkers3d'), 'app.js 3D 路況地圖標記');
assert(
  !appJsSource.includes('bringTrafficCamsTo2dView'),
  'app.js 不再強制 3D 切回 2D 顯示路況',
);
assert(
  appJsSource.includes('syncTrafficCamMarkersForViewMode'),
  'app.js 2D/3D 切換同步路況標記',
);
assert(
  appJsSource.includes('trafficCamClusterMarkerHtml') && appJsSource.includes('makeTrafficCamClusterIcon'),
  'app.js 路況群組標記 inline HTML',
);
assert(
  appJsSource.includes('TRAFFIC_CAM_MARKER_PANE') && appJsSource.includes('ensureTrafficCamPane'),
  'app.js 路況專用 Leaflet pane',
);
assert(
  appJsSource.includes('trafficCamMarkerRebuildReason') && appJsSource.includes('trafficCamLeafletPlanSnapshot'),
  'app.js 路況標記生命週期快取',
);
assert(appJsSource.includes('setTrafficCamDeferMarkerRefresh'), 'app.js defer 逾時解除');
assert(appJsSource.includes('maybeRetryTrafficCamMarkers'), 'app.js 標記為 0 自動重試');
assert(appJsSource.includes('buildTrafficCamMapDisplayPlan'), 'app.js 使用叢集顯示計畫');
assert(appJsSource.includes('scrollTrafficCamUiIntoView'), 'app.js 路況面板 scrollIntoView');
assert(
  /scrollTrafficCamUiIntoView[\s\S]*?fs-map/.test(appJsSource),
  'scrollTrafficCamUiIntoView 全螢幕時略過捲動',
);
assert(appJsSource.includes('showTrafficCamOptimisticUi'), 'app.js 路況樂觀 UI');
assert(
  !/async function enableTrafficCams\(\)[\s\S]*?if \(trafficCamLoadInFlight\) return/.test(appJsSource),
  'enableTrafficCams 載入中不靜默 return',
);
assert(appJsSource.includes('resetTrafficCamLoadInFlightGuard'), 'app.js 路況載入逾時／中止守衛');
assert(appJsSource.includes('applyTrafficCamEnableFailure'), 'app.js 路況啟用失敗重置');
assert(appJsSource.includes('scheduleTrafficCamLeafletLayoutRefresh'), 'app.js 2D 切換後 Leaflet 重算');
assert(appJsSource.includes('cameras-yilan.json'), 'app.js fetch 宜蘭鏡頭 JSON');
assert(appJsSource.includes('loadTrafficCamDataIfNeeded'), 'app.js 鏡頭清單快取載入');
assert(appJsSource.includes('popupclose'), 'app.js popup 關閉處理');
assert(
  appJsSource.includes('trafficCamSnapshotTimer') && appJsSource.includes('5000'),
  'app.js 快照 fallback 定時更新',
);
assert(
  styleCss.includes('btn-traffic-cam-toggle') && styleCss.includes('traffic-cam-popup'),
  'style 路況按鈕與 popup',
);

const LUODONG_LAT = 24.6775;
const LUODONG_LON = 121.768;
const luodongNearest = nearestTrafficCamsToPoint(camerasYilan.cameras, LUODONG_LAT, LUODONG_LON, 5);
assert(luodongNearest.length >= 1, '羅東附近至少有 1 支鏡頭');
const luodongFirst = luodongNearest[0];
assert(
  trafficCamShortLabel(luodongFirst.cam).includes('台9線') &&
    luodongFirst.cam.mile === '089K+900',
  '羅東最近為台9線 089K+900',
);
assert(
  luodongFirst.distanceM >= 400 && luodongFirst.distanceM <= 550,
  `羅東最近鏡頭距離約 450m（實測 ${Math.round(luodongFirst.distanceM)}）`,
);
const luodongStatusZero = formatTrafficCamViewportStatus(212, 0, luodongFirst);
assert(
  luodongStatusZero.includes('目前畫面內 0 支') && luodongStatusZero.includes('點下方跳過去'),
  '畫面內 0 支時狀態文案含提示',
);

assert(TRAFFIC_CAM_INDIVIDUAL_ZOOM === 13, '單支標記 zoom 門檻為 13');
const luodongSouth = LUODONG_LAT - 0.04;
const luodongNorth = LUODONG_LAT + 0.04;
const luodongWest = LUODONG_LON - 0.05;
const luodongEast = LUODONG_LON + 0.05;
const luodongPlanCluster = buildTrafficCamMapDisplayPlan(
  camerasYilan.cameras,
  11,
  luodongSouth,
  luodongWest,
  luodongNorth,
  luodongEast,
);
assert(luodongPlanCluster.mode === 'cluster', '羅東 zoom11 為群組模式');
assert(luodongPlanCluster.inViewCount > 0, '羅東 zoom11 畫面內鏡頭數 > 0');
assert(luodongPlanCluster.clusters.length > 0, '羅東 zoom11 有可見群組');
const clusterCamSum = luodongPlanCluster.clusters.reduce((s, c) => s + c.count, 0);
assert(
  clusterCamSum >= luodongPlanCluster.inViewCount,
  '羅東群組內鏡頭數與畫面內統計一致',
);
const luodongPlanIndividual = buildTrafficCamMapDisplayPlan(
  camerasYilan.cameras,
  14,
  luodongSouth,
  luodongWest,
  luodongNorth,
  luodongEast,
);
assert(luodongPlanIndividual.mode === 'individual', '羅東 zoom14 為單支模式');
assert(luodongPlanIndividual.individuals.length === 212, 'zoom14 單支模式含全宜蘭 212 支');
assert(luodongPlanIndividual.inViewCount > 0, '羅東 zoom14 畫面內至少 1 支');

const cellDeg11 = trafficCamGridCellDeg(11);
const allClusters11 = clusterTrafficCamsByGrid(camerasYilan.cameras, cellDeg11);
const totalInClusters = allClusters11.reduce((s, c) => s + c.count, 0);
assert(totalInClusters === 212, '全宜蘭網格叢集加總為 212 支');
for (const c of allClusters11) {
  assert(c.count >= 1 && Number.isFinite(c.lat) && Number.isFinite(c.lon), '群組質心有效');
  const latAvg =
    c.cameras.reduce((sum, cam) => sum + cam.lat, 0) / c.cameras.length;
  const lonAvg =
    c.cameras.reduce((sum, cam) => sum + cam.lon, 0) / c.cameras.length;
  assert(Math.abs(c.lat - latAvg) < 1e-9 && Math.abs(c.lon - lonAvg) < 1e-9, '群組質心為平均座標');
}
assert(trafficCamClusterClickZoom(10) >= TRAFFIC_CAM_INDIVIDUAL_ZOOM, '點群組至少放大至單支門檻');
assert(trafficCamClusterClickZoom(10) === 13, 'zoom10 點群組目標至少 zoom13');
assert(
  formatTrafficCamMapMarkerStatus(212, 5, luodongFirst, { clustered: true, visibleClusterCount: 2 }).includes(
    '群組 2 個',
  ),
  '群組狀態文案含群組數',
);
assert(
  styleCss.includes('traffic-cam-cluster-marker') && styleCss.includes('traffic-cam-marker3d'),
  'style 路況群組與 3D 標記',
);
assert(
  /iconSize:\s*\[44,\s*44\]/.test(appJsSource) || appJsSource.includes('iconSize: [44, 44]'),
  '路況標記 iconSize >= 44',
);
assert(appJsSource.includes('zIndexOffset') && appJsSource.includes('TRAFFIC_CAM_MARKER_Z'), '路況 zIndexOffset');
assert(
  appJsSource.includes('formatTrafficCamMapMarkerStatus') &&
    appJsSource.includes('buildTrafficCamStatusMessage'),
  'app.js 畫面內鏡頭數與群組狀態邏輯',
);
assert(
  indexHtml.includes('id="trafficCamNearestPanel"') &&
    indexHtml.includes('id="btnTrafficCamJumpNearest"') &&
    indexHtml.includes('id="trafficCamNearestList"'),
  'index 最近鏡頭面板與按鈕',
);
assert(
  styleCss.includes('traffic-cam-nearest-panel') &&
    styleCss.includes('min-height: 44px') &&
    styleCss.includes('traffic-cam-jump-nearest'),
  'style 最近鏡頭面板與 44px 點擊高度',
);
assert(
  indexHtml.includes('id="trafficCamLivePanel"') &&
    indexHtml.includes('id="trafficCamLiveImg"') &&
    indexHtml.includes('id="trafficCamLiveStatus"') &&
    indexHtml.includes('id="btnTrafficCamLiveClose"'),
  'index 路況即時影像面板元素',
);
assert(
  styleCss.includes('traffic-cam-live-panel') && styleCss.includes('traffic-cam-live-img'),
  'style 路況即時影像面板',
);
assert(appJsSource.includes('selectTrafficCam') && appJsSource.includes('startTrafficCamLiveStream'), 'app.js 路況即時影像面板串流');
assert(appJsSource.includes('stopTrafficCamStream'), 'app.js stopTrafficCamStream');
assert(
  /function flyToTrafficCam\(cam\)[\s\S]*?selectTrafficCam\(cam\)[\s\S]*?map\.once\('moveend'[\s\S]*?map\.flyTo/.test(
    appJsSource,
  ),
  'flyToTrafficCam 先顯示面板並於 flyTo 前註冊 moveend',
);
assert(
  appJsSource.includes('trafficCamDeferMarkerRefresh'),
  'app.js 飛行中延後 marker 重整',
);

assert(TRAFFIC_CAM_MARKER_PANE === 'trafficCamPane', '路況 pane 名稱');
assert(TRAFFIC_CAM_MARKER_PANE_ZINDEX >= 650, '路況 pane z-index 高於 marker');

const indHtml = trafficCamIndividualMarkerHtml();
assert(indHtml.includes('📹') && indHtml.includes('44px'), '單支標記 HTML 含 emoji 與 44px');
assert(trafficCamClusterMarkerHtml(3).includes('📹3'), '群組標記 HTML');

const snapCluster = trafficCamMarkerPlanSnapshot('cluster', 11, luodongPlanCluster.clusters);
const snapIndividual = trafficCamMarkerPlanSnapshot('individual', 14, []);
assert(
  trafficCamMarkerRebuildReason(snapCluster, snapIndividual) === 'mode',
  '叢集↔單支 需重建',
);
assert(
  trafficCamMarkerRebuildReason(snapIndividual, snapIndividual) === null,
  '單支模式 pan 不重建',
);
assert(
  formatTrafficCamMapMarkerStatus(212, 1, luodongFirst, { mapMarkerCount: 212 }).includes('地圖標記 212 個'),
  '狀態列含地圖標記數',
);
assert(
  appJsSource.includes('hideTrafficCamLivePanel'),
  'app.js 關閉路況影像面板',
);

assert(TRAIL_RECORDS_STORAGE_KEY === 'monster-trail-records-v1', 'trail storage key');
assert(CAMERA_RECORDS_STORAGE_KEY === 'monster-camera-records-v1', 'camera storage key');
assert(parseRecordsJson(null).length === 0 && parseRecordsJson('{x').length === 0, 'parseRecordsJson 損毀為空');
assert(parseRecordsJson('[1,2]').length === 2 && parseRecordsJson('{"a":1}').length === 0, 'parseRecordsJson 僅陣列');
assert(!validateTrailRecordDraft({ end: '' }).ok, 'trail 缺終點');
assert(!validateTrailRecordDraft({ end: '終點', startCurrent: false, start: '' }).ok, 'trail 缺起點');
assert(validateTrailRecordDraft({ end: '羅東', startCurrent: true }).ok, 'trail 目前位置 OK');
assert(autoTrailRecordName({ start: '宜蘭', end: '羅東', startCurrent: false }).includes('宜蘭'), 'trail 自動命名');
assert(routeProfileModeLabel('trail') === '🥾 步道', 'profile label trail');
assert(trailRecordDedupeKey({ start: 'A', end: 'B', profile: 'foot', startCurrent: false }) === '0|A|B|foot', 'trail dedupe key');
let trailList = upsertTrailRecord([], { start: 'A', end: 'B', profile: 'foot', name: '第一筆' });
assert(trailList.length === 1 && trailList[0].name === '第一筆', 'trail upsert 新增');
trailList = upsertTrailRecord(trailList, { start: 'A', end: 'B', profile: 'foot', name: '更新名' });
assert(trailList.length === 1 && trailList[0].name === '更新名', 'trail dedupe 更新');
for (let i = 0; i < TRAIL_RECORDS_MAX + 5; i += 1) {
  trailList = upsertTrailRecord(trailList, { start: `s${i}`, end: `e${i}`, profile: 'foot' });
}
assert(trailList.length === TRAIL_RECORDS_MAX, 'trail cap');
trailList = removeTrailRecordAt(trailList, 0);
assert(trailList.length === TRAIL_RECORDS_MAX - 1, 'trail remove');
const camNorm = normalizeCameraRecordEntry({
  id: 'CCTV-test',
  road: '台9線',
  mile: '089K+900',
  lat: 24.67842,
  lon: 121.763637,
  stream: 'https://cctv-ss02.thb.gov.tw:443/T9-089K+900',
  snapshot: 'https://cctv-ss02.thb.gov.tw:443/T9-089K+900/snapshot',
});
assert(camNorm && camNorm.id === 'CCTV-test', 'camera normalize');
assert(cameraRecordDedupeKey(camNorm).startsWith('id:'), 'camera dedupe id');
let camList = upsertCameraRecord([], camNorm);
camList = upsertCameraRecord(camList, { ...camNorm, name: '羅東台9' });
assert(camList.length === 1 && camList[0].name.includes('羅東'), 'camera dedupe');
for (let i = 0; i < CAMERA_RECORDS_MAX + 3; i += 1) {
  camList = upsertCameraRecord(camList, { lat: 24.6 + i * 0.001, lon: 121.7, stream: `https://x/${i}`, snapshot: `https://x/${i}/s` });
}
assert(camList.length === CAMERA_RECORDS_MAX, 'camera cap');
camList = removeCameraRecordAt(camList, 0);
assert(camList.length === CAMERA_RECORDS_MAX - 1, 'camera remove');
assert(formatCameraRecordCoordsLine(camNorm).includes('24.6784'), 'camera coords line');
assert(styleCss.includes('records-panel') && styleCss.includes('min-height: 44px'), 'style 紀錄面板');

const sampleFreewayXml = `<?xml version="1.0"?>
<CCTVs>
  <CCTV>
    <CCTVID>FW-YILAN-1</CCTVID>
    <RoadName>國道5號</RoadName>
    <RoadID>5</RoadID>
    <PositionLat>24.750</PositionLat>
    <PositionLon>121.750</PositionLon>
    <LocationMile>28K+300</LocationMile>
    <Start>頭城交流道</Start>
    <End>礁溪交流道</End>
    <RoadDirection>N</RoadDirection>
    <VideoStreamURL>https://cctvn5.freeway.gov.tw/abs2mjpg/bmjpg?camera=aaa-111</VideoStreamURL>
  </CCTV>
  <CCTV>
    <cctvId>FW-DECIMAL</cctvId>
    <roadName>國道5號</roadName>
    <roadId>N5</roadId>
    <positionLat>24.76</positionLat>
    <positionLon>121.76</positionLon>
    <locationMile><![CDATA[28.3]]></locationMile>
    <Start>雪隧</Start>
    <End></End>
    <roadDirection>北上</roadDirection>
    <videoStreamURL>https://cctvn5.freeway.gov.tw/live-view/mjpg/video.cgi?camera=bbb-222</videoStreamURL>
  </CCTV>
  <CCTV>
    <CCTVID>FW-OUT-BBOX</CCTVID>
    <RoadName>國道5號</RoadName>
    <RoadID>5</RoadID>
    <PositionLat>25.20</PositionLat>
    <PositionLon>121.75</PositionLon>
    <LocationMile>40K+000</LocationMile>
    <VideoStreamURL>https://cctvn5.freeway.gov.tw/abs2mjpg/bmjpg?camera=out</VideoStreamURL>
  </CCTV>
  <CCTV>
    <CCTVID>FW-N1</CCTVID>
    <RoadName>國道1號</RoadName>
    <RoadID>1</RoadID>
    <PositionLat>24.75</PositionLat>
    <PositionLon>121.75</PositionLon>
    <VideoStreamURL>https://cctvn5.freeway.gov.tw/abs2mjpg/bmjpg?camera=n1</VideoStreamURL>
  </CCTV>
  <CCTV>
    <CCTVID>FW-BAD</CCTVID>
    <RoadName>國道5號</RoadName>
    <RoadID>5</RoadID>
    <PositionLat>not-a-num</PositionLat>
    <PositionLon>121.75</PositionLon>
    <VideoStreamURL>https://cctvn5.freeway.gov.tw/abs2mjpg/bmjpg?camera=bad</VideoStreamURL>
  </CCTV>
</CCTVs>`;
const parsedFw = parseFreewayCctvXml(sampleFreewayXml);
assert(parsedFw.length === 2, 'parseFreewayCctvXml 僅宜蘭國5兩支');
const fwYilan = parsedFw.find((c) => c.id === 'FW-YILAN-1');
assert(fwYilan && fwYilan.mile === '28K+300', 'LocationMile K 格式');
assert(fwYilan.snapshot.includes('/abs2mjpg/jpg?camera=aaa-111'), 'bmjpg 推導 jpg 快照');
assert(fwYilan.desc.includes('頭城交流道') && fwYilan.desc.includes('北上'), 'desc 起訖與方向');
assert(fwYilan.source === 'freeway', 'source freeway');
const fwDec = parsedFw.find((c) => c.id === 'FW-DECIMAL');
assert(fwDec && fwDec.mile === '28K+300', '小數 LocationMile');
assert(fwDec.snapshot.includes('image.cgi'), 'video.cgi 推導 image.cgi');
assert(formatFreewayRoadDirection('S') === '南下', '方向 S');
assert(formatFreewayLocationMile('12K+50') === '12K+050', '里程補零');
assert(
  trafficCamAttribution({ source: 'freeway' }) === TRAFFIC_CAM_ATTRIBUTION_FREEWAY,
  'attribution freeway',
);
assert(
  trafficCamAttribution({ road: '台9線' }) === TRAFFIC_CAM_ATTRIBUTION_PROVINCIAL,
  'attribution provincial',
);
assert(
  trafficCamSnapshotUrlWithCacheBuster('https://x/jpg?camera=u', 1) ===
    'https://x/jpg?camera=u&t=1',
  '快照 URL 已有查詢參數用 &t=',
);
assert(
  trafficCamSnapshotUrlWithCacheBuster('https://x/snapshot', 2) === 'https://x/snapshot?t=2',
  '快照 URL 無查詢參數用 ?t=',
);
const provDup = {
  id: 'CCTV-42-5000-054-001',
  road: '國道5號',
  mile: '054K+750',
  lat: 24.617652,
  lon: 121.825453,
  stream: 'https://cctv-ss06.thb.gov.tw:443/C42-5000-054-01',
  snapshot: 'https://cctv-ss06.thb.gov.tw:443/C42-5000-054-01/snapshot',
};
const fwDup = {
  id: 'FREEWAY-SUAO',
  road: '國道5號',
  mile: '054K+700',
  lat: 24.6177,
  lon: 121.8255,
  stream: 'https://cctvn5.freeway.gov.tw/abs2mjpg/bmjpg?camera=suao',
  snapshot: 'https://cctvn5.freeway.gov.tw/abs2mjpg/jpg?camera=suao',
  source: 'freeway',
};
const mergedFw = mergeTrafficCams([provDup, { id: 'P2', road: '台9線', mile: '1K+0', lat: 24.6, lon: 121.7, stream: 'https://a/1', snapshot: 'https://a/1/s' }], [fwDup]);
assert(mergedFw.length === 2, 'merge 國5省道重複剔除');
assert(mergedFw.some((c) => c.id === 'FREEWAY-SUAO'), 'merge 保留國道版');
assert(!mergedFw.some((c) => c.id === 'CCTV-42-5000-054-001'), 'merge 去掉省道國5重複');
assert(
  formatTrafficCamMapMarkerStatus(220, 3, luodongFirst, {
    compositionLabel: '省道212＋國道8',
    freewayLoadFailed: true,
  }).includes('省道212＋國道8') &&
    formatTrafficCamMapMarkerStatus(220, 3, luodongFirst, { freewayLoadFailed: true }).includes(
      '國道清單載入失敗',
    ),
  '狀態列組成與國道失敗提示',
);

assert(EMBEDDED_FREEWAY5_YILAN_CAMS.length === 20, '內建國5宜蘭段 20 支');
const xuesuiCam = EMBEDDED_FREEWAY5_YILAN_CAMS.find((c) => c.mile === '28K+287');
assert(xuesuiCam && xuesuiCam.id === 'CCTV-N5-N-28.287-M', '內建含雪隧北上入口 28K+287');
assert(xuesuiCam.lat === 24.8469 && xuesuiCam.lon === 121.791, '28K+287 座標');
assert(xuesuiCam.stream.includes('cctvn5.freeway.gov.tw/abs2mjpg/bmjpg?camera='), '28K+287 串流');
assert(
  EMBEDDED_FREEWAY5_YILAN_CAMS.every(
    (c) => c.source === 'freeway' && c.road === '國道5號' && c.snapshot.includes('/abs2mjpg/jpg?camera='),
  ),
  '內建國道 source/road/snapshot',
);
assert(
  mergeTrafficCams([], EMBEDDED_FREEWAY5_YILAN_CAMS).some((c) => c.mile === '28K+287'),
  'merge 後含 28K+287 標記資料',
);
const camFreewayNorm = normalizeCameraRecordEntry({
  id: 'FW-1',
  lat: 24.75,
  lon: 121.75,
  stream: 'https://cctvn5.freeway.gov.tw/abs2mjpg/bmjpg?camera=x',
  source: 'freeway',
});
assert(camFreewayNorm && camFreewayNorm.source === 'freeway', 'camera record source freeway');

function synthWalkPoseBase() {
  const lm = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, z: 0, visibility: 1 }));
  lm[11] = { x: 0.42, y: 0.32, z: 0, visibility: 1 };
  lm[12] = { x: 0.58, y: 0.32, z: 0, visibility: 1 };
  lm[0] = { x: 0.5, y: 0.24, z: 0, visibility: 1 };
  lm[23] = { x: 0.44, y: 0.52, z: 0, visibility: 1 };
  lm[24] = { x: 0.56, y: 0.52, z: 0, visibility: 1 };
  lm[25] = { x: 0.44, y: 0.68, z: 0, visibility: 1 };
  lm[26] = { x: 0.56, y: 0.68, z: 0, visibility: 1 };
  lm[POSE_L_ANKLE] = { x: 0.44, y: 0.82, z: 0, visibility: 1 };
  lm[POSE_R_ANKLE] = { x: 0.56, y: 0.82, z: 0, visibility: 1 };
  return lm;
}

/** @param {'L'|'R'} lifted @param {number} liftY */
function synthWalkMarchFrame(tMs, lifted, liftY = 0.09) {
  const lm = synthWalkPoseBase();
  if (lifted === 'L') {
    lm[POSE_L_ANKLE].y -= liftY;
    lm[25].y -= liftY * 0.55;
  } else {
    lm[POSE_R_ANKLE].y -= liftY;
    lm[26].y -= liftY * 0.55;
  }
  return { tMs, landmarks: lm };
}

function feedMarchSequence(detector, steps, spm, liftY = 0.09) {
  const interval = 60000 / spm;
  let counted = 0;
  for (let i = 0; i < steps; i += 1) {
    const baseT = i * interval;
    const side = i % 2 === 0 ? 'L' : 'R';
    for (let f = 0; f < 4; f += 1) {
      const evt = detector.pushFrame(synthWalkMarchFrame(baseT + f * 30, side, liftY));
      if (evt) counted += 1;
    }
    for (let f = 0; f < 5; f += 1) {
      detector.pushFrame({ tMs: baseT + 140 + f * 35, landmarks: synthWalkPoseBase() });
    }
  }
  return counted;
}

const marchDet = createWalkStepDetector({ liftThreshold: WALK_DEFAULT_LIFT_PCT });
const targetSteps = 10;
const marchCounted = feedMarchSequence(marchDet, targetSteps, 100);
assert(
  Math.abs(marchDet.stats(targetSteps * 600).steps - targetSteps) <= 1 &&
    Math.abs(marchCounted - targetSteps) <= 1,
  '合成原地踏步計步誤差 ≤1',
);

const idleDet = createWalkStepDetector({ liftThreshold: WALK_DEFAULT_LIFT_PCT });
for (let t = 0; t < 5000; t += 50) {
  const lm = synthWalkPoseBase();
  lm[POSE_L_ANKLE].y += (Math.sin(t / 200) * 0.002);
  lm[POSE_R_ANKLE].y += (Math.cos(t / 180) * 0.002);
  idleDet.pushFrame({ tMs: t, landmarks: lm });
}
assert(idleDet.stats(5000).steps === 0, '站立小抖動 0 步');

const sameSideDet = createWalkStepDetector({ liftThreshold: WALK_DEFAULT_LIFT_PCT });
let sameBurst = 0;
for (let f = 0; f < 12; f += 1) {
  const evt = sameSideDet.pushFrame(synthWalkMarchFrame(100 + f * 20, 'L'));
  if (evt) sameBurst += 1;
}
assert(sameBurst === 1, '同側連抬不重複計');

const fastDet = createWalkStepDetector({ liftThreshold: WALK_DEFAULT_LIFT_PCT });
fastDet.pushFrame(synthWalkMarchFrame(0, 'L'));
const fastSecond = fastDet.pushFrame(synthWalkMarchFrame(WALK_STEP_REFRACTORY_MS - 40, 'R'));
assert(!fastSecond, '步伐間隔過短不重複計');
fastDet.pushFrame({ tMs: 200, landmarks: synthWalkPoseBase() });
const okSecond = fastDet.pushFrame(synthWalkMarchFrame(320, 'R'));
assert(okSecond && fastDet.stats(400).steps === 2, '間隔足夠時可計第二步');

const cadTimes = [0, 600, 1200, 1800];
const cad = walkCadenceSpm(cadTimes, 2000);
assert(Math.abs(cad - 100) < 2, '步頻換算約 100 步/分');
const speed = walkEstimateSpeedKmh(cad);
const expectSpeed = (cad / 60) * WALK_STRIDE_M * 3.6;
assert(Math.abs(speed - expectSpeed) < 0.05, '估計速度換算');
assert(walkCadenceSpm(cadTimes, 5000) === 0, '久無步伐步頻歸 0');

const frontLm = synthWalkPoseBase();
assert(classifyBodyFacing(frontLm).label === '面向鏡頭', '朝向：正面');
const leftLm = synthWalkPoseBase();
leftLm[0].x = 0.4;
leftLm[12].z = 0.1;
leftLm[11].z = -0.05;
assert(classifyBodyFacing(leftLm).label === '向左轉', '朝向：向左');
const rightLm = synthWalkPoseBase();
rightLm[0].x = 0.6;
rightLm[12].z = -0.08;
rightLm[11].z = 0.06;
assert(classifyBodyFacing(rightLm).label === '向右轉', '朝向：向右');

const highThrDet = createWalkStepDetector({ liftThreshold: 8 });
feedMarchSequence(highThrDet, 6, 100, 0.014);
const lowThrDet = createWalkStepDetector({ liftThreshold: 2 });
feedMarchSequence(lowThrDet, 6, 100, 0.014);
assert(highThrDet.stats(4000).steps < lowThrDet.stats(4000).steps, '高門檻較不易計步、低門檻較靈敏');

assert(WALK_SENSITIVITY_STORAGE_KEY === 'monster-walk-sensitivity-v1', '走路靈敏度 storage key');
assert(WALK_STEP_LENGTH_STORAGE_KEY === 'monster-walk-step-length-v1', '每步距離 storage key');

assert(normalizeWalkStepLengthM(0.33) === 0.4, '步長下限 0.4');
assert(normalizeWalkStepLengthM(1.2) === 1.0, '步長上限 1.0');
assert(normalizeWalkStepLengthM(0.67) === 0.65, '步長 0.05 刻度');

const adv10 = computeWalkRouteAdvanceFromSteps(10, 0.65, 100, 1000);
assert(Math.abs(adv10.advancedM - 6.5) < 1e-6 && adv10.routeDoneM === 106.5, '十步推進 6.5m');
const advEnd = computeWalkRouteAdvanceFromSteps(100, 0.65, 990, 1000);
assert(advEnd.routeDoneM === 1000 && advEnd.atEnd, '步進夾在路線終點');
const oneStep = applyOneWalkStepToRoute(50, 200, 0.8);
assert(Math.abs(oneStep.routeDoneM - 50.8) < 1e-6 && Math.abs(oneStep.advancedM - 0.8) < 1e-6, '單步 0.8m');

const cadWalk = 90;
const spdCustom = walkEstimateSpeedKmh(cadWalk, 0.8);
assert(Math.abs(spdCustom - (cadWalk / 60) * 0.8 * 3.6) < 0.02, '自訂步長估速');

assert(isWalkFacingForward('面向鏡頭') && !isWalkFacingForward('側身'), '面向判斷');

let badSince = null;
const t0 = 10_000;
let g0 = evaluateWalkTrailAdvanceGate({
  facingLabel: '向左轉',
  feetVisible: true,
  badFacingSinceMs: badSince,
  nowMs: t0,
});
badSince = g0.badFacingSinceMs;
assert(g0.advanceAllowed && g0.badFacingSinceMs === t0, '側身未滿 2 秒仍可推進');
const g1 = evaluateWalkTrailAdvanceGate({
  facingLabel: '向左轉',
  feetVisible: true,
  badFacingSinceMs: badSince,
  nowMs: t0 + WALK_FACING_PAUSE_MS,
});
assert(!g1.advanceAllowed && g1.pauseReason === 'facing', '側身逾 2 秒暫停推進');
const gFeet = evaluateWalkTrailAdvanceGate({
  facingLabel: '面向鏡頭',
  feetVisible: false,
  badFacingSinceMs: null,
  nowMs: t0,
});
assert(!gFeet.advanceAllowed && gFeet.pauseReason === 'feet', '雙腳不可見暫停推進');

if (failed) {
  console.error(`\n${failed} 項測試失敗`);
  process.exit(1);
}
console.log('全部測試通過 ✓');