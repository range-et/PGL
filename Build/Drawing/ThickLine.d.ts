import { Line } from '../HelperClasses/Line';
import * as THREE from "three";
export declare function buildNonEmptyThickEdgesGroup(data: {
    polylines: THREE.Vector3[][];
    segmentPositions: number[];
    segmentEdgeIds: number[];
}, color: number, thickness: number): THREE.Group;
export declare function buildThickEdgesGroupFlow(edgeMap: Map<number, Line>, bounds: number, color: number, thickness: number): THREE.Group;
export declare function collectThickEdgePolylines(edgeMap: Map<number, Line>, bounds: number): {
    polylines: THREE.Vector3[][];
    segmentPositions: number[];
    segmentEdgeIds: number[];
};
export declare function createEmptyGroup(): THREE.Group;
export declare function createThickEdgesGroup(edgeMap: Map<number, Line>, bounds: number, color: number, thickness?: number): THREE.Group;
export declare function extractPolylines(data: {
    polylines: THREE.Vector3[][];
    segmentPositions: number[];
    segmentEdgeIds: number[];
}): THREE.Vector3[][];
export declare function hasPolylines(data: {
    polylines: THREE.Vector3[][];
    segmentPositions: number[];
    segmentEdgeIds: number[];
}): boolean;
export declare function packMeshLineOptions(color: number, lineWidth: number): {
    color: number;
    lineWidth: number;
};
export declare function toPixelWidth(thickness: number): number;
export declare function wrapPickableThickMesh(geometry: THREE.BufferGeometry, material: THREE.ShaderMaterial, data: {
    polylines: THREE.Vector3[][];
    segmentPositions: number[];
    segmentEdgeIds: number[];
}): THREE.Group;
