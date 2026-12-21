import { MessageSquare } from 'lucide-react';
import type { RecordItem } from '../types';
import type { GeolocationController } from '../hooks/useGeolocation';
import type { SpeciesSoundController } from '../hooks/useSpeciesSound';
import { useNightAtlas } from '../hooks/useAppStore';
import { getSite } from '../data/sites';
import { getSpecies } from '../data/species';
import { SpeciesCard } from './SpeciesCard';
import { SiteList } from './SiteList';
import { SiteDetail } from './SiteDetail';
import { RecordList } from './RecordList';
import { NightStats } from './TopBar';

interface MapPanelProps {
  geo: GeolocationController;
  sound: SpeciesSoundController;
  /** 移动端顶部已有物种卡，抽屉内不重复渲染 */
  hideSpeciesCard?: boolean;
  onSiteSelected?: () => void;
}

export function MapPanel({ geo, sound, hideSpeciesCard = false, onSiteSelected }: MapPanelProps) {
  const {
    state,
    dispatch,
    city,
    species,
    todaySites,
    allSites,
    visibleRecords,
    recordsBySite,
    mySpeciesRecord,
    notify,
  } = useNightAtlas();

  const selectedSite = getSite(state.selectedSiteId);
  const siteSpecies = selectedSite ? getSpecies(selectedSite.speciesId) : species;
  const displayedSites = state.showAllSites ? allSites : todaySites;

  const cityRecords = visibleRecords.filter((record) => {
    const site = getSite(record.siteId);
    return site?.cityId === city.id;
  });

  const handleSubmit = (record: RecordItem) => {
    dispatch({ type: 'add-record', record });
    notify('success', '点亮成功，记录已匿名公开在观测点与城市动态中。');
  };

  if (selectedSite) {
    return (
      <>
        <SiteDetail
          site={selectedSite}
          species={siteSpecies}
          isToday={selectedSite.speciesId === state.speciesId}
          records={recordsBySite[selectedSite.id] ?? []}
          isSpeciesLit={state.litSpecies.includes(selectedSite.speciesId)}
          mySpeciesRecord={mySpeciesRecord}
          geo={geo}
          draft={state.draft}
          onDraftChange={(draft) => dispatch({ type: 'set-draft', draft })}
          onSubmit={handleSubmit}
          onBack={() => dispatch({ type: 'select-site', siteId: null })}
        />
        <PanelFooter />
      </>
    );
  }

  return (
    <>
      {!hideSpeciesCard && (
        <SpeciesCard
          species={species}
          dateKey={state.dateKey}
          isDemoDate={state.demoDate !== null}
          playing={sound.playingId === species.id}
          soundError={sound.error}
          soundEnabled={state.soundEnabled}
          onToggleSound={() => sound.toggle(species)}
        />
      )}

      <NightStats />

      <SiteList
        sites={displayedSites}
        todaySpeciesId={state.speciesId}
        selectedSiteId={state.selectedSiteId}
        showAll={state.showAllSites}
        userCoords={state.userCoords}
        recordsBySite={recordsBySite}
        litSpecies={state.litSpecies}
        onSelect={(siteId) => {
          dispatch({ type: 'select-site', siteId });
          onSiteSelected?.();
        }}
        onShowAllChange={(showAll) => {
          if (showAll !== state.showAllSites) dispatch({ type: 'toggle-show-all' });
        }}
      />

      <section className="card" aria-labelledby="recent-heading">
        <header className="card-head card-head--tight">
          <h2 id="recent-heading" className="section-title">
            <MessageSquare size={14} aria-hidden="true" /> 最近点亮
          </h2>
          <span className="count-badge">{cityRecords.length} 条</span>
        </header>
        <RecordList records={cityRecords} initialLimit={5} />
      </section>

      <PanelFooter />
    </>
  );
}

function PanelFooter() {
  return (
    <p className="panel-footer">
      <span>原型演示 · 数据非真实生态观测</span>
      <span>v1.0.0 · 更新 2026-12-21</span>
    </p>
  );
}
