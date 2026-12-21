import { useEffect, useState } from 'react';
import { AlertTriangle, Check, MapPin, Navigation, RotateCcw, Sparkles } from 'lucide-react';
import type { Draft, RecordItem, Site, Species } from '../types';
import type { GeolocationController } from '../hooks/useGeolocation';
import {
  formatDistance,
  distanceInMeters,
  radiusHint,
  withinLitRadius,
  LIT_RADIUS_METERS,
} from '../utils/distance';
import { errorMessage, toAppErrorMessage, validateRecordContent } from '../utils/errors';
import { generateAnonymousName } from '../utils/nickname';

type Phase = 'idle' | 'requesting' | 'far' | 'form' | 'error';

interface LightUpFlowProps {
  site: Site;
  species: Species;
  isToday: boolean;
  isSpeciesLit: boolean;
  mySpeciesRecord: RecordItem | null;
  geo: GeolocationController;
  draft: Draft | null;
  onDraftChange: (draft: Draft | null) => void;
  onSubmit: (record: RecordItem) => void;
}

export function LightUpFlow({
  site,
  species,
  isToday,
  isSpeciesLit,
  mySpeciesRecord,
  geo,
  draft,
  onDraftChange,
  onSubmit,
}: LightUpFlowProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [distance, setDistance] = useState<number | null>(null);
  const [simulated, setSimulated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState(() =>
    draft && draft.siteId === site.id ? draft.content : '',
  );
  const [touched, setTouched] = useState(false);
  const [justLit, setJustLit] = useState(false);

  // 切换观测点时重置流程，并恢复该点位的草稿
  useEffect(() => {
    setPhase('idle');
    setDistance(null);
    setSimulated(false);
    setError(null);
    setTouched(false);
    setJustLit(false);
    setContent(draft && draft.siteId === site.id ? draft.content : '');
    // 仅在点位变化时重置
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [site.id]);

  const validation = validateRecordContent(content);
  const characterCount = content.trim().length;

  const handleLocate = async () => {
    setError(null);
    setPhase('requesting');
    try {
      const coords = await geo.request();
      const meters = distanceInMeters(coords, site);
      setDistance(meters);
      setSimulated(false);
      setPhase(withinLitRadius(meters) ? 'form' : 'far');
    } catch (cause) {
      setError(toAppErrorMessage(cause));
      setPhase('error');
    }
  };

  const handleSimulate = () => {
    geo.simulate({ lat: site.lat, lng: site.lng });
    setDistance(0);
    setSimulated(true);
    setError(null);
    setPhase('form');
  };

  const handleSubmit = () => {
    setTouched(true);
    if (!validation.ok) {
      setError(errorMessage(validation.error));
      return;
    }
    if (isSpeciesLit) return;
    const record: RecordItem = {
      id: `mine-${Date.now()}`,
      siteId: site.id,
      speciesId: species.id,
      anonymousName: generateAnonymousName(`${Date.now()}-${site.id}`),
      content: validation.value,
      createdAt: new Date().toISOString(),
      distanceMeters: Math.round(distance ?? 0),
      isMine: true,
    };
    onSubmit(record);
    setError(null);
    setJustLit(true);
    setPhase('idle');
  };

  if (!isToday) {
    return (
      <div className="flow flow--notice">
        <p className="flow__lead">
          <AlertTriangle size={16} aria-hidden="true" /> 这是 {species.name} 的观测点，但今晚的当日物种不是它。
        </p>
        <p className="muted">每晚只会发布一种生灵，切换「今日可点亮」筛选，去今天的点位完成点亮。</p>
      </div>
    );
  }

  if (justLit || (isSpeciesLit && phase !== 'form')) {
    return (
      <div className="flow flow--success">
        <p className="success-title">
          <Sparkles size={18} aria-hidden="true" /> 已点亮 {species.name}
        </p>
        {mySpeciesRecord ? (
          <div className="my-record">
            <p className="record__content">“{mySpeciesRecord.content}”</p>
            <p className="record__meta">
              {mySpeciesRecord.anonymousName} · {formatDistance(mySpeciesRecord.distanceMeters)} ·{' '}
              {new Date(mySpeciesRecord.createdAt).toLocaleTimeString('zh-CN', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
        ) : (
          <p className="muted">今晚你已经点亮过这个物种，记录已公开在观测点与城市动态中。</p>
        )}
        <p className="muted small">同一设备对同一物种每晚仅可点亮一次。</p>
      </div>
    );
  }

  if (phase === 'form') {
    return (
      <form
        className="flow flow--form"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <div className="form-head">
          <span className="flow__lead">
            <MapPin size={16} aria-hidden="true" /> {simulated ? '模拟到达此处' : '已在点亮范围内'} ·{' '}
            {formatDistance(distance ?? 0)}
          </span>
          <span className="pill pill--soft">匿名公开</span>
        </div>

        <label className="field-label" htmlFor="record-content">
          今晚的一句话
        </label>
        <textarea
          id="record-content"
          className="textarea"
          value={content}
          rows={3}
          maxLength={80}
          placeholder="例如：关掉耳机才听见，原来这段路一直在响。"
          onChange={(event) => {
            const value = event.target.value;
            setContent(value);
            setTouched(true);
            onDraftChange({
              siteId: site.id,
              content: value,
              updatedAt: new Date().toISOString(),
            });
          }}
          onBlur={() => setTouched(true)}
          aria-invalid={touched && !validation.ok}
          aria-describedby="record-help"
        />
        <div className="field-foot" id="record-help">
          <span className={characterCount > 60 ? 'field-error' : 'muted small'}>
            {characterCount}/60 字，2 字以上才能点亮
          </span>
          {touched && !validation.ok && content.length > 0 && (
            <span className="field-error" role="alert">
              {errorMessage(validation.error!)}
            </span>
          )}
        </div>

        {error && (
          <p className="inline-error" role="alert">
            {error}
          </p>
        )}

        <p className="nickname-hint">
          昵称将自动生成为「{generateAnonymousName(`${site.id}-preview`)}」，不含设备信息。
        </p>
        <p className="privacy-note">
          公开内容仅包含匿名昵称、这句话、城市片区与时间；不会展示精确坐标。
        </p>

        <div className="flow-actions">
          <button type="submit" className="button button--primary">
            <Check size={16} aria-hidden="true" /> 确认匿名公开
          </button>
          <button
            type="button"
            className="button button--ghost"
            onClick={() => {
              setPhase('idle');
              setError(null);
            }}
          >
            稍后再写
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="flow">
      <p className="flow__lead">
        <Navigation size={16} aria-hidden="true" /> 靠近观测点 {LIT_RADIUS_METERS} 米内即可点亮
      </p>
      <p className="muted small">
        定位只用于计算你与观测点的距离，不保存轨迹；演示时可使用「模拟到达此处」。
      </p>

      {phase === 'far' && distance !== null && (
        <p className="inline-warn" role="alert">
          {radiusHint(distance)}
        </p>
      )}

      {phase === 'error' && error && (
        <p className="inline-error" role="alert">
          {error}
        </p>
      )}

      <div className="flow-actions">
        <button
          type="button"
          className="button button--primary"
          onClick={handleLocate}
          disabled={phase === 'requesting'}
        >
          {phase === 'requesting' ? (
            <>
              <span className="spinner" aria-hidden="true" /> 正在获取位置…
            </>
          ) : (
            <>
              <Navigation size={16} aria-hidden="true" />
              {phase === 'far' || phase === 'error' ? '重新定位' : '获取位置并点亮'}
            </>
          )}
        </button>
        <button type="button" className="button button--ghost" onClick={handleSimulate}>
          <RotateCcw size={16} aria-hidden="true" /> 模拟到达此处
        </button>
      </div>

      {phase === 'far' && distance !== null && (
        <p className="muted small">你的草稿会保留，靠近后再回来提交即可。</p>
      )}
    </div>
  );
}
