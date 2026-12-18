import { Graph } from '../Core/Graph';
import { OctreeCell, OctreePoint } from './Octree';
import { Point } from '../HelperClasses/Point';
import * as glMatrix from "gl-matrix";
export declare function createKamadaKawai3DFlow(graph: Graph, options: KamadaKawai3DOptions, runPass: (state: Kamada3DState) => void): KamadaKawai3DSimulation;
export declare function stepKamada3DPass(state: Kamada3DState): void;
export declare function applyKamadaNodeStep(i: number, n: number, positions: Float32Array, nodeIds: number[], adj: Map<number, number[]>, idToIndex: Map<number, number>, opts: Required<KamadaKawai3DOptions>, scratch: KamadaScratch, useOctree: boolean, octree: OctreeCell | null): void;
export declare function assembleKamada3DHandle(state: Kamada3DState, runPass: (state: Kamada3DState) => void): KamadaKawai3DSimulation;
export declare function buildKamadaOctree(positions: Float32Array, octreePoints: OctreePoint[], n: number): OctreeCell | null;
export declare function buildOptionalKamadaOctree(state: Kamada3DState): OctreeCell | null;
export declare function createKamadaKawai3D(graph: Graph, options?: KamadaKawai3DOptions): KamadaKawai3DSimulation;
export declare function initKamada3DState(graph: Graph, opts: Required<KamadaKawai3DOptions>): Kamada3DState;
export interface Kamada3DState {
    opts: Required<KamadaKawai3DOptions>;
    nodeIds: number[];
    n: number;
    adj: Map<number, number[]>;
    idToIndex: Map<number, number>;
    positions: Float32Array;
    scratch: KamadaScratch;
    useOctree: boolean;
    octreePoints: OctreePoint[];
}
export interface KamadaKawai3DOptions {
    simulationBound?: number;
    cohesionValue?: number;
    repulsionValue?: number;
    centerPull?: number;
    iterationsPerStep?: number;
    useOctree?: boolean;
    octreeThreshold?: number;
    octreeTheta?: number;
}
export interface KamadaKawai3DSimulation {
    step(deltaTime: number): void;
    getPositions(): Float32Array;
    getPositionMap(): Map<number, Point>;
}
export interface KamadaScratch {
    force: glMatrix.vec3;
    diff: glMatrix.vec3;
    neighborAvg: glMatrix.vec3;
    posI: glMatrix.vec3;
    posJ: glMatrix.vec3;
}
export declare function stepAllKamada3DNodes(state: Kamada3DState, octree: OctreeCell | null): void;
export declare function validateKamadaOptions(options: KamadaKawai3DOptions): Required<KamadaKawai3DOptions>;
