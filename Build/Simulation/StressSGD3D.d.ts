import { Graph } from '../Core/Graph';
import { Point } from '../HelperClasses/Point';
export declare function createStressSGD3DFlow(graph: Graph, options: StressSGD3DOptions, stepEpoch: (positions: Float32Array, pairs: StressPairs, rng: () => number, eta: number, dims: 2 | 3) => void, postprocess: (positions: Float32Array, n: number, opts: ResolvedStressOptions, initialPositionsBackup: Float32Array | null) => void): Promise<StressSGD3DSimulation>;
export declare function assembleStressSimulationHandle(idx: StressGraphIndex, opts: ResolvedStressOptions, pairs: StressPairs, getEta: (epoch: number) => number, rng: () => number, init: {
    positions: Float32Array;
    initialPositionsBackup: Float32Array | null;
}, stepEpoch: (positions: Float32Array, pairs: StressPairs, rng: () => number, eta: number, dims: 2 | 3) => void, postprocess: (positions: Float32Array, n: number, opts: ResolvedStressOptions, initialPositionsBackup: Float32Array | null) => void): StressSGD3DSimulation;
export declare function buildStressScheduleForOpts(pairs: StressPairs, opts: ResolvedStressOptions): (epoch: number) => number;
export declare function computeStressPairs(graph: Graph, nodeIds: number[], idToIndex: Map<number, number>): StressPairs;
export declare function computeStressPairsForIndex(graph: Graph, idx: StressGraphIndex): StressPairs;
export declare function computeStressSchedule(pairs: StressPairs, eps: number, tMax: number): (t: number) => number;
export declare function createRng(seed: number): () => number;
export declare function createRngForOpts(opts: ResolvedStressOptions): () => number;
export declare function createStressSGD3D(graph: Graph, options?: StressSGD3DOptions): Promise<StressSGD3DSimulation>;
export declare function fisherYatesShuffle(pairs: StressPairs, rng: () => number): void;
export declare function initStressPositions(n: number, opts: ResolvedStressOptions, rng: () => number): {
    positions: Float32Array;
    initialPositionsBackup: Float32Array | null;
};
export declare function initStressPositionsForIndex(idx: StressGraphIndex, opts: ResolvedStressOptions, rng: () => number): {
    positions: Float32Array;
    initialPositionsBackup: Float32Array | null;
};
export declare function postprocessStressPositions(positions: Float32Array, n: number, opts: ResolvedStressOptions, initialPositionsBackup: Float32Array | null): void;
export declare function prepareStressGraphIndex(graph: Graph): StressGraphIndex;
export type ResolvedStressOptions = Omit<Required<StressSGD3DOptions>, "initialPositions"> & {
    initialPositions?: Float32Array;
};
export declare function runIndexBfs(source: number, neighbours: Uint32Array[], dist: Int32Array, queue: Uint32Array): void;
export declare function runStressEpoch(positions: Float32Array, pairs: StressPairs, rng: () => number, eta: number, dims: 2 | 3): void;
export interface StressGraphIndex {
    nodeIds: number[];
    n: number;
    idToIndex: Map<number, number>;
}
export interface StressPairs {
    i: Uint32Array;
    j: Uint32Array;
    d: Float32Array;
}
export interface StressSGD3DOptions {
    dimensions?: 2 | 3;
    simulationBound?: number;
    epochsPerStep?: number;
    centerPull?: number;
    scaleBound?: number;
    useSchedule?: boolean;
    learningRate?: number;
    tMax?: number;
    eps?: number;
    initialPositions?: Float32Array;
    initialPreservation?: number;
    seed?: number;
}
export interface StressSGD3DSimulation {
    step(deltaTime: number): void;
    getPositions(): Float32Array;
    getPositionMap(): Map<number, Point>;
}
export declare function validateStressOptions(options: StressSGD3DOptions, n: number): ResolvedStressOptions;
export declare function validateStressOptionsForIndex(options: StressSGD3DOptions, idx: StressGraphIndex): ResolvedStressOptions;
