import { createKDDistanceStrategy } from './KDDistanceStrategy';
import { buildSimplifiedGraph } from './buildSimplifiedGraph';
import { Graph } from '../Core/Graph';
import { ClusterByDistanceOptions, ClusterStrategy, ClusterResult } from './types';
export declare function clusterByDistance(graph: Graph, options: ClusterByDistanceOptions): Promise<Graph>;
export declare function clusterByStrategy(graph: Graph, strategy: ClusterStrategy, options: Record<string, unknown>): Promise<Graph>;
export declare function applyClusterStrategy(graph: Graph, strategy: ClusterStrategy, options: Record<string, unknown>): ClusterResult;
export type { ClusterResult, ClusterStrategy, ClusterByDistanceOptions };
export { createKDDistanceStrategy, buildSimplifiedGraph };
declare const _default: {
    clusterByDistance: typeof clusterByDistance;
    clusterByStrategy: typeof clusterByStrategy;
};
export default _default;
