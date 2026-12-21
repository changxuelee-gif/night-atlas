import { MapPin, Moon, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { CITIES } from '../data/cities';
import { SPECIES } from '../data/species';
import { useNightAtlas } from '../hooks/useAppStore';
import { shiftDateKey, speciesIndexForDate, formatDateCN } from '../utils/date';

interface TopBarProps {
  activePath: string;
  onOpenDemo: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const NAV_ITEMS = [
  { path: '', label: '夜航地图', href: '#/' },
  { path: 'species', label: '物种图鉴', href: '#/species' },
  { path: 'about', label: '夜行手册', href: '#/about' },
];

export function TopBar({ activePath, onOpenDemo, soundEnabled, onToggleSound }: TopBarProps) {
  const { state, dispatch } = useNightAtlas();

  return (
    <header className="topbar">
      <a className="brand" href="#/" aria-label="夜航生灵首页">
        <span className="brand__mark" aria-hidden="true" />
        <span className="brand__text">
          <strong>夜航生灵</strong>
          <em>城市夜归生物地图</em>
        </span>
      </a>

      <nav className="nav" aria-label="主导航">
        {NAV_ITEMS.map((item) => {
          const active = item.path === '' ? activePath === '' : activePath.startsWith(item.path);
          return (
            <a
              key={item.path || 'home'}
              href={item.href}
              className={`nav__link${active ? ' is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              {item.label}
            </a>
          );
        })}
      </nav>

      <div className="topbar__right">
        <label className="city-select">
          <MapPin size={14} aria-hidden="true" />
          <span className="sr-only">选择城市</span>
          <select
            value={state.cityId}
            onChange={(event) => dispatch({ type: 'set-city', cityId: event.target.value })}
          >
            {CITIES.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className={`icon-button${soundEnabled ? ' is-on' : ''}`}
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? '关闭声音' : '开启声音'}
          title={soundEnabled ? '关闭声音' : '开启声音'}
        >
          {soundEnabled ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
        </button>

        <button type="button" className="button button--ghost button--sm demo-trigger" onClick={onOpenDemo}>
          <SlidersHorizontal size={15} aria-hidden="true" />
          <span>原型演示</span>
        </button>
      </div>
    </header>
  );
}

export function NightStats() {
  const { state, visibleRecords, todaySites } = useNightAtlas();

  const cityRecordCount =
    todaySites.reduce((total, site) => total + site.baseCount, 0) +
    visibleRecords.filter((record) => todaySites.some((site) => site.id === record.siteId)).length;

  // 昨夜物种按日期规则回推一天，用于回顾入口
  const previousKey = shiftDateKey(state.dateKey, -1);
  const previousSpecies = SPECIES[speciesIndexForDate(previousKey, SPECIES.length)];

  return (
    <section className="stats" aria-label="夜航统计">
      <div className="stat">
        <Moon size={15} aria-hidden="true" />
        <span className="stat__value">{state.litSpecies.length}</span>
        <span className="stat__label">我的点亮</span>
      </div>
      <div className="stat">
        <span className="stat__value">{cityRecordCount}</span>
        <span className="stat__label">本城点亮</span>
      </div>
      <div className="stat stat--wide">
        <span className="stat__label">昨夜物种 · {formatDateCN(previousKey)}</span>
        <a className="stat__link" href={`#/species/${previousSpecies.id}`}>
          {previousSpecies.name} · 查看回顾
        </a>
      </div>
    </section>
  );
}
