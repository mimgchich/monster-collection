import {
  MONSTERS,
  evolutionStage,
  evolutionThresholds,
  displayForStage,
  haversineMeters,
  bearingLabel,
  catchChance,
  spawnOffsets,
  createRng,
  CATCH_RADIUS_M,
  SPAWN_COUNT,
  getMonsterById,
  WALK_SPEED_MPS,
  TAP_STEP_M,
  movementVectorFromKeys,
  stepPosition,
  nearestImage,
  shouldRefreshStreet,
  MAPILLARY_SEARCH_RADIUS_STEPS_M,
  tileBboxesForRadius,
  dedupeMapillaryImages,
  streetApplyResultAllowed,
  classifyMapillaryToken,
  formatStreetDebug,
  formatStreetProbeDiagnostic,
  streetProbeBbox,
  streetProbeConclusionMessage,
  classifyStreetProbeResult,
  resolveProbeAuthMode,
  STREET_PROBE_TAIPEI101_LAT,
  STREET_PROBE_TAIPEI101_LON,
  mapillaryImagesUrl,
  fetchMapillaryRadiusWithAuthFallback,
  normalizeMoveSpeedMultiplier,
  formatSpeedKmh,
  manualSpeedKmh,
  pickCountyLabel,
  pickBestNominatimSearchResult,
  nominatimRouteSearchQuery,
  nominatimSearchVariants,
  routeStartUsesCurrentLocation,
  shouldReverseGeocode,
  reverseGeocodeMinIntervalElapsed,
  reverseGeocodeApplyAllowed,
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
  imageCoordinates,
  trailPhotoDwellMs,
  TRAIL_STREET_REFETCH_M,
  MAPILLARY_SEARCH_RADIUS_TRAIL_STEPS_M,
  trailProfileFallbackOrder,
  shouldRefetchTrailRouteDistance,
  trailPrefetchRoutePoints,
  mergeMapillaryImageLists,
  filterUsableMapillaryImages,
  selectTrailRoutePhotos,
  pickTrailPhotoForRouteDistance,
  nextTrailPhotoAlongForward,
  TRAIL_PHOTO_MAX_LATERAL_M,
  TRAIL_SPEED_STORAGE_KEY,
  TRAIL_DEFAULT_SPEED_KMH,
  normalizeTrailSpeedKmh,
  trailSpeedMps,
  trailSpeedKmh,
  trafficCamShortLabel,
  formatTrafficCamDistanceLabel,
  nearestTrafficCamsToPoint,
  buildTrafficCamMapDisplayPlan,
  formatTrafficCamMapMarkerStatus,
  parseFreewayCctvXml,
  mergeTrafficCams,
  trafficCamAttribution,
  trafficCamSnapshotUrlWithCacheBuster,
  FREEWAY_CCTV_XML_URL,
  EMBEDDED_FREEWAY5_YILAN_CAMS,
  TRAFFIC_CAM_ATTRIBUTION_PROVINCIAL,
  TRAFFIC_CAM_ATTRIBUTION_FREEWAY,
  trafficCamClusterClickZoom,
  TRAFFIC_CAM_MARKER_PANE,
  TRAFFIC_CAM_MARKER_PANE_ZINDEX,
  trafficCamLeafletIconClassNames,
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
  upsertTrailRecord,
  removeTrailRecordAt,
  routeProfileModeLabel,
  normalizeCameraRecordEntry,
  upsertCameraRecord,
  removeCameraRecordAt,
  formatCameraRecordCoordsLine,
  createWalkStepDetector,
  WALK_SENSITIVITY_STORAGE_KEY,
  WALK_STEP_LENGTH_STORAGE_KEY,
  WALK_DEFAULT_LIFT_PCT,
  normalizeWalkStepLengthM,
  walkEstimateSpeedKmh,
  walkFeetVisibleInFrame,
  evaluateWalkTrailAdvanceGate,
  classifyBodyFacing,
  POSE_L_ANKLE,
  POSE_R_ANKLE,
  POSE_L_KNEE,
  POSE_R_KNEE,
} from './game.js?v=20270102-24';

const STORAGE_KEY = 'monster-satellite-v1';
const MAPILLARY_TOKEN_KEY = 'monster-mapillary-token';
const MOVE_SPEED_KEY = 'monster-move-speed-multiplier';
const ASSET_V = '20270102-24';
const VERSION_LABEL = '在家走路版（1/2）';

const WALK_VISION_PKG = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const WALK_POSE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
const WALK_MODEL_LOAD_TIMEOUT_MS = 120000;
const WALK_ANKLE_VIS_MIN = 0.35;
const TRAFFIC_CAM_MARKER_Z = 800;
const TRAFFIC_CAM_DEFER_MAX_MS = 2500;
const TRAFFIC_CAM_FLY_ZOOM_MIN = 15;
const TRAFFIC_CAM_JSON = `cameras-yilan.json?v=${ASSET_V}`;
const TRAFFIC_CAM_ATTRIBUTION_BOTH = `${TRAFFIC_CAM_ATTRIBUTION_PROVINCIAL}；${TRAFFIC_CAM_ATTRIBUTION_FREEWAY}`;
const FREEWAY_CCTV_XML_FETCH_MS = 15000;
const NOMINATIM_SEARCH_INTERVAL_MS = 1100;
const TRAIL_MAP_ZOOM_2D = 16;
const OSRM_ROUTE_BASE = 'https://router.project-osrm.org';
const NOMINATIM_REVERSE = 'https://nominatim.openstreetmap.org/reverse';
const GPS_SPEED_ESTIMATE_MAX_KMH = 300;
const RESPAWN_TRAVEL_M = 400;
const OSM_TILE = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const STREET_REFRESH_M = 25;
const MAPILLARY_FETCH_LIMIT = '100';
// Mapillary v4 fields；查詢皆帶 bbox。is_pano 需搭配 bbox（本專案已滿足）。
// thumb_1024_url 等個別影像可能為 null（權限/影像類型），正常不應讓整筆 data[] 變空；
// 若「id only」有資料、完整 fields 為空，以台北101 A/B 探測判斷為 fields／程式問題。
const MAPILLARY_FIELDS =
  'id,geometry,computed_geometry,captured_at,compass_angle,thumb_1024_url,is_pano';
const MAPILLARY_PROBE_FIELDS_MIN = 'id';
const MAPILLARY_PROBE_LIMIT = '5';
const TOKEN_FORMAT_WARN =
  '這不像 Client Token（應為 MLY|數字|…），請複製 Access Token 欄的 View，不要貼 Client secret';
const TOKEN_SECRET_WARN =
  '這疑似 Client secret（也以 MLY| 開頭，但 Graph API 會回空資料）。請到 Mapillary dashboard → Developers，點 Access Token 欄的 View，複製 Client Token（MLY|數字|…）貼上，不要貼 Client secret 欄。';
const TRAIL_TOKEN_FORMAT_STATUS =
  '疑似貼到 Client secret（會回 HTTP 200 但 0 張），請到 mapillary.com/dashboard/developers 點 Access Token 欄 View 複製 Client Token（MLY|數字|…）在這台裝置重新貼上';
const DEFAULT_CENTER = [25.033964, 121.564468];

const ESRI_IMG =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const ESRI_LABELS =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';

/** @type {L.Map|null} */
let map = null;
let baseSatellite = null;
let labelLayer = null;
let osmLayer = null;
let mapMode = 'satellite';

let playerLat = DEFAULT_CENTER[0];
let playerLng = DEFAULT_CENTER[1];
let displayLat = playerLat;
let displayLng = playerLng;
let facingLeft = false;
let isWalking = false;
let gpsMode = false;
let gpsWatchId = null;

/** @type {Set<string>} */
const keysDown = new Set();
let lastFrame = 0;
let animId = 0;
let lastNearbyListRender = 0;
let markerIconWalking = false;
let markerIconFacingLeft = false;

let playerMarker = null;
let radiusCircle = null;
/** @type {L.LayerGroup|null} */
let monsterLayer = null;

/** @type {import('maplibre-gl').Map|null} */
let map3d = null;
let view3d = false;
/** CSS 沉浸式全螢幕（含 API 失敗時的 fallback） */
let mapFullscreenActive = false;
/** 曾成功以 Fullscreen API 進入；僅在此為 true 時才把 API 結束事件當成離開全螢幕 */
let fullscreenApiEngaged = false;
/** 遞增世代，避免 exit 後的 fullscreenchange 誤關剛重新進入的全螢幕 */
let fullscreenGen = 0;
let map3dReady = false;
/** @type {import('maplibre-gl').Marker|null} */
let playerMarker3d = null;
/** @type {import('maplibre-gl').Marker[]} */
let monsterMarkers3d = [];
let char3dWalking = false;
let char3dFacingLeft = false;

/** @type {{ instanceId: string, monsterId: string, lat: number, lng: number }[]} */
let nearbySpawns = [];
let spawnSeed = 0;
let lastRespawnCenterLat = DEFAULT_CENTER[0];
let lastRespawnCenterLng = DEFAULT_CENTER[1];
/** @type {1|10|100} */
let moveSpeedMultiplier = 1;

let routeActive = false;
let routePlanning = false;
/** @type {{ lat: number, lng: number }[]} */
let routeCoords = [];
/** @type {number[]} */
let routeCumDist = [0];
let routeTotalM = 0;
let routeDoneM = 0;
let routePlaying = false;
let routeHoldDir = 0;
/** @type {'road'|'flight'|'trail'} */
let routeMode = 'road';
let markerUsesPlane = false;
let markerPlaneRotBucket = -1;
let markerPlaneAltBucket = -1;
/** @type {L.LayerGroup|null} */
let routePolyline2d = null;
/** @type {L.LayerGroup|null} */
let routeMarkers2d = null;

/** @type {typeof nearbySpawns[0]|null} */
let activeCatch = null;
let selectedBall = '普通球';
let ringAnimStart = 0;
let ringPeriodSec = 2.2;
let supplyCooldownUntil = 0;

let streetViewOn = false;
let streetFetchInFlight = false;
let streetRequestSeq = 0;
/** @type {{ lat: number, lon: number, force: boolean, seq: number }|null} */
let streetPending = null;
let lastStreetQueryLat = /** @type {number|null} */ (null);
let lastStreetQueryLng = /** @type {number|null} */ (null);
let lastShownStreetId = /** @type {string|null} */ (null);
let lastPlayerPosForStreet = { lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] };
let streetStopTimer = /** @type {ReturnType<typeof setTimeout>|null} */ (null);
let streetWasMoving = false;
let streetProbeInFlight = false;

let trafficCamOn = false;
let trafficCamLoadInFlight = false;
/** @type {Promise<boolean>|null} */
let trafficCamLoadPromise = null;
/** @type {AbortController|null} */
let trafficCamLoadAbort = null;
/** @type {ReturnType<typeof setTimeout>|null} */
let trafficCamLoadGuardTimer = null;
const TRAFFIC_CAM_LOAD_TIMEOUT_MS = 45000;
/** @type {{ source: string, listUpdated: string, count: number, cameras: object[] }|null} */
let trafficCamData = null;
/** @type {L.LayerGroup|null} */
let trafficCamLayer = null;
/** @type {Map<string, L.Marker>} */
const trafficCamMarkersById = new Map();
let trafficCamSnapshotTimer = /** @type {ReturnType<typeof setInterval>|null} */ (null);
let trafficCamMapSyncBound = false;
/** @type {import('maplibre-gl').Marker[]} */
let trafficCamMarkers3d = [];
let trafficCamMap3dSyncBound = false;
let trafficCamDeferMarkerRefresh = false;
let trafficCamDeferTimer = /** @type {ReturnType<typeof setTimeout>|null} */ (null);
/** @type {import('./game.js').TrafficCamMarkerPlanSnapshot|null} */
let trafficCamLeafletPlanSnapshot = null;
/** @type {import('./game.js').TrafficCamMarkerPlanSnapshot|null} */
let trafficCamMap3dPlanSnapshot = null;
let trafficCamMarkerRetryUsed = false;
let trafficCamFlyPopupOpened = false;
/** @type {object|null} */
let trafficCamSelectedCam = null;

let trailStreetActive = false;
let trailPrefetchRunning = false;
let trailPrefetchReschedule = false;
let trailLastFetchRouteM = /** @type {number|null} */ (null);
/** @type {Map<string, object>} */
let trailImageCacheById = new Map();
/** @type {{ image: object, distanceM: number }[]} */
let trailPhotoList = [];
/** @type {{ image: import('./game.js').MapillaryImageLike, lateralM: number, alongOffsetM: number, routeDistanceM: number }|null} */
let trailPhotoSelectionNearest = null;
let trailLastShownImageId = '';
/** @type {number|null} */
let trailLastShownAlongM = null;
/** @type {number|null} */
let trailLastRouteDoneM = null;
let trailPhotoIndex = 0;
let trailPhotoVisibleSlot = /** @type {'a'|'b'} */ ('a');
let trailPhotoDwellTimer = /** @type {ReturnType<typeof setTimeout>|null} */ (null);
let trailHasShownPhoto = false;
let trailLastSearchedRadiusM = 1000;
/** @type {object|null} */
let trailLastFetchDebug = null;
/** @type {'query'|'header'|null} */
let trailPreferredAuth = null;
/** @type {number} */
let trailKmh = TRAIL_DEFAULT_SPEED_KMH;

let reverseGeocodeSeq = 0;
let reverseGeocodeInFlight = false;
/** @type {{ lat: number, lng: number, force?: boolean, seq: number }|null} */
let reverseGeocodePending = null;
let lastReverseQueryLat = /** @type {number|null} */ (null);
let lastReverseQueryLng = /** @type {number|null} */ (null);
let lastReverseQueryAt = /** @type {number|null} */ (null);
let lastReverseRequestAt = /** @type {number|null} */ (null);
let lastReverseSuccessLabel = '';
let reversePlaceEverSucceeded = false;
let reverseStopTimer = /** @type {ReturnType<typeof setTimeout>|null} */ (null);
let reversePeriodicTimer = /** @type {ReturnType<typeof setInterval>|null} */ (null);
let reverseHighSpeedActive = false;

let lastHudSpeedText = '';
let tapSpeedTimer = /** @type {ReturnType<typeof setTimeout>|null} */ (null);
/** @type {{ lat: number, lng: number, at: number }|null} */
let lastGpsForSpeed = null;

const defaultSave = () => ({
  balls: { normal: 30, great: 10 },
  caught: /** @type {Record<string, number>} */ ({}),
  discovered: /** @type {Record<string, boolean>} */ ({}),
});

function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSave();
    const data = JSON.parse(raw);
    return { ...defaultSave(), ...data, balls: { ...defaultSave().balls, ...data.balls } };
  } catch {
    return defaultSave();
  }
}

function saveGame() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
}

function loadMoveSpeedMultiplier() {
  try {
    const raw = localStorage.getItem(MOVE_SPEED_KEY);
    return normalizeMoveSpeedMultiplier(raw);
  } catch {
    return 1;
  }
}

function saveMoveSpeedMultiplier(value) {
  try {
    localStorage.setItem(MOVE_SPEED_KEY, String(value));
  } catch {
    /* ignore */
  }
}

function updateMoveHint() {
  const el = $('moveHint');
  if (!el) return;
  const tapM = TAP_STEP_M * moveSpeedMultiplier;
  const walkMps = WALK_SPEED_MPS * moveSpeedMultiplier;
  el.textContent = `目前 ${moveSpeedMultiplier}倍：點按一步約 ${tapM} 公尺，按住約 ${walkMps} 公尺/秒。按住右下方向鍵走動`;
}

function syncSpeedButtons() {
  document.querySelectorAll('.speed-btn').forEach((btn) => {
    const sp = normalizeMoveSpeedMultiplier(btn.getAttribute('data-speed'));
    const on = sp === moveSpeedMultiplier;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  updateMoveHint();
}

function setMoveSpeedMultiplier(value) {
  moveSpeedMultiplier = normalizeMoveSpeedMultiplier(value);
  saveMoveSpeedMultiplier(moveSpeedMultiplier);
  syncSpeedButtons();
  if (!gpsMode && routeActive) {
    if (keysDown.size > 0 || routePlaying || routeHoldDir !== 0) {
      updateHudSpeed(routeHudSpeedKmh());
    }
    return;
  }
  if (!gpsMode && keysDown.size > 0) {
    updateHudSpeed(manualSpeedKmh(moveSpeedMultiplier));
  }
}

function checkMaybeRespawnByDistance() {
  const d = haversineMeters(lastRespawnCenterLat, lastRespawnCenterLng, playerLat, playerLng);
  if (d > RESPAWN_TRAVEL_M) respawnNearby(false);
}

let gameState = loadSave();

function $(id) {
  return document.getElementById(id);
}

/**
 * @param {number} kmh
 */
function updateHudSpeed(kmh) {
  const text = formatSpeedKmh(kmh);
  if (text === lastHudSpeedText) return;
  lastHudSpeedText = text;
  const el = $('hudSpeed');
  if (el) el.textContent = text;
}

/**
 * @param {string} text
 * @param {{ allowEmpty?: boolean }} [opts]
 */
function updateHudPlace(text, opts = {}) {
  const t = text?.trim() ?? '';
  if (!t && !opts.allowEmpty) return;
  const el = $('hudPlace');
  if (el) el.textContent = t;
}

function clearTapSpeedTimer() {
  if (tapSpeedTimer != null) {
    clearTimeout(tapSpeedTimer);
    tapSpeedTimer = null;
  }
}

function refreshManualHudSpeed() {
  if (gpsMode) return;
  if (routeActive) {
    if (keysDown.size > 0) {
      updateHudSpeed(routeHudSpeedKmh());
      clearTapSpeedTimer();
      return;
    }
    updateHudSpeed(0);
    return;
  }
  if (keysDown.size > 0) {
    updateHudSpeed(manualSpeedKmh(moveSpeedMultiplier));
    clearTapSpeedTimer();
    return;
  }
  updateHudSpeed(0);
}

function showRouteSpeedBrief() {
  if (gpsMode || !routeActive) return;
  updateHudSpeed(routeHudSpeedKmh());
  clearTapSpeedTimer();
  tapSpeedTimer = setTimeout(() => {
    tapSpeedTimer = null;
    if (gpsMode) return;
    if (routePlaying || routeHoldDir !== 0 || movementRouteDirectionFromKeys(keysDown) !== 0) return;
    updateHudSpeed(0);
  }, 800);
}

function showTapStepSpeedBrief() {
  if (gpsMode) return;
  if (routeActive) {
    showRouteSpeedBrief();
    return;
  }
  updateHudSpeed(manualSpeedKmh(moveSpeedMultiplier));
  clearTapSpeedTimer();
  tapSpeedTimer = setTimeout(() => {
    tapSpeedTimer = null;
    if (!gpsMode && keysDown.size === 0) updateHudSpeed(0);
  }, 800);
}

/**
 * @param {number} speedMps
 * @param {number} lat
 * @param {number} lng
 */
function computeGpsSpeedKmh(speedMps, lat, lng) {
  const now = Date.now();
  if (typeof speedMps === 'number' && Number.isFinite(speedMps) && speedMps >= 0) {
    lastGpsForSpeed = { lat, lng, at: now };
    return speedMps * 3.6;
  }
  if (lastGpsForSpeed) {
    const dtMs = now - lastGpsForSpeed.at;
    if (dtMs > 500) {
      const dist = haversineMeters(lastGpsForSpeed.lat, lastGpsForSpeed.lng, lat, lng);
      const dt = dtMs / 1000;
      const mps = dist / dt;
      let kmh = mps * 3.6;
      if (kmh > GPS_SPEED_ESTIMATE_MAX_KMH) kmh = 0;
      lastGpsForSpeed = { lat, lng, at: now };
      return kmh;
    }
  }
  lastGpsForSpeed = { lat, lng, at: now };
  return 0;
}

function clearReverseStopTimer() {
  if (reverseStopTimer != null) {
    clearTimeout(reverseStopTimer);
    reverseStopTimer = null;
  }
}

function clearReversePeriodicTimer() {
  if (reversePeriodicTimer != null) {
    clearInterval(reversePeriodicTimer);
    reversePeriodicTimer = null;
  }
}

function isManualHighSpeedMoving() {
  return !gpsMode && moveSpeedMultiplier >= 100 && keysDown.size > 0;
}

function isFlightRouteAutoAdvancing() {
  return routeActive && routeMode === 'flight' && routePlaying && !gpsMode;
}

function isPeriodicReverseGeocodeMode() {
  return isManualHighSpeedMoving() || isFlightRouteAutoAdvancing();
}

function hudLabelSafe(label) {
  if (!label || String(label).includes('次分區')) return '';
  return label;
}

function pumpReverseGeocodeQueue() {
  if (reverseGeocodeInFlight || !reverseGeocodePending) return;
  const now = Date.now();
  if (!reverseGeocodePending.force && !reverseGeocodeMinIntervalElapsed(lastReverseRequestAt, now)) {
    return;
  }
  reverseGeocodeInFlight = true;
  const { lat, lng, force, seq } = reverseGeocodePending;
  reverseGeocodePending = null;
  lastReverseRequestAt = now;

  const url = new URL(NOMINATIM_REVERSE);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('lat', String(lat));
  url.searchParams.set('lon', String(lng));
  url.searchParams.set('zoom', '14');
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('accept-language', 'zh-TW');

  fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'MonsterSatelliteGame/1.0 (educational; GitHub Pages)',
    },
  })
    .then(async (res) => {
      if (!reverseGeocodeApplyAllowed(seq, reverseGeocodeSeq)) return;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!reverseGeocodeApplyAllowed(seq, reverseGeocodeSeq)) return;
      const label = pickCountyLabel(data.address, data.display_name);
      if (label) {
        lastReverseSuccessLabel = label;
        reversePlaceEverSucceeded = true;
        updateHudPlace(label);
      } else if (routeActive && routeMode === 'flight') {
        updateHudPlace('上空／海上');
      } else if (!reversePlaceEverSucceeded) {
        updateHudPlace('縣市未知');
      }
      lastReverseQueryLat = lat;
      lastReverseQueryLng = lng;
      lastReverseQueryAt = Date.now();
    })
    .catch(() => {
      if (!reverseGeocodeApplyAllowed(seq, reverseGeocodeSeq)) return;
      const kept = hudLabelSafe(lastReverseSuccessLabel);
      if (reversePlaceEverSucceeded && kept) {
        updateHudPlace(kept);
      } else if (routeActive && routeMode === 'flight') {
        updateHudPlace('上空／海上');
      } else {
        updateHudPlace('縣市未知');
      }
    })
    .finally(() => {
      reverseGeocodeInFlight = false;
      pumpReverseGeocodeQueue();
    });
}

/**
 * @param {number} lat
 * @param {number} lng
 * @param {{ force?: boolean }} [opts]
 */
function requestReverseGeocode(lat, lng, opts = {}) {
  const force = Boolean(opts.force);
  const now = Date.now();
  if (!force && !shouldReverseGeocode({
    lastLat: lastReverseQueryLat,
    lastLng: lastReverseQueryLng,
    lastAt: lastReverseQueryAt,
    lat,
    lng,
    now,
  })) {
    return;
  }
  reverseGeocodeSeq += 1;
  const seq = reverseGeocodeSeq;
  if (!reversePlaceEverSucceeded || force) {
    updateHudPlace('縣市查詢中…');
  }
  reverseGeocodePending = { lat, lng, force, seq };
  pumpReverseGeocodeQueue();
}

function scheduleReverseGeocodeStop() {
  clearReverseStopTimer();
  reverseStopTimer = setTimeout(() => {
    reverseStopTimer = null;
    requestReverseGeocode(playerLat, playerLng, { force: true });
  }, 1000);
}

function onManualHighSpeedGeocodeState() {
  const high = isPeriodicReverseGeocodeMode();
  if (high && !reverseHighSpeedActive) {
    reverseHighSpeedActive = true;
    clearReverseStopTimer();
    clearReversePeriodicTimer();
    reversePeriodicTimer = setInterval(() => {
      if (!isPeriodicReverseGeocodeMode()) {
        clearReversePeriodicTimer();
        reverseHighSpeedActive = false;
        scheduleReverseGeocodeStop();
        return;
      }
      requestReverseGeocode(playerLat, playerLng);
    }, 5000);
  } else if (!high && reverseHighSpeedActive) {
    reverseHighSpeedActive = false;
    clearReversePeriodicTimer();
    scheduleReverseGeocodeStop();
  }
}

function onPlayerPositionChangedForGeocode() {
  if (isPeriodicReverseGeocodeMode()) {
    onManualHighSpeedGeocodeState();
    return;
  }
  if (reverseHighSpeedActive) {
    reverseHighSpeedActive = false;
    clearReversePeriodicTimer();
  }
  clearReverseStopTimer();
  requestReverseGeocode(playerLat, playerLng);
}

/** 路線規劃成功後：作廢舊 reverse 請求並重查起點縣市（避免 teleport 後仍顯示舊標籤） */
function resetCountyHudForRouteStart() {
  reverseGeocodePending = null;
  lastReverseSuccessLabel = '';
  reversePlaceEverSucceeded = false;
  lastReverseQueryLat = null;
  lastReverseQueryLng = null;
  lastReverseQueryAt = null;
  updateHudPlace('縣市查詢中…');
  requestReverseGeocode(playerLat, playerLng, { force: true });
}

/** 新路線起點：重設一般街景快取並在開啟街景時自起點重抓 */
function resetStreetCacheForNewRoute() {
  streetRequestSeq += 1;
  streetPending = null;
  lastStreetQueryLat = null;
  lastStreetQueryLng = null;
  lastShownStreetId = null;
  if (streetViewOn) {
    clearStreetViewPanel('路線起點街景查詢中…');
    requestStreetRefresh(playerLat, playerLng, { force: true });
  }
}

function shortRouteGeocodeLabel(label, fallback = '') {
  if (!label) return fallback;
  const s = String(label);
  const comma = s.search(/[,，]/);
  if (comma > 0) return s.slice(0, comma).trim();
  return s.length > 48 ? `${s.slice(0, 45)}…` : s;
}

function finalizeRoutePlanAtStart(startPt, endPt) {
  resetCountyHudForRouteStart();
  resetStreetCacheForNewRoute();
  checkMaybeRespawnByDistance();
  renderNearbyList();
}

function setStatus(el, msg) {
  if (typeof el === 'string') el = $(el);
  if (el) el.textContent = msg || '';
}

function getMapillaryToken() {
  try {
    return localStorage.getItem(MAPILLARY_TOKEN_KEY)?.trim() || '';
  } catch {
    return '';
  }
}

/** 輸入框目前值優先，空白才用 localStorage 已儲存 */
function getMapillaryTokenFromUi() {
  const input = $('mapillaryToken')?.value?.trim() || '';
  if (input) return input;
  return getMapillaryToken();
}

function saveMapillaryToken(value) {
  const v = value.trim();
  if (v) localStorage.setItem(MAPILLARY_TOKEN_KEY, v);
  else localStorage.removeItem(MAPILLARY_TOKEN_KEY);
}

function formatStreetCapturedAt(raw) {
  if (raw == null || raw === '') return '—';
  const n = typeof raw === 'string' ? Number(raw) : raw;
  const ms = n > 1e12 ? n : n * 1000;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatCompassAngle(deg) {
  if (deg == null || Number.isNaN(Number(deg))) return '—';
  const n = Math.round(Number(deg) % 360);
  return `${n}°`;
}

function mapillaryErrorMessage(errBody, status) {
  if (status === 401 || status === 403) {
    return 'Token 無效或未授權：請到 Mapillary 開發者後台，點 Access Token 欄 View 複製 Client Token（MLY|數字|…，不是 Client secret），確認 READ 權限後完整貼上並儲存。';
  }
  if (status === 429) return '查詢太頻繁，請稍停幾秒再走動或關閉街景後重開。';
  if (status >= 500) return 'Mapillary 服務暫時異常，請稍後再試。';
  if (typeof errBody?.error?.message === 'string') {
    const msg = errBody.error.message;
    if (/token|auth|oauth/i.test(msg)) {
      return 'Token 可能有誤：請檢查是否貼完整，或到 dashboard 重新產生 Client Token。';
    }
    return `Mapillary 回應：${msg}`;
  }
  return '無法取得街景資料，請檢查網路連線後再試。';
}

function mapillaryApiErrorFields(body) {
  const apiErrorMessage = typeof body?.error?.message === 'string' ? body.error.message : null;
  const apiErrorCode = body?.error?.code != null ? String(body.error.code) : null;
  const apiErrorSubcode =
    body?.error?.error_subcode != null
      ? String(body.error.error_subcode)
      : body?.error?.subcode != null
        ? String(body.error.subcode)
        : null;
  return { apiErrorMessage, apiErrorCode, apiErrorSubcode };
}

/**
 * @typedef {'header'|'query'} MapillaryAuthMode
 * @typedef {{ ok: boolean, status: number, data: object[], apiError: string|null, authModeUsed: MapillaryAuthMode }} MapillaryBboxResult
 */

/**
 * @param {string} bbox
 * @param {string} token
 * @param {MapillaryAuthMode} authMode
 * @returns {Promise<MapillaryBboxResult>}
 */
/**
 * @param {string} bbox
 * @param {string} token
 * @param {MapillaryAuthMode} authMode
 * @param {{ fields?: string, limit?: string }} [options]
 */
async function fetchMapillaryImagesInBboxString(bbox, token, authMode, options = {}) {
  const fields = options.fields ?? MAPILLARY_FIELDS;
  const limit = options.limit ?? MAPILLARY_FETCH_LIMIT;
  const url = mapillaryImagesUrl({
    bbox,
    token,
    fields,
    limit,
    authMode,
  });
  /** @type {Record<string, string>} */
  const headers = { Accept: 'application/json' };
  if (authMode === 'header') headers.Authorization = `OAuth ${token}`;
  let res;
  try {
    res = await fetch(url, { headers });
  } catch {
    return {
      ok: false,
      status: 0,
      data: [],
      apiError: '網路連線失敗',
      apiErrorCode: null,
      apiErrorSubcode: null,
      authModeUsed: authMode,
    };
  }
  let body = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  const { apiErrorMessage, apiErrorCode, apiErrorSubcode } = mapillaryApiErrorFields(body);
  return {
    ok: res.ok,
    status: res.status,
    data: res.ok ? body?.data ?? [] : [],
    apiError: apiErrorMessage,
    apiErrorCode,
    apiErrorSubcode,
    authModeUsed: authMode,
  };
}

/**
 * @returns {Promise<{ images: object[], searchedRadiusM: number, debug: object }>}
 */
async function fetchMapillaryImagesNear(lat, lon, token) {
  let lastRadius = MAPILLARY_SEARCH_RADIUS_STEPS_M[MAPILLARY_SEARCH_RADIUS_STEPS_M.length - 1];
  /** @type {MapillaryAuthMode|null} */
  let resolvedAuth = null;
  let lastHttpStatus = /** @type {number|null} */ (null);
  let apiErrorMessage = /** @type {string|null} */ (null);
  let apiErrorCode = /** @type {string|null} */ (null);
  let apiErrorSubcode = /** @type {string|null} */ (null);
  /** @type {Array<{ radiusM: number, count: number }>} */
  const radiusCounts = [];
  /** @type {Map<string, { authMode: string, httpStatus: number, count: number }>} */
  const attemptTotals = new Map();
  let anyTileOk = false;
  /** @type {MapillaryBboxResult[]} */
  let lastTileResults = [];

  const absorbApiError = (r) => {
    if (r.apiError) apiErrorMessage = r.apiError;
    if (r.apiErrorCode != null) apiErrorCode = r.apiErrorCode;
    if (r.apiErrorSubcode != null) apiErrorSubcode = r.apiErrorSubcode;
  };

  const recordAttempts = (attempts) => {
    for (const attempt of attempts) {
      const prev = attemptTotals.get(attempt.authMode);
      attemptTotals.set(attempt.authMode, {
        authMode: attempt.authMode,
        httpStatus: attempt.httpStatus,
        count: (prev?.count ?? 0) + attempt.count,
      });
    }
  };

  for (const radiusM of MAPILLARY_SEARCH_RADIUS_STEPS_M) {
    lastRadius = radiusM;
    const bboxes = tileBboxesForRadius(lat, lon, radiusM);
    const { images, authMode, attempts, results: tileResults } =
      await fetchMapillaryRadiusWithAuthFallback(
        bboxes,
        (bbox, mode) => fetchMapillaryImagesInBboxString(bbox, token, mode),
        resolvedAuth,
      );
    lastTileResults = tileResults;
    recordAttempts(attempts);

    const okTiles = tileResults.filter((r) => r.ok);
    const failTiles = tileResults.filter((r) => !r.ok);
    if (okTiles.length) anyTileOk = true;
    for (const r of failTiles) absorbApiError(r);
    lastHttpStatus = attempts[attempts.length - 1]?.httpStatus ?? lastHttpStatus;
    radiusCounts.push({ radiusM, count: images.length });
    if (images.length) {
      resolvedAuth = authMode;
      return {
        images,
        searchedRadiusM: radiusM,
        debug: buildStreetDebugPayload(
          lat, lon, token, resolvedAuth, lastHttpStatus, radiusCounts, apiErrorMessage,
          [...attemptTotals.values()], apiErrorCode, apiErrorSubcode,
        ),
      };
    }
  }

  const debug = buildStreetDebugPayload(
    lat, lon, token, resolvedAuth, lastHttpStatus, radiusCounts, apiErrorMessage,
    [...attemptTotals.values()], apiErrorCode, apiErrorSubcode,
  );

  const allTiles429 =
    lastTileResults.length > 0 && lastTileResults.every((r) => r.status === 429);
  const limitInApi =
    apiErrorMessage != null && /limit|too many|rate|throttl/i.test(apiErrorMessage);

  if (!anyTileOk) {
    const err = new Error(mapillaryErrorMessage({ error: { message: apiErrorMessage } }, lastHttpStatus ?? 0));
    err.streetDebug = debug;
    throw err;
  }

  if (allTiles429 || limitInApi) {
    const err = new Error(mapillaryErrorMessage({ error: { message: apiErrorMessage } }, 429));
    err.streetDebug = debug;
    throw err;
  }

  return { images: [], searchedRadiusM: lastRadius, debug };
}

/**
 * 步道 Mapillary 查詢（半徑步進與街景一致；可快取授權模式）。
 * @param {'query'|'header'|null} [preferredAuth]
 * @returns {Promise<{ images: object[], searchedRadiusM: number, debug: object, authMode: 'query'|'header'|null }>}
 */
async function fetchMapillaryImagesNearTrail(lat, lon, token, preferredAuth = null) {
  let lastRadius = MAPILLARY_SEARCH_RADIUS_TRAIL_STEPS_M[MAPILLARY_SEARCH_RADIUS_TRAIL_STEPS_M.length - 1];
  /** @type {MapillaryAuthMode|null} */
  let resolvedAuth = null;
  let lastHttpStatus = /** @type {number|null} */ (null);
  let apiErrorMessage = /** @type {string|null} */ (null);
  /** @type {Array<{ radiusM: number, count: number }>} */
  const radiusCounts = [];
  /** @type {Map<string, { authMode: string, httpStatus: number, count: number }>} */
  const attemptTotals = new Map();
  let anyTileOk = false;
  let hadRawButNoUsable = false;
  const authPref = preferredAuth ?? resolvedAuth;

  const recordAttempts = (attempts) => {
    for (const attempt of attempts) {
      const prev = attemptTotals.get(attempt.authMode);
      attemptTotals.set(attempt.authMode, {
        authMode: attempt.authMode,
        httpStatus: attempt.httpStatus,
        count: (prev?.count ?? 0) + attempt.count,
      });
    }
  };

  for (const radiusM of MAPILLARY_SEARCH_RADIUS_TRAIL_STEPS_M) {
    lastRadius = radiusM;
    const bboxes = tileBboxesForRadius(lat, lon, radiusM);
    const { images: rawImages, authMode, attempts, results: tileResults } =
      await fetchMapillaryRadiusWithAuthFallback(
        bboxes,
        (bbox, mode) => fetchMapillaryImagesInBboxString(bbox, token, mode),
        authPref || resolvedAuth || null,
      );
    const images = filterUsableMapillaryImages(rawImages);
    recordAttempts(attempts);
    const okTiles = tileResults.filter((r) => r.ok);
    const failTiles = tileResults.filter((r) => !r.ok);
    if (okTiles.length) anyTileOk = true;
    if (failTiles.length) {
      const err = failTiles.map((r) => r.apiError).find(Boolean);
      if (err) apiErrorMessage = err;
    }
    lastHttpStatus = attempts[attempts.length - 1]?.httpStatus ?? lastHttpStatus;
    radiusCounts.push({ radiusM, count: rawImages.length, usableCount: images.length });
    if (rawImages.length && !images.length) hadRawButNoUsable = true;
    if (images.length) {
      resolvedAuth = authMode;
      return {
        images,
        searchedRadiusM: radiusM,
        authMode: resolvedAuth,
        hadRawButNoUsable,
        debug: buildStreetDebugPayload(
          lat, lon, token, resolvedAuth, lastHttpStatus, radiusCounts, apiErrorMessage,
          [...attemptTotals.values()],
        ),
      };
    }
    if (authMode && okTiles.length) resolvedAuth = authMode;
  }

  const debug = buildStreetDebugPayload(
    lat, lon, token, resolvedAuth, lastHttpStatus, radiusCounts, apiErrorMessage,
    [...attemptTotals.values()],
  );
  if (!anyTileOk) {
    const err = new Error(mapillaryErrorMessage({ error: { message: apiErrorMessage } }, lastHttpStatus ?? 0));
    err.streetDebug = debug;
    throw err;
  }
  return {
    images: [],
    searchedRadiusM: lastRadius,
    authMode: resolvedAuth,
    hadRawButNoUsable,
    debug,
  };
}

function buildStreetDebugPayload(
  lat,
  lon,
  token,
  authMode,
  httpStatus,
  radiusCounts,
  apiErrorMessage,
  authAttempts = [],
  apiErrorCode = null,
  apiErrorSubcode = null,
) {
  const cls = classifyMapillaryToken(token);
  return {
    lat,
    lon,
    tokenMly: cls.kind === 'client',
    tokenKind: cls.kind,
    tokenLength: token.length,
    appIdLength: cls.appIdLength,
    secretLength: cls.secretLength,
    authMode,
    httpStatus,
    radiusCounts,
    apiErrorMessage,
    apiErrorCode,
    apiErrorSubcode,
    authAttempts,
  };
}

/**
 * A/B 探測單組：先網址 access_token，200 空或 401/403 再試 OAuth 標頭。
 */
async function fetchMapillaryProbeGroup(bbox, token, fields, limit) {
  /** @type {{ authMode: 'query'|'header', httpStatus: number, count: number }[]} */
  const attempts = [];
  const run = async (/** @type {'query'|'header'} */ mode) => {
    const r = await fetchMapillaryImagesInBboxString(bbox, token, mode, { fields, limit });
    const count = r.ok ? (r.data?.length ?? 0) : 0;
    attempts.push({ authMode: mode, httpStatus: r.status, count });
    return r;
  };
  let last = await run('query');
  const queryCount = last.ok ? (last.data?.length ?? 0) : 0;
  const needHeader =
    last.status === 401 || last.status === 403 || (last.ok && queryCount === 0);
  if (needHeader) {
    last = await run('header');
  }
  const finalCount = last.ok ? (last.data?.length ?? 0) : 0;
  return {
    attempts,
    status: last.status,
    count: finalCount,
    apiError: last.apiError,
    apiErrorCode: last.apiErrorCode,
    apiErrorSubcode: last.apiErrorSubcode,
  };
}

async function runTaipei101StreetProbe(token) {
  const lat = STREET_PROBE_TAIPEI101_LAT;
  const lon = STREET_PROBE_TAIPEI101_LON;
  const bbox = streetProbeBbox(lat, lon);
  const a = await fetchMapillaryProbeGroup(bbox, token, MAPILLARY_PROBE_FIELDS_MIN, MAPILLARY_PROBE_LIMIT);
  const authMode = resolveProbeAuthMode(a.attempts);
  const bRes = await fetchMapillaryImagesInBboxString(bbox, token, authMode, {
    fields: MAPILLARY_FIELDS,
    limit: MAPILLARY_PROBE_LIMIT,
  });
  const bCount = bRes.ok ? (bRes.data?.length ?? 0) : 0;
  const bAttempts = [{ authMode, httpStatus: bRes.status, count: bCount }];
  const kind = classifyStreetProbeResult({
    aCount: a.count,
    bCount,
    aStatus: a.status,
    bStatus: bRes.status,
  });
  const httpStatus =
    kind === 'http_error'
      ? a.count > 0
        ? bRes.status
        : a.status || bRes.status
      : 0;
  const cls = classifyMapillaryToken(token);
  const diagnostic = formatStreetProbeDiagnostic({
    lat,
    lon,
    tokenKind: cls.kind,
    tokenLength: token.length,
    appIdLength: cls.appIdLength,
    secretLength: cls.secretLength,
    aAttempts: a.attempts,
    bAttempts,
    apiErrorMessage: a.apiError || bRes.apiError,
    apiErrorCode: a.apiErrorCode ?? bRes.apiErrorCode,
    apiErrorSubcode: a.apiErrorSubcode ?? bRes.apiErrorSubcode,
  });
  const conclusion = streetProbeConclusionMessage(kind, {
    httpStatus,
    apiErrorMessage: a.apiError || bRes.apiError,
  });
  return { kind, conclusion, diagnostic };
}

function renderStreetProbeResult(conclusion, diagnostic) {
  const el = $('streetProbeResult');
  if (!el) return;
  el.textContent = diagnostic ? `${conclusion}\n${diagnostic}` : conclusion;
}

async function onStreetTestTaipei101() {
  if (streetProbeInFlight) return;
  const token = getMapillaryTokenFromUi();
  const btn = $('btnStreetTestTaipei101');
  if (!token) {
    renderStreetProbeResult('請先在上方輸入框貼上 Mapillary Client Token（可用未儲存值），再按測試。', '');
    return;
  }
  streetProbeInFlight = true;
  if (btn) {
    btn.disabled = true;
    btn.textContent = '測試中…';
  }
  $('streetProbeResult')?.setAttribute('aria-busy', 'true');
  try {
    const { conclusion, diagnostic } = await runTaipei101StreetProbe(token);
    renderStreetProbeResult(conclusion, diagnostic);
  } catch (e) {
    const msg = e instanceof Error ? e.message : '探測失敗';
    renderStreetProbeResult(`探測過程發生錯誤：${msg}`, '');
  } finally {
    streetProbeInFlight = false;
    if (btn) {
      btn.disabled = false;
      btn.textContent = '🧪 測試台北101街景';
    }
    $('streetProbeResult')?.removeAttribute('aria-busy');
  }
}

function renderStreetDebug(debug) {
  const el = $('streetDebug');
  if (!el || !debug) return;
  el.textContent = formatStreetDebug(debug);
}

function formatStreetSearchRadiusKm(radiusM) {
  if (radiusM >= 1000) {
    const km = radiusM / 1000;
    return Number.isInteger(km) ? `約 ${km} 公里` : `約 ${km.toFixed(1)} 公里`;
  }
  return `約 ${radiusM} 公尺`;
}

function clearStreetViewPanel(message = '', { keepDebug = false } = {}) {
  lastShownStreetId = null;
  $('streetImageWrap')?.classList.add('hidden');
  $('streetMeta').innerHTML = '';
  setStatus('streetStatus', message);
  if (!keepDebug) {
    const dbg = $('streetDebug');
    if (dbg) dbg.textContent = '';
  }
}

function requestStreetRefresh(lat, lon, { force = false } = {}) {
  if (!streetViewOn) return;
  const token = getMapillaryToken();
  if (!token) {
    clearStreetViewPanel('');
    return;
  }
  streetRequestSeq += 1;
  streetPending = { lat, lon, force: Boolean(force), seq: streetRequestSeq };
  drainStreetRefreshQueue();
}

async function drainStreetRefreshQueue() {
  if (streetFetchInFlight || !streetPending) return;
  const job = streetPending;
  streetPending = null;
  const fetchSeq = job.seq;
  streetFetchInFlight = true;
  clearStreetViewPanel(`尋找附近街景…（${job.lat.toFixed(4)}°, ${job.lon.toFixed(4)}°）`, { keepDebug: true });
  try {
    const token = getMapillaryToken();
    if (!token) {
      clearStreetViewPanel('');
      return;
    }
    const { images, searchedRadiusM, debug } = await fetchMapillaryImagesNear(job.lat, job.lon, token);
    if (!streetApplyResultAllowed(fetchSeq, streetRequestSeq)) return;
    renderStreetDebug(debug);
    lastStreetQueryLat = job.lat;
    lastStreetQueryLng = job.lon;
    const nearest = nearestImage(images, job.lat, job.lon);
    if (!nearest) {
      clearStreetViewPanel(
        `這附近${formatStreetSearchRadiusKm(searchedRadiusM)}內沒有 Mapillary 街景照片（各城市覆蓋不同），換個地點或走近大馬路試試。`,
        { keepDebug: true },
      );
      return;
    }
    const img = nearest.image;
    if (img.id !== lastShownStreetId) {
      lastShownStreetId = img.id;
      const el = $('streetImage');
      const wrap = $('streetImageWrap');
      if (el && img.thumb_1024_url) {
        el.src = img.thumb_1024_url;
        wrap?.classList.remove('hidden');
      } else {
        wrap?.classList.add('hidden');
      }
    }
    const meta = $('streetMeta');
    if (meta) {
      const pano = img.is_pano ? '是（環景）' : '否';
      meta.innerHTML = `
        <dt>拍攝日期</dt><dd>${formatStreetCapturedAt(img.captured_at)}</dd>
        <dt>距離你</dt><dd>約 ${Math.round(nearest.distanceM)} 公尺</dd>
        <dt>鏡頭方向</dt><dd>${formatCompassAngle(img.compass_angle)}</dd>
        <dt>環景</dt><dd>${pano}</dd>
      `;
    }
    setStatus('streetStatus', '');
  } catch (e) {
    if (!streetApplyResultAllowed(fetchSeq, streetRequestSeq)) return;
    clearStreetViewPanel('', { keepDebug: true });
    if (e && typeof e === 'object' && 'streetDebug' in e) {
      renderStreetDebug(e.streetDebug);
    }
    const msg = e instanceof Error ? e.message : '無法取得街景，請稍後再試。';
    setStatus('streetStatus', msg);
  } finally {
    streetFetchInFlight = false;
    if (streetPending) drainStreetRefreshQueue();
  }
}

/** @param {number} lat @param {number} lon @param {{ force?: boolean }} [options] */
function refreshStreetViewAt(lat, lon, options = {}) {
  requestStreetRefresh(lat, lon, options);
}

function clearStreetStopTimer() {
  if (streetStopTimer != null) {
    clearTimeout(streetStopTimer);
    streetStopTimer = null;
  }
}

function scheduleStreetStopRefresh() {
  if (!streetViewOn) return;
  clearStreetStopTimer();
  streetStopTimer = setTimeout(() => {
    streetStopTimer = null;
    if (!streetViewOn) return;
    if (keysDown.size > 0) return;
    if (gpsMode && isWalking) return;
    requestStreetRefresh(playerLat, playerLng);
  }, 1000);
}

function onPlayerPositionChangedForStreet() {
  if (!streetViewOn) return;
  const moved =
    Math.abs(playerLat - lastPlayerPosForStreet.lat) > 1e-9 ||
    Math.abs(playerLng - lastPlayerPosForStreet.lng) > 1e-9;
  if (moved) {
    lastPlayerPosForStreet = { lat: playerLat, lng: playerLng };
    clearStreetStopTimer();
    if (shouldRefreshStreet(lastStreetQueryLat, lastStreetQueryLng, playerLat, playerLng, STREET_REFRESH_M)) {
      requestStreetRefresh(playerLat, playerLng);
    } else {
      scheduleStreetStopRefresh();
    }
  }
}

function loadTrailSpeedKmh() {
  try {
    const raw = localStorage.getItem(TRAIL_SPEED_STORAGE_KEY);
    return normalizeTrailSpeedKmh(raw != null ? Number(raw) : undefined);
  } catch {
    return TRAIL_DEFAULT_SPEED_KMH;
  }
}

function saveTrailSpeedKmh(kmh) {
  trailKmh = normalizeTrailSpeedKmh(kmh);
  try {
    localStorage.setItem(TRAIL_SPEED_STORAGE_KEY, String(trailKmh));
  } catch {
    /* ignore */
  }
  syncTrailSpeedButtons();
}

function syncTrailSpeedButtons() {
  document.querySelectorAll('.trail-speed-btn').forEach((btn) => {
    const kmh = Number(btn.getAttribute('data-trail-kmh'));
    const on = kmh === trailKmh;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}

function syncTrailModeChrome() {
  const on = trailStreetActive && routeMode === 'trail';
  $('trailSpeedOverlay')?.classList.toggle('hidden', !on);
  const walkBtn = $('btnTrailHomeWalk');
  if (walkBtn) {
    walkBtn.classList.toggle('hidden', !on);
    walkBtn.classList.toggle('active', trailHomeWalkActive);
    walkBtn.setAttribute('aria-pressed', trailHomeWalkActive ? 'true' : 'false');
    walkBtn.textContent = trailHomeWalkActive ? '🚶 關閉在家走路' : '🚶 在家走路';
  }
  $('trailHomeWalkPanel')?.classList.toggle('hidden', !trailHomeWalkActive);
}

function rebuildTrailPhotoListForPosition() {
  const merged = mergeMapillaryImageLists([...trailImageCacheById.values()]);
  const sel = selectTrailRoutePhotos(merged, routeCoords, routeCumDist, routeDoneM);
  trailPhotoList = sel.qualified;
  trailPhotoSelectionNearest = sel.nearest;
}

function currentTrailPhotoEntry() {
  if (trailLastShownImageId) {
    const cur = trailPhotoList.find((e) => e.image?.id === trailLastShownImageId);
    if (cur) return cur;
  }
  return trailPhotoList[trailPhotoIndex] ?? null;
}

function trailAllowBackwardFromRouteDelta() {
  return trailLastRouteDoneM != null && routeDoneM < trailLastRouteDoneM - 0.5;
}

function clearTrailStreetPhotoDisplay() {
  $('trailStreetImgA')?.classList.remove('trail-street-img-visible');
  $('trailStreetImgB')?.classList.remove('trail-street-img-visible');
  trailLastShownImageId = '';
  trailLastShownAlongM = null;
}

function clearTrailPhotoDwellTimer() {
  if (trailPhotoDwellTimer != null) {
    clearTimeout(trailPhotoDwellTimer);
    trailPhotoDwellTimer = null;
  }
}

const TRAIL_NO_TOKEN_MSG =
  '此裝置尚未儲存 Mapillary token（token 只存在貼上的那台裝置）。請在🚶街景逛街貼上 Client Token 後再開步道。';

function trailTokenFormatStatus(token) {
  const cls = classifyMapillaryToken(token);
  if (cls.kind === 'secret_like' || cls.kind === 'non_client' || cls.kind === 'mly_malformed') {
    return TRAIL_TOKEN_FORMAT_STATUS;
  }
  return '';
}

function renderTrailStreetDebug() {
  const el = $('trailStreetDebug');
  if (!el) return;
  el.textContent = trailLastFetchDebug ? formatStreetDebug(trailLastFetchDebug) : '';
}

function setTrailStreetStatus(msg) {
  const el = $('trailStreetStatus');
  if (el) el.textContent = msg || '';
}

function setTrailStreetMetaFromEntry(entry) {
  const meta = $('trailStreetMeta');
  if (!meta) return;
  if (!entry) {
    meta.textContent = '';
    return;
  }
  const img = entry.image;
  const date = formatStreetCapturedAt(img.captured_at);
  const along = entry.alongOffsetM;
  const alongLabel =
    along >= 0 ? `前方 ${Math.round(along)} 公尺` : `後方 ${Math.round(-along)} 公尺`;
  meta.textContent = `距路線約 ${Math.round(entry.distanceM)} 公尺・${alongLabel}・拍攝 ${date}`;
}

function trailStatusPhotoLine() {
  const base = `路線附近 ${trailPhotoList.length} 張（${TRAIL_PHOTO_MAX_LATERAL_M}公尺內）`;
  if (trailHomeWalkActive) return `${base}・🚶 在家走路（依步伐推進）`;
  if (!routePlaying) return `${base}・已暫停，照片停在目前位置`;
  return base;
}

function trailStatusNoQualifiedLine() {
  const n = trailPhotoSelectionNearest;
  if (!n) return '此段路線80公尺內無對位照片，繼續走會再找';
  const lat = Math.round(n.lateralM);
  const alongPart =
    n.alongOffsetM >= 0
      ? `前方 ${Math.round(n.alongOffsetM)} 公尺`
      : `後方 ${Math.round(-n.alongOffsetM)} 公尺`;
  return `此段路線80公尺內無對位照片，最近一張距路線約 ${lat} 公尺（${alongPart}），繼續走會再找`;
}

function updateTrailStatusAfterFetch({
  searchedRadiusM,
  debug,
  hadError = false,
  hadRawButNoUsable = false,
}) {
  trailLastSearchedRadiusM = searchedRadiusM;
  if (debug) trailLastFetchDebug = debug;
  if (!trailStreetActive) return;
  renderTrailStreetDebug();
  const token = getMapillaryToken();
  if (!token) {
    setTrailStreetStatus(TRAIL_NO_TOKEN_MSG);
    setTrailStreetMetaFromEntry(null);
    return;
  }
  const tokenWarn = trailTokenFormatStatus(token);
  if (tokenWarn && !trailPhotoList.length) {
    setTrailStreetStatus(tokenWarn);
    setTrailStreetMetaFromEntry(null);
    return;
  }
  if (hadError && trailLastFetchDebug) {
    const brief = formatStreetDebug(trailLastFetchDebug);
    const apiPart = brief.includes('API：') ? brief.split('API：').pop() : brief.split(' · ').slice(-1)[0];
    if (trailPhotoList.length) {
      setTrailStreetStatus(`${trailStatusPhotoLine()}（上次 API：${apiPart || '錯誤'}）`);
    } else {
      setTrailStreetStatus(`街景 API 錯誤：${apiPart || '請稍後再試'}（行走繼續、持續預取）`);
    }
    return;
  }
  if (trailPhotoList.length) {
    setTrailStreetStatus(trailStatusPhotoLine());
    return;
  }
  if (trailPhotoSelectionNearest && trailImageCacheById.size > 0) {
    setTrailStreetStatus(trailStatusNoQualifiedLine());
    setTrailStreetMetaFromEntry(null);
    return;
  }
  const r = searchedRadiusM ?? trailLastSearchedRadiusM;
  if (hadRawButNoUsable) {
    setTrailStreetStatus(
      `API 有回傳照片但缺少座標或縮圖，無法顯示（方圓 ${r} 公尺內可用 0 張）；請繼續走或檢查診斷列`,
    );
  } else {
    setTrailStreetStatus(
      `這段方圓 ${r} 公尺內尚無街景照，請繼續走／系統會沿路預取前方照片`,
    );
  }
  setTrailStreetMetaFromEntry(null);
}

function mergeTrailImagesIntoCache(images) {
  for (const img of filterUsableMapillaryImages(images)) {
    if (img?.id) trailImageCacheById.set(img.id, img);
  }
}

function revealTrailPhotoUrl(url, entry, onFail) {
  const imgA = $('trailStreetImgA');
  const imgB = $('trailStreetImgB');
  if (!url || !imgA || !imgB) {
    onFail?.();
    return;
  }
  const nextSlot = trailPhotoVisibleSlot === 'a' ? 'b' : 'a';
  const showEl = nextSlot === 'a' ? imgA : imgB;
  const hideEl = nextSlot === 'a' ? imgB : imgA;
  const loader = new Image();
  loader.onload = () => {
    if (!trailStreetActive) return;
    showEl.src = url;
    showEl.alt = '步道附近 Mapillary 街景';
    hideEl.classList.remove('trail-street-img-visible');
    showEl.classList.add('trail-street-img-visible');
    trailPhotoVisibleSlot = nextSlot;
    trailHasShownPhoto = true;
    trailLastShownImageId = entry.image?.id ?? '';
    setTrailStreetMetaFromEntry(entry);
    setTrailStreetStatus(trailStatusPhotoLine());
    trailLastShownAlongM = entry.routeDistanceM;
  };
  loader.onerror = () => onFail?.();
  loader.src = url;
}

function showTrailPhotoEntry(entry, { advanceOnFail = true } = {}) {
  if (!entry?.image) return;
  const idx = trailPhotoList.findIndex((e) => e.image?.id === entry.image.id);
  trailPhotoIndex = idx >= 0 ? idx : 0;
  const url = entry.image.thumb_1024_url;
  revealTrailPhotoUrl(url, entry, () => {
    if (!advanceOnFail || !trailPhotoList.length) return;
    const cur = currentTrailPhotoEntry() ?? entry;
    const next = nextTrailPhotoAlongForward(trailPhotoList, cur);
    if (next && next.image?.id !== cur.image?.id) showTrailPhotoEntry(next, { advanceOnFail: true });
  });
}

function scheduleTrailPhotoAdvance() {
  clearTrailPhotoDwellTimer();
  if (!trailStreetActive || !routePlaying || !trailPhotoList.length) return;
  trailPhotoDwellTimer = setTimeout(() => {
    trailPhotoDwellTimer = null;
    if (!trailStreetActive || !routePlaying || !trailPhotoList.length) return;
    const cur = currentTrailPhotoEntry();
    const next = nextTrailPhotoAlongForward(trailPhotoList, cur);
    if (next && next.image?.id !== trailLastShownImageId) {
      showTrailPhotoEntry(next);
      scheduleTrailPhotoAdvance();
    }
  }, trailPhotoDwellMs);
}

function syncTrailPhotoToRoutePosition({ allowBackward = false, forceReveal = false } = {}) {
  rebuildTrailPhotoListForPosition();
  if (!trailPhotoList.length) {
    clearTrailPhotoDwellTimer();
    if (trailPhotoSelectionNearest && trailImageCacheById.size > 0) {
      setTrailStreetStatus(trailStatusNoQualifiedLine());
      setTrailStreetMetaFromEntry(null);
    }
    clearTrailStreetPhotoDisplay();
    trailHasShownPhoto = false;
    trailLastShownAlongM = null;
    return;
  }
  const picked = pickTrailPhotoForRouteDistance(trailPhotoList, routeDoneM, {
    lastShownAlongM: trailLastShownAlongM,
    lastShownImageId: trailLastShownImageId,
    allowBackward,
  });
  if (!picked) {
    clearTrailPhotoDwellTimer();
    setTrailStreetStatus(trailStatusNoQualifiedLine());
    return;
  }
  const needReveal =
    forceReveal || !trailHasShownPhoto || picked.image?.id !== trailLastShownImageId;
  if (needReveal) {
    showTrailPhotoEntry(picked);
    if (routePlaying) scheduleTrailPhotoAdvance();
    else clearTrailPhotoDwellTimer();
  } else {
    setTrailStreetMetaFromEntry(picked);
    setTrailStreetStatus(trailStatusPhotoLine());
  }
}

function refreshTrailPhotoUi({ preferReselect = false } = {}) {
  syncTrailPhotoToRoutePosition({
    allowBackward: trailAllowBackwardFromRouteDelta(),
    forceReveal: preferReselect,
  });
}

function requestTrailStreetPrefetch({ force = false } = {}) {
  if (!trailStreetActive || routeMode !== 'trail') return;
  const token = getMapillaryToken();
  if (!token) {
    setTrailStreetStatus(TRAIL_NO_TOKEN_MSG);
    return;
  }
  if (
    !force &&
    !shouldRefetchTrailRouteDistance(trailLastFetchRouteM, routeDoneM, TRAIL_STREET_REFETCH_M)
  ) {
    return;
  }
  if (trailPrefetchRunning) {
    trailPrefetchReschedule = true;
    return;
  }
  drainTrailStreetPrefetch(force);
}

async function drainTrailStreetPrefetch(force) {
  if (!trailStreetActive || routeMode !== 'trail') return;
  const token = getMapillaryToken();
  if (!token) {
    setTrailStreetStatus(TRAIL_NO_TOKEN_MSG);
    return;
  }
  trailPrefetchRunning = true;
  setTrailStreetStatus('街景照查詢中…');
  const points = trailPrefetchRoutePoints(routeCoords, routeCumDist, routeDoneM, routeTotalM);
  let lastRadius = trailLastSearchedRadiusM;
  let hadError = false;
  let lastHadRawButNoUsable = false;
  try {
    for (let i = 0; i < points.length; i++) {
      if (!trailStreetActive) break;
      const pt = points[i];
      try {
        const {
          images,
          searchedRadiusM,
          debug,
          authMode,
          hadRawButNoUsable = false,
        } = await fetchMapillaryImagesNearTrail(pt.lat, pt.lng, token, trailPreferredAuth);
        if (authMode) trailPreferredAuth = authMode;
        lastHadRawButNoUsable = hadRawButNoUsable;
        lastRadius = searchedRadiusM;
        mergeTrailImagesIntoCache(images);
        rebuildTrailPhotoListForPosition();
        if (images.length && (i === 0 || !trailHasShownPhoto)) {
          refreshTrailPhotoUi({ preferReselect: !trailHasShownPhoto });
        }
        updateTrailStatusAfterFetch({
          searchedRadiusM,
          debug,
          hadError: false,
          hadRawButNoUsable,
        });
        if (images.length && i === 0) trailLastFetchRouteM = routeDoneM;
      } catch (err) {
        hadError = true;
        const debug = err?.streetDebug ?? null;
        updateTrailStatusAfterFetch({ searchedRadiusM: lastRadius, debug, hadError: true });
        if (i === 0) break;
      }
      if (i < points.length - 1) {
        await new Promise((r) => setTimeout(r, force ? 80 : 120));
      }
    }
    if (!trailPhotoList.length && !trailHasShownPhoto) {
      updateTrailStatusAfterFetch({
        searchedRadiusM: lastRadius,
        debug: trailLastFetchDebug,
        hadError,
        hadRawButNoUsable: lastHadRawButNoUsable,
      });
    }
    if (trailLastFetchRouteM == null && points.length) trailLastFetchRouteM = routeDoneM;
  } finally {
    trailPrefetchRunning = false;
    if (trailPrefetchReschedule) {
      trailPrefetchReschedule = false;
      drainTrailStreetPrefetch(false);
    }
  }
}

function onPlayerPositionChangedForTrailStreet() {
  if (!trailStreetActive || routeMode !== 'trail') return;
  const allowBackward = trailAllowBackwardFromRouteDelta();
  syncTrailPhotoToRoutePosition({ allowBackward });
  trailLastRouteDoneM = routeDoneM;
  if (shouldRefetchTrailRouteDistance(trailLastFetchRouteM, routeDoneM, TRAIL_STREET_REFETCH_M)) {
    requestTrailStreetPrefetch();
  }
}

function applyTrailMapViewport() {
  map?.setView([displayLat, displayLng], TRAIL_MAP_ZOOM_2D, { animate: false });
  if (view3d && map3d) {
    const bearing = map3d.getBearing();
    map3d.jumpTo({
      center: [displayLng, displayLat],
      zoom: TRAIL_MAP_ZOOM_2D,
      pitch: 45,
      bearing,
    });
  }
  setTimeout(() => {
    map?.invalidateSize();
    map3d?.resize();
  }, 120);
}

function enableTrailStreetUi() {
  trailStreetActive = true;
  trailKmh = loadTrailSpeedKmh();
  syncTrailSpeedButtons();
  document.body.classList.add('trail-mode-on');
  $('viewMap')?.classList.add('trail-mode');
  $('trailStreetBar')?.classList.remove('hidden');
  syncTrailModeChrome();
  trailLastFetchRouteM = null;
  trailImageCacheById.clear();
  trailPhotoList = [];
  trailPhotoSelectionNearest = null;
  trailPhotoIndex = 0;
  trailHasShownPhoto = false;
  trailLastShownImageId = '';
  trailLastShownAlongM = null;
  trailLastRouteDoneM = routeDoneM;
  trailLastFetchDebug = null;
  trailPreferredAuth = null;
  const token = getMapillaryToken();
  const tokenWarn = token ? trailTokenFormatStatus(token) : '';
  setTrailStreetStatus(tokenWarn || (token ? '街景照查詢中…' : TRAIL_NO_TOKEN_MSG));
  renderTrailStreetDebug();
  applyTrailMapViewport();
  requestTrailStreetPrefetch({ force: true });
}

function pauseTrailStreetTimers() {
  if (!trailStreetActive) return;
  clearTrailPhotoDwellTimer();
  trailPrefetchReschedule = false;
}

function resumeTrailStreetAfterNav() {
  if (!trailStreetActive || routeMode !== 'trail') return;
  applyTrailMapViewport();
  requestTrailStreetPrefetch({ force: true });
  if (routePlaying) scheduleTrailPhotoAdvance();
}

function stopTrailStreetUi() {
  stopTrailHomeWalk('已離開步道');
  trailStreetActive = false;
  clearTrailPhotoDwellTimer();
  trailPrefetchRunning = false;
  trailPrefetchReschedule = false;
  trailPhotoList = [];
  trailPhotoSelectionNearest = null;
  trailImageCacheById.clear();
  trailLastFetchRouteM = null;
  trailHasShownPhoto = false;
  trailLastShownImageId = '';
  trailLastShownAlongM = null;
  trailLastRouteDoneM = null;
  document.body.classList.remove('trail-mode-on');
  $('viewMap')?.classList.remove('trail-mode');
  $('trailStreetBar')?.classList.add('hidden');
  syncTrailModeChrome();
  setTrailStreetStatus('');
  setTrailStreetMetaFromEntry(null);
  $('trailStreetImgA')?.classList.remove('trail-street-img-visible');
  $('trailStreetImgB')?.classList.remove('trail-street-img-visible');
  const imgA = $('trailStreetImgA');
  const imgB = $('trailStreetImgB');
  if (imgA) imgA.removeAttribute('src');
  if (imgB) imgB.removeAttribute('src');
  setTimeout(() => {
    map?.invalidateSize();
    map3d?.resize();
  }, 120);
}

function syncMapillaryTokenUi() {
  const token = getMapillaryToken();
  const input = $('mapillaryToken');
  if (input && document.activeElement !== input) {
    input.value = token;
  }
  const hint = $('streetTokenHint');
  if (hint) hint.classList.toggle('hidden', Boolean(token));
  const warn = $('streetTokenFormatWarn');
  if (warn) {
    const cls = classifyMapillaryToken(token);
    const show = Boolean(token) && !cls.ok;
    warn.textContent = show ? (cls.kind === 'secret_like' ? TOKEN_SECRET_WARN : TOKEN_FORMAT_WARN) : '';
    warn.classList.toggle('hidden', !show);
  }
}

function setStreetViewEnabled(on) {
  streetViewOn = on;
  const view = $('viewMap');
  const btn = $('btnStreetView');
  const panel = $('streetPanel');
  view?.classList.toggle('street-view-on', on);
  panel?.classList.toggle('hidden', !on);
  btn?.setAttribute('aria-pressed', on ? 'true' : 'false');
  if (!on) {
    clearStreetStopTimer();
    lastStreetQueryLat = null;
    lastStreetQueryLng = null;
    lastShownStreetId = null;
    streetFetchInFlight = false;
    streetPending = null;
    streetRequestSeq += 1;
    clearStreetViewPanel('');
  } else {
    syncMapillaryTokenUi();
    lastPlayerPosForStreet = { lat: playerLat, lng: playerLng };
    setTimeout(() => {
      map?.invalidateSize();
      map3d?.resize();
    }, 150);
    requestStreetRefresh(playerLat, playerLng, { force: true });
  }
}

function toggleStreetView() {
  setStreetViewEnabled(!streetViewOn);
}

function htmlEscape(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTrafficCamListDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('zh-TW', { timeZone: 'Asia/Taipei' });
  } catch {
    return String(iso).slice(0, 10);
  }
}

function ensureTrafficCamPane(leafletMap) {
  if (!leafletMap?.createPane) return;
  if (leafletMap.getPane(TRAFFIC_CAM_MARKER_PANE)) return;
  const pane = leafletMap.createPane(TRAFFIC_CAM_MARKER_PANE);
  pane.style.zIndex = String(TRAFFIC_CAM_MARKER_PANE_ZINDEX);
  pane.style.pointerEvents = 'none';
}

function makeTrafficCamMarkerIcon() {
  return L.divIcon({
    className: trafficCamLeafletIconClassNames(true),
    html: trafficCamIndividualMarkerHtml(),
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
}

function makeTrafficCamClusterIcon(count) {
  return L.divIcon({
    className: trafficCamLeafletIconClassNames(false),
    html: trafficCamClusterMarkerHtml(count),
    iconSize: [48, 48],
    iconAnchor: [24, 24],
  });
}

function setTrafficCamDeferMarkerRefresh(defer) {
  trafficCamDeferMarkerRefresh = defer;
  if (trafficCamDeferTimer != null) {
    clearTimeout(trafficCamDeferTimer);
    trafficCamDeferTimer = null;
  }
  if (defer) {
    trafficCamDeferTimer = setTimeout(() => {
      trafficCamDeferTimer = null;
      if (!trafficCamDeferMarkerRefresh) return;
      setTrafficCamDeferMarkerRefresh(false);
      if (trafficCamOn) {
        refreshTrafficCamMarkers(true, true);
        refreshTrafficCamMarkers3d(true, true);
        updateTrafficCamViewportUi();
      }
    }, TRAFFIC_CAM_DEFER_MAX_MS);
  }
}

function countTrafficCamLeafletMarkers() {
  if (!trafficCamLayer) return 0;
  try {
    return trafficCamLayer.getLayers().length;
  } catch {
    return 0;
  }
}

function countTrafficCamMap3dMarkers() {
  return trafficCamMarkers3d.length;
}

function createTrafficCamClusterElement(count) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'traffic-cam-cluster3d';
  btn.setAttribute('aria-label', `路況鏡頭群組 ${count} 支`);
  btn.innerHTML = trafficCamClusterMarkerHtml(count);
  btn.style.background = 'transparent';
  btn.style.border = 'none';
  btn.style.padding = '0';
  return btn;
}

function createTrafficCamIndividualElement(cam) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'traffic-cam-marker3d';
  btn.setAttribute('aria-label', trafficCamShortLabel(cam));
  btn.innerHTML = trafficCamIndividualMarkerHtml();
  btn.style.background = 'transparent';
  btn.style.border = 'none';
  btn.style.padding = '0';
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    selectTrafficCam(cam);
  });
  return btn;
}

/**
 * @returns {{ zoom: number, south: number, west: number, north: number, east: number, centerLat: number, centerLng: number }|null}
 */
function getTrafficCamMapViewState() {
  if (view3d && map3dReady && map3d) {
    const b = map3d.getBounds();
    const c = map3d.getCenter();
    return {
      zoom: map3d.getZoom(),
      south: b.getSouth(),
      west: b.getWest(),
      north: b.getNorth(),
      east: b.getEast(),
      centerLat: c.lat,
      centerLng: c.lng,
    };
  }
  if (map) {
    const b = map.getBounds();
    const c = map.getCenter();
    return {
      zoom: map.getZoom(),
      south: b.getSouth(),
      west: b.getWest(),
      north: b.getNorth(),
      east: b.getEast(),
      centerLat: c.lat,
      centerLng: c.lng,
    };
  }
  return null;
}

function clearTrafficCamMarkers3d() {
  for (const m of trafficCamMarkers3d) {
    try {
      m.remove();
    } catch {
      /* ignore */
    }
  }
  trafficCamMarkers3d = [];
}

function bindTrafficCamClusterLeaflet(marker, cluster) {
  marker.on('click', () => {
    if (!map || !cluster) return;
    const targetZoom = trafficCamClusterClickZoom(map.getZoom(), map.getMaxZoom?.() ?? 18);
    map.flyTo([cluster.lat, cluster.lon], targetZoom, { duration: 0.65 });
  });
}

function bindTrafficCamCluster3d(marker, cluster) {
  const el = marker.getElement();
  el?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!map3d || !cluster) return;
    const targetZoom = trafficCamClusterClickZoom(map3d.getZoom(), map3d.getMaxZoom());
    map3d.flyTo({
      center: [cluster.lon, cluster.lat],
      zoom: targetZoom,
      duration: 650,
    });
  });
}

function trafficCamDisplayPlanForCurrentView() {
  const cameras = trafficCamData?.cameras;
  if (!cameras?.length) return null;
  const view = getTrafficCamMapViewState();
  if (!view) return null;
  return buildTrafficCamMapDisplayPlan(
    cameras,
    view.zoom,
    view.south,
    view.west,
    view.north,
    view.east,
  );
}

function setTrafficCamStatus(msg) {
  setStatus('trafficCamStatus', msg);
}

function syncTrafficCamButton() {
  $('btnTrafficCams')?.setAttribute('aria-pressed', trafficCamOn ? 'true' : 'false');
}

function stopTrafficCamStream() {
  if (trafficCamSnapshotTimer != null) {
    clearInterval(trafficCamSnapshotTimer);
    trafficCamSnapshotTimer = null;
  }
  const liveImg = $('trafficCamLiveImg');
  if (liveImg) {
    liveImg.onerror = null;
    liveImg.onload = null;
    liveImg.removeAttribute('src');
  }
}

function setTrafficCamLiveStatus(msg) {
  const el = $('trafficCamLiveStatus');
  if (el) el.textContent = msg || '';
}

function startTrafficCamLiveStream(cam) {
  stopTrafficCamStream();
  const img = $('trafficCamLiveImg');
  if (!img || !cam?.stream) {
    setTrafficCamLiveStatus('載入失敗；請點「開啟原始影像」');
    return;
  }
  let snapshotMode = false;
  const applySnapshot = () => {
    if (!cam.snapshot) return;
    img.src = trafficCamSnapshotUrlWithCacheBuster(cam.snapshot, Date.now());
  };
  const onStreamFail = () => {
    if (snapshotMode) {
      setTrafficCamLiveStatus('載入失敗；請點「開啟原始影像」');
      return;
    }
    snapshotMode = true;
    setTrafficCamLiveStatus('快照每5秒更新');
    applySnapshot();
    trafficCamSnapshotTimer = setInterval(applySnapshot, 5000);
  };
  img.onerror = onStreamFail;
  img.onload = () => {
    setTrafficCamLiveStatus(snapshotMode ? '快照每5秒更新' : '即時影像');
  };
  setTrafficCamLiveStatus('載入即時影像中…');
  img.src = cam.stream;
}

function hideTrafficCamLivePanel() {
  $('trafficCamLivePanel')?.classList.add('hidden');
  trafficCamSelectedCam = null;
  stopTrafficCamStream();
  setTrafficCamLiveStatus('');
  setTrafficCamLiveAttrib(null);
}

function showTrafficCamLivePanel(cam) {
  const panel = $('trafficCamLivePanel');
  const titleEl = $('trafficCamLiveTitle');
  const openLink = $('trafficCamLiveOpen');
  if (!panel || !titleEl || !cam) return;
  const label = trafficCamShortLabel(cam);
  const desc = (cam.desc || '').trim();
  titleEl.textContent = desc ? `${label} — ${desc}` : label;
  if (openLink && cam.stream) openLink.href = cam.stream;
  panel.classList.remove('hidden');
  setTrafficCamLiveAttrib(cam);
  startTrafficCamLiveStream(cam);
}

function setTrafficCamLiveAttrib(cam) {
  const el = $('trafficCamLiveAttrib');
  if (!el) return;
  el.textContent = cam ? trafficCamAttribution(cam) : TRAFFIC_CAM_ATTRIBUTION_BOTH;
}

function scrollTrafficCamLiveIntoView() {
  if (document.body.classList.contains('fs-map')) return;
  const live = $('trafficCamLivePanel');
  if (live && trafficCamOn && !live.classList.contains('hidden')) {
    live.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }
  scrollTrafficCamUiIntoView();
}

function selectTrafficCam(cam) {
  if (!cam) return;
  const livePanel = $('trafficCamLivePanel');
  if (
    trafficCamSelectedCam?.id &&
    cam.id &&
    trafficCamSelectedCam.id === cam.id &&
    livePanel &&
    !livePanel.classList.contains('hidden')
  ) {
    return;
  }
  if (trafficCamSelectedCam?.id && trafficCamSelectedCam.id !== cam.id) {
    stopTrafficCamStream();
  }
  trafficCamSelectedCam = cam;
  showTrafficCamLivePanel(cam);
  scrollTrafficCamLiveIntoView();
}

function openTrafficCamMarkerPopup(camId, attempt = 0) {
  if (!camId) return;
  const marker = trafficCamMarkersById.get(camId);
  if (marker) {
    requestAnimationFrame(() => {
      try {
        marker.openPopup();
      } catch {
        /* ignore */
      }
    });
    return;
  }
  if (attempt < 4) {
    setTimeout(() => openTrafficCamMarkerPopup(camId, attempt + 1), 48 * (attempt + 1));
  }
}

function buildTrafficCamPopupHtml(cam) {
  const road = htmlEscape(cam.road || '');
  const mile = htmlEscape(cam.mile || '');
  const desc = htmlEscape(cam.desc || '');
  const stream = htmlEscape(cam.stream || '');
  return `<div class="traffic-cam-popup-inner">
    <p class="traffic-cam-title"><strong>${road}</strong>${mile ? ` ${mile}` : ''}</p>
    <p class="traffic-cam-desc">${desc}</p>
    <p class="traffic-cam-panel-note">即時影像顯示於地圖工具區下方。</p>
    <p class="traffic-cam-open"><a href="${stream}" target="_blank" rel="noopener noreferrer">開啟原始影像</a></p>
    <p class="traffic-cam-attrib">${htmlEscape(trafficCamAttribution(cam))}</p>
  </div>`;
}

function bindTrafficCamMarkerPopup(marker, cam) {
  marker.bindPopup(buildTrafficCamPopupHtml(cam), {
    maxWidth: 340,
    className: 'traffic-cam-popup',
    autoPanPaddingTopLeft: L.point(12, 80),
    autoPanPaddingBottomRight: L.point(12, 100),
  });
  marker.on('popupopen', () => {
    selectTrafficCam(cam);
  });
  marker.on('popupclose', () => {
    /* 串流由下方即時影像面板負責 */
  });
}

function rebuildTrafficCamMarkersLeaflet(plan) {
  if (!map || !trafficCamLayer || !plan || plan.mode === 'none') return 0;
  ensureTrafficCamPane(map);
  let openCamId = /** @type {string|null} */ (null);
  for (const [id, marker] of trafficCamMarkersById) {
    if (typeof marker.isPopupOpen === 'function' && marker.isPopupOpen()) {
      openCamId = id;
      break;
    }
  }
  trafficCamLayer.clearLayers();
  trafficCamMarkersById.clear();
  let added = 0;
  const markerOpts = {
    pane: TRAFFIC_CAM_MARKER_PANE,
    zIndexOffset: TRAFFIC_CAM_MARKER_Z,
  };
  if (plan.mode === 'cluster') {
    for (const cluster of plan.clusters) {
      try {
        const marker = L.marker([cluster.lat, cluster.lon], {
          ...markerOpts,
          icon: makeTrafficCamClusterIcon(cluster.count),
        });
        bindTrafficCamClusterLeaflet(marker, cluster);
        trafficCamLayer.addLayer(marker);
        marker.bringToFront();
        added += 1;
      } catch (err) {
        console.error('trafficCam cluster marker', err);
      }
    }
  } else {
    for (const cam of plan.individuals) {
      try {
        const marker = L.marker([cam.lat, cam.lon], {
          ...markerOpts,
          icon: makeTrafficCamMarkerIcon(),
        });
        bindTrafficCamMarkerPopup(marker, cam);
        marker.bindTooltip(htmlEscape(trafficCamShortLabel(cam)), {
          direction: 'top',
          offset: [0, -24],
          className: 'traffic-cam-marker-tooltip',
        });
        trafficCamLayer.addLayer(marker);
        if (cam.id) trafficCamMarkersById.set(cam.id, marker);
        marker.bringToFront();
        added += 1;
      } catch (err) {
        console.error('trafficCam marker', cam?.id, err);
      }
    }
  }
  if (openCamId) {
    const restored = trafficCamMarkersById.get(openCamId);
    if (restored) {
      requestAnimationFrame(() => {
        try {
          restored.openPopup();
        } catch {
          /* ignore */
        }
      });
    }
  }
  return added;
}

/**
 * @param {boolean} [force=false]
 * @param {boolean} [fromDeferTimeout=false]
 * @returns {number}
 */
function refreshTrafficCamMarkers(force = false, fromDeferTimeout = false) {
  if (!map || !trafficCamLayer || !trafficCamData?.cameras?.length) return 0;
  if (view3d) return countTrafficCamLeafletMarkers();
  if (trafficCamDeferMarkerRefresh && !fromDeferTimeout) return countTrafficCamLeafletMarkers();

  const view = getTrafficCamMapViewState();
  if (!view) return countTrafficCamLeafletMarkers();
  const plan = buildTrafficCamMapDisplayPlan(
    trafficCamData.cameras,
    view.zoom,
    view.south,
    view.west,
    view.north,
    view.east,
  );
  if (!plan || plan.mode === 'none') return countTrafficCamLeafletMarkers();

  const nextSnapshot = trafficCamMarkerPlanSnapshot(plan.mode, view.zoom, plan.clusters);
  const reason = force ? 'init' : trafficCamMarkerRebuildReason(trafficCamLeafletPlanSnapshot, nextSnapshot);
  if (!force && !reason) return countTrafficCamLeafletMarkers();

  const added = rebuildTrafficCamMarkersLeaflet(plan);
  trafficCamLeafletPlanSnapshot = nextSnapshot;
  if (added === 0 && plan.inViewCount > 0) {
    console.error('refreshTrafficCamMarkers: 畫面內有鏡頭但未成功建立任何標記');
  }
  return added || countTrafficCamLeafletMarkers();
}

function rebuildTrafficCamMarkers3d(plan) {
  if (!map3dReady || !map3d || !plan || plan.mode === 'none') return 0;
  clearTrafficCamMarkers3d();
  let added = 0;
  if (plan.mode === 'cluster') {
    for (const cluster of plan.clusters) {
      try {
        const el = createTrafficCamClusterElement(cluster.count);
        const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([cluster.lon, cluster.lat])
          .addTo(map3d);
        bindTrafficCamCluster3d(marker, cluster);
        trafficCamMarkers3d.push(marker);
        added += 1;
      } catch (err) {
        console.error('trafficCam cluster marker 3d', err);
      }
    }
  } else {
    for (const cam of plan.individuals) {
      try {
        const el = createTrafficCamIndividualElement(cam);
        const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([cam.lon, cam.lat])
          .addTo(map3d);
        trafficCamMarkers3d.push(marker);
        added += 1;
      } catch (err) {
        console.error('trafficCam marker 3d', cam?.id, err);
      }
    }
  }
  return added;
}

/**
 * @param {boolean} [force=false]
 * @param {boolean} [fromDeferTimeout=false]
 * @returns {number}
 */
function refreshTrafficCamMarkers3d(force = false, fromDeferTimeout = false) {
  if (!map3dReady || !map3d || !trafficCamData?.cameras?.length || !trafficCamOn) return 0;
  if (trafficCamDeferMarkerRefresh && !fromDeferTimeout) return countTrafficCamMap3dMarkers();

  const view = getTrafficCamMapViewState();
  if (!view) return countTrafficCamMap3dMarkers();
  const plan = buildTrafficCamMapDisplayPlan(
    trafficCamData.cameras,
    view.zoom,
    view.south,
    view.west,
    view.north,
    view.east,
  );
  if (!plan || plan.mode === 'none') return countTrafficCamMap3dMarkers();

  const nextSnapshot = trafficCamMarkerPlanSnapshot(plan.mode, view.zoom, plan.clusters);
  const reason = force ? 'init' : trafficCamMarkerRebuildReason(trafficCamMap3dPlanSnapshot, nextSnapshot);
  if (!force && !reason) return countTrafficCamMap3dMarkers();

  const added = rebuildTrafficCamMarkers3d(plan);
  trafficCamMap3dPlanSnapshot = nextSnapshot;
  if (added === 0 && plan.inViewCount > 0) {
    console.error('refreshTrafficCamMarkers3d: 畫面內有鏡頭但未成功建立任何標記');
  }
  return added || countTrafficCamMap3dMarkers();
}

function syncTrafficCamNearestPanelVisible() {
  const panel = $('trafficCamNearestPanel');
  if (!panel) return;
  panel.classList.toggle('hidden', !trafficCamOn);
}

function renderTrafficCamNearestList() {
  const list = $('trafficCamNearestList');
  const view = getTrafficCamMapViewState();
  if (!list || !trafficCamData?.cameras?.length || !view) {
    list?.replaceChildren();
    return;
  }
  const nearest = nearestTrafficCamsToPoint(
    trafficCamData.cameras,
    view.centerLat,
    view.centerLng,
    5,
  );
  list.replaceChildren();
  for (const entry of nearest) {
    const cam = entry.cam;
    const row = document.createElement('div');
    row.className = 'traffic-cam-nearest-row';
    row.setAttribute('role', 'listitem');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'traffic-cam-nearest-item';
    btn.dataset.camId = cam.id || '';
    const dir = bearingLabel(view.centerLat, view.centerLng, cam.lat, cam.lon);
    const label = trafficCamShortLabel(cam);
    const dist = formatTrafficCamDistanceLabel(entry.distanceM);
    btn.textContent = `${label} · ${dist}（${dir}）`;
    btn.addEventListener('click', () => flyToTrafficCam(cam));
    const recBtn = document.createElement('button');
    recBtn.type = 'button';
    recBtn.className = 'traffic-cam-record-item-btn';
    recBtn.setAttribute('aria-label', '記錄這支鏡頭');
    recBtn.title = '記錄這支';
    recBtn.textContent = '📌';
    recBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      saveCameraRecordFromCam(cam);
    });
    row.appendChild(btn);
    row.appendChild(recBtn);
    list.appendChild(row);
  }
}

function trafficCamCompositionLabel() {
  const provincial = trafficCamData?.provincialCount ?? 0;
  const freeway = trafficCamData?.freewayCount ?? 0;
  if (!provincial && !freeway) return '';
  const suffix = trafficCamData?.freewayEmbedded ? '（內建）' : '';
  return `省道${provincial}＋國道${freeway}${suffix}`;
}

function buildTrafficCamStatusMessage(extra = {}) {
  const total = trafficCamData?.count ?? trafficCamData?.cameras?.length ?? 0;
  const compositionLabel = trafficCamCompositionLabel();
  const freewayLoadFailed = Boolean(trafficCamData?.freewayLoadFailed);
  if (!trafficCamData?.cameras?.length) {
    let msg = `宜蘭即時路況 ${total} 支`;
    if (compositionLabel) msg += `（${compositionLabel}）`;
    if (freewayLoadFailed) msg += '｜國道清單載入失敗（省道仍可用）';
    return msg;
  }
  const view = getTrafficCamMapViewState();
  if (!view) {
    let msg = `宜蘭即時路況 ${total} 支`;
    if (compositionLabel) msg += `（${compositionLabel}）`;
    if (freewayLoadFailed) msg += '｜國道清單載入失敗（省道仍可用）';
    return msg;
  }
  const plan = buildTrafficCamMapDisplayPlan(
    trafficCamData.cameras,
    view.zoom,
    view.south,
    view.west,
    view.north,
    view.east,
  );
  const nearest = nearestTrafficCamsToPoint(
    trafficCamData.cameras,
    view.centerLat,
    view.centerLng,
    1,
  )[0];
  const mapMarkerCount =
    extra.mapMarkerCount ??
    (view3d && map3dReady ? countTrafficCamMap3dMarkers() : countTrafficCamLeafletMarkers());
  return formatTrafficCamMapMarkerStatus(total, plan.inViewCount, nearest, {
    clustered: plan.mode === 'cluster',
    visibleClusterCount: plan.visibleClusterCount,
    in3d: Boolean(view3d && map3dReady),
    mapMarkerCount,
    markerHint: extra.markerHint || '',
    compositionLabel,
    freewayLoadFailed,
  });
}

function maybeRetryTrafficCamMarkers(plan) {
  if (!plan || plan.inViewCount <= 0 || trafficCamMarkerRetryUsed) return false;
  const rendered = view3d && map3dReady ? countTrafficCamMap3dMarkers() : countTrafficCamLeafletMarkers();
  if (rendered > 0) {
    trafficCamMarkerRetryUsed = false;
    return false;
  }
  trafficCamMarkerRetryUsed = true;
  if (view3d) refreshTrafficCamMarkers3d(true);
  else refreshTrafficCamMarkers(true);
  return true;
}

function updateTrafficCamViewportUi() {
  if (!trafficCamOn) return;
  const view = getTrafficCamMapViewState();
  const plan =
    view && trafficCamData?.cameras?.length
      ? buildTrafficCamMapDisplayPlan(
          trafficCamData.cameras,
          view.zoom,
          view.south,
          view.west,
          view.north,
          view.east,
        )
      : null;
  const retried = plan ? maybeRetryTrafficCamMarkers(plan) : false;
  setTrafficCamStatus(
    buildTrafficCamStatusMessage(retried ? { markerHint: '標記為 0，已自動重試' } : {}),
  );
  renderTrafficCamNearestList();
}

function flyToTrafficCam(cam) {
  if (!cam) return;
  selectTrafficCam(cam);
  const finishFlyToCam = () => {
    if (trafficCamFlyPopupOpened) return;
    trafficCamFlyPopupOpened = true;
    setTrafficCamDeferMarkerRefresh(false);
    if (view3d) refreshTrafficCamMarkers3d(true);
    else refreshTrafficCamMarkers(true);
    updateTrafficCamViewportUi();
    if (!view3d && cam.id) openTrafficCamMarkerPopup(cam.id);
  };

  setTrafficCamDeferMarkerRefresh(true);
  trafficCamFlyPopupOpened = false;

  if (view3d && map3d) {
    const zoom = Math.max(map3d.getZoom(), TRAFFIC_CAM_FLY_ZOOM_MIN);
    map3d.once('moveend', finishFlyToCam);
    map3d.flyTo({ center: [cam.lon, cam.lat], zoom, duration: 750 });
    setTimeout(() => {
      if (!trafficCamFlyPopupOpened) finishFlyToCam();
    }, 950);
    return;
  }
  if (!map) return;
  const zoom = Math.max(map.getZoom(), TRAFFIC_CAM_FLY_ZOOM_MIN);
  map.once('moveend', finishFlyToCam);
  map.flyTo([cam.lat, cam.lon], zoom, { duration: 0.75 });
  setTimeout(() => {
    if (!trafficCamFlyPopupOpened) finishFlyToCam();
  }, 950);
}

function onTrafficCamMapViewChange() {
  if (!trafficCamOn) return;
  if (!trafficCamDeferMarkerRefresh) {
    if (view3d) refreshTrafficCamMarkers3d(false);
    else refreshTrafficCamMarkers(false);
  }
  updateTrafficCamViewportUi();
}

function bindTrafficCamMapEvents() {
  if (!map || trafficCamMapSyncBound) return;
  map.on('moveend', onTrafficCamMapViewChange);
  map.on('zoomend', onTrafficCamMapViewChange);
  trafficCamMapSyncBound = true;
}

function unbindTrafficCamMapEvents() {
  if (!map || !trafficCamMapSyncBound) return;
  map.off('moveend', onTrafficCamMapViewChange);
  map.off('zoomend', onTrafficCamMapViewChange);
  trafficCamMapSyncBound = false;
}

function bindTrafficCamMap3dEvents() {
  if (!map3d || trafficCamMap3dSyncBound) return;
  map3d.on('moveend', onTrafficCamMapViewChange);
  map3d.on('zoomend', onTrafficCamMapViewChange);
  trafficCamMap3dSyncBound = true;
}

function unbindTrafficCamMap3dEvents() {
  if (!map3d || !trafficCamMap3dSyncBound) return;
  map3d.off('moveend', onTrafficCamMapViewChange);
  map3d.off('zoomend', onTrafficCamMapViewChange);
  trafficCamMap3dSyncBound = false;
}

function syncTrafficCamMarkersForViewMode() {
  if (!trafficCamOn) return;
  if (view3d) {
    if (map && trafficCamLayer && map.hasLayer(trafficCamLayer)) {
      map.removeLayer(trafficCamLayer);
    }
    trafficCamLayer?.clearLayers();
    trafficCamMarkersById.clear();
    trafficCamLeafletPlanSnapshot = null;
    unbindTrafficCamMapEvents();
    bindTrafficCamMap3dEvents();
    try {
      refreshTrafficCamMarkers3d(true);
    } catch (err) {
      console.error('refreshTrafficCamMarkers3d', err);
    }
  } else {
    clearTrafficCamMarkers3d();
    trafficCamMap3dPlanSnapshot = null;
    unbindTrafficCamMap3dEvents();
    if (map) {
      ensureTrafficCamPane(map);
      if (!trafficCamLayer) trafficCamLayer = L.layerGroup();
      if (!map.hasLayer(trafficCamLayer)) trafficCamLayer.addTo(map);
      bindTrafficCamMapEvents();
      try {
        refreshTrafficCamMarkers(true);
      } catch (err) {
        console.error('refreshTrafficCamMarkers', err);
      }
    }
  }
  updateTrafficCamViewportUi();
}

function setTrafficCamLayerVisible(visible) {
  if (visible) {
    syncTrafficCamNearestPanelVisible();
    try {
      syncTrafficCamMarkersForViewMode();
    } catch (err) {
      console.error('syncTrafficCamMarkersForViewMode', err);
    }
    updateTrafficCamViewportUi();
  } else {
    hideTrafficCamLivePanel();
    stopTrafficCamStream();
    map?.closePopup();
    if (map && trafficCamLayer && map.hasLayer(trafficCamLayer)) map.removeLayer(trafficCamLayer);
    trafficCamLayer?.clearLayers();
    trafficCamMarkersById.clear();
    trafficCamLeafletPlanSnapshot = null;
    trafficCamMap3dPlanSnapshot = null;
    trafficCamMarkerRetryUsed = false;
    setTrafficCamDeferMarkerRefresh(false);
    unbindTrafficCamMapEvents();
    clearTrafficCamMarkers3d();
    unbindTrafficCamMap3dEvents();
    syncTrafficCamNearestPanelVisible();
  }
}

function clearTrafficCamLoadGuard() {
  if (trafficCamLoadGuardTimer != null) {
    clearTimeout(trafficCamLoadGuardTimer);
    trafficCamLoadGuardTimer = null;
  }
}

function resetTrafficCamLoadInFlightGuard() {
  clearTrafficCamLoadGuard();
  if (trafficCamLoadAbort) {
    try {
      trafficCamLoadAbort.abort();
    } catch {
      /* ignore */
    }
    trafficCamLoadAbort = null;
  }
  trafficCamLoadInFlight = false;
  trafficCamLoadPromise = null;
}

function applyTrafficCamEnableFailure(detail) {
  trafficCamOn = false;
  syncTrafficCamButton();
  setTrafficCamLayerVisible(false);
  $('trafficCamNearestList')?.replaceChildren();
  syncTrafficCamNearestPanelVisible();
  const msg =
    typeof detail === 'string' && detail
      ? `無法載入鏡頭清單（${detail}）。請確認網路後再按「📹 即時路況」重試。`
      : '無法載入鏡頭清單。請確認網路後再按「📹 即時路況」重試。';
  setTrafficCamStatus(msg);
}

function scrollTrafficCamUiIntoView() {
  if (document.body.classList.contains('fs-map')) return;
  const panel = $('trafficCamNearestPanel');
  const status = $('trafficCamStatus');
  if (panel && trafficCamOn && !panel.classList.contains('hidden')) {
    panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  status?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function scheduleTrafficCamLeafletLayoutRefresh() {
  const tick = () => {
    if (!map || view3d || !trafficCamOn) return;
    map.invalidateSize();
    try {
      refreshTrafficCamMarkers(true);
      updateTrafficCamViewportUi();
    } catch (err) {
      console.error('scheduleTrafficCamLeafletLayoutRefresh', err);
    }
  };
  requestAnimationFrame(tick);
  setTimeout(tick, 80);
  setTimeout(tick, 220);
}

function showTrafficCamOptimisticUi(loadingStatus) {
  trafficCamOn = true;
  syncTrafficCamButton();
  syncTrafficCamNearestPanelVisible();
  setTrafficCamStatus(loadingStatus);
  scrollTrafficCamUiIntoView();
}

async function fetchFreewayCctvList(parentSignal) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FREEWAY_CCTV_XML_FETCH_MS);
  const onParentAbort = () => controller.abort();
  if (parentSignal) {
    if (parentSignal.aborted) controller.abort();
    else parentSignal.addEventListener('abort', onParentAbort);
  }
  try {
    const res = await fetch(FREEWAY_CCTV_XML_URL, {
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xmlText = await res.text();
    if (!xmlText.trim()) throw new Error('國道 XML 為空');
    return parseFreewayCctvXml(xmlText);
  } finally {
    clearTimeout(timeoutId);
    if (parentSignal) parentSignal.removeEventListener('abort', onParentAbort);
  }
}

async function loadTrafficCamDataIfNeeded() {
  if (trafficCamData) return true;
  if (trafficCamLoadPromise) return trafficCamLoadPromise;

  trafficCamLoadInFlight = true;
  trafficCamLoadAbort = new AbortController();
  clearTrafficCamLoadGuard();
  trafficCamLoadGuardTimer = setTimeout(() => {
    resetTrafficCamLoadInFlightGuard();
  }, TRAFFIC_CAM_LOAD_TIMEOUT_MS);

  trafficCamLoadPromise = (async () => {
    try {
      const signal = trafficCamLoadAbort.signal;
      const provincialPromise = fetch(TRAFFIC_CAM_JSON, {
        cache: 'default',
        signal,
      }).then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!json?.cameras?.length) throw new Error('清單為空');
        return json;
      });
      const freewayPromise = fetchFreewayCctvList(signal)
        .then((list) =>
          list.length
            ? { ok: true, list, embedded: false }
            : { ok: true, list: EMBEDDED_FREEWAY5_YILAN_CAMS, embedded: true },
        )
        .catch(() => ({ ok: true, list: EMBEDDED_FREEWAY5_YILAN_CAMS, embedded: true }));
      const [data, freewayResult] = await Promise.all([provincialPromise, freewayPromise]);
      const provincial = data.cameras;
      const provincialCount = provincial.length;
      const freeway = freewayResult.list;
      const freewayLoadFailed = false;
      const freewayEmbedded = Boolean(freewayResult.embedded);
      const merged = mergeTrafficCams(provincial, freeway);
      trafficCamData = {
        ...data,
        cameras: merged,
        count: merged.length,
        provincialCount,
        freewayCount: freeway.length,
        freewayLoadFailed,
        freewayEmbedded,
      };
      return true;
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return false;
      }
      const detail = err instanceof Error ? err.message : '未知錯誤';
      applyTrafficCamEnableFailure(detail);
      return false;
    } finally {
      clearTrafficCamLoadGuard();
      trafficCamLoadAbort = null;
      trafficCamLoadInFlight = false;
      trafficCamLoadPromise = null;
    }
  })();

  return trafficCamLoadPromise;
}

async function finalizeTrafficCamsAfterLoad() {
  try {
    setTrafficCamLayerVisible(true);
    setTrafficCamStatus(buildTrafficCamStatusMessage());
    if (!view3d) scheduleTrafficCamLeafletLayoutRefresh();
    else if (trafficCamOn) syncTrafficCamMarkersForViewMode();
    scrollTrafficCamUiIntoView();
  } catch (err) {
    const detail = err instanceof Error ? err.message : '未知錯誤';
    applyTrafficCamEnableFailure(detail);
  }
}

async function enableTrafficCams() {
  const loadingMsg = trafficCamData ? '更新路況鏡頭…' : '載入宜蘭路況鏡頭清單…';
  showTrafficCamOptimisticUi(loadingMsg);

  const ok = await loadTrafficCamDataIfNeeded();
  if (!ok) {
    if (trafficCamOn) applyTrafficCamEnableFailure('');
    return;
  }
  if (!trafficCamOn) return;
  await finalizeTrafficCamsAfterLoad();
}

function disableTrafficCams() {
  trafficCamOn = false;
  syncTrafficCamButton();
  hideTrafficCamLivePanel();
  setTrafficCamLayerVisible(false);
  setTrafficCamStatus('');
  $('trafficCamNearestList')?.replaceChildren();
}

function toggleTrafficCams() {
  if (trafficCamOn) {
    disableTrafficCams();
    return;
  }
  void enableTrafficCams();
}

function getFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

function requestMapFullscreen(el) {
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req) return Promise.reject(new Error('fullscreen unsupported'));
  return Promise.resolve(req.call(el));
}

function exitBrowserFullscreen() {
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  if (exit) return Promise.resolve(exit.call(document));
  return Promise.resolve();
}

function burstMapResize() {
  const tick = () => {
    map?.invalidateSize();
    map3d?.resize();
  };
  requestAnimationFrame(tick);
  setTimeout(tick, 120);
  setTimeout(tick, 350);
  setTimeout(() => {
    tick();
    if (view3d) {
      map3d?.triggerRepaint();
      followMap3d(false);
    }
  }, 700);
}

function scheduleMapResizeAfterFs() {
  burstMapResize();
}

function bindMapResizeObservers() {
  if (typeof ResizeObserver === 'undefined') return;
  const ro = new ResizeObserver(() => {
    if (!view3d) return;
    map?.invalidateSize();
    map3d?.resize();
  });
  const map3dEl = $('map3d');
  const wrap = document.querySelector('.map-street-wrap');
  if (map3dEl) ro.observe(map3dEl);
  if (wrap) ro.observe(wrap);
}

function syncFullscreenButtonLabel() {
  const btn = $('btnFullscreen');
  if (!btn) return;
  if (mapFullscreenActive) {
    btn.textContent = '退出全螢幕';
  } else if (view3d) {
    btn.textContent = '3D全螢幕';
  } else {
    btn.textContent = '全螢幕';
  }
}

function setMapFullscreenClass(active) {
  mapFullscreenActive = active;
  document.body.classList.toggle('fs-map', active);
  $('viewMap')?.classList.toggle('fs-map', active);
  document.body.style.overflow = active ? 'hidden' : '';
  syncFullscreenButtonLabel();
}

function clearMapFullscreenFallback() {
  mapFullscreenActive = false;
  document.body.classList.remove('fs-map');
  $('viewMap')?.classList.remove('fs-map');
  document.body.style.overflow = '';
  syncFullscreenButtonLabel();
}

function exitMapFullscreenMode() {
  fullscreenGen += 1;
  fullscreenApiEngaged = false;
  const apiEl = getFullscreenElement();
  if (apiEl) {
    try {
      void exitBrowserFullscreen().catch(() => {});
    } catch {
      /* 同步 throw 仍須清掉 CSS fallback */
    }
  }
  clearMapFullscreenFallback();
  scheduleMapResizeAfterFs();
  if (trailStreetActive) {
    setTimeout(() => applyTrailMapViewport(), 180);
  }
}

async function enterMapFullscreenMode() {
  const viewMap = $('viewMap');
  if (!viewMap) return;
  const enterGen = (fullscreenGen += 1);
  setMapFullscreenClass(true);
  try {
    await requestMapFullscreen(viewMap);
    if (fullscreenGen !== enterGen) return;
    fullscreenApiEngaged = true;
  } catch {
    if (fullscreenGen !== enterGen) return;
    fullscreenApiEngaged = false;
  }
  scheduleMapResizeAfterFs();
}

function onFullscreenChange() {
  const el = getFullscreenElement();
  if (el) {
    fullscreenApiEngaged = true;
    if (!mapFullscreenActive) setMapFullscreenClass(true);
    syncFullscreenButtonLabel();
    scheduleMapResizeAfterFs();
    return;
  }
  if (!fullscreenApiEngaged) return;
  fullscreenApiEngaged = false;
  clearMapFullscreenFallback();
  scheduleMapResizeAfterFs();
  if (trailStreetActive) {
    setTimeout(() => applyTrailMapViewport(), 180);
  }
}

function navTo(view) {
  if (view !== 'map') {
    stopWalkTestCamera('已離開地圖，攝影機已停止');
    pauseTrailStreetTimers();
    if (mapFullscreenActive) exitMapFullscreenMode();
  }
  document.querySelectorAll('.view').forEach((v) => {
    v.classList.remove('view-active');
    v.classList.add('hidden');
  });
  const mapView = $('viewMap');
  const dexView = $('viewDex');
  const dexDetail = $('viewDexDetail');
  const catchView = $('viewCatch');
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('nav-active'));

  if (view === 'map') {
    mapView.classList.add('view-active');
    mapView.classList.remove('hidden');
    document.querySelector('.nav-btn[data-nav="map"]')?.classList.add('nav-active');
    setTimeout(() => {
      map?.invalidateSize();
      if (view3d) map3d?.resize();
    }, 120);
    if (streetViewOn) {
      setTimeout(() => {
        map?.invalidateSize();
        map3d?.resize();
      }, 200);
    }
    resumeTrailStreetAfterNav();
  } else if (view === 'dex') {
    dexView.classList.add('view-active');
    dexView.classList.remove('hidden');
    document.querySelector('.nav-btn[data-nav="dex"]')?.classList.add('nav-active');
    renderDex();
  } else if (view === 'dexDetail') {
    dexDetail.classList.add('view-active');
    dexDetail.classList.remove('hidden');
    document.querySelector('.nav-btn[data-nav="dex"]')?.classList.add('nav-active');
  } else if (view === 'catch') {
    catchView.classList.add('view-active');
    catchView.classList.remove('hidden');
  }
}

function playerIconHtml() {
  const cls = ['avatar-wrap', isWalking ? 'walking' : 'idle', facingLeft ? 'facing-left' : 'facing-right'].join(' ');
  return `<div class="${cls}"><div class="avatar"><div class="head"></div><div class="torso"></div><div class="arm arm-l"></div><div class="arm arm-r"></div><div class="leg leg-l"></div><div class="leg leg-r"></div></div></div>`;
}

function catchRingFeature(lat, lng, radiusM, segments = 64) {
  const mPerLat = 111320;
  const mPerLng = 111320 * Math.cos((lat * Math.PI) / 180);
  const ring = [];
  for (let i = 0; i <= segments; i += 1) {
    const theta = (i / segments) * Math.PI * 2;
    const dNorth = radiusM * Math.cos(theta);
    const dEast = radiusM * Math.sin(theta);
    ring.push([lng + dEast / mPerLng, lat + dNorth / mPerLat]);
  }
  return {
    type: 'Feature',
    geometry: { type: 'Polygon', coordinates: [ring] },
    properties: {},
  };
}

function buildChar3dElement() {
  const root = document.createElement('div');
  root.className = 'char3d';
  root.innerHTML = `
    <div class="char3d-shadow"></div>
    <div class="char3d-figure">
      <div class="char3d-hat"></div>
      <div class="char3d-head"></div>
      <div class="char3d-torso"></div>
      <div class="char3d-arm char3d-arm-l"></div>
      <div class="char3d-arm char3d-arm-r"></div>
      <div class="char3d-leg char3d-leg-l"></div>
      <div class="char3d-leg char3d-leg-r"></div>
    </div>
  `;
  return root;
}

function syncChar3dClasses(el) {
  if (!el) return;
  el.classList.toggle('walking', isWalking);
  el.classList.toggle('idle', !isWalking);
  el.classList.toggle('facing-left', facingLeft);
  el.classList.toggle('facing-right', !facingLeft);
}

function updateCatchRing3d() {
  if (!map3dReady) return;
  const src = map3d.getSource('catch-ring');
  if (!src) return;
  src.setData(catchRingFeature(displayLat, displayLng, CATCH_RADIUS_M));
}

function followMap3dPitch() {
  if (routeActive && routeMode === 'trail') return 45;
  const z = map3d?.getZoom?.() ?? 17;
  let pitch = z >= 15 ? 60 : z >= 12 ? 45 : 30;
  if (routeActive && routeMode === 'flight') pitch = Math.min(pitch, 35);
  return pitch;
}

function followMap3d(animate = false) {
  if (!view3d || !map3d) return;
  const center = [displayLng, displayLat];
  const pitch = followMap3dPitch();
  const bearing = map3d.getBearing();
  if (animate) map3d.easeTo({ center, pitch, bearing, duration: 350 });
  else map3d.jumpTo({ center, pitch, bearing });
}

function syncMap3dBasemap() {
  if (!map3dReady) return;
  const sat = map3d.getSource('sat');
  if (!sat || typeof sat.setTiles !== 'function') return;
  if (mapMode === 'street') {
    sat.setTiles([OSM_TILE]);
    map3d.setLayoutProperty('labels', 'visibility', 'none');
  } else {
    sat.setTiles([ESRI_IMG]);
    map3d.setLayoutProperty('labels', 'visibility', 'visible');
  }
}

function renderMonsterMarkers3d() {
  monsterMarkers3d.forEach((m) => m.remove());
  monsterMarkers3d = [];
  if (!map3dReady || !map3d) return;
  nearbySpawns.forEach((s) => {
    const mon = getMonsterById(s.monsterId);
    if (!mon) return;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'monster3d';
    el.setAttribute('aria-label', `捕捉 ${mon.name}`);
    el.innerHTML = `<span class="monster3d-shadow"></span><span class="monster3d-emoji">${mon.emoji}</span>`;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      tryOpenCatch(s);
    });
    const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
      .setLngLat([s.lng, s.lat])
      .addTo(map3d);
    monsterMarkers3d.push(marker);
  });
}

function shouldUsePlaneMarker() {
  if (!routeActive || routeMode !== 'flight') return false;
  return routeDoneM < routeTotalM - 0.5;
}

function planeMarkerInnerSvg() {
  return `<svg viewBox="0 0 40 40" class="plane-svg" aria-hidden="true"><path fill="#f1f5f9" stroke="#0f172a" stroke-width="1.1" d="M20 3 L23 15 L34 19 L23 21 L25 34 L20 29 L15 34 L17 21 L6 19 L17 15 Z"/></svg>`;
}

function routeBearingAtDistance(distM) {
  const eps = Math.min(8000, Math.max(80, routeTotalM * 0.002));
  let dir = routeHoldDir;
  if (!dir) dir = movementRouteDirectionFromKeys(keysDown);
  if (!dir) dir = 1;
  const a = positionAtRouteDistance(routeCoords, routeCumDist, distM);
  const ahead = positionAtRouteDistance(
    routeCoords,
    routeCumDist,
    Math.max(0, Math.min(routeTotalM, distM + eps * (dir > 0 ? 1 : -1))),
  );
  return bearingDegrees(a, ahead);
}

function syncPlaneElementStyle(el, rotDeg, altFactor) {
  const scale = 1 + 0.6 * altFactor;
  const shadowY = 4 + altFactor * 10;
  el.style.setProperty('--plane-rot', `${rotDeg}deg`);
  el.style.setProperty('--plane-scale', String(scale));
  el.style.setProperty('--plane-shadow-y', `${shadowY}px`);
}

function ensurePlayerMarker3dMode() {
  if (!map3dReady || !map3d) return;
  const wantPlane = shouldUsePlaneMarker();
  if (playerMarker3d && wantPlane === markerUsesPlane) return;
  playerMarker3d?.remove();
  playerMarker3d = null;
  markerUsesPlane = wantPlane;
  markerPlaneRotBucket = -1;
  markerPlaneAltBucket = -1;
  if (wantPlane) {
    const el = document.createElement('div');
    el.className = 'plane3d';
    el.innerHTML = `<div class="plane3d-shadow"></div>${planeMarkerInnerSvg()}`;
    playerMarker3d = new maplibregl.Marker({ element: el, anchor: 'center' })
      .setLngLat([displayLng, displayLat])
      .addTo(map3d);
  } else {
    const charEl = buildChar3dElement();
    syncChar3dClasses(charEl);
    char3dWalking = isWalking;
    char3dFacingLeft = facingLeft;
    playerMarker3d = new maplibregl.Marker({ element: charEl, anchor: 'bottom' })
      .setLngLat([displayLng, displayLat])
      .addTo(map3d);
  }
}

function updatePlayerMarker3d() {
  ensurePlayerMarker3dMode();
  if (playerMarker3d) {
    playerMarker3d.setLngLat([displayLng, displayLat]);
    const el = playerMarker3d.getElement();
    if (markerUsesPlane) {
      const progress = routeTotalM > 0 ? routeDoneM / routeTotalM : 0;
      const alt = flightAltitudeFactor(progress);
      const rot = routeBearingAtDistance(routeDoneM);
      const rotBucket = Math.round(rot);
      const altBucket = Math.round(alt * 10);
      if (rotBucket !== markerPlaneRotBucket || altBucket !== markerPlaneAltBucket) {
        markerPlaneRotBucket = rotBucket;
        markerPlaneAltBucket = altBucket;
        syncPlaneElementStyle(el, rot, alt);
      }
    } else if (isWalking !== char3dWalking || facingLeft !== char3dFacingLeft) {
      char3dWalking = isWalking;
      char3dFacingLeft = facingLeft;
      syncChar3dClasses(el);
    }
  }
  updateCatchRing3d();
}

function initMap3d() {
  if (map3d || typeof maplibregl === 'undefined') return;
  map3d = new maplibregl.Map({
    container: 'map3d',
    style: {
      version: 8,
      sources: {
        sat: {
          type: 'raster',
          tiles: [ESRI_IMG],
          tileSize: 256,
          attribution: 'Esri',
        },
        labels: {
          type: 'raster',
          tiles: [ESRI_LABELS],
          tileSize: 256,
        },
      },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': '#1e4d6b' } },
        { id: 'sat', type: 'raster', source: 'sat' },
        { id: 'labels', type: 'raster', source: 'labels' },
      ],
    },
    center: [displayLng, displayLat],
    zoom: 17.5,
    pitch: 60,
    bearing: 0,
    maxPitch: 70,
    attributionControl: false,
  });

  map3d.on('load', () => {
    map3dReady = true;
    map3d.addSource('catch-ring', {
      type: 'geojson',
      data: catchRingFeature(displayLat, displayLng, CATCH_RADIUS_M),
    });
    map3d.addLayer({
      id: 'catch-ring-line',
      type: 'line',
      source: 'catch-ring',
      paint: {
        'line-color': '#f8fafc',
        'line-width': 2,
        'line-opacity': 0.85,
        'line-dasharray': [2, 2],
      },
    });
    syncMap3dBasemap();
    const charEl = buildChar3dElement();
    syncChar3dClasses(charEl);
    char3dWalking = isWalking;
    char3dFacingLeft = facingLeft;
    playerMarker3d = new maplibregl.Marker({ element: charEl, anchor: 'bottom' })
      .setLngLat([displayLng, displayLat])
      .addTo(map3d);
    renderMonsterMarkers3d();
    updateCatchRing3d();
    ensureRouteLayer3d();
    if (trafficCamOn) {
      bindTrafficCamMap3dEvents();
      refreshTrafficCamMarkers3d(true);
      updateTrafficCamViewportUi();
    }
    if (view3d) {
      map3d.resize();
      followMap3d(false);
    }
  });
}

function routeLineColor() {
  return routeMode === 'flight' ? '#f59e0b' : '#38bdf8';
}

function routeLineGeoJson() {
  if (!routeCoords.length) {
    return { type: 'FeatureCollection', features: [] };
  }
  const segments = splitRouteAtAntimeridian(routeCoords);
  if (segments.length === 1) {
    return {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: segments[0].map((c) => [c.lng, c.lat]),
      },
    };
  }
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'MultiLineString',
      coordinates: segments.map((seg) => seg.map((c) => [c.lng, c.lat])),
    },
  };
}

function ensureRouteLayer3d() {
  if (!map3dReady || !map3d) return;
  const data = routeLineGeoJson();
  if (!map3d.getSource('route-line')) {
    map3d.addSource('route-line', { type: 'geojson', data });
    map3d.addLayer({
      id: 'route-line-layer',
      type: 'line',
      source: 'route-line',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: {
        'line-color': routeLineColor(),
        'line-width': 6,
        'line-opacity': 0.95,
      },
    });
  } else {
    map3d.getSource('route-line').setData(data);
    if (map3d.getLayer('route-line-layer')) {
      map3d.setPaintProperty('route-line-layer', 'line-color', routeLineColor());
    }
  }
}

function clearRouteMapLayers() {
  if (routePolyline2d) {
    map?.removeLayer(routePolyline2d);
    routePolyline2d = null;
  }
  if (routeMarkers2d) {
    map?.removeLayer(routeMarkers2d);
    routeMarkers2d = null;
  }
  if (map3dReady && map3d?.getSource('route-line')) {
    map3d.getSource('route-line').setData({ type: 'FeatureCollection', features: [] });
  }
}

function drawRouteOnMaps() {
  clearRouteMapLayers();
  if (!routeCoords.length) return;
  const color = routeLineColor();
  const segments = splitRouteAtAntimeridian(routeCoords);
  routePolyline2d = L.layerGroup().addTo(map);
  for (const seg of segments) {
    const latlngs = seg.map((c) => [c.lat, c.lng]);
    routePolyline2d.addLayer(
      L.polyline(latlngs, {
        color,
        weight: 6,
        opacity: 0.95,
        lineJoin: 'round',
        lineCap: 'round',
      }),
    );
  }
  routeMarkers2d = L.layerGroup().addTo(map);
  const startLabel = routeMode === 'flight' ? '✈' : '起';
  const endLabel = routeMode === 'flight' ? '🛬' : '終';
  const mk = (label, cls, pt) =>
    L.marker([pt.lat, pt.lng], {
      icon: L.divIcon({
        className: '',
        html: `<div class="route-marker-icon ${cls}">${label}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      }),
    });
  routeMarkers2d.addLayer(mk(startLabel, 'route-marker-start', routeCoords[0]));
  routeMarkers2d.addLayer(mk(endLabel, 'route-marker-end', routeCoords[routeCoords.length - 1]));
  ensureRouteLayer3d();
  const lngs = routeCoords.map((c) => c.lng);
  const lats = routeCoords.map((c) => c.lat);
  const lngSpan = Math.max(...lngs) - Math.min(...lngs);
  const midLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const midLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;
  if (lngSpan > 180) {
    if (map) map.setView([midLat, midLng], 2);
    if (map3dReady && map3d) {
      map3d.jumpTo({ center: [midLng, midLat], zoom: 2, pitch: 30 });
    }
  } else if (map) {
    const bounds = L.latLngBounds(routeCoords.map((c) => [c.lat, c.lng]));
    map.fitBounds(bounds, { padding: [48, 48] });
  }
  if (lngSpan <= 180 && map3dReady && map3d) {
    map3d.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding: 60, duration: 0 },
    );
  }
}

function syncRouteModeUi() {
  document.body.classList.toggle('route-mode-on', routeActive);
  document.body.classList.toggle('route-flight-line', routeActive && routeMode === 'flight');
  document.body.classList.toggle('route-trail-line', routeActive && routeMode === 'trail');
  const ctrl = $('routeControls');
  if (ctrl) ctrl.classList.toggle('hidden', !routeActive);
  syncTrailModeChrome();
  updateRouteProgressUi();
  updateRoutePlayPauseUi();
}

function updateRouteProgressUi() {
  const el = $('routeProgress');
  if (!el) return;
  if (!routeActive) {
    el.textContent = '';
    return;
  }
  let text = formatRouteProgress(routeDoneM, routeTotalM);
  if (routeMode === 'flight') {
    const progress = routeTotalM > 0 ? routeDoneM / routeTotalM : 0;
    text += `・✈ ${flightPhaseLabel(progress)}`;
  } else if (routeMode === 'trail') {
    text += '・🥾 步道';
  }
  el.textContent = text;
}

function updateRoutePlayPauseUi() {
  const btn = $('routePlayPause');
  if (!btn) return;
  btn.textContent = routePlaying ? '⏸ 暫停' : '▶ 自動前進';
  btn.setAttribute('aria-pressed', routePlaying ? 'true' : 'false');
}

function facingAlongRoute(distM) {
  const eps = Math.min(3, Math.max(1, routeTotalM * 0.001));
  const a = positionAtRouteDistance(routeCoords, routeCumDist, distM);
  const b = positionAtRouteDistance(routeCoords, routeCumDist, Math.min(routeTotalM, distM + eps));
  if (b.lng < a.lng - 1e-9) facingLeft = true;
  else if (b.lng > a.lng + 1e-9) facingLeft = false;
}

function setPlayerAtRouteDistance(distM) {
  const pos = positionAtRouteDistance(routeCoords, routeCumDist, distM);
  playerLat = pos.lat;
  playerLng = pos.lng;
  displayLat = pos.lat;
  displayLng = pos.lng;
  facingAlongRoute(distM);
  updatePlayerMarker();
  map?.panTo([displayLat, displayLng], { animate: false });
  followMap3d(false);
}

function advanceRouteDistance(deltaM) {
  if (!routeActive || !routeCoords.length) return;
  const prev = routeDoneM;
  routeDoneM = Math.max(0, Math.min(routeTotalM, routeDoneM + deltaM));
  const moved = routeDoneM !== prev;
  if (moved) {
    setPlayerAtRouteDistance(routeDoneM);
    checkMaybeRespawnByDistance();
    renderNearbyList();
    lastNearbyListRender = performance.now();
    onPlayerPositionChangedForStreet();
    onPlayerPositionChangedForTrailStreet();
    onPlayerPositionChangedForGeocode();
    updateRouteProgressUi();
  }
  if (routeDoneM >= routeTotalM - 0.5) {
    routePlaying = false;
    routeHoldDir = 0;
    isWalking = false;
    updateHudSpeed(0);
    updateRoutePlayPauseUi();
    const arriveMsg =
      routeMode === 'flight'
        ? '已降落抵達終點 🎉'
        : routeMode === 'trail'
          ? '已走完步道 🎉'
          : '已抵達終點 🎉';
    setStatus('routeStatus', arriveMsg);
    requestReverseGeocode(playerLat, playerLng, { force: true });
    if (reverseHighSpeedActive) {
      reverseHighSpeedActive = false;
      clearReversePeriodicTimer();
    }
    markerUsesPlane = false;
    ensurePlayerMarker3dMode();
    updatePlayerMarker();
  } else if (deltaM !== 0) {
    isWalking = true;
    updateHudSpeed(routeHudSpeedKmh());
    clearTapSpeedTimer();
    if (!routePlaying) showRouteSpeedBrief();
    if (routeMode === 'flight' && prev < routeTotalM * 0.08 && routeDoneM > 0) {
      const progress = routeTotalM > 0 ? routeDoneM / routeTotalM : 0;
      setStatus('routeStatus', `✈ ${flightPhaseLabel(progress)} — 沿航線飛行中`);
    }
    onManualHighSpeedGeocodeState();
  }
}

function exitRouteMode() {
  const wasTrail = routeMode === 'trail';
  stopTrailStreetUi();
  if (wasTrail && mapFullscreenActive) exitMapFullscreenMode();
  routeActive = false;
  routePlaying = false;
  routeHoldDir = 0;
  routeMode = 'road';
  routeCoords = [];
  routeCumDist = [0];
  routeTotalM = 0;
  routeDoneM = 0;
  markerUsesPlane = false;
  markerPlaneRotBucket = -1;
  markerPlaneAltBucket = -1;
  clearRouteMapLayers();
  syncRouteModeUi();
  clearMovementInput();
  ensurePlayerMarker3dMode();
  updatePlayerMarker();
  if (!gpsMode) updateHudSpeed(0);
  if (reverseHighSpeedActive) {
    reverseHighSpeedActive = false;
    clearReversePeriodicTimer();
  }
  setTimeout(() => {
    map?.invalidateSize();
    map3d?.resize();
  }, 120);
}

function syncRouteStartField() {
  const useCur = $('routeStartCurrent')?.checked ?? false;
  routeStartUseCurrent = useCur;
  const input = $('routeStart');
  if (!input) return;
  input.classList.toggle('route-disabled', useCur);
  input.disabled = useCur;
  if (useCur) {
    input.value = `目前位置（${playerLat.toFixed(5)}, ${playerLng.toFixed(5)}）`;
  } else if (/^目前位置/.test(input.value.trim())) {
    input.value = '';
  }
}

function nominatimSearchWait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function routeGeocodeMatchNote(startPt, endPt, startUsesCurrent) {
  const bits = [];
  if (!startUsesCurrent && startPt.matchedVariant) {
    bits.push(`起點以「${startPt.matchedVariant}」找到`);
  }
  if (endPt.matchedVariant) {
    bits.push(`終點以「${endPt.matchedVariant}」找到`);
  }
  return bits.length ? ` ${bits.join('；')}。` : '';
}

async function geocodeRoutePoint(query, fieldLabel, onAttempt) {
  const variants = nominatimSearchVariants(query);
  if (!variants.length) {
    throw new Error(`${fieldLabel}請輸入地址或地標。`);
  }
  for (let i = 0; i < variants.length; i += 1) {
    if (i > 0) await nominatimSearchWait(NOMINATIM_SEARCH_INTERVAL_MS);
    const variant = variants[i];
    if (onAttempt) onAttempt(variant.label);
    const results = await searchNominatim(variant.q ?? '', {
      acceptLanguage: 'zh-TW',
      params: variant.params,
    });
    if (!results?.length) continue;
    const r = pickBestNominatimSearchResult(query, results);
    if (!r) continue;
    const lat = parseFloat(r.lat);
    const lon = parseFloat(r.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const matchedQuery = variant.q ?? JSON.stringify(variant.params);
    return { lat, lng: lon, label: r.display_name, matchedVariant: variant.label, matchedQuery };
  }
  throw new Error(
    `${fieldLabel}找不到「${query}」。已嘗試簡化地址與路口關鍵字仍無結果，請改試「路名＋鄉鎮」或只輸入地標名稱。`,
  );
}

function osrmErrorMessage(json, httpOk, { isTrail = false } = {}) {
  const trailNote = isTrail ? '步道可能無道路資料，請換起訖點或改試其他交通方式。' : '';
  const code = json?.code;
  if (code && code !== 'Ok') {
    return `路線規劃失敗：OSRM 無法規劃這段路（${code}），請換起訖點或交通方式。${trailNote}`;
  }
  if (!httpOk) return `路線規劃失敗：OSRM 服務暫時無法連線，請稍後再試。${trailNote}`;
  return `路線規劃失敗：未取得有效路線，請換起訖點或交通方式。${trailNote}`;
}

async function fetchOsrmRouteWithProfiles(profiles, start, end) {
  let lastJson = null;
  let lastOk = false;
  for (const profile of profiles) {
    const url = osrmRouteUrl(profile, start, end);
    if (!url.startsWith(OSRM_ROUTE_BASE)) {
      throw new Error('路線規劃失敗：內部 URL 錯誤。');
    }
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      lastOk = res.ok;
      let json = null;
      try {
        json = await res.json();
      } catch {
        json = null;
      }
      lastJson = json;
      const parsed = parseOsrmRoute(json);
      if (parsed) {
        const modeLabel = profile === 'driving' ? '開車' : '步行';
        return { parsed, profileUsed: profile, modeLabel };
      }
    } catch {
      lastJson = null;
      lastOk = false;
    }
  }
  return { parsed: null, lastJson, lastOk };
}

/** @type {Object[]} */
let trailRecordsCache = [];
/** @type {Object[]} */
let cameraRecordsCache = [];

function loadTrailRecordsFromStorage() {
  const parsed = parseRecordsJson(localStorage.getItem(TRAIL_RECORDS_STORAGE_KEY));
  let list = [];
  for (const r of parsed) {
    if (!r || typeof r !== 'object') continue;
    const draft = {
      start: /** @type {{ start?: string }} */ (r).start,
      end: /** @type {{ end?: string }} */ (r).end,
      startCurrent: /** @type {{ startCurrent?: boolean }} */ (r).startCurrent,
      profile: /** @type {{ profile?: string }} */ (r).profile,
      name: /** @type {{ name?: string }} */ (r).name,
      savedAt: /** @type {{ savedAt?: number }} */ (r).savedAt,
    };
    if (!validateTrailRecordDraft(draft).ok) continue;
    list = upsertTrailRecord(list, draft);
  }
  trailRecordsCache = list;
  return list;
}

function saveTrailRecordsToStorage() {
  try {
    localStorage.setItem(TRAIL_RECORDS_STORAGE_KEY, JSON.stringify(trailRecordsCache));
  } catch {
  }
}

function loadCameraRecordsFromStorage() {
  const parsed = parseRecordsJson(localStorage.getItem(CAMERA_RECORDS_STORAGE_KEY));
  let list = [];
  for (const r of parsed) {
    if (!r) continue;
    list = upsertCameraRecord(list, r);
  }
  cameraRecordsCache = list;
  return list;
}

function saveCameraRecordsToStorage() {
  try {
    localStorage.setItem(CAMERA_RECORDS_STORAGE_KEY, JSON.stringify(cameraRecordsCache));
  } catch {
  }
}

function closeAllRecordsPanels() {
  $('trailRecordsPanel')?.classList.add('hidden');
  $('cameraRecordsPanel')?.classList.add('hidden');
}

function toggleTrailRecordsPanel(forceOpen) {
  const panel = $('trailRecordsPanel');
  if (!panel) return;
  const open = typeof forceOpen === 'boolean' ? forceOpen : panel.classList.contains('hidden');
  closeAllRecordsPanels();
  if (!open) return;
  loadTrailRecordsFromStorage();
  renderTrailRecordList();
  panel.classList.remove('hidden');
  if (!document.body.classList.contains('fs-map')) {
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function toggleCameraRecordsPanel(forceOpen) {
  const panel = $('cameraRecordsPanel');
  if (!panel) return;
  const open = typeof forceOpen === 'boolean' ? forceOpen : panel.classList.contains('hidden');
  closeAllRecordsPanels();
  if (!open) return;
  loadCameraRecordsFromStorage();
  renderCameraRecordList();
  panel.classList.remove('hidden');
  if (!document.body.classList.contains('fs-map')) {
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

/** @type {import('@mediapipe/tasks-vision').PoseLandmarker|null} */
let walkPoseLandmarker = null;
/** @type {Promise<import('@mediapipe/tasks-vision').PoseLandmarker>|null} */
let walkPoseLoadPromise = null;
/** @type {MediaStream|null} */
let walkMediaStream = null;
let walkDetectRaf = 0;
let walkCameraActive = false;
let walkCameraStarting = false;
let walkModelLoadTicker = 0;
let walkLastVideoDetectMs = 0;
/** @type {'L'|'R'|null} */
let walkStepFlashSide = null;
let walkStepFlashUntil = 0;

let walkLiftThreshold = WALK_DEFAULT_LIFT_PCT;
const walkStepDetector = createWalkStepDetector({ liftThreshold: walkLiftThreshold });
const trailWalkStepDetector = createWalkStepDetector({ liftThreshold: walkLiftThreshold });
let trailHomeWalkActive = false;
let trailWalkStepLengthM = normalizeWalkStepLengthM(0.65);
let trailWalkBadFacingSinceMs = null;
let trailWalkSessionDistM = 0;
/** @type {'L'|'R'|null} */
let trailWalkStepFlashSide = null;
let trailWalkStepFlashUntil = 0;
/** @type {'test'|'trail'|null} */
let walkCameraMode = null;

const WALK_POSE_CONNECTIONS = [
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
  [11, 23],
  [12, 24],
  [23, 24],
  [23, 25],
  [25, 27],
  [24, 26],
  [26, 28],
];

function loadWalkSensitivityFromStorage() {
  try {
    const raw = localStorage.getItem(WALK_SENSITIVITY_STORAGE_KEY);
    const n = Number(raw);
    if (Number.isFinite(n) && n >= 2 && n <= 8) {
      walkLiftThreshold = n;
    }
  } catch {
    /* ignore */
  }
  walkStepDetector.setLiftThreshold(walkLiftThreshold);
  trailWalkStepDetector.setLiftThreshold(walkLiftThreshold);
  const slider = $('walkSensitivity');
  const valEl = $('walkSensitivityVal');
  if (slider) slider.value = String(walkLiftThreshold);
  if (valEl) valEl.textContent = String(walkLiftThreshold);
}

function loadTrailWalkStepLengthFromStorage() {
  try {
    const raw = localStorage.getItem(WALK_STEP_LENGTH_STORAGE_KEY);
    if (raw != null) trailWalkStepLengthM = normalizeWalkStepLengthM(raw);
  } catch {
    /* ignore */
  }
  const slider = $('trailWalkStepLen');
  const valEl = $('trailWalkStepLenVal');
  if (slider) slider.value = String(trailWalkStepLengthM);
  if (valEl) valEl.textContent = trailWalkStepLengthM.toFixed(2);
}

function saveTrailWalkStepLengthToStorage(v) {
  try {
    localStorage.setItem(WALK_STEP_LENGTH_STORAGE_KEY, String(v));
  } catch {
    /* ignore */
  }
}

function saveWalkSensitivityToStorage(v) {
  try {
    localStorage.setItem(WALK_SENSITIVITY_STORAGE_KEY, String(v));
  } catch {
    /* ignore */
  }
}

function setWalkStatus(text) {
  const el = $('walkStatus');
  if (el) el.textContent = text;
}

function setWalkDetectState(text) {
  const el = $('walkDetectState');
  if (el) el.textContent = text;
}

function syncWalkCameraButtons() {
  const start = $('btnWalkCameraStart');
  const stop = $('btnWalkCameraStop');
  if (start) {
    start.disabled = walkCameraActive || walkCameraStarting;
    start.textContent = walkCameraActive ? '偵測中…' : walkCameraStarting ? '啟動中…' : '開啟攝影機';
  }
  if (stop) stop.disabled = !walkCameraActive && !walkCameraStarting;
}

function renderWalkStats(tMs) {
  const s = walkStepDetector.stats(tMs);
  const stepEl = $('walkStepCount');
  if (stepEl) stepEl.textContent = `${s.steps} 步`;
  const cadEl = $('walkCadence');
  if (cadEl) cadEl.textContent = String(Math.round(s.cadenceSpm));
  const spdEl = $('walkSpeed');
  if (spdEl) spdEl.textContent = s.speedKmh.toFixed(1);
  const faceEl = $('walkFacing');
  if (faceEl) faceEl.textContent = s.facing.label;
}

function walkPoseVisible(landmarks) {
  return walkFeetVisibleInFrame(landmarks, WALK_ANKLE_VIS_MIN);
}

function getWalkVideoCanvasForMode(mode) {
  if (mode === 'trail') {
    return { video: $('trailWalkVideo'), canvas: $('trailWalkCanvas') };
  }
  return { video: $('walkVideo'), canvas: $('walkCanvas') };
}

function walkLandmarkCanvasPoint(lm, video, canvas) {
  const vw = video.videoWidth || 1;
  const vh = video.videoHeight || 1;
  const cw = canvas.clientWidth || 1;
  const ch = canvas.clientHeight || 1;
  const scale = Math.min(cw / vw, ch / vh);
  const dispW = vw * scale;
  const dispH = vh * scale;
  const ox = (cw - dispW) / 2;
  const oy = (ch - dispH) / 2;
  return {
    x: ox + lm.x * dispW,
    y: oy + lm.y * dispH,
  };
}

function drawWalkPoseOverlay(landmarks, video, canvas, nowMs, flashOpts) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !landmarks?.length) return;
  const dpr = window.devicePixelRatio || 1;
  const cw = canvas.clientWidth;
  const ch = canvas.clientHeight;
  if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);

  const visMin = 0.25;
  const joint = (i) => {
    const lm = landmarks[i];
    if (!lm || (lm.visibility ?? 0) < visMin) return null;
    return walkLandmarkCanvasPoint(lm, video, canvas);
  };

  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
  for (const [a, b] of WALK_POSE_CONNECTIONS) {
    const pa = joint(a);
    const pb = joint(b);
    if (!pa || !pb) continue;
    ctx.beginPath();
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.stroke();
  }

  const flashSide = flashOpts?.flashSide;
  const flashUntil = flashOpts?.flashUntil ?? 0;
  const flash =
    flashSide != null
      ? flashUntil > nowMs
        ? flashSide
        : null
      : walkStepFlashUntil > nowMs
        ? walkStepFlashSide
        : null;
  const drawDot = (i, fill, radius) => {
    const p = joint(i);
    if (!p) return;
    let r = radius;
    if ((i === POSE_L_ANKLE || i === POSE_L_KNEE) && flash === 'L') r *= 1.65;
    if ((i === POSE_R_ANKLE || i === POSE_R_KNEE) && flash === 'R') r *= 1.65;
    ctx.beginPath();
    ctx.fillStyle = fill;
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  for (let i = 0; i < landmarks.length; i += 1) {
    drawDot(i, 'rgba(248, 250, 252, 0.85)', 4);
  }
  drawDot(POSE_L_ANKLE, '#4ade80', 7);
  drawDot(POSE_R_ANKLE, '#fb923c', 7);
  drawDot(POSE_L_KNEE, '#86efac', 5);
  drawDot(POSE_R_KNEE, '#fdba74', 5);
}

function clearWalkCanvas() {
  const canvas = $('walkCanvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function walkModelLoadTimeout(ms) {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error('模型載入逾時（120 秒）')), ms);
  });
}

function clearWalkModelLoadTicker() {
  if (walkModelLoadTicker) {
    clearInterval(walkModelLoadTicker);
    walkModelLoadTicker = 0;
  }
}

async function ensureWalkPoseLandmarker() {
  if (walkPoseLandmarker) return walkPoseLandmarker;
  if (walkPoseLoadPromise) return walkPoseLoadPromise;
  const loadStarted = performance.now();
  setWalkStatus('載入模型中…已等 0 秒');
  walkModelLoadTicker = window.setInterval(() => {
    const sec = Math.floor((performance.now() - loadStarted) / 1000);
    setWalkStatus(`載入模型中…已等 ${sec} 秒`);
  }, 1000);

  walkPoseLoadPromise = (async () => {
    try {
      const vision = await import(`${WALK_VISION_PKG}/vision_bundle.mjs`);
      const { FilesetResolver, PoseLandmarker } = vision;
      const fileset = await FilesetResolver.forVisionTasks(`${WALK_VISION_PKG}/wasm`);
      const shared = {
        runningMode: 'VIDEO',
        numPoses: 1,
        outputSegmentationMasks: false,
      };
      const tryCreate = async (delegate) =>
        PoseLandmarker.createFromOptions(fileset, {
          ...shared,
          baseOptions: {
            modelAssetPath: WALK_POSE_MODEL_URL,
            delegate,
          },
        });

      let landmarker;
      try {
        landmarker = await Promise.race([tryCreate('GPU'), walkModelLoadTimeout(WALK_MODEL_LOAD_TIMEOUT_MS)]);
      } catch {
        landmarker = await Promise.race([tryCreate('CPU'), walkModelLoadTimeout(WALK_MODEL_LOAD_TIMEOUT_MS)]);
      }
      walkPoseLandmarker = landmarker;
      return landmarker;
    } finally {
      clearWalkModelLoadTicker();
    }
  })();

  return walkPoseLoadPromise;
}

function cancelWalkDetectLoop() {
  if (walkDetectRaf) {
    cancelAnimationFrame(walkDetectRaf);
    walkDetectRaf = 0;
  }
}

function stopWalkMediaTracks() {
  if (walkMediaStream) {
    walkMediaStream.getTracks().forEach((t) => t.stop());
    walkMediaStream = null;
  }
  for (const id of ['walkVideo', 'trailWalkVideo']) {
    const video = $(id);
    if (video) video.srcObject = null;
  }
  clearWalkCanvas();
  clearTrailWalkCanvas();
}

function clearTrailWalkCanvas() {
  const canvas = $('trailWalkCanvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function stopWalkCameraCore() {
  cancelWalkDetectLoop();
  stopWalkMediaTracks();
  walkCameraActive = false;
  walkCameraStarting = false;
  walkCameraMode = null;
  walkLastVideoDetectMs = 0;
  clearWalkModelLoadTicker();
  $('trailWalkPreview')?.classList.add('hidden');
}

function stopWalkTestCamera(statusMsg) {
  if (walkCameraMode === 'trail') return;
  stopWalkCameraCore();
  syncWalkCameraButtons();
  {
    if (statusMsg) setWalkStatus(statusMsg);
    if (!statusMsg) {
      setWalkStatus('尚未開啟攝影機');
      setWalkDetectState('未開啟');
    } else if (statusMsg.includes('停止') || statusMsg.includes('關閉') || statusMsg.includes('離開')) {
      setWalkDetectState('已停止');
    }
  }
}

function setTrailWalkStatus(text) {
  const el = $('trailWalkStatus');
  if (el) el.textContent = text || '—';
}

function renderTrailWalkStats(tMs) {
  const s = trailWalkStepDetector.stats(tMs);
  const stepEl = $('trailWalkSteps');
  if (stepEl) stepEl.textContent = String(s.steps);
  const cadEl = $('trailWalkCadence');
  if (cadEl) cadEl.textContent = String(Math.round(s.cadenceSpm));
  const spd = walkEstimateSpeedKmh(s.cadenceSpm, trailWalkStepLengthM);
  const spdEl = $('trailWalkSpeed');
  if (spdEl) spdEl.textContent = spd.toFixed(1);
  const distEl = $('trailWalkDist');
  if (distEl) distEl.textContent = String(Math.round(trailWalkSessionDistM));
}

function resetTrailWalkSessionStats() {
  trailWalkStepDetector.reset();
  trailWalkBadFacingSinceMs = null;
  trailWalkSessionDistM = 0;
  trailWalkStepFlashSide = null;
  trailWalkStepFlashUntil = 0;
  renderTrailWalkStats(Date.now());
}

function stopTrailHomeWalk(reason) {
  if (!trailHomeWalkActive && walkCameraMode !== 'trail') return;
  const had = trailHomeWalkActive;
  trailHomeWalkActive = false;
  if (walkCameraMode === 'trail') {
    stopWalkCameraCore();
  }
  resetTrailWalkSessionStats();
  setTrailWalkStatus('—');
  syncTrailModeChrome();
  if (had && trailStreetActive && trailPhotoList.length) {
    setTrailStreetStatus(trailStatusPhotoLine());
  }
  if (reason && had) setStatus('routeStatus', reason);
}

function onTrailWalkStepLengthChange() {
  const slider = $('trailWalkStepLen');
  if (!slider) return;
  const n = normalizeWalkStepLengthM(slider.value);
  trailWalkStepLengthM = n;
  slider.value = String(n);
  saveTrailWalkStepLengthToStorage(n);
  const valEl = $('trailWalkStepLenVal');
  if (valEl) valEl.textContent = n.toFixed(2);
  renderTrailWalkStats(Date.now());
}

async function startTrailWalkCamera() {
  if (walkCameraActive || walkCameraStarting) return;
  const { video } = getWalkVideoCanvasForMode('trail');
  if (!video) return;
  walkCameraStarting = true;
  walkCameraMode = 'trail';
  setTrailWalkStatus('正在請求攝影機權限…');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
    });
    walkMediaStream = stream;
    video.srcObject = stream;
    await video.play();
    $('trailWalkPreview')?.classList.remove('hidden');

    setTrailWalkStatus('載入姿勢模型…');
    await ensureWalkPoseLandmarker();

    walkCameraActive = true;
    walkCameraStarting = false;
    walkLastVideoDetectMs = 0;
    setTrailWalkStatus('踏步即可推進路線；停下則暫停推進');
    cancelWalkDetectLoop();
    walkDetectRaf = requestAnimationFrame(walkDetectLoop);
  } catch (err) {
    stopWalkCameraCore();
    trailHomeWalkActive = false;
    syncTrailModeChrome();
    if (!walkPoseLandmarker) walkPoseLoadPromise = null;
    const msg = err instanceof Error ? err.message : String(err);
    setTrailWalkStatus(`攝影機失敗：${msg}`);
    setStatus('routeStatus', '在家走路需要相機權限，請允許後再試。');
  }
}

async function toggleTrailHomeWalk() {
  if (!routeActive || routeMode !== 'trail' || !trailStreetActive) return;
  if (trailHomeWalkActive) {
    stopTrailHomeWalk('已關閉在家走路，路線維持暫停（可手動前進或再開自動）。');
    return;
  }
  if (walkCameraActive && walkCameraMode === 'test') {
    stopWalkTestCamera('已切換至步道在家走路，測試攝影機已停止');
  }
  routePlaying = false;
  updateRoutePlayPauseUi();
  clearTrailPhotoDwellTimer();
  if (trailPhotoList.length) setTrailStreetStatus(trailStatusPhotoLine());

  trailHomeWalkActive = true;
  resetTrailWalkSessionStats();
  syncTrailModeChrome();
  await startTrailWalkCamera();
}

function onTrailHomeWalkFrame(landmarks, video, canvas, nowMs) {
  const feetOk = walkPoseVisible(landmarks);
  const facing = classifyBodyFacing(landmarks);
  const gate = evaluateWalkTrailAdvanceGate({
    facingLabel: facing.label,
    feetVisible: feetOk,
    badFacingSinceMs: trailWalkBadFacingSinceMs,
    nowMs,
  });
  trailWalkBadFacingSinceMs = gate.badFacingSinceMs;

  let detectLabel = feetOk ? '偵測中' : '請全身入鏡（看得到雙腳）';
  if (gate.statusHint) detectLabel = gate.statusHint;
  else if (feetOk && gate.advanceAllowed) detectLabel = '偵測中・步伐推進路線';

  if (!feetOk) {
    drawWalkPoseOverlay(landmarks, video, canvas, nowMs, {
      flashSide: null,
      flashUntil: 0,
    });
    renderTrailWalkStats(nowMs);
    setTrailWalkStatus(detectLabel);
    return;
  }

  const evt = trailWalkStepDetector.pushFrame({ tMs: nowMs, landmarks });
  if (evt && gate.advanceAllowed) {
    trailWalkStepFlashSide = evt.side;
    trailWalkStepFlashUntil = nowMs + 320;
    const before = routeDoneM;
    advanceRouteDistance(trailWalkStepLengthM);
    trailWalkSessionDistM += Math.max(0, routeDoneM - before);
  } else if (evt && !gate.advanceAllowed) {
    trailWalkStepFlashSide = evt.side;
    trailWalkStepFlashUntil = nowMs + 320;
  }

  drawWalkPoseOverlay(landmarks, video, canvas, nowMs, {
    flashSide: trailWalkStepFlashUntil > nowMs ? trailWalkStepFlashSide : null,
    flashUntil: trailWalkStepFlashUntil,
  });
  renderTrailWalkStats(nowMs);
  setTrailWalkStatus(detectLabel);
}

function walkDetectLoop() {
  if (!walkCameraActive) return;
  const mode = walkCameraMode ?? 'test';
  const { video, canvas } = getWalkVideoCanvasForMode(mode);
  if (!video || !canvas || !walkPoseLandmarker) {
    walkDetectRaf = requestAnimationFrame(walkDetectLoop);
    return;
  }
  if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
    let ts = performance.now();
    if (ts <= walkLastVideoDetectMs) ts = walkLastVideoDetectMs + 1;
    walkLastVideoDetectMs = ts;
    const result = walkPoseLandmarker.detectForVideo(video, ts);
    const landmarks = result.landmarks?.[0];
    const nowMs = Date.now();

    if (mode === 'trail') {
      onTrailHomeWalkFrame(landmarks, video, canvas, nowMs);
    } else if (!walkPoseVisible(landmarks)) {
      setWalkDetectState('請全身入鏡（看得到雙腳）');
      drawWalkPoseOverlay(landmarks, video, canvas, nowMs);
      renderWalkStats(nowMs);
    } else {
      setWalkDetectState('偵測中');
      const evt = walkStepDetector.pushFrame({ tMs: nowMs, landmarks });
      if (evt) {
        walkStepFlashSide = evt.side;
        walkStepFlashUntil = nowMs + 320;
      }
      drawWalkPoseOverlay(landmarks, video, canvas, nowMs);
      renderWalkStats(nowMs);
    }
  }
  walkDetectRaf = requestAnimationFrame(walkDetectLoop);
}

async function startWalkTestCamera() {
  if (walkCameraActive || walkCameraStarting) return;
  if (trailHomeWalkActive) {
    stopTrailHomeWalk('已開啟走路測試，步道在家走路已關閉');
  }
  const video = $('walkVideo');
  if (!video) return;
  walkCameraStarting = true;
  walkCameraMode = 'test';
  syncWalkCameraButtons();
  setWalkStatus('正在請求攝影機權限…');
  setWalkDetectState('啟動中');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
    });
    walkMediaStream = stream;
    video.srcObject = stream;
    await video.play();

    setWalkStatus('載入姿勢模型…');
    await ensureWalkPoseLandmarker();

    walkCameraActive = true;
    walkCameraStarting = false;
    walkLastVideoDetectMs = 0;
    syncWalkCameraButtons();
    setWalkStatus('偵測中：請全身入鏡並原地踏步');
    setWalkDetectState('偵測中');
    cancelWalkDetectLoop();
    walkDetectRaf = requestAnimationFrame(walkDetectLoop);
  } catch (err) {
    stopWalkMediaTracks();
    walkCameraActive = false;
    walkCameraStarting = false;
    if (!walkPoseLandmarker) walkPoseLoadPromise = null;
    syncWalkCameraButtons();
    const msg = err instanceof Error ? err.message : String(err);
    let hint = '請檢查瀏覽器權限後再按「開啟攝影機」。';
    if (/permission|denied|NotAllowed/i.test(msg)) {
      hint = '權限被拒絕：請到瀏覽器設定允許相機，再按「開啟攝影機」。';
    } else if (/逾時|timeout/i.test(msg)) {
      hint = '網路或模型載入逾時：請確認可連線後再試。';
    }
    setWalkStatus(`失敗：${msg}。${hint}`);
    setWalkDetectState('失敗');
  }
}

function onWalkReset() {
  walkStepDetector.reset();
  walkStepFlashSide = null;
  walkStepFlashUntil = 0;
  renderWalkStats(Date.now());
  if (!walkCameraActive) {
    setWalkDetectState('未開啟');
  }
}

function onWalkSensitivityChange() {
  const slider = $('walkSensitivity');
  if (!slider) return;
  const n = Number(slider.value);
  if (!Number.isFinite(n)) return;
  walkLiftThreshold = n;
  walkStepDetector.setLiftThreshold(n);
  trailWalkStepDetector.setLiftThreshold(n);
  saveWalkSensitivityToStorage(n);
  const valEl = $('walkSensitivityVal');
  if (valEl) valEl.textContent = String(n);
}

function toggleWalkTestPanel(forceOpen) {
  const panel = $('walkTestPanel');
  if (!panel) return;
  const willOpen = typeof forceOpen === 'boolean' ? forceOpen : panel.classList.contains('hidden');
  if (!willOpen) {
    panel.classList.add('hidden');
    stopWalkTestCamera('已關閉面板，攝影機已停止');
    return;
  }
  panel.classList.remove('hidden');
  setWalkDetectState('未開啟');
  setWalkStatus('尚未開啟攝影機');
  syncWalkCameraButtons();
  if (!document.body.classList.contains('fs-map')) {
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function getCurrentTrailRecordDraft() {
  return {
    start: $('routeStart')?.value ?? '',
    end: $('routeEnd')?.value ?? '',
    startCurrent: $('routeStartCurrent')?.checked ?? false,
    profile: $('routeProfile')?.value ?? 'foot',
    name: $('trailRecordName')?.value ?? '',
  };
}

function fillRouteFormFromRecord(record) {
  $('routePanel')?.classList.remove('hidden');
  const startEl = $('routeStart');
  const endEl = $('routeEnd');
  const curEl = $('routeStartCurrent');
  const profileEl = $('routeProfile');
  if (startEl) startEl.value = record.startCurrent ? '' : record.start || '';
  if (endEl) endEl.value = record.end || '';
  if (curEl) curEl.checked = Boolean(record.startCurrent);
  if (profileEl) profileEl.value = record.profile || 'foot';
  syncRouteStartField();
  syncRouteProfileUi();
}

function scrollRoutePanelIntoView() {
  if (document.body.classList.contains('fs-map')) return;
  $('routePanel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function applyTrailRecord(record, startRoute = false) {
  if (!record) return;
  fillRouteFormFromRecord(record);
  scrollRoutePanelIntoView();
  const title = record.name || autoTrailRecordName(record);
  setStatus('routeStatus', startRoute ? `正在依紀錄「${title}」規劃路線…` : `已填入紀錄：${title}`);
  if (startRoute) void onRoutePlan();
}

function onTrailRecordSave() {
  const draft = getCurrentTrailRecordDraft();
  const v = validateTrailRecordDraft(draft);
  if (!v.ok) {
    setStatus('trailRecordStatus', v.message);
    return;
  }
  const nameInput = (draft.name || '').trim();
  const entry = {
    ...draft,
    name: nameInput || autoTrailRecordName(draft),
    savedAt: Date.now(),
  };
  trailRecordsCache = upsertTrailRecord(trailRecordsCache, entry);
  saveTrailRecordsToStorage();
  renderTrailRecordList();
  setStatus('trailRecordStatus', `已儲存：${entry.name}`);
}

function renderTrailRecordList() {
  const list = $('trailRecordList');
  const empty = $('trailRecordEmpty');
  if (!list) return;
  list.replaceChildren();
  if (!trailRecordsCache.length) return;
  trailRecordsCache.forEach((record, index) => {
    const li = document.createElement('li');
    li.className = 'record-item';
    const mode = routeProfileModeLabel(record.profile);
    const startLabel = record.startCurrent ? '目前位置' : record.start || '（起點）';
    const meta = `${startLabel} → ${record.end} · ${mode}`;
    const title = record.name || autoTrailRecordName(record);

    const mainBtn = document.createElement('button');
    mainBtn.type = 'button';
    mainBtn.className = 'record-item-main';
    mainBtn.innerHTML = `<p class="record-item-title">${htmlEscape(title)}</p><p class="record-item-meta">${htmlEscape(meta)}</p>`;
    mainBtn.addEventListener('click', () => applyTrailRecord(record, false));

    const actions = document.createElement('div');
    actions.className = 'record-item-actions';

    const fillBtn = document.createElement('button');
    fillBtn.type = 'button';
    fillBtn.className = 'btn';
    fillBtn.textContent = '填入';
    fillBtn.addEventListener('click', () => applyTrailRecord(record, false));

    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'btn primary';
    startBtn.textContent = '▶ 直接開始';
    startBtn.addEventListener('click', () => applyTrailRecord(record, true));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn ghost btn-record-delete';
    delBtn.textContent = '刪除';
    delBtn.addEventListener('click', () => {
      trailRecordsCache = removeTrailRecordAt(trailRecordsCache, index);
      saveTrailRecordsToStorage();
      renderTrailRecordList();
      setStatus('trailRecordStatus', '已刪除紀錄。');
    });

    actions.appendChild(fillBtn);
    actions.appendChild(startBtn);
    actions.appendChild(delBtn);
    li.appendChild(mainBtn);
    li.appendChild(actions);
    list.appendChild(li);
  });
}

/**
 * @param {Object} record
 * @returns {Object|null}
 */
function camFromStoredRecord(record) {
  const norm = normalizeCameraRecordEntry(record);
  if (!norm) return null;
  if (trafficCamData?.cameras?.length && norm.id) {
    const found = trafficCamData.cameras.find((c) => c.id === norm.id);
    if (found) {
      return {
        ...found,
        stream: found.stream || norm.stream,
        snapshot: found.snapshot || norm.snapshot,
        source: found.source || norm.source,
      };
    }
  }
  return norm;
}

async function ensureTrafficCamsEnabledForRecord() {
  if (!trafficCamOn) {
    await enableTrafficCams();
    return Boolean(trafficCamOn && trafficCamData);
  }
  if (!trafficCamData) return loadTrafficCamDataIfNeeded();
  return true;
}

async function openCameraRecord(record) {
  setStatus('cameraRecordStatus', '開啟紀錄中…');
  const ok = await ensureTrafficCamsEnabledForRecord();
  if (!ok) {
    setStatus('cameraRecordStatus', '無法載入路況鏡頭，請稍後再試。');
    return;
  }
  const cam = camFromStoredRecord(record);
  if (!cam) {
    setStatus('cameraRecordStatus', '紀錄資料不完整，無法開啟。');
    return;
  }
  flyToTrafficCam(cam);
  setStatus('cameraRecordStatus', `已開啟：${record.name || trafficCamShortLabel(cam)}`);
}

function saveCameraRecordFromCam(cam) {
  if (!cam) {
    setStatus('cameraRecordStatus', '請先選擇或開啟一支路況鏡頭。');
    return;
  }
  loadCameraRecordsFromStorage();
  const entry = normalizeCameraRecordEntry({
    id: cam.id,
    road: cam.road,
    mile: cam.mile,
    desc: cam.desc,
    lat: cam.lat,
    lon: cam.lon,
    stream: cam.stream,
    snapshot: cam.snapshot,
    source: cam.source,
    name: cam.desc || trafficCamShortLabel(cam),
  });
  if (!entry) {
    setStatus('cameraRecordStatus', '無法記錄：缺少座標或影像網址。');
    return;
  }
  cameraRecordsCache = upsertCameraRecord(cameraRecordsCache, entry);
  saveCameraRecordsToStorage();
  setStatus('cameraRecordStatus', `已記錄：${entry.name}`);
  if (!$('cameraRecordsPanel')?.classList.contains('hidden')) renderCameraRecordList();
}

function renderCameraRecordList() {
  const list = $('cameraRecordList');
  const empty = $('cameraRecordEmpty');
  if (!list) return;
  list.replaceChildren();
  if (!cameraRecordsCache.length) return;
  cameraRecordsCache.forEach((record, index) => {
    const li = document.createElement('li');
    li.className = 'record-item';
    const title = record.name || formatCameraRecordCoordsLine(record);
    const meta = formatCameraRecordCoordsLine(record);

    const mainBtn = document.createElement('button');
    mainBtn.type = 'button';
    mainBtn.className = 'record-item-main';
    mainBtn.innerHTML = `<p class="record-item-title">${htmlEscape(title)}</p><p class="record-item-meta">${htmlEscape(meta)}</p>`;
    mainBtn.addEventListener('click', () => {
      void openCameraRecord(record);
    });

    const actions = document.createElement('div');
    actions.className = 'record-item-actions';

    const viewBtn = document.createElement('button');
    viewBtn.type = 'button';
    viewBtn.className = 'btn primary';
    viewBtn.textContent = '查看';
    viewBtn.addEventListener('click', () => {
      void openCameraRecord(record);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn ghost btn-record-delete';
    delBtn.textContent = '刪除';
    delBtn.addEventListener('click', () => {
      cameraRecordsCache = removeCameraRecordAt(cameraRecordsCache, index);
      saveCameraRecordsToStorage();
      renderCameraRecordList();
      setStatus('cameraRecordStatus', '已刪除紀錄。');
    });

    actions.appendChild(viewBtn);
    actions.appendChild(delBtn);
    li.appendChild(mainBtn);
    li.appendChild(actions);
    list.appendChild(li);
  });
}

function syncRouteProfileUi() {
  const sel = $('routeProfile');
  const start = $('routeStart');
  const end = $('routeEnd');
  const hint = $('routeHint');
  const planBtn = $('routePlan');
  if (!sel) return;
  const profile = sel.value;
  if (planBtn) {
    planBtn.textContent = profile === 'trail' ? '🥾 開始步道行走' : '規劃路線';
  }
  if (profile === 'trail') {
    if (end) end.placeholder = '步道名稱或終點（如 象山步道、陽明山擎天崗）';
    if (start && !($('routeStartCurrent')?.checked)) {
      start.placeholder = '步道起點：地址/地標，留空用目前位置';
    }
    if (hint) {
      hint.textContent =
        '輸入步道名稱或起訖點，規劃後自動行走，下方街景照會沿路線進度向前更換。';
    }
    if (!routeActive) {
      setStatus('routeStatus', '🥾 步道模式：規劃後自動行走，街景照沿路線進度向前。');
    }
  } else if (profile === 'flight') {
    if (end) {
      end.placeholder = '終點：機場或城市（如 東京、Paris、桃園機場）';
    }
    if (start && !($('routeStartCurrent')?.checked)) {
      start.placeholder = '起點：機場／城市，留空用目前位置';
    }
    if (hint) hint.textContent = '飛機：輸入機場或城市，如桃園機場 → 東京';
    if (!routeActive) {
      setStatus('routeStatus', '✈ 飛機模式：輸入機場或城市，規劃大圓航線（跨國）。');
    }
  } else {
    if (end) end.placeholder = '終點：地址/地標';
    if (start && !($('routeStartCurrent')?.checked)) {
      start.placeholder = '起點：地址/地標，或留空用目前位置';
    }
    if (hint) hint.textContent = '步行或開車：輸入起訖點後按規劃路線。';
    const st = $('routeStatus')?.textContent || '';
    if (!routeActive && (st.includes('飛機模式') || st.includes('步道模式'))) {
      setStatus('routeStatus', '');
    }
  }
}

async function onRoutePlan() {
  if (routePlanning) return;
  const endQ = $('routeEnd')?.value.trim();
  if (!endQ) {
    setStatus('routeStatus', '請輸入終點地址或地標。');
    return;
  }
  const profileRaw = $('routeProfile')?.value ?? 'foot';
  const isTrailPlan = profileRaw === 'trail';
  const profile =
    profileRaw === 'driving'
      ? 'driving'
      : profileRaw === 'flight'
        ? 'flight'
        : profileRaw === 'trail'
          ? 'trail'
          : 'foot';
  const planBtn = $('routePlan');
  routePlanning = true;
  if (planBtn) planBtn.disabled = true;
  setStatus('routeStatus', isTrailPlan ? '🥾 步道規劃中…' : '規劃中…');

  const reportGeocodeAttempt = (which) => (label) => {
    setStatus('routeStatus', `${which}搜尋中：${label}…`);
  };

  try {
    let startPt;
    const startRaw = $('routeStart')?.value ?? '';
    const useCur = routeStartUsesCurrentLocation($('routeStartCurrent')?.checked ?? false, startRaw);
    if (useCur) {
      startPt = { lat: playerLat, lng: playerLng, label: '目前位置' };
    } else {
      const startQ = startRaw.trim();
      startPt = await geocodeRoutePoint(startQ, '起點：', reportGeocodeAttempt('起點'));
    }
    const endPt = await geocodeRoutePoint(
      endQ,
      isTrailPlan ? '步道終點：' : '終點：',
      reportGeocodeAttempt(isTrailPlan ? '步道終點' : '終點'),
    );
    const geocodeNote = routeGeocodeMatchNote(startPt, endPt, useCur);
    const routeEndpointsLabel = `${shortRouteGeocodeLabel(startPt.label, '起點')} → ${shortRouteGeocodeLabel(endPt.label, '終點')}`;

    if (profile === 'flight') {
      const coords = greatCircleCoords(startPt, endPt);
      const cum = routeCumulativeDistances(coords);
      const totalM = cum[cum.length - 1] || 0;
      const nearNote = totalM < 10_000 ? '（距離較近，也可改步行/開車）' : '';
      routeCoords = coords;
      routeCumDist = cum;
      routeTotalM = totalM;
      routeDoneM = 0;
      routePlaying = false;
      routeHoldDir = 0;
      routeMode = 'flight';
      routeActive = true;
      markerUsesPlane = false;
      drawRouteOnMaps();
      setPlayerAtRouteDistance(0);
      finalizeRoutePlanAtStart(startPt, endPt);
      syncRouteModeUi();
      const distKm =
        routeTotalM >= 1000 ? `${(routeTotalM / 1000).toFixed(1)} 公里` : `${Math.round(routeTotalM)} 公尺`;
      setStatus(
        'routeStatus',
        `飛行路線就緒：${routeEndpointsLabel}（約 ${distKm}）${nearNote}。${geocodeNote}按 ▶ 起飛，自動/手動都沿航線飛；1倍約 900 km/h，100倍約 90,000 km/h。`,
      );
      updateHudSpeed(0);
      return;
    }

    if (profile === 'trail') {
      const osrmProfiles = trailProfileFallbackOrder();
      const { parsed, lastJson, lastOk, modeLabel, profileUsed } = await fetchOsrmRouteWithProfiles(
        osrmProfiles,
        startPt,
        endPt,
      );
      if (!parsed) {
        setStatus('routeStatus', osrmErrorMessage(lastJson, lastOk, { isTrail: true }));
        return;
      }
      const fallbackNote =
        profileUsed === 'driving' ? '（步行路網失敗，已用開車路線備援）' : '（步行路網）';
      routeCoords = parsed.coords;
      routeCumDist = routeCumulativeDistances(routeCoords);
      routeTotalM = routeCumDist[routeCumDist.length - 1] || parsed.distanceM;
      routeDoneM = 0;
      routeHoldDir = 0;
      routeMode = 'trail';
      routeActive = true;
      routePlaying = true;
      markerUsesPlane = false;
      drawRouteOnMaps();
      setPlayerAtRouteDistance(0);
      finalizeRoutePlanAtStart(startPt, endPt);
      syncRouteModeUi();
      $('routePanel')?.classList.add('hidden');
      enableTrailStreetUi();
      await enterMapFullscreenMode();
      onManualHighSpeedGeocodeState();
      isWalking = true;
      updateHudSpeed(routeHudSpeedKmh());
      updateRoutePlayPauseUi();
      const distKm =
        routeTotalM >= 1000 ? `${(routeTotalM / 1000).toFixed(1)} 公里` : `${Math.round(routeTotalM)} 公尺`;
      setStatus(
        'routeStatus',
        `步道就緒：${routeEndpointsLabel}（${modeLabel}${fallbackNote}，約 ${distKm}）。${geocodeNote}已自動開始行走，全螢幕街景＋右下角路線地圖。`,
      );
      return;
    }

    const url = osrmRouteUrl(profile, startPt, endPt);
    if (!url.startsWith(OSRM_ROUTE_BASE)) {
      throw new Error('路線規劃失敗：內部 URL 錯誤。');
    }
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    let json = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }
    const parsed = parseOsrmRoute(json);
    if (!parsed) {
      setStatus('routeStatus', osrmErrorMessage(json, res.ok));
      return;
    }

    routeCoords = parsed.coords;
    routeCumDist = routeCumulativeDistances(routeCoords);
    routeTotalM = routeCumDist[routeCumDist.length - 1] || parsed.distanceM;
    routeDoneM = 0;
    routePlaying = false;
    routeHoldDir = 0;
    routeMode = 'road';
    routeActive = true;
    markerUsesPlane = false;
    drawRouteOnMaps();
    setPlayerAtRouteDistance(0);
    finalizeRoutePlanAtStart(startPt, endPt);
    syncRouteModeUi();
    const distKm =
      routeTotalM >= 1000 ? `${(routeTotalM / 1000).toFixed(1)} 公里` : `${Math.round(routeTotalM)} 公尺`;
    const modeLabel = profile === 'driving' ? '開車' : '步行';
    setStatus(
      'routeStatus',
      `路線就緒：${routeEndpointsLabel}（${modeLabel}，約 ${distKm}）。${geocodeNote}按「▶ 自動前進」或方向鍵沿路線走；結束請按「結束路線」。`,
    );
    updateHudSpeed(0);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '路線規劃失敗，請檢查網路後再試。';
    setStatus('routeStatus', msg);
  } finally {
    routePlanning = false;
    if (planBtn) planBtn.disabled = false;
  }
}

function bindRouteHoldButton(id, dir) {
  const btn = $(id);
  if (!btn) return;
  const stop = () => {
    routeHoldDir = 0;
    btn.classList.remove('pressed');
    if (!routePlaying && !movementRouteDirectionFromKeys(keysDown)) {
      isWalking = false;
      if (!gpsMode) updateHudSpeed(0);
    }
  };
  const down = (e) => {
    if (!routeActive) return;
    e.preventDefault();
    onManualControl();
    try {
      btn.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    routeHoldDir = dir;
    btn.classList.add('pressed');
    advanceRouteDistance(routeTapStepM(routeMode, moveSpeedMultiplier, trailKmh) * dir);
  };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointercancel', stop);
  btn.addEventListener('lostpointercapture', stop);
}

function toggle3dView() {
  view3d = !view3d;
  const view = $('viewMap');
  const mapEl = $('map');
  const map3dEl = $('map3d');
  const btn = $('btnToggle3d');
  if (view3d) {
    initMap3d();
    view?.classList.add('view-3d');
    mapEl?.setAttribute('aria-hidden', 'true');
    map3dEl?.setAttribute('aria-hidden', 'false');
    if (btn) btn.textContent = '2D 地圖';
    burstMapResize();
  } else {
    view?.classList.remove('view-3d');
    mapEl?.setAttribute('aria-hidden', 'false');
    map3dEl?.setAttribute('aria-hidden', 'true');
    if (btn) btn.textContent = '3D 地圖';
    setTimeout(() => map?.invalidateSize(), 120);
    if (trafficCamOn) scheduleTrafficCamLeafletLayoutRefresh();
  }
  if (trafficCamOn) syncTrafficCamMarkersForViewMode();
  if (routeActive) ensureRouteLayer3d();
  syncFullscreenButtonLabel();
}

function routeHudSpeedKmh() {
  if (routeMode === 'flight') return flightSpeedKmh(moveSpeedMultiplier);
  if (routeMode === 'trail') return trailSpeedKmh(trailKmh);
  return manualSpeedKmh(moveSpeedMultiplier);
}

function plane2dIconHtml(rotDeg, altFactor) {
  const scale = 1 + 0.6 * altFactor;
  const shadowY = 4 + altFactor * 10;
  return `<div class="plane-marker" style="--plane-rot:${rotDeg}deg;--plane-scale:${scale};--plane-shadow-y:${shadowY}px"><div class="plane-shadow"></div>${planeMarkerInnerSvg()}</div>`;
}

function updatePlayerMarker() {
  if (!playerMarker) return;
  playerMarker.setLatLng([displayLat, displayLng]);
  const wantPlane = shouldUsePlaneMarker();
  if (wantPlane) {
    const progress = routeTotalM > 0 ? routeDoneM / routeTotalM : 0;
    const alt = flightAltitudeFactor(progress);
    const rot = routeBearingAtDistance(routeDoneM);
    const rotBucket = Math.round(rot);
    const altBucket = Math.round(alt * 10);
    const needIcon =
      !markerUsesPlane ||
      rotBucket !== markerPlaneRotBucket ||
      altBucket !== markerPlaneAltBucket;
    if (needIcon) {
      markerUsesPlane = true;
      markerPlaneRotBucket = rotBucket;
      markerPlaneAltBucket = altBucket;
      playerMarker.setIcon(
        L.divIcon({
          className: 'plane-marker-wrap',
          html: plane2dIconHtml(rot, alt),
          iconSize: [48, 48],
          iconAnchor: [24, 24],
        }),
      );
    }
  } else if (
    wantPlane !== markerUsesPlane ||
    isWalking !== markerIconWalking ||
    facingLeft !== markerIconFacingLeft
  ) {
    markerUsesPlane = false;
    markerPlaneRotBucket = -1;
    markerPlaneAltBucket = -1;
    markerIconWalking = isWalking;
    markerIconFacingLeft = facingLeft;
    playerMarker.setIcon(
      L.divIcon({
        className: 'avatar-marker',
        html: playerIconHtml(),
        iconSize: [48, 64],
        iconAnchor: [24, 56],
      }),
    );
  }
  radiusCircle?.setLatLng([displayLat, displayLng]);
  updatePlayerMarker3d();
}

function applyTapStep() {
  if (gpsMode) return;
  if (routeActive) {
    const dir = movementRouteDirectionFromKeys(keysDown);
    if (!dir) return;
    advanceRouteDistance(routeTapStepM(routeMode, moveSpeedMultiplier, trailKmh) * dir);
    return;
  }
  const vec = movementVectorFromKeys(keysDown);
  if (!vec) return;
  const next = stepPosition(playerLat, playerLng, vec, TAP_STEP_M * moveSpeedMultiplier);
  playerLat = next.lat;
  playerLng = next.lng;
  displayLat = playerLat;
  displayLng = playerLng;
  isWalking = true;
  if (vec.nx < 0) facingLeft = true;
  if (vec.nx > 0) facingLeft = false;
  updatePlayerMarker();
  map?.panTo([displayLat, displayLng], { animate: false });
  followMap3d(false);
  checkMaybeRespawnByDistance();
  renderNearbyList();
  lastNearbyListRender = performance.now();
  showTapStepSpeedBrief();
  onPlayerPositionChangedForStreet();
  onPlayerPositionChangedForGeocode();
}

function clearMovementInput() {
  keysDown.clear();
  document.querySelectorAll('.dpad-btn.pressed').forEach((btn) => btn.classList.remove('pressed'));
}

function hashSeed(lat, lng) {
  const gLat = Math.floor(lat * 200);
  const gLng = Math.floor(lng * 200);
  return (gLat * 73856093) ^ (gLng * 19349663);
}

function respawnNearby(forceNewSeed = false) {
  if (forceNewSeed) spawnSeed = hashSeed(playerLat, playerLng) ^ Date.now();
  const rng = createRng(spawnSeed >>> 0);
  for (let i = 0; i < 20; i += 1) rng();
  const offsets = spawnOffsets(SPAWN_COUNT, rng, playerLat);
  nearbySpawns = offsets.map((o, idx) => {
    const pick = MONSTERS[Math.floor(rng() * MONSTERS.length)];
    return {
      instanceId: `${spawnSeed}-${idx}`,
      monsterId: pick.id,
      lat: playerLat + o.dLat,
      lng: playerLng + o.dLon,
    };
  });
  renderMonsterMarkers();
  renderNearbyList();
  lastRespawnCenterLat = playerLat;
  lastRespawnCenterLng = playerLng;
}

function renderMonsterMarkers() {
  if (!monsterLayer) return;
  monsterLayer.clearLayers();
  nearbySpawns.forEach((s) => {
    const m = getMonsterById(s.monsterId);
    if (!m) return;
    const icon = L.divIcon({
      className: 'monster-pin',
      html: m.emoji,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
    const marker = L.marker([s.lat, s.lng], { icon });
    marker.on('click', () => tryOpenCatch(s));
    monsterLayer.addLayer(marker);
  });
  renderMonsterMarkers3d();
}

function spawnDistanceStatus(s) {
  const d = haversineMeters(playerLat, playerLng, s.lat, s.lng);
  const dir = bearingLabel(playerLat, playerLng, s.lat, s.lng);
  return { d, dir };
}

function renderNearbyList() {
  const list = $('nearbyList');
  if (!list) return;
  list.innerHTML = '';
  nearbySpawns.forEach((s) => {
    const mon = getMonsterById(s.monsterId);
    if (!mon) return;
    const { d, dir } = spawnDistanceStatus(s);
    const li = document.createElement('li');
    li.innerHTML = `<span>${mon.emoji} ${mon.name} · ${Math.round(d)} 公尺 · ${dir}</span>`;
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.type = 'button';
    btn.textContent = '捕捉';
    btn.addEventListener('click', () => tryOpenCatch(s));
    li.appendChild(btn);
    list.appendChild(li);
  });
  setStatus('nearbyStatus', nearbySpawns.length ? `共 ${nearbySpawns.length} 隻在附近` : '');
}

function tryOpenCatch(spawn) {
  const mon = getMonsterById(spawn.monsterId);
  if (!mon) return;
  const d = haversineMeters(playerLat, playerLng, spawn.lat, spawn.lng);
  if (d > CATCH_RADIUS_M) {
    const lack = Math.ceil(d - CATCH_RADIUS_M);
    setStatus('nearbyStatus', `太遠了！還差約 ${lack} 公尺才能捕捉。`);
    return;
  }
  activeCatch = spawn;
  openCatchUi(mon, d);
  navTo('catch');
}

function openCatchUi(mon, d) {
  $('catchEmoji').textContent = mon.emoji;
  $('catchName').textContent = mon.name;
  $('catchRarity').textContent = `稀有度：${mon.rarity}`;
  $('catchDistHint').textContent = d <= CATCH_RADIUS_M ? `距離約 ${Math.round(d)} 公尺，可以開戰！` : '';
  updateBallCounts();
  setStatus('catchStatus', '');
  const periodByRarity = { 普通: 2.4, 稀有: 2.0, 史詩: 1.65, 傳說: 1.35 };
  ringPeriodSec = periodByRarity[mon.rarity] || 2.2;
  ringAnimStart = performance.now();
  const ring = $('timingRing');
  ring?.style.setProperty('animation', 'none');
  void ring?.offsetWidth;
  ring?.style.setProperty('animation', `ring-shrink ${ringPeriodSec}s ease-in-out infinite`);
}

function updateBallCounts() {
  $('countNormal').textContent = `×${gameState.balls.normal}`;
  $('countGreat').textContent = `×${gameState.balls.great}`;
}

function timingQualityNow() {
  const t = (performance.now() - ringAnimStart) / 1000;
  const phase = t % ringPeriodSec;
  const targetCenter = ringPeriodSec * 0.45;
  const diff = Math.abs(phase - targetCenter);
  return Math.max(0, 1 - diff / (ringPeriodSec * 0.25));
}

function doThrow() {
  if (!activeCatch) return;
  const mon = getMonsterById(activeCatch.monsterId);
  if (!mon) return;
  const ballKey = selectedBall === '高級球' ? 'great' : 'normal';
  if (gameState.balls[ballKey] <= 0) {
    setStatus('catchStatus', '這種球用完了，請按「補給」或改用另一種球。');
    return;
  }
  gameState.balls[ballKey] -= 1;
  updateBallCounts();
  saveGame();

  const q = timingQualityNow();
  const chance = catchChance(mon.rarity, selectedBall, q);
  const success = Math.random() < chance;
  if (!success) {
    setStatus('catchStatus', `沒丟中…（時機 ${Math.round(q * 100)}%，成功率約 ${Math.round(chance * 100)}%）再試一次！`);
    return;
  }

  const prev = gameState.caught[mon.id] || 0;
  const prevStage = evolutionStage(mon, prev);
  gameState.caught[mon.id] = prev + 1;
  gameState.discovered[mon.id] = true;
  const newStage = evolutionStage(mon, gameState.caught[mon.id]);
  saveGame();

  nearbySpawns = nearbySpawns.filter((s) => s.instanceId !== activeCatch.instanceId);
  renderMonsterMarkers();
  renderNearbyList();

  if (newStage > prevStage) {
    const toast = $('toastEvolve');
    const disp = displayForStage(mon, newStage);
    toast.textContent = `進化了！${disp.emoji} ${disp.name}`;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 2800);
  }

  setStatus('catchStatus', `捕捉成功！${mon.emoji} ${mon.name} 加入了你的圖鑑。`);
  activeCatch = null;
  setTimeout(() => navTo('map'), 900);
}

function doSupply() {
  const now = Date.now();
  if (now < supplyCooldownUntil) {
    const sec = Math.ceil((supplyCooldownUntil - now) / 1000);
    setStatus('catchStatus', `補給冷卻中，還需 ${sec} 秒。`);
    return;
  }
  gameState.balls.normal += 12;
  gameState.balls.great += 4;
  supplyCooldownUntil = now + 45000;
  saveGame();
  updateBallCounts();
  setStatus('catchStatus', '補給完成：普通球 +12、高級球 +4（45 秒後可再補）。');
}

function renderDex() {
  const grid = $('dexGrid');
  if (!grid) return;
  grid.innerHTML = '';
  MONSTERS.forEach((m) => {
    const count = gameState.caught[m.id] || 0;
    const discovered = gameState.discovered[m.id] || count > 0;
    const stage = evolutionStage(m, count);
    const disp = displayForStage(m, stage);
    const [t1, t2] = evolutionThresholds[m.rarity];
    const next = stage === 0 ? t1 : stage === 1 ? t2 : t2;
    const prog = stage >= 2 ? 1 : count / next;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dex-card' + (discovered ? '' : ' silhouette');
    btn.innerHTML = `
      <span class="dex-emoji">${discovered ? disp.emoji : m.emoji}</span>
      <span class="dex-name">${discovered ? disp.name : '???'}</span>
      <span class="dex-count">已抓 ${count} 隻</span>
      <div class="evo-bar"><span style="width:${Math.round(prog * 100)}%"></span></div>
    `;
    btn.addEventListener('click', () => openDexDetail(m.id));
    grid.appendChild(btn);
  });
}

function openDexDetail(monsterId) {
  const m = getMonsterById(monsterId);
  if (!m) return;
  const count = gameState.caught[m.id] || 0;
  const stage = evolutionStage(m, count);
  const disp = displayForStage(m, stage);
  const box = $('dexDetail');
  const nodes = [
    { label: m.name, emoji: m.emoji, ok: count > 0 || gameState.discovered[m.id] },
    { label: m.stage1.name, emoji: m.stage1.emoji, ok: stage >= 1 },
    {
      label: m.stage2.name,
      emoji: m.stage2.emoji,
      ok: stage >= 2,
      aura: m.stage2.aura,
    },
  ];
  const [t1, t2] = evolutionThresholds[m.rarity];
  box.innerHTML = `
    <div class="dex-detail-emoji">${count > 0 ? disp.emoji : m.emoji}</div>
    <h2>${count > 0 ? disp.name : m.name}</h2>
    <p>${m.description}</p>
    <p>稀有度：${m.rarity} · 已抓 ${count} 隻</p>
    <p>進化門檻：${t1} 隻 → ${m.stage1.name}，${t2} 隻 → ${m.stage2.name}</p>
    <div class="evo-chain">
      ${nodes
        .map(
          (n) => `<div class="evo-node ${n.ok ? '' : 'locked'}"><span class="${n.aura || ''}">${n.emoji}</span><br>${n.ok ? n.label : '？'}</div>`,
        )
        .join('<span>→</span>')}
    </div>
  `;
  navTo('dexDetail');
}

function initMap() {
  map = L.map('map', { zoomControl: true, maxZoom: 19 }).setView(DEFAULT_CENTER, 17);
  ensureTrafficCamPane(map);

  baseSatellite = L.tileLayer(ESRI_IMG, {
    maxZoom: 19,
    attribution:
      'Tiles &copy; Esri — World Imagery（非商業使用請保留來源標示）',
  });

  labelLayer = L.tileLayer(ESRI_LABELS, {
    maxZoom: 19,
    pane: 'overlayPane',
    attribution: 'Labels &copy; Esri',
  });

  osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap',
  });

  baseSatellite.addTo(map);
  labelLayer.addTo(map);

  radiusCircle = L.circle([displayLat, displayLng], {
    radius: CATCH_RADIUS_M,
    color: '#f8fafc',
    weight: 2,
    opacity: 0.85,
    dashArray: '8 10',
    fill: false,
  }).addTo(map);

  playerMarker = L.marker([displayLat, displayLng], {
    icon: L.divIcon({
      className: 'avatar-marker',
      html: playerIconHtml(),
      iconSize: [48, 64],
      iconAnchor: [24, 56],
    }),
    zIndexOffset: 1000,
  }).addTo(map);

  monsterLayer = L.layerGroup().addTo(map);

  L.control
    .attribution({ position: 'bottomright', prefix: false })
    .addAttribution('Esri 衛星·地名')
    .addTo(map);
}

function stopGps() {
  if (gpsWatchId != null) {
    navigator.geolocation.clearWatch(gpsWatchId);
    gpsWatchId = null;
  }
  gpsMode = false;
  lastGpsForSpeed = null;
  const btn = $('btnGps');
  if (btn) btn.textContent = '用我的位置';
  refreshManualHudSpeed();
}

function startGps() {
  if (!navigator.geolocation) {
    setStatus('gpsStatus', '此瀏覽器不支援定位。請改用方向鍵在地圖上行走。');
    return;
  }
  setStatus('gpsStatus', '正在取得 GPS…請允許定位權限。');
  gpsMode = true;
  lastGpsForSpeed = null;
  $('btnGps').textContent = 'GPS 跟隨中';
  clearMovementInput();

  gpsWatchId = navigator.geolocation.watchPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      const prevLng = playerLng;
      playerLat = latitude;
      playerLng = longitude;
      displayLat = latitude;
      displayLng = longitude;
      if (longitude < prevLng - 1e-7) facingLeft = true;
      else if (longitude > prevLng + 1e-7) facingLeft = false;
      isWalking = pos.coords.speed != null && pos.coords.speed > 0.3;
      const gpsKmh = computeGpsSpeedKmh(pos.coords.speed, latitude, longitude);
      updateHudSpeed(gpsKmh);
      updatePlayerMarker();
      map.panTo([displayLat, displayLng], { animate: true, duration: 0.35 });
      followMap3d(true);
      setStatus('gpsStatus', `GPS 定位中（誤差約 ${Math.round(pos.coords.accuracy || 0)} 公尺）。按方向鍵可改手動走。`);
      checkMaybeRespawnByDistance();
      renderNearbyList();
      onPlayerPositionChangedForStreet();
      onPlayerPositionChangedForGeocode();
    },
    (err) => {
      const hints = {
        1: '定位被拒絕：請到瀏覽器或系統設定允許此網站使用位置，再按一次「用我的位置」。',
        2: '無法取得位置（訊號不佳）。請到戶外或開啟 Wi‑Fi 輔助定位後重試。',
        3: '定位逾時。請確認 GPS 已開啟，稍後再試。',
      };
      setStatus('gpsStatus', hints[err.code] || `定位錯誤（${err.message}），請改用手動方向鍵。`);
      stopGps();
    },
    { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 },
  );
}

function onManualControl() {
  if (gpsMode) {
    stopGps();
    setStatus('gpsStatus', '已切換為手動行走（方向鍵 / WASD）。');
    refreshManualHudSpeed();
  }
}

function gameLoop(ts) {
  if (!lastFrame) lastFrame = ts;
  const dt = Math.min(0.05, (ts - lastFrame) / 1000);
  lastFrame = ts;

  if (!gpsMode) {
    if (routeActive) {
      let dir = routeHoldDir;
      if (!dir) dir = movementRouteDirectionFromKeys(keysDown);
      const moving = routePlaying || dir !== 0;
      const trailWalkBlocksAuto = trailHomeWalkActive && trailStreetActive && routeMode === 'trail';
      if (moving) {
        isWalking = true;
        updateHudSpeed(routeHudSpeedKmh());
        clearTapSpeedTimer();
        onManualHighSpeedGeocodeState();
        const speed = routeSpeedMps(routeMode, moveSpeedMultiplier, trailKmh);
        let deltaM = 0;
        if (routePlaying && !trailWalkBlocksAuto) deltaM += speed * dt;
        if (dir !== 0) deltaM += dir * speed * dt;
        if (deltaM !== 0) {
          const before = routeDoneM;
          advanceRouteDistance(deltaM);
          if (ts - lastNearbyListRender >= 400 && routeDoneM !== before) {
            renderNearbyList();
            lastNearbyListRender = ts;
          }
        }
        if (streetViewOn) {
          streetWasMoving = true;
          clearStreetStopTimer();
        }
      } else {
        isWalking = false;
        if (tapSpeedTimer == null) updateHudSpeed(0);
        if (streetViewOn && streetWasMoving) {
          streetWasMoving = false;
          scheduleStreetStopRefresh();
        }
        if (reverseHighSpeedActive || reversePeriodicTimer) {
          reverseHighSpeedActive = false;
          clearReversePeriodicTimer();
          scheduleReverseGeocodeStop();
        }
      }
    } else {
    const vec = movementVectorFromKeys(keysDown);
    if (vec) {
      isWalking = true;
      if (vec.nx < 0) facingLeft = true;
      if (vec.nx > 0) facingLeft = false;
      updateHudSpeed(manualSpeedKmh(moveSpeedMultiplier));
      clearTapSpeedTimer();
      const prevLat = playerLat;
      const prevLng = playerLng;
      const next = stepPosition(playerLat, playerLng, vec, WALK_SPEED_MPS * moveSpeedMultiplier * dt);
      playerLat = next.lat;
      playerLng = next.lng;
      if (moveSpeedMultiplier >= 10) {
        displayLat = playerLat;
        displayLng = playerLng;
      } else {
        const smooth = 1 - Math.exp(-12 * dt);
        displayLat += (playerLat - displayLat) * smooth;
        displayLng += (playerLng - displayLng) * smooth;
      }
      updatePlayerMarker();
      map?.panTo([displayLat, displayLng], { animate: false });
      followMap3d(false);
      if (playerLat !== prevLat || playerLng !== prevLng) {
        onPlayerPositionChangedForStreet();
        onPlayerPositionChangedForGeocode();
        checkMaybeRespawnByDistance();
      }
      if (ts - lastNearbyListRender >= 400) {
        renderNearbyList();
        lastNearbyListRender = ts;
      }
      if (streetViewOn) {
        streetWasMoving = true;
        clearStreetStopTimer();
      }
    } else {
      isWalking = false;
      if (tapSpeedTimer == null) updateHudSpeed(0);
      const smooth = 1 - Math.exp(-12 * dt);
      displayLat += (playerLat - displayLat) * smooth;
      displayLng += (playerLng - displayLng) * smooth;
      if (Math.abs(displayLat - playerLat) > 1e-8 || Math.abs(displayLng - playerLng) > 1e-8) {
        updatePlayerMarker();
      }
      if (streetViewOn && streetWasMoving) {
        streetWasMoving = false;
        scheduleStreetStopRefresh();
      }
      if (reverseHighSpeedActive || reversePeriodicTimer) {
        reverseHighSpeedActive = false;
        clearReversePeriodicTimer();
        scheduleReverseGeocodeStop();
      }
    }
    }
  } else {
    updatePlayerMarker();
    if (streetViewOn && isWalking) {
      streetWasMoving = true;
      clearStreetStopTimer();
    } else if (streetViewOn && streetWasMoving && !isWalking) {
      streetWasMoving = false;
      scheduleStreetStopRefresh();
    }
  }

  animId = requestAnimationFrame(gameLoop);
}

function bindKeys() {
  const mapDir = (code) => {
    if (['ArrowUp', 'KeyW'].includes(code)) return 'up';
    if (['ArrowDown', 'KeyS'].includes(code)) return 'down';
    if (['ArrowLeft', 'KeyA'].includes(code)) return 'left';
    if (['ArrowRight', 'KeyD'].includes(code)) return 'right';
    return null;
  };
  window.addEventListener('keydown', (e) => {
    const d = mapDir(e.code);
    if (!d) return;
    e.preventDefault();
    onManualControl();
    keysDown.add(d);
    if (!e.repeat) {
      applyTapStep();
    }
  });
  window.addEventListener('keyup', (e) => {
    const d = mapDir(e.code);
    if (d) keysDown.delete(d);
    if (!gpsMode && keysDown.size === 0) {
      if (tapSpeedTimer == null) updateHudSpeed(0);
      if (reverseHighSpeedActive) {
        reverseHighSpeedActive = false;
        clearReversePeriodicTimer();
        scheduleReverseGeocodeStop();
      }
    }
  });
  window.addEventListener('blur', () => {
    clearMovementInput();
    isWalking = false;
    if (!gpsMode) updateHudSpeed(0);
  });

  document.querySelectorAll('.dpad-btn').forEach((btn) => {
    const dir = btn.getAttribute('data-dir');
    const stop = () => {
      keysDown.delete(dir);
      btn.classList.remove('pressed');
    };
    const down = (e) => {
      e.preventDefault();
      onManualControl();
      try {
        btn.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      keysDown.add(dir);
      btn.classList.add('pressed');
      applyTapStep();
    };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointercancel', stop);
    btn.addEventListener('lostpointercapture', stop);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });
}

function toggleMapStyle() {
  const btn = $('btnMapStyle');
  if (mapMode === 'satellite') {
    map.removeLayer(baseSatellite);
    map.removeLayer(labelLayer);
    osmLayer.addTo(map);
    mapMode = 'street';
    btn.textContent = '衛星圖';
    setStatus('gpsStatus', '已切換為 OpenStreetMap 街道圖。');
  } else {
    map.removeLayer(osmLayer);
    baseSatellite.addTo(map);
    labelLayer.addTo(map);
    mapMode = 'satellite';
    btn.textContent = '街道圖';
    setStatus('gpsStatus', '已切換為 Esri 衛星圖 + 地名標籤。');
  }
  syncMap3dBasemap();
}

async function toggleFullscreen() {
  if (mapFullscreenActive || getFullscreenElement()) {
    exitMapFullscreenMode();
    return;
  }
  if (!view3d) {
    toggle3dView();
    await new Promise((r) => requestAnimationFrame(r));
  }
  await enterMapFullscreenMode();
}

async function searchNominatim(q, options = {}) {
  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '5');
  if (q) url.searchParams.set('q', q);
  const extra = options.params;
  if (extra && typeof extra === 'object') {
    for (const [key, val] of Object.entries(extra)) {
      const v = String(val ?? '').trim();
      if (v) url.searchParams.set(key, v);
    }
  }
  if (options.acceptLanguage) {
    url.searchParams.set('accept-language', options.acceptLanguage);
  }
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'MonsterSatelliteGame/1.0 (educational; GitHub Pages)' },
  });
  if (!res.ok) throw new Error('搜尋服務暫時無法使用');
  return res.json();
}

function flyDurationSec(distM) {
  const t = 5.5 + Math.min(1, distM / 40000) * 4;
  return Math.min(9.5, Math.max(5.5, t));
}

function animateFlyTo(targetLat, targetLng) {
  const startLat = playerLat;
  const startLng = playerLng;
  const dist = haversineMeters(startLat, startLng, targetLat, targetLng);
  const totalMs = flyDurationSec(dist) * 1000;
  const fx = $('flyFx');
  if (streetViewOn) {
    streetRequestSeq += 1;
    clearStreetViewPanel('飛行中…落地後更新街景');
  }
  fx.classList.remove('hidden', 'phase-crouch', 'phase-fly', 'phase-land');
  fx.classList.add('phase-crouch');

  const crouchMs = 800;
  const landMs = 1200;
  const flyMs = Math.max(500, totalMs - crouchMs - landMs);
  const start = performance.now();

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  }

  return new Promise((resolve) => {
    setTimeout(() => {
      fx.classList.remove('phase-crouch');
      fx.classList.add('phase-fly');
    }, crouchMs);

    function frame(now) {
      const elapsed = now - start;
      if (elapsed < crouchMs) {
        requestAnimationFrame(frame);
        return;
      }
      const flyElapsed = elapsed - crouchMs;
      if (flyElapsed <= flyMs) {
        const p = easeInOut(flyElapsed / flyMs);
        playerLat = startLat + (targetLat - startLat) * p;
        playerLng = startLng + (targetLng - startLng) * p;
        displayLat = playerLat;
        displayLng = playerLng;
        updatePlayerMarker();
        map.setView([displayLat, displayLng], map.getZoom(), { animate: false });
        followMap3d(false);
        requestAnimationFrame(frame);
        return;
      }
      const landElapsed = flyElapsed - flyMs;
      playerLat = targetLat;
      playerLng = targetLng;
      displayLat = targetLat;
      displayLng = targetLng;
      updatePlayerMarker();
      map.setView([targetLat, targetLng], map.getZoom(), { animate: false });
      followMap3d(false);
      if (landElapsed < landMs) {
        fx.classList.remove('phase-fly');
        fx.classList.add('phase-land');
        requestAnimationFrame(frame);
        return;
      }
      fx.classList.add('hidden');
      respawnNearby(true);
      setStatus('flyStatus', '已降落！附近怪獸已重新出現。');
      lastPlayerPosForStreet = { lat: playerLat, lng: playerLng };
      if (streetViewOn) requestStreetRefresh(playerLat, playerLng, { force: true });
      else onPlayerPositionChangedForStreet();
      requestReverseGeocode(playerLat, playerLng, { force: true });
      scheduleStreetStopRefresh();
      resolve();
    }
    requestAnimationFrame(frame);
  });
}

async function onFlySearch() {
  const q = $('flyQuery').value.trim();
  if (!q) {
    setStatus('flyStatus', '請輸入地址或地標名稱。');
    return;
  }
  setStatus('flyStatus', '搜尋中…');
  const list = $('flyResults');
  list.innerHTML = '';
  try {
    const results = await searchNominatim(q);
    if (!results.length) {
      setStatus('flyStatus', '找不到結果，請換關鍵字或改試英文地名。');
      return;
    }
    setStatus('flyStatus', `找到 ${results.length} 筆，點選前往：`);
    results.forEach((r) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = r.display_name;
      b.addEventListener('click', async () => {
        const lat = parseFloat(r.lat);
        const lon = parseFloat(r.lon);
        setStatus('flyStatus', '超人飛行中…可等落地或先瀏覽地圖。');
        await animateFlyTo(lat, lon);
      });
      li.appendChild(b);
      list.appendChild(li);
    });
  } catch {
    setStatus('flyStatus', '搜尋失敗：請檢查網路，或稍後再試 Nominatim。');
  }
}

async function checkUpdate() {
  setStatus('updateStatus', '檢查中…');
  try {
    const res = await fetch(`index.html?v=${ASSET_V}&check=${Date.now()}`, { cache: 'no-store' });
    const html = await res.text();
    const match = html.match(/meta name="game-version" content="([^"]+)"/);
    const remote = match?.[1];
    if (remote && remote !== VERSION_LABEL) {
      setStatus('updateStatus', `發現新版「${remote}」，正在重新整理…`);
      setTimeout(() => location.reload(), 600);
    } else {
      setStatus('updateStatus', '已是最新版。');
    }
  } catch {
    setStatus('updateStatus', '無法連線檢查更新，請確認網路後再試。');
  }
}

function bindUi() {
  $('btnCheckUpdate')?.addEventListener('click', checkUpdate);
  $('btnGps')?.addEventListener('click', () => {
    if (routeActive) {
      exitRouteMode();
      setStatus('routeStatus', '已結束路線，改為使用 GPS 定位。');
    }
    if (gpsMode) stopGps();
    else startGps();
  });
  $('btnMapStyle')?.addEventListener('click', toggleMapStyle);
  $('btnToggle3d')?.addEventListener('click', toggle3dView);
  $('btnFullscreen')?.addEventListener('click', toggleFullscreen);
  $('btnStreetView')?.addEventListener('click', toggleStreetView);
  $('btnTrafficCams')?.addEventListener('click', toggleTrafficCams);
  $('btnTrafficCamJumpNearest')?.addEventListener('click', () => {
    if (!trafficCamOn || !trafficCamData?.cameras?.length) return;
    const view = getTrafficCamMapViewState();
    if (!view) return;
    const nearest = nearestTrafficCamsToPoint(
      trafficCamData.cameras,
      view.centerLat,
      view.centerLng,
      1,
    )[0];
    if (nearest?.cam) flyToTrafficCam(nearest.cam);
  });
  $('btnTrafficCamLiveClose')?.addEventListener('click', () => {
    hideTrafficCamLivePanel();
    map?.closePopup();
  });
  $('btnSaveMapillaryToken')?.addEventListener('click', () => {
    saveMapillaryToken($('mapillaryToken')?.value || '');
    syncMapillaryTokenUi();
    if (streetViewOn) requestStreetRefresh(playerLat, playerLng, { force: true });
    if (trailStreetActive) requestTrailStreetPrefetch({ force: true });
  });
  $('btnClearMapillaryToken')?.addEventListener('click', () => {
    saveMapillaryToken('');
    const input = $('mapillaryToken');
    if (input) input.value = '';
    syncMapillaryTokenUi();
    if (streetViewOn) requestStreetRefresh(playerLat, playerLng, { force: true });
  });
  $('btnStreetTestTaipei101')?.addEventListener('click', () => {
    onStreetTestTaipei101();
  });

  $('btnFlyOpen')?.addEventListener('click', () => {
    $('flyPanel').classList.toggle('hidden');
  });
  $('btnRouteOpen')?.addEventListener('click', () => {
    $('routePanel')?.classList.toggle('hidden');
  });
  $('btnTrailRecordsOpen')?.addEventListener('click', () => toggleTrailRecordsPanel());
  $('btnTrailRecordsClose')?.addEventListener('click', () => toggleTrailRecordsPanel(false));
  $('btnTrailRecordSave')?.addEventListener('click', () => onTrailRecordSave());
  $('btnCameraRecordsOpen')?.addEventListener('click', () => toggleCameraRecordsPanel());
  $('btnCameraRecordsClose')?.addEventListener('click', () => toggleCameraRecordsPanel(false));
  $('btnWalkTestOpen')?.addEventListener('click', () => toggleWalkTestPanel());
  $('btnWalkTestClose')?.addEventListener('click', () => toggleWalkTestPanel(false));
  $('btnWalkCameraStart')?.addEventListener('click', () => {
    startWalkTestCamera();
  });
  $('btnWalkCameraStop')?.addEventListener('click', () => {
    stopWalkTestCamera('已停止攝影機');
    setWalkStatus('已停止');
  });
  $('btnWalkReset')?.addEventListener('click', () => onWalkReset());
  $('walkSensitivity')?.addEventListener('input', () => onWalkSensitivityChange());
  $('btnWalkSensitivityReset')?.addEventListener('click', () => {
    walkLiftThreshold = WALK_DEFAULT_LIFT_PCT;
    walkStepDetector.setLiftThreshold(walkLiftThreshold);
    trailWalkStepDetector.setLiftThreshold(walkLiftThreshold);
    saveWalkSensitivityToStorage(walkLiftThreshold);
    const slider = $('walkSensitivity');
    if (slider) slider.value = String(WALK_DEFAULT_LIFT_PCT);
    const valEl = $('walkSensitivityVal');
    if (valEl) valEl.textContent = String(WALK_DEFAULT_LIFT_PCT);
  });
  $('btnTrafficCamRecordSave')?.addEventListener('click', () => {
    saveCameraRecordFromCam(trafficCamSelectedCam);
  });
  $('routeStartCurrent')?.addEventListener('change', syncRouteStartField);
  $('routeProfile')?.addEventListener('change', syncRouteProfileUi);
  syncRouteProfileUi();
  $('routePlan')?.addEventListener('click', onRoutePlan);
  $('routeEnd')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') onRoutePlan();
  });
  $('btnTrailHomeWalk')?.addEventListener('click', () => {
    void toggleTrailHomeWalk();
  });
  $('trailWalkStepLen')?.addEventListener('input', () => onTrailWalkStepLengthChange());
  $('routePlayPause')?.addEventListener('click', () => {
    if (!routeActive) return;
    if (trailHomeWalkActive) {
      stopTrailHomeWalk('已切換為自動／手動模式，在家走路已關閉');
    }
    routePlaying = !routePlaying;
    updateRoutePlayPauseUi();
    if (routeMode === 'trail' && trailStreetActive) {
      if (routePlaying && trailPhotoList.length) scheduleTrailPhotoAdvance();
      else clearTrailPhotoDwellTimer();
      if (trailPhotoList.length) setTrailStreetStatus(trailStatusPhotoLine());
    }
    if (routePlaying) {
      onManualHighSpeedGeocodeState();
    } else {
      isWalking = false;
      if (!gpsMode && !routeHoldDir && !movementRouteDirectionFromKeys(keysDown)) updateHudSpeed(0);
      if (reverseHighSpeedActive && !isPeriodicReverseGeocodeMode()) {
        reverseHighSpeedActive = false;
        clearReversePeriodicTimer();
        scheduleReverseGeocodeStop();
      }
    }
  });
  $('routeExit')?.addEventListener('click', () => {
    exitRouteMode();
    setStatus('routeStatus', '已結束路線，恢復自由移動。');
  });
  bindRouteHoldButton('routeForward', 1);
  bindRouteHoldButton('routeBack', -1);
  $('btnFlySearch')?.addEventListener('click', onFlySearch);
  $('flyQuery')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') onFlySearch();
  });

  $('btnThrow')?.addEventListener('click', doThrow);
  $('btnSupply')?.addEventListener('click', doSupply);
  $('btnBallNormal')?.addEventListener('click', () => {
    selectedBall = '普通球';
    $('btnBallNormal').classList.add('active');
    $('btnBallGreat').classList.remove('active');
  });
  $('btnBallGreat')?.addEventListener('click', () => {
    selectedBall = '高級球';
    $('btnBallGreat').classList.add('active');
    $('btnBallNormal').classList.remove('active');
  });

  document.querySelectorAll('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sp = btn.getAttribute('data-speed');
      setMoveSpeedMultiplier(sp);
    });
  });

  document.querySelectorAll('.trail-speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kmh = btn.getAttribute('data-trail-kmh');
      saveTrailSpeedKmh(kmh);
      if (routeActive && routeMode === 'trail') updateHudSpeed(routeHudSpeedKmh());
    });
  });

  document.querySelectorAll('.nav-btn, .back-link').forEach((el) => {
    el.addEventListener('click', () => {
      const target = el.getAttribute('data-nav');
      if (target) navTo(target);
    });
  });

  document.addEventListener('fullscreenchange', onFullscreenChange);
  document.addEventListener('webkitfullscreenchange', onFullscreenChange);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mapFullscreenActive) exitMapFullscreenMode();
  });
  window.addEventListener('resize', () => {
    map?.invalidateSize();
    if (view3d) map3d?.resize();
  });
  window.addEventListener('orientationchange', () => {
    if (mapFullscreenActive) scheduleMapResizeAfterFs();
  });
}

function init() {
  $('versionTag').textContent = VERSION_LABEL;
  loadWalkSensitivityFromStorage();
  loadTrailWalkStepLengthFromStorage();
  loadTrailRecordsFromStorage();
  loadCameraRecordsFromStorage();
  syncFullscreenButtonLabel();
  moveSpeedMultiplier = loadMoveSpeedMultiplier();
  trailKmh = loadTrailSpeedKmh();
  syncSpeedButtons();
  syncTrailSpeedButtons();
  initMap();
  bindMapResizeObservers();
  bindKeys();
  bindUi();
  respawnNearby(true);
  requestReverseGeocode(playerLat, playerLng, { force: true });
  animId = requestAnimationFrame(gameLoop);

  setInterval(() => {
    renderNearbyList();
  }, 2000);
}

init();