import * as THREE from "three";
export declare function appendPolylineRibbon(line: THREE.Vector3[], startV: number, startK: number, posArr: Float32Array, prevArr: Float32Array, nextArr: Float32Array, sideArr: Float32Array, indices: Uint16Array | Uint32Array): {
    v: number;
    k: number;
};
export declare function buildMeshLineGeometry(polylines: THREE.Vector3[][]): THREE.BufferGeometry;
