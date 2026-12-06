import { Graph } from '../Core/Graph';
export declare function LoadGraphFromEdgeListText(edgeListText: string): Promise<Graph>;
export interface LoadGraphFromObjResult {
    graph: Graph;
    positions: Float32Array;
}
export declare function LoadGraphFromObjText(objText: string): Promise<LoadGraphFromObjResult>;
export declare function LoadZKC(): Promise<Graph>;
export declare function LoadZKCSimulated(): Promise<Graph>;
export declare function parseObjText(objText: string): {
    vertices: number[];
    edgeSet: Set<string>;
};
export declare function LoadDwt1005(): Promise<Graph>;
declare const _default: {
    LoadZKC: typeof LoadZKC;
    LoadZKCSimulated: typeof LoadZKCSimulated;
    LoadGraphFromEdgeListText: typeof LoadGraphFromEdgeListText;
    LoadGraphFromObjText: typeof LoadGraphFromObjText;
    LoadDwt1005: typeof LoadDwt1005;
};
export default _default;
