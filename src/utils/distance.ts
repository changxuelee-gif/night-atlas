/** 球面距离与点亮阈值 */

export const LIT_RADIUS_METERS = 300;

const EARTH_RADIUS_METERS = 6_371_000;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Haversine 球面距离，返回米 */
export function distanceInMeters(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): number {
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} 米`;
  return `${(meters / 1000).toFixed(1)} 公里`;
}

/** 距离门槛判定与文案（边界值 300 米视为可点亮） */
export function withinLitRadius(meters: number): boolean {
  return meters <= LIT_RADIUS_METERS;
}

export function radiusHint(meters: number): string {
  const gap = Math.max(0, Math.round(meters - LIT_RADIUS_METERS));
  return `距离观测点 ${formatDistance(meters)}，超过 ${LIT_RADIUS_METERS} 米阈值 ${formatDistance(gap)}，暂时无法点亮。`;
}
