import { MapPin } from 'lucide-react';
import type { RecordItem, Site } from '../types';
import { distanceInMeters, formatDistance } from '../utils/distance';
import { getSpecies } from '../data/species';

interface SiteListProps {
  sites: Site[];
  todaySpeciesId: string;
  selectedSiteId: string | null;
  showAll: boolean;
  userCoords: { lat: number; lng: number } | null;
  recordsBySite: Record<string, RecordItem[]>;
  litSpecies: string[];
  onSelect: (siteId: string) => void;
  onShowAllChange: (showAll: boolean) => void;
}

export function SiteList({
  sites,
  todaySpeciesId,
  selectedSiteId,
  showAll,
  userCoords,
  recordsBySite,
  litSpecies,
  onSelect,
  onShowAllChange,
}: SiteListProps) {
  return (
    <section className="card" aria-labelledby="sites-heading">
      <header className="card-head card-head--tight">
        <h2 id="sites-heading" className="section-title">
          城市微光观测点
        </h2>
        <span className="count-badge">{sites.length} 处</span>
      </header>

      <div className="segmented" role="group" aria-label="观测点筛选">
        <button
          type="button"
          className={`segmented__item${showAll ? '' : ' is-active'}`}
          onClick={() => onShowAllChange(false)}
          aria-pressed={!showAll}
        >
          今日可点亮
        </button>
        <button
          type="button"
          className={`segmented__item${showAll ? ' is-active' : ''}`}
          onClick={() => onShowAllChange(true)}
          aria-pressed={showAll}
        >
          全部观测点
        </button>
      </div>

      <ul className="site-list">
        {sites.map((site) => {
          const isToday = site.speciesId === todaySpeciesId;
          const species = getSpecies(site.speciesId);
          const siteRecords = recordsBySite[site.id] ?? [];
          const distance = userCoords ? distanceInMeters(userCoords, site) : null;
          const lit = litSpecies.includes(site.speciesId);
          return (
            <li key={site.id}>
              <button
                type="button"
                className={`site-row${site.id === selectedSiteId ? ' is-selected' : ''}${isToday ? '' : ' is-dim'}`}
                onClick={() => onSelect(site.id)}
                aria-current={site.id === selectedSiteId}
              >
                <span className={`glow-dot glow-dot--${isToday ? 'today' : 'other'}`} aria-hidden="true" />
                <span className="site-row__body">
                  <span className="site-row__name">{site.name}</span>
                  <span className="site-row__meta">
                    <MapPin size={12} aria-hidden="true" />
                    {site.district}
                    {distance !== null && <em> · 距你 {formatDistance(distance)}</em>}
                  </span>
                  <span className="site-row__foot">
                    {isToday ? `${species.name} · ${site.baseCount + siteRecords.length} 条记录` : `${species.name} · 非今日物种`}
                    {lit && isToday && <span className="pill pill--lit">已点亮</span>}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {sites.length === 0 && <p className="empty-text">当前城市暂无观测点，切换城市看看。</p>}
    </section>
  );
}
