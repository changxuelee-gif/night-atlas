import { useEffect, useRef, useState } from 'react';
import { CalendarDays, RotateCcw, Sparkles, X } from 'lucide-react';
import { useNightAtlas } from '../hooks/useAppStore';
import { toDateKey } from '../utils/date';

interface DemoPanelProps {
  open: boolean;
  onClose: () => void;
  reduceMotion: boolean;
  onToggleReduceMotion: () => void;
  onSimulateCurrentSite: () => void;
  onRequestReset: () => void;
}

export function DemoPanel({
  open,
  onClose,
  reduceMotion,
  onToggleReduceMotion,
  onSimulateCurrentSite,
  onRequestReset,
}: DemoPanelProps) {
  const { state, dispatch, city, species } = useNightAtlas();
  const panelRef = useRef<HTMLDivElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    panelRef.current?.focus();
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="demo-panel"
      role="dialog"
      aria-label="原型演示工具"
      ref={panelRef}
      tabIndex={-1}
    >
      <header className="demo-panel__head">
        <h2>
          <Sparkles size={16} aria-hidden="true" /> 原型演示
        </h2>
        <button type="button" className="icon-button icon-button--ghost" onClick={onClose} aria-label="关闭演示面板">
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <p className="muted small">
        当前生效：{city.name} · {state.dateKey} · {species.name}。演示工具只影响本机，不改变正式日期规则。
      </p>

      <label className="field-label" htmlFor="demo-date">
        <CalendarDays size={14} aria-hidden="true" /> 演示日期
      </label>
      <div className="inline-row">
        <input
          id="demo-date"
          type="date"
          className="input"
          value={state.demoDate ?? state.dateKey}
          onChange={(event) =>
            dispatch({ type: 'set-demo-date', date: event.target.value || null })
          }
        />
        <button
          type="button"
          className="button button--ghost button--sm"
          onClick={() => dispatch({ type: 'set-demo-date', date: null })}
          disabled={state.demoDate === null}
        >
          回到 {toDateKey()}
        </button>
      </div>

      <div className="demo-panel__group">
        <button type="button" className="button button--ghost button--sm" onClick={onSimulateCurrentSite}>
          把位置设到当前观测点
        </button>
        <button type="button" className="button button--ghost button--sm" onClick={onToggleReduceMotion}>
          <Sparkles size={14} aria-hidden="true" /> 微光动画：{reduceMotion ? '已关闭' : '开启'}
        </button>
      </div>

      <div className="demo-panel__danger">
        {confirmReset ? (
          <div className="confirm-inline" role="alert">
            <p>将清除本机新增记录、点亮状态与草稿，确定吗？</p>
            <div className="inline-row">
              <button
                type="button"
                className="button button--danger button--sm"
                onClick={() => {
                  onRequestReset();
                  setConfirmReset(false);
                  onClose();
                }}
              >
                确认重置
              </button>
              <button type="button" className="button button--quiet button--sm" onClick={() => setConfirmReset(false)}>
                取消
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="button button--quiet button--sm" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={14} aria-hidden="true" /> 重置本机演示数据
          </button>
        )}
      </div>

      <p className="muted small">
        示例记录与物种说明为产品演示内容；真实定位仅用于距离校验，且不会上传。
      </p>
    </div>
  );
}
