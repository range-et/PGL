import { Graph } from '../Core/Graph';
import { Point } from '../HelperClasses/Point';
import { Line } from '../HelperClasses/Line';
import * as THREE from "three";
export declare function AddInModularityBasedPointGroups(graph: Graph, propertyName: string): Promise<{
    nodeGroups: Map<number, THREE.Group>;
    EdgeGroups: Map<number, THREE.Group>;
}>;
export declare function renderModularityGroup(graph: Graph, entry: {
    modularity: number;
    nodeIds: number[];
}): Promise<{
    modularity: number;
    vertices: THREE.Group;
    edges: THREE.Group;
}>;
export declare function AddBoxBasedImaging(nodeMap: Map<number, Point>, bounds?: number, color?: number, size?: number | number[]): THREE.Group;
export declare function AddCylinderBasedImaging(nodeMap: Map<number, Point>, divisonLength?: number, color?: number, size?: number | number[]): THREE.Group;
export declare function buildBoxInstancedMesh(nodeIds: number[], pmap: Map<number, Point>, bounds: number, color: number, sizes: number[]): THREE.InstancedMesh;
export declare function buildEdgeSegments(lineMap: Map<number, Line>, bounds: number): {
    positions: Float32Array;
    segmentEdgeIds: number[];
};
export declare function buildPointCloudGeometry(nodeIds: number[], pmap: Map<number, Point>, bounds: number, size: number | number[], color: number): THREE.BufferGeometry;
export declare function ChangeTheVertexColours(vertices: THREE.Points | THREE.Group, indexArray: number[], color: number): void;
export declare function collectModularityGroups(entries: Array<{
    modularity: number;
    vertices: THREE.Group;
    edges: THREE.Group;
}>): {
    nodeGroups: Map<number, THREE.Group>;
    EdgeGroups: Map<number, THREE.Group>;
};
export declare function createPointMaterial(alpha: number): THREE.ShaderMaterial;
export declare function DrawSimplifiedEdges(graph: Graph, amount: number, color?: number): THREE.Group;
export declare function DrawThickEdgesFromEdgeMap(edgeMap: Map<number, Line>, bounds: number, color?: number, thickness?: number): THREE.Group;
export declare function DrawThickPathFromNodeIds(graph: Graph, bounds: number, pathNodeIds: number[], color?: number, thickness?: number): THREE.Group;
export declare function DrawThinEdgesFromEdgeMap(lineMap: Map<number, Line>, bounds?: number, color?: number): THREE.Group;
export declare function DrawTHREEBoxBasedVertices(graph: Graph, bounds?: number, color?: number, size?: number | number[]): THREE.Group;
export declare function DrawTHREEBoxBasedVerticesMutable(graph: Graph, bounds?: number, color?: number, size?: number | number[]): MutableBoxVerticesResult;
export declare function DrawTHREEGraphEdgesThick(graph: Graph, bounds?: number, color?: number, thickness?: number): THREE.Group;
export declare function DrawTHREEGraphEdgesThin(graph: Graph, bounds?: number, color?: number): THREE.Group;
export declare function DrawTHREEGraphEdgesThinMutable(graph: Graph, bounds?: number, color?: number): MutableEdgesResult;
export declare function DrawTHREEGraphVertices(graph: Graph, bounds?: number, size?: number | number[], color?: number, alpha?: number): THREE.Group;
export declare function DrawTHREEGraphVerticesMutable(graph: Graph, bounds?: number, size?: number | number[], color?: number, alpha?: number): MutableVerticesResult;
export declare function extractModularityNodeIds(entry: {
    modularity: number;
    nodeIds: number[];
}): number[];
export declare function groupNodesByProperty(graph: Graph, propertyName: string): Array<{
    modularity: number;
    nodeIds: number[];
}>;
export interface MutableBoxVerticesResult {
    group: THREE.Group;
    updatePositions(positions: Float32Array | Map<number, Point>): void;
}
export interface MutableEdgesResult {
    group: THREE.Group;
    updateEdges(): void;
}
export interface MutableVerticesResult {
    group: THREE.Group;
    updatePositions(positions: Float32Array | Map<number, Point>): void;
}
export declare function packRenderedModularityGroup(entry: {
    modularity: number;
    nodeIds: number[];
}, vertices: THREE.Group, edges: THREE.Group): {
    modularity: number;
    vertices: THREE.Group;
    edges: THREE.Group;
};
export declare function ResetVertexColors(vertices: THREE.Points | THREE.Group): void;
declare const _default: {
    DrawTHREEGraphVertices: typeof DrawTHREEGraphVertices;
    DrawTHREEGraphVerticesMutable: typeof DrawTHREEGraphVerticesMutable;
    DrawTHREEGraphEdgesThick: typeof DrawTHREEGraphEdgesThick;
    DrawTHREEGraphEdgesThin: typeof DrawTHREEGraphEdgesThin;
    DrawTHREEGraphEdgesThinMutable: typeof DrawTHREEGraphEdgesThinMutable;
    DrawThickPathFromNodeIds: typeof DrawThickPathFromNodeIds;
    AddBoxBasedImaging: typeof AddBoxBasedImaging;
    AddInModularityBasedPointGroups: typeof AddInModularityBasedPointGroups;
    DrawThinEdgesFromEdgeMap: typeof DrawThinEdgesFromEdgeMap;
    DrawThickEdgesFromEdgeMap: typeof DrawThickEdgesFromEdgeMap;
    AddCylinderBasedImaging: typeof AddCylinderBasedImaging;
    DrawSimplifiedEdges: typeof DrawSimplifiedEdges;
    ChangeTheVertexColours: typeof ChangeTheVertexColours;
    ResetVertexColors: typeof ResetVertexColors;
    DrawTHREEBoxBasedVertices: typeof DrawTHREEBoxBasedVertices;
    DrawTHREEBoxBasedVerticesMutable: typeof DrawTHREEBoxBasedVerticesMutable;
};
export default _default;
