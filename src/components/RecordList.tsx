import { useMemo, useState } from 'react';
import type { RecordItem } from '../types';
import { getSite } from '../data/sites';
import { getSpecies } from '../data/species';
import { getCity } from '../data/cities';
import { relativeTime } from '../utils/date';

type MoodFilter = 'all' | 'glow' | 'sound' | 'night';

const MOOD_OPTIONS: { id: MoodFilter; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'glow', label: '微光' },
  { id: 'sound', label: '虫鸣' },
  { id: 'night', label: '夜色' },
];

function moodOf(record: RecordItem): MoodFilter {
  const type = getSpecies(record.speciesId).type;
  return type === 'glow' ? 'glow' : type === 'sound' ? 'sound' : 'night';
}

interface RecordListProps {
  records: RecordItem[];
  initialLimit?: number;
  emptyText?: string;
  showFilter?: boolean;
}

export function RecordList({
  records,
  initialLimit = 6,
  emptyText = '今晚还没有公开记录，你可以是第一个。',
  showFilter = true,
}: RecordListProps) {
  const [mood, setMood] = useState<MoodFilter>('all');
  const [expanded, setExpanded] = useState(false);

  const filtered = useMemo(
    () => (mood === 'all' ? records : records.filter((record) => moodOf(record) === mood)),
    [records, mood],
  );

  const visible = expanded ? filtered : filtered.slice(0, initialLimit);
  const hasMore = filtered.length > visible.length;

  return (
    <div className="record-block">
      {showFilter && (
        <div className="chip-row" role="group" aria-label="按情绪标签筛选记录">
          {MOOD_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`chip${mood === option.id ? ' is-active' : ''}`}
              onClick={() => setMood(option.id)}
              aria-pressed={mood === option.id}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="empty-text">{emptyText}</p>
      ) : (
        <ul className="record-list">
          {visible.map((record) => {
            const site = getSite(record.siteId);
            const species = getSpecies(record.speciesId);
            const city = site ? getCity(site.cityId) : null;
            return (
              <li key={record.id} className={`record${record.isMine ? ' record--mine' : ''}`}>
                <div className="record__head">
                  <span className="record__name">{record.anonymousName}</span>
                  {record.isMine && <span className="pill pill--mine">我</span>}
                  <time className="record__time" dateTime={record.createdAt}>
                    {relativeTime(record.createdAt)}
                  </time>
                </div>
                <p className="record__content">{record.content}</p>
                <p className="record__meta">
                  {species.name} · {city ? `${city.name} · ` : ''}
                  {site?.district ?? '示意片区'}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      {hasMore && (
        <button type="button" className="button button--quiet" onClick={() => setExpanded(true)}>
          展开全部 {filtered.length} 条记录
        </button>
      )}
    </div>
  );
}
