import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

/**
 * Scratch pad: draw with a finger, Apple Pencil, stylus or mouse (PLAN.md 2a).
 * Two layers: blank "paper", and a see-through layer over the question.
 * Never saved, never graded; clears when the question changes.
 */

export type Layer = 'paper' | 'question';
export type Tool = 'ink' | 'blue' | 'orange' | 'eraser';
export type Mode = 'paper' | 'question';

const COLORS: Record<Exclude<Tool, 'eraser'>, string> = { ink: '#1B2540', blue: '#2457D6', orange: '#E8590C' };
const ERASER_WIDTH = 24;

interface Stroke {
  layer: Layer;
  eraser: boolean;
  color: string;
  /** Points in CSS pixels: x, y, line width */
  pts: [number, number, number][];
}

class ScratchStore {
  canvases: Partial<Record<Layer, HTMLCanvasElement>> = {};
  history: Stroke[] = [];
  current: { id: number; stroke: Stroke } | null = null;
  tool: Tool = 'ink';
  penSeen = false;
  onChange: () => void = () => {};
  onPenSeen: () => void = () => {};

  private drawSegment(canvas: HTMLCanvasElement, s: Stroke, a: [number, number, number], b: [number, number, number]) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = canvas.width / Math.max(1, canvas.clientWidth);
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = s.eraser ? 'destination-out' : 'source-over';
    ctx.strokeStyle = s.color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = s.eraser ? ERASER_WIDTH : b[2];
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
    ctx.restore();
  }

  redraw(layer: Layer) {
    const c = this.canvases[layer];
    if (!c) return;
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    for (const s of this.history) {
      if (s.layer !== layer) continue;
      s.pts.forEach((p, i) => this.drawSegment(c, s, s.pts[Math.max(0, i - 1)], p));
    }
  }

  hasInk(layer?: Layer) {
    return this.history.some((s) => !s.eraser && (!layer || s.layer === layer));
  }

  undo() {
    const s = this.history.pop();
    this.current = null;
    if (s) this.redraw(s.layer);
    this.onChange();
  }

  clear() {
    this.history = [];
    this.current = null;
    this.redraw('paper');
    this.redraw('question');
    this.onChange();
  }

  private point(e: PointerEvent, canvas: HTMLCanvasElement): [number, number, number] {
    const r = canvas.getBoundingClientRect();
    const k = canvas.clientWidth / Math.max(1, r.width);
    const pressure = e.pointerType === 'pen' ? e.pressure || 0.5 : 0.5;
    return [(e.clientX - r.left) * k, (e.clientY - r.top) * k, 2 + 4 * pressure];
  }

  handlers(layer: Layer) {
    return {
      onPointerDown: (e: ReactPointerEvent<HTMLCanvasElement>) => {
        if (e.pointerType === 'pen' && !this.penSeen) {
          this.penSeen = true;
          this.onPenSeen();
        }
        // Palm rejection: once a pen is used, fingers on the pad are ignored.
        if (e.pointerType === 'touch' && this.penSeen) return;
        if (this.current) return;
        const canvas = e.currentTarget;
        canvas.setPointerCapture?.(e.pointerId);
        e.preventDefault();
        const eraser = this.tool === 'eraser';
        const stroke: Stroke = {
          layer,
          eraser,
          color: eraser ? '#000' : COLORS[this.tool as Exclude<Tool, 'eraser'>],
          pts: [this.point(e.nativeEvent, canvas)],
        };
        this.current = { id: e.pointerId, stroke };
        this.history.push(stroke);
        this.drawSegment(canvas, stroke, stroke.pts[0], stroke.pts[0]);
      },
      onPointerMove: (e: ReactPointerEvent<HTMLCanvasElement>) => {
        const cur = this.current;
        if (!cur || cur.id !== e.pointerId) return;
        const canvas = e.currentTarget;
        // Coalesced events give a smoother line with a fast Pencil.
        const events = e.nativeEvent.getCoalescedEvents?.() ?? [];
        for (const ev of events.length ? events : [e.nativeEvent]) {
          const p = this.point(ev, canvas);
          const prev = cur.stroke.pts[cur.stroke.pts.length - 1];
          cur.stroke.pts.push(p);
          this.drawSegment(canvas, cur.stroke, prev, p);
        }
      },
      onPointerUp: (e: ReactPointerEvent<HTMLCanvasElement>) => {
        if (this.current?.id !== e.pointerId) return;
        this.current = null;
        this.onChange();
      },
    };
  }
}

interface ScratchValue {
  store: ScratchStore;
  mode: Mode;
  setMode: (m: Mode) => void;
  tool: Tool;
  setTool: (t: Tool) => void;
  penSeen: boolean;
  /** Changes when strokes change, so views can show "has your work" */
  version: number;
  /** The question layer takes touches only while this is true */
  overlayActive: boolean;
}

const ScratchContext = createContext<ScratchValue | null>(null);

export function useScratch(): ScratchValue {
  const v = useContext(ScratchContext);
  if (!v) throw new Error('useScratch outside ScratchProvider');
  return v;
}

export function ScratchProvider({
  resetKey,
  overlayEnabled,
  children,
}: {
  /** The scratch pad clears whenever this changes (the next question) */
  resetKey: string;
  /** False while the phone sheet is closed */
  overlayEnabled: boolean;
  children: ReactNode;
}) {
  const store = useMemo(() => new ScratchStore(), []);
  const [mode, setMode] = useState<Mode>('paper');
  const [tool, setToolState] = useState<Tool>('ink');
  const [penSeen, setPenSeen] = useState(false);
  const [version, setVersion] = useState(0);

  store.onChange = () => setVersion((v) => v + 1);
  store.onPenSeen = () => setPenSeen(true);

  useEffect(() => {
    store.clear();
  }, [resetKey, store]);

  const value: ScratchValue = {
    store,
    mode,
    setMode,
    tool,
    setTool: (t) => {
      store.tool = t;
      setToolState(t);
    },
    penSeen,
    version,
    overlayActive: overlayEnabled && mode === 'question',
  };
  return <ScratchContext.Provider value={value}>{children}</ScratchContext.Provider>;
}

/** A drawing canvas that fills its parent and keeps its ink when resized. */
export function ScratchCanvas({ layer, active, label }: { layer: Layer; active: boolean; label: string }) {
  const { store } = useScratch();
  const ref = useRef<HTMLCanvasElement>(null);
  const handlers = useMemo(() => store.handlers(layer), [store, layer]);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    store.canvases[layer] = c;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const w = Math.round(c.clientWidth * dpr);
      const h = Math.round(c.clientHeight * dpr);
      if (w && h && (c.width !== w || c.height !== h)) {
        c.width = w;
        c.height = h;
        store.redraw(layer);
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => {
      ro.disconnect();
      if (store.canvases[layer] === c) delete store.canvases[layer];
    };
  }, [store, layer]);

  return (
    <canvas
      ref={ref}
      className={`scratch-canvas ${layer === 'question' ? 'scratch-overlay' : ''}`}
      aria-label={label}
      style={{ pointerEvents: active ? 'auto' : 'none' }}
      {...handlers}
      onPointerCancel={handlers.onPointerUp}
    />
  );
}

const TOOLS: { id: Tool; label: string; dot: string }[] = [
  { id: 'ink', label: 'Dark pen', dot: COLORS.ink },
  { id: 'blue', label: 'Blue pen', dot: COLORS.blue },
  { id: 'orange', label: 'Orange pen', dot: COLORS.orange },
  { id: 'eraser', label: 'Eraser', dot: '#FFFFFF' },
];

export function ScratchModes() {
  const { mode, setMode } = useScratch();
  return (
    <div className="scratch-modes" role="group" aria-label="Where to draw">
      {(
        [
          ['paper', 'Blank paper'],
          ['question', 'On the question'],
        ] as const
      ).map(([id, label]) => (
        <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function ScratchTools({ compact = false }: { compact?: boolean }) {
  const { store, tool, setTool } = useScratch();
  return (
    <div className="scratch-tools" role="toolbar" aria-label="Scratch pad tools">
      {TOOLS.map((t) => (
        <button
          key={t.id}
          type="button"
          className="tool-btn"
          aria-label={t.label}
          aria-pressed={tool === t.id}
          onClick={() => setTool(t.id)}
        >
          <span className={`tool-dot ${t.id === 'eraser' ? 'eraser' : ''}`} style={{ background: t.dot }} />
        </button>
      ))}
      <span className="tool-sep" />
      <button type="button" className="tool-btn" aria-label="Undo" onClick={() => store.undo()}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 14L4 9l5-5" />
          <path d="M4 9h10.5a5.5 5.5 0 010 11H11" />
        </svg>
      </button>
      <button type="button" className={`tool-btn ${compact ? '' : 'wide'}`} aria-label="Clear all" onClick={() => store.clear()}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
        </svg>
        {!compact && <span>Clear</span>}
      </button>
    </div>
  );
}

/** The paper area with its grid, a tip when empty, and the Pencil status. */
export function ScratchPaper() {
  const { store, mode, penSeen, version } = useScratch();
  void version; // re-render when ink changes
  const empty = !store.hasInk('paper');
  return (
    <div className={`scratch-paper ${mode === 'question' ? 'dimmed' : ''}`}>
      <ScratchCanvas layer="paper" active={mode === 'paper'} label="Scratch paper" />
      {empty && mode === 'paper' && <div className="scratch-tip">Work it out here. It clears on the next question.</div>}
      <div className={`pen-chip ${penSeen ? 'on' : ''}`}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16.5 3.5l4 4L8 20H4v-4z" />
        </svg>
        {penSeen ? 'Pencil on · finger touches ignored' : 'Finger, Apple Pencil or mouse'}
      </div>
    </div>
  );
}
