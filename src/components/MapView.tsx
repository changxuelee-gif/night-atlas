import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Circle,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import type { City, Site } from '../types';

interface MapViewProps {
  city: City;
  sites: Site[];
  todaySpeciesId: string;
  selectedSiteId: string | null;
  onSelect: (siteId: string | null) => void;
  userCoords: { lat: number; lng: number; simulated: boolean } | null;
  onLocate: () => void;
  locating: boolean;
}

const iconCache = new Map<string, L.DivIcon>();

function markerIcon(variant: 'today' | 'other' | 'selected'): L.DivIcon {
  const cached = iconCache.get(variant);
  if (cached) return cached;
  const icon = L.divIcon({
    className: 'glow-marker',
    html: `<span class="glow-dot glow-dot--${variant}" aria-hidden="true"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
  iconCache.set(variant, icon);
  return icon;
}

const userIcon = L.divIcon({
  className: 'user-marker',
  html: '<span class="user-dot" aria-hidden="true"></span>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function viewportOffset(): { desktop: boolean; offsetX: number; offsetY: number } {
  const desktop = window.innerWidth >= 768;
  return {
    desktop,
    // 桌面端左侧 360px 信息栏会遮住地图，取景时把中心右移
    offsetX: desktop ? 190 : 0,
    offsetY: desktop ? 0 : Math.round(window.innerHeight * 0.2),
  };
}

function MapController({
  city,
  sites,
  speciesId,
  selectedSite,
  userCoords,
}: {
  city: City;
  sites: Site[];
  speciesId: string;
  selectedSite: Site | null;
  userCoords: { lat: number; lng: number } | null;
}) {
  const map = useMap();
  const firstRun = useRef(true);

  useEffect(() => {
    const { desktop } = viewportOffset();
    if (sites.length > 0) {
      const bounds = L.latLngBounds(sites.map((site) => [site.lat, site.lng] as [number, number]));
      map.flyToBounds(bounds, {
        paddingTopLeft: desktop ? [400, 150] : [24, 170],
        paddingBottomRight: desktop
          ? [80, 110]
          : [24, Math.round(window.innerHeight * 0.48)],
        maxZoom: 15,
        duration: firstRun.current ? 0 : 0.9,
      });
    } else {
      map.flyTo(city.center, city.zoom, { duration: firstRun.current ? 0 : 0.8 });
    }
    firstRun.current = false;
    // 只在城市或当日物种变化时重新取景
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city.id, speciesId]);

  useEffect(() => {
    if (!selectedSite) return;
    const { offsetX, offsetY } = viewportOffset();
    const zoom = Math.max(map.getZoom(), 15);
    const point = map.project([selectedSite.lat, selectedSite.lng], zoom);
    const center = map.unproject(point.add(new L.Point(-offsetX, offsetY)), zoom);
    map.flyTo(center, zoom, { duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSite?.id]);

  useEffect(() => {
    if (!userCoords) return;
    const { offsetX, offsetY } = viewportOffset();
    const zoom = Math.max(map.getZoom(), 15);
    const point = map.project([userCoords.lat, userCoords.lng], zoom);
    const center = map.unproject(point.add(new L.Point(-offsetX, offsetY)), zoom);
    map.flyTo(center, zoom, { duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userCoords?.lat, userCoords?.lng]);

  return null;
}

/** 点击地图空白处收起详情 */
function MapClickCatcher({ onBlankClick }: { onBlankClick: () => void }) {
  useMapEvents({
    click: () => onBlankClick(),
  });
  return null;
}

export function MapView({
  city,
  sites,
  todaySpeciesId,
  selectedSiteId,
  onSelect,
  userCoords,
  onLocate,
  locating,
}: MapViewProps) {
  const [tilesOk, setTilesOk] = useState(true);
  const errorCount = useRef(0);
  const [map, setMap] = useState<L.Map | null>(null);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setTilesOk(false);
    }
  }, []);

  const handleTileError = useCallback(() => {
    errorCount.current += 1;
    if (errorCount.current >= 4) setTilesOk(false);
  }, []);

  const selectedSite = sites.find((site) => site.id === selectedSiteId) ?? null;

  return (
    <div className={`map-wrap${tilesOk ? '' : ' map-wrap--fallback'}`}>
      <MapContainer
        ref={setMap}
        center={city.center}
        zoom={city.zoom}
        zoomControl={false}
        className="leaflet-map"
        attributionControl
      >
        {tilesOk && (
          <>
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
              maxNativeZoom={16}
              maxZoom={19}
              attribution='Tiles &copy; <a href="https://www.esri.com/">Esri</a> &mdash; Esri, DeLorme, NAVTEQ'
              eventHandlers={{ tileerror: handleTileError }}
            />
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
              maxNativeZoom={16}
              maxZoom={19}
            />
          </>
        )}
        <MapController
          city={city}
          sites={sites.filter((site) => site.speciesId === todaySpeciesId)}
          speciesId={todaySpeciesId}
          selectedSite={selectedSite}
          userCoords={userCoords}
        />
        <MapClickCatcher onBlankClick={() => selectedSiteId && onSelect(null)} />
        {selectedSite && (
          <Circle
            center={[selectedSite.lat, selectedSite.lng]}
            radius={300}
            pathOptions={{
              color: '#C8F27A',
              weight: 1,
              opacity: 0.55,
              fillColor: '#C8F27A',
              fillOpacity: 0.06,
            }}
          />
        )}
        {sites.map((site) => {
          const isToday = site.speciesId === todaySpeciesId;
          const variant = site.id === selectedSiteId ? 'selected' : isToday ? 'today' : 'other';
          return (
            <Marker
              key={site.id}
              position={[site.lat, site.lng]}
              icon={markerIcon(variant)}
              alt={`观测点：${site.name}，${site.district}`}
              title={site.name}
              eventHandlers={{ click: () => onSelect(site.id) }}
            />
          );
        })}
        {userCoords && (
          <Marker position={[userCoords.lat, userCoords.lng]} icon={userIcon} title="你的位置（仅本地使用）" />
        )}
      </MapContainer>

      {!tilesOk && (
        <p className="map-badge" role="status">
          示意地图 · 深色瓦片未加载，点位仍可交互
        </p>
      )}

      <div className="map-tools">
        <button
          type="button"
          className="icon-button"
          onClick={() => map?.zoomIn()}
          aria-label="放大地图"
          title="放大"
        >
          +
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={() => map?.zoomOut()}
          aria-label="缩小地图"
          title="缩小"
        >
          −
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={onLocate}
          aria-label="获取我的位置并定位到地图"
          title="定位到我"
        >
          {locating ? <span className="spinner" aria-hidden="true" /> : <span aria-hidden="true">◎</span>}
        </button>
      </div>
    </div>
  );
}
