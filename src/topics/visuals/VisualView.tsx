// Draws any topic picture. Each kind lives in core, a, b or c.
import type { Visual } from '../types';
import { BlocksView, MoneyView, PairsView } from './a';
import { BarGraphView, LengthsView, PicGraphView, RulerView, ShapeView, SymmetryView, UnitsView } from './b';
import { GridView, PolygonView, RectView } from './c';
import { LinePlotView, LShapeView, TallyView, TapeView } from './d';
import { AngleView, AreaModelView, CoordsView, PrismView, PvChartView } from './e';
import { ArrayView, ClockView, EqualGroupsView, NumberLineView, ObjectsView, PartsView, SceneView, SequenceView, TenFramesView } from './core';
import { SciView } from '../../science/ui/SciView';
import './visuals.css';

/** small: inside an answer button or a worksheet choice. */
export function VisualView({ v, small }: { v: Visual; small?: boolean }) {
  switch (v.kind) {
    case 'objects':
      return <ObjectsView v={v} small={small} />;
    case 'scene':
      return <SceneView v={v} small={small} />;
    case 'sequence':
      return <SequenceView v={v} small={small} />;
    case 'tenframes':
      return <TenFramesView v={v} small={small} />;
    case 'clock':
      return <ClockView v={v} small={small} />;
    case 'array':
      return <ArrayView v={v} small={small} />;
    case 'equalgroups':
      return <EqualGroupsView v={v} small={small} />;
    case 'parts':
      return <PartsView v={v} small={small} />;
    case 'numberline':
      return <NumberLineView v={v} small={small} />;
    case 'money':
      return <MoneyView v={v} small={small} />;
    case 'blocks':
      return <BlocksView v={v} small={small} />;
    case 'pairs':
      return <PairsView v={v} small={small} />;
    case 'shape':
      return <ShapeView v={v} small={small} />;
    case 'symmetry':
      return <SymmetryView v={v} small={small} />;
    case 'lengths':
      return <LengthsView v={v} small={small} />;
    case 'units':
      return <UnitsView v={v} small={small} />;
    case 'ruler':
      return <RulerView v={v} small={small} />;
    case 'picgraph':
      return <PicGraphView v={v} small={small} />;
    case 'bargraph':
      return <BarGraphView v={v} small={small} />;
    case 'grid':
      return <GridView v={v} small={small} />;
    case 'rect':
      return <RectView v={v} small={small} />;
    case 'polygon':
      return <PolygonView v={v} small={small} />;
    case 'tape':
      return <TapeView v={v} small={small} />;
    case 'tally':
      return <TallyView v={v} small={small} />;
    case 'lineplot':
      return <LinePlotView v={v} small={small} />;
    case 'lshape':
      return <LShapeView v={v} small={small} />;
    case 'pvchart':
      return <PvChartView v={v} small={small} />;
    case 'areamodel':
      return <AreaModelView v={v} small={small} />;
    case 'angle':
      return <AngleView v={v} small={small} />;
    case 'coords':
      return <CoordsView v={v} small={small} />;
    case 'prism':
      return <PrismView v={v} small={small} />;
    case 'sci':
      return <SciView d={v.sci} small={small} />;
  }
}
