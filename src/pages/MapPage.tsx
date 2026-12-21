import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { GeolocationController } from '../hooks/useGeolocation';
import type { SpeciesSoundController } from '../hooks/useSpeciesSound';
import { useNightAtlas } from '../hooks/useAppStore';
import { useMediaQuery } from '../hooks/useGeolocation';
import { usePageMeta } from '../hooks/useHashRoute';
import { SPECIES_TYPE_LABEL } from '../data/species';
import { toAppErrorMessage } from '../utils/errors';
import { MapView } from '../components/MapView';
import { MapPanel } from '../components/MapPanel';
import { SpeciesCard } from '../components/SpeciesCard';
import { BottomSheet } from '../components/BottomSheet';

interface MapPageProps {
  geo: GeolocationController;
  sound: SpeciesSoundController;
}

export function MapPage({ geo, sound }: MapPageProps) {
  const { state, dispatch, city, species, todaySites, allSites, notify } = useNightAtlas();
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [speciesOpen, setSpeciesOpen] = useState(false);

  usePageMeta(
    '夜航生灵｜今晚，点亮一种城市发光生物',
    '不规划路线，只记录今夜的一种发光发声生物。靠近城市观测点，留下一句话，点亮匿名夜行地图。',
  );

  const displayedSites = state.showAllSites ? allSites : todaySites;

  useEffect(() => {
    dispatch({ type: 'set-coords', coords: geo.state.coords });
  }, [geo.state.coords, dispatch]);

  const handleLocate = async () => {
    try {
      await geo.request();
      notify('success', '已定位到你的位置，仅用于距离校验。');
    } catch (cause) {
      notify('error', toAppErrorMessage(cause));
    }
  };

  const sharedProps = {
    sites: displayedSites,
    todaySpeciesId: state.speciesId,
    selectedSiteId: state.selectedSiteId,
    onSelect: (siteId: string | null) => dispatch({ type: 'select-site', siteId }),
    userCoords: geo.state.coords,
    onLocate: handleLocate,
    locating: geo.state.status === 'locating',
  };

  return (
    <main className="map-main" aria-label="夜航生灵地图">
      <h1 className="sr-only">今晚，只为一种生灵停留</h1>
      {isMobile && (
        <div className="mobile-species">
          <button
            type="button"
            className="mobile-species__bar"
            onClick={() => setSpeciesOpen((open) => !open)}
            aria-expanded={speciesOpen}
            aria-controls="mobile-species-card"
          >
            <span className="glow-dot glow-dot--today" aria-hidden="true" />
            <span className="mobile-species__label">今日物种</span>
            <strong>{species.name}</strong>
            <em>{SPECIES_TYPE_LABEL[species.type]}</em>
            <ChevronDown size={16} aria-hidden="true" className={speciesOpen ? 'is-open' : ''} />
          </button>
          {speciesOpen && (
            <div className="mobile-species__body" id="mobile-species-card">
              <SpeciesCard
                species={species}
                dateKey={state.dateKey}
                isDemoDate={state.demoDate !== null}
                playing={sound.playingId === species.id}
                soundError={sound.error}
                soundEnabled={state.soundEnabled}
                onToggleSound={() => sound.toggle(species)}
              />
            </div>
          )}
        </div>
      )}

      <MapView city={city} {...sharedProps} />

      {isMobile ? (
        <BottomSheet title={state.selectedSiteId ? '观测点详情' : '今夜观测点'} resetKey={state.selectedSiteId}>
          <MapPanel geo={geo} sound={sound} hideSpeciesCard />
        </BottomSheet>
      ) : (
        <aside className="side-panel" aria-label="夜航信息面板">
          <MapPanel geo={geo} sound={sound} />
        </aside>
      )}
    </main>
  );
}
