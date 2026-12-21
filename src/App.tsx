import { useCallback, useEffect, useState } from 'react';
import { AppProvider, useNightAtlas } from './hooks/useAppStore';
import { useGeolocation } from './hooks/useGeolocation';
import { useHashRoute } from './hooks/useHashRoute';
import { useSpeciesSound } from './hooks/useSpeciesSound';
import { getSite } from './data/sites';
import { MapPage } from './pages/MapPage';
import { SpeciesDetailPage, SpeciesPage } from './pages/SpeciesPage';
import { AboutPage } from './pages/AboutPage';
import { TopBar } from './components/TopBar';
import { DemoPanel } from './components/DemoPanel';
import { StorageBanner, ToastHost } from './components/Toast';

function Shell() {
  const route = useHashRoute();
  const { state, dispatch, resetLocalData, notify } = useNightAtlas();
  const geo = useGeolocation();
  const [demoOpen, setDemoOpen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(media.matches);
  }, []);

  const sound = useSpeciesSound(
    useCallback(() => {
      dispatch({ type: 'toggle-sound', enabled: true });
    }, [dispatch]),
  );

  // 切换物种停止正在播放的示例音效，避免声音与物种错位
  useEffect(() => {
    sound.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.speciesId]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route]);

  const handleToggleSound = useCallback(() => {
    if (state.soundEnabled) {
      sound.stop();
      dispatch({ type: 'toggle-sound', enabled: false });
      return;
    }
    dispatch({ type: 'toggle-sound', enabled: true });
    notify('info', '声音已开启，点击「播放示例音效」试听。');
  }, [state.soundEnabled, sound, dispatch, notify]);

  const handleSimulateCurrentSite = useCallback(() => {
    const site = getSite(state.selectedSiteId);
    if (!site) {
      notify('error', '请先在地图或列表中选择一个观测点，再模拟定位。');
      return;
    }
    geo.simulate({ lat: site.lat, lng: site.lng });
    notify('success', `已模拟到达「${site.name}」，可直接点亮。`);
  }, [state.selectedSiteId, geo, notify]);

  const handleReset = useCallback(() => {
    sound.stop();
    resetLocalData();
  }, [resetLocalData, sound]);

  let content;
  if (route === 'species') {
    content = <SpeciesPage />;
  } else if (route.startsWith('species/')) {
    content = <SpeciesDetailPage speciesId={route.split('/')[1] ?? ''} />;
  } else if (route === 'about') {
    content = <AboutPage />;
  } else {
    content = <MapPage geo={geo} sound={sound} />;
  }

  return (
    <div className={`app${reduceMotion ? ' reduce-motion' : ''}`}>
      <TopBar
        activePath={route}
        onOpenDemo={() => setDemoOpen(true)}
        soundEnabled={state.soundEnabled}
        onToggleSound={handleToggleSound}
      />
      {content}
      <DemoPanel
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        reduceMotion={reduceMotion}
        onToggleReduceMotion={() => setReduceMotion((value) => !value)}
        onSimulateCurrentSite={handleSimulateCurrentSite}
        onRequestReset={handleReset}
      />
      <StorageBanner />
      <ToastHost />
      {route === '' && (
        <footer className="site-footer">
          <span>原型演示 · 数据非真实生态观测</span>
          <span aria-hidden="true">·</span>
          <span>v1.0.0</span>
          <span aria-hidden="true">·</span>
          <span>更新 2026-12-21</span>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
