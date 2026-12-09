import * as THREE from "three";
export declare function createMeshLineMaterial(options?: MeshLineMaterialOptions): THREE.ShaderMaterial;
export interface MeshLineMaterialOptions {
    color?: number;
    lineWidth?: number;
    resolution?: THREE.Vector2;
}
