import { ArrowLeft, MapPin, MessageSquare, Navigation } from 'lucide-react';
import type { Draft, RecordItem, Site, Species } from '../types';
import type { GeolocationController } from '../hooks/useGeolocation';
import { SPECIES_TYPE_LABEL } from '../data/species';
import { distanceInMeters, formatDistance } from '../utils/distance';
import { LightUpFlow } from './LightUpFlow';
import { RecordList } from './RecordList';

interface SiteDetailProps {
  site: Site;
  species: Species;
  isToday: boolean;
  records: RecordItem[];
  isSpeciesLit: boolean;
  mySpeciesRecord: RecordItem | null;
  geo: GeolocationController;
  draft: Draft | null;
  onDraftChange: (draft: Draft | null) => void;
  onSubmit: (record: RecordItem) => void;
  onBack: () => void;
}

export function SiteDetail({
  site,
  species,
  isToday,
  records,
  isSpeciesLit,
  mySpeciesRecord,
  geo,
  draft,
  onDraftChange,
  onSubmit,
  onBack,
}: SiteDetailProps) {
  const distance = geo.state.coords ? distanceInMeters(geo.state.coords, site) : null;
  const recordCount = site.baseCount + records.length;

  return (
    <section className="card detail" aria-labelledby="site-detail-heading">
      <div className="detail__top">
        <button type="button" className="icon-button icon-button--ghost" onClick={onBack} aria-label="返回观测点列表">
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <span className="pill pill--soft">{isToday ? '今日可点亮' : '非今日物种'}</span>
      </div>

      <h3 id="site-detail-heading" className="detail__title">
        {site.name}
      </h3>
      <p className="detail__meta">
        <MapPin size={13} aria-hidden="true" /> {site.district}
        <span className="dot-sep" aria-hidden="true">
          ·
        </span>
        {species.name}（{SPECIES_TYPE_LABEL[species.type]}）
      </p>

      <p className="detail__hint">{site.hint}</p>

      <dl className="detail__stats">
        <div>
          <dt>已有记录</dt>
          <dd>
            <MessageSquare size={13} aria-hidden="true" /> {recordCount} 条
          </dd>
        </div>
        <div>
          <dt>示意距离</dt>
          <dd>
            <Navigation size={13} aria-hidden="true" /> {distance === null ? '待定位' : formatDistance(distance)}
          </dd>
        </div>
      </dl>

      <div className="divider" />

      <LightUpFlow
        site={site}
        species={species}
        isToday={isToday}
        isSpeciesLit={isSpeciesLit}
        mySpeciesRecord={mySpeciesRecord}
        geo={geo}
        draft={draft}
        onDraftChange={onDraftChange}
        onSubmit={onSubmit}
      />

      <div className="divider" />

      <h4 className="detail__subhead">此处公开记录</h4>
      <RecordList
        records={records}
        initialLimit={4}
        showFilter={false}
        emptyText="这里还没有公开记录，点亮后你会是第一条。"
      />
    </section>
  );
}
