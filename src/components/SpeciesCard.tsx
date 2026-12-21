import { ArrowUpRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import type { Species } from '../types';
import { SPECIES_TYPE_LABEL, activeMonthsLabel } from '../data/species';
import { formatDateCN } from '../utils/date';

interface SpeciesCardProps {
  species: Species;
  dateKey: string;
  isDemoDate: boolean;
  playing: boolean;
  soundError: string | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function SpeciesCard({
  species,
  dateKey,
  isDemoDate,
  playing,
  soundError,
  soundEnabled,
  onToggleSound,
}: SpeciesCardProps) {
  return (
    <section className="card species-card" aria-labelledby="today-species-heading">
      <header className="card-head">
        <div>
          <p className="eyebrow">
            {isDemoDate ? '演示物种' : '今日物种'} · {formatDateCN(dateKey)}
          </p>
          <h2 id="today-species-heading" className="species-name">
            {species.name}
          </h2>
          <p className="latin">{species.latinName}</p>
        </div>
        <span className={`tag tag--${species.type}`}>{SPECIES_TYPE_LABEL[species.type]}</span>
      </header>

      <p className="species-desc">{species.description}</p>

      <dl className="species-meta">
        <div>
          <dt>活动时段</dt>
          <dd>{activeMonthsLabel(species)} · 日落后至凌晨</dd>
        </div>
        <div>
          <dt>今晚你可能</dt>
          <dd>{species.type === 'sound' ? '听到连续鸣声' : species.type === 'glow' ? '看到微弱反光' : '看到闪光并听到翅声'}</dd>
        </div>
      </dl>

      <p className="species-fact">{species.fact}</p>

      <div className="sound-row">
        <button
          type="button"
          className="button button--ghost sound-button"
          onClick={onToggleSound}
          aria-pressed={playing}
        >
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          <span>{playing ? '暂停示例音效' : '播放示例音效'}</span>
        </button>
        <span className={`sound-state${playing ? ' is-playing' : ''}`}>
          {playing ? '合成音 · 播放中' : soundEnabled ? '声音已开启' : '默认静音'}
        </span>
      </div>
      {!soundEnabled && !playing && (
        <p className="hint-text">
          <VolumeX size={14} aria-hidden="true" /> 音效由 Web Audio 合成，仅在点击后发声。
        </p>
      )}
      {soundEnabled && !playing && (
        <p className="hint-text">
          <Volume2 size={14} aria-hidden="true" /> 声音偏好已记住，刷新后保持。
        </p>
      )}
      {soundError && (
        <p className="inline-error" role="alert">
          {soundError}
        </p>
      )}

      <a className="link-more" href={`#/species/${species.id}`}>
        查看物种图鉴 <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </section>
  );
}
