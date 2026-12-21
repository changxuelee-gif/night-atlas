import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface BottomSheetProps {
  title: string;
  /** 变化时把内容滚回顶部并回到中档高度（用于进入点位详情） */
  resetKey?: string | null;
  children: ReactNode;
}

type SnapPoint = 'peek' | 'half' | 'full';

function snapHeights(): Record<SnapPoint, number> {
  const vh = window.innerHeight;
  return { peek: Math.round(vh * 0.2), half: Math.round(vh * 0.46), full: Math.round(vh * 0.86) };
}

/** 移动端可拖动底部抽屉：拖动 + 三档吸附 + 键盘按钮 */
export function BottomSheet({ title, resetKey, children }: BottomSheetProps) {
  const [height, setHeight] = useState(() => snapHeights().half);
  const [dragging, setDragging] = useState(false);
  const dragState = useRef<{ startY: number; startHeight: number } | null>(null);
  const heightRef = useRef(height);
  const bodyRef = useRef<HTMLDivElement>(null);
  heightRef.current = height;

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
    setHeight(snapHeights().half);
  }, [resetKey]);

  const applySnap = (snap: SnapPoint) => {
    setHeight(snapHeights()[snap]);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragState.current = { startY: event.clientY, startHeight: heightRef.current };
    setDragging(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragState.current) return;
    const { startY, startHeight } = dragState.current;
    const next = startHeight + (startY - event.clientY);
    const { peek, full } = snapHeights();
    setHeight(Math.min(full, Math.max(peek, next)));
  };

  const endDrag = () => {
    if (!dragState.current) return;
    dragState.current = null;
    setDragging(false);
    const points = snapHeights();
    const current = heightRef.current;
    const nearest = (Object.keys(points) as SnapPoint[]).reduce<SnapPoint>(
      (best, key) =>
        Math.abs(points[key] - current) < Math.abs(points[best] - current) ? key : best,
      'half',
    );
    setHeight(points[nearest]);
  };

  return (
    <section className={`sheet${dragging ? ' is-dragging' : ''}`} style={{ height }}>
      <div
        className="sheet__handle"
        role="separator"
        aria-label="拖动调整面板高度"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <span className="sheet__grip" aria-hidden="true" />
      </div>
      <header className="sheet__head">
        <h2>{title}</h2>
        <div className="sheet__snaps">
          <button
            type="button"
            className="icon-button icon-button--ghost"
            onClick={() => applySnap('peek')}
            aria-label="收起面板"
          >
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button icon-button--ghost"
            onClick={() => applySnap('full')}
            aria-label="展开面板"
          >
            <ChevronUp size={16} aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="sheet__body" ref={bodyRef}>{children}</div>
    </section>
  );
}
