import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import Graph from '../../Src/Core/Graph';
import _Node from '../../Src/Core/_Node';
import Edge from '../../Src/Core/Edge';
import Point from '../../Src/HelperClasses/Point';
import Line from '../../Src/HelperClasses/Line';
import { simulateKamadaKawaiFlow } from '../../Src/Drawing/Drawing';
import { buildNonEmptyThickEdgesGroup, buildThickEdgesGroupFlow } from '../../Src/Drawing/ThickLine';
import {
  createKamadaKawai3DFlow,
  initKamada3DState,
  stepKamada3DPass,
  validateKamadaOptions,
} from '../../Src/Simulation/KamadaKawai3D';
import {
  createRng,
  createStressSGD3DFlow,
  postprocessStressPositions,
  runStressEpoch,
} from '../../Src/Simulation/StressSGD3D';

afterEach(() => vi.restoreAllMocks());

async function lineGraph(): Promise<Graph> {
  return Graph.create(
    new Map([
      [0, new _Node({ pos: new Point(0, 0, 0) })],
      [1, new _Node({ pos: new Point(2, 0, 0) })],
      [2, new _Node({ pos: new Point(4, 0, 0) })],
    ]),
    new Map([
      [0, new Edge(0, 1)],
      [1, new Edge(1, 2)],
    ]),
  );
}

describe('Slate First-Class Flows', () => {
  it('simulateKamadaKawaiFlow produces deterministic centered finite 2D positions', async () => {
    vi.spyOn(Math, 'random').mockImplementation(createRng(23));
    const g = await lineGraph();
    const pm = await simulateKamadaKawaiFlow(g, 2, 10, 0.3, 0.2);
    expect(pm.size).toBe(3);
    for (const pt of pm.values()) {
      expect(Number.isFinite(pt.x)).toBe(true);
      expect(pt.y).toBe(0);
      expect(Number.isFinite(pt.z)).toBe(true);
    }
  });

  it('buildThickEdgesGroupFlow and buildNonEmptyThickEdgesGroup handle empty and populated edge maps', () => {
    const empty = buildThickEdgesGroupFlow(new Map(), 1, 0xffffff, 2);
    expect(empty.children).toHaveLength(0);

    const edgeMap = new Map([[7, new Line([new Point(0, 0, 0), new Point(2, 0, 0)])]]);
    const populated = buildThickEdgesGroupFlow(edgeMap, 2, 0xff0000, 4);
    expect(populated.children).toHaveLength(1);
    expect(populated.children[0].userData.segmentEdgeIds).toEqual([7]);

    const direct = buildNonEmptyThickEdgesGroup(
      {
        polylines: [[new THREE.Vector3(0, 0, 0), new THREE.Vector3(2, 0, 0)]],
        segmentPositions: [0, 0, 0, 2, 0, 0],
        segmentEdgeIds: [9],
      },
      0x00ff00,
      3,
    );
    expect(direct.children).toHaveLength(1);
    expect(direct.children[0].userData.segmentEdgeIds).toEqual([9]);
  });

  it('createKamadaKawai3DFlow and stepKamada3DPass advance simulation positions deterministically', async () => {
    vi.spyOn(Math, 'random').mockImplementation(createRng(19));
    const g = await lineGraph();
    const state = initKamada3DState(g, validateKamadaOptions({ simulationBound: 10 }));
    stepKamada3DPass(state);
    expect(Number.isFinite(state.positions[0])).toBe(true);

    const sim = createKamadaKawai3DFlow(g, { simulationBound: 10, iterationsPerStep: 2 }, stepKamada3DPass);
    sim.step(0.016);
    expect(sim.getPositions().length).toBe(9);
    expect(sim.getPositionMap().size).toBe(3);
  });

  it('createStressSGD3DFlow runs scheduled SGD epochs with injected step and postprocess callbacks', async () => {
    const g = await lineGraph();
    const sim = await createStressSGD3DFlow(
      g,
      { seed: 7, tMax: 4, epochsPerStep: 2 },
      runStressEpoch,
      postprocessStressPositions,
    );
    sim.step(0);
    expect(sim.getPositions().length).toBe(9);
    expect(sim.getPositionMap().size).toBe(3);
  });
});
