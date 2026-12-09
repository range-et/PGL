import { Point } from '../HelperClasses/Point';
import { Graph } from '../Core/Graph';
export interface ClusterByDistanceOptions {
    distanceThreshold: number;
}
export interface ClusterResult {
    nodeToCluster: Map<number, number>;
    clusterCentroids: Map<number, Point>;
    clusterIds: number[];
}
export interface ClusterStrategy {
    cluster(graph: Graph, options: Record<string, unknown>): ClusterResult;
}
