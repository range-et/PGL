import { Graph } from '../Core/Graph';
import { ClusterByDistanceOptions, ClusterResult } from './types';
export declare function createKDDistanceStrategy(): {
    cluster: (graph: Graph, options: ClusterByDistanceOptions) => ClusterResult;
};
export declare class UnionFind {
    private parent;
    private size;
    constructor();
    find(x: number): number;
    union(x: number, y: number): void;
}
