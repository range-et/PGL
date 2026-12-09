import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { Graph } from '../Core/Graph';
import { InteractionLayer, InteractionOptions } from './InteractionLayer';
import * as THREE from "three";
export declare class GraphDrawer3d {
    canvas: HTMLCanvasElement;
    width: number;
    height: number;
    geometryMap: Map<any, any>;
    materialMap: Map<any, any>;
    meshMap: Map<any, any>;
    controls: OrbitControls;
    renderer: THREE.WebGLRenderer;
    camera: THREE.PerspectiveCamera;
    scene: THREE.Scene;
    graphs: Map<number, Graph>;
    interactionLayer?: InteractionLayer;
    constructor(GraphDrawerOptions3d: GraphDrawer3dOptions);
    addVisElement(element: THREE.Group | THREE.Line | THREE.Points): void;
    disableInteraction(): void;
    enableInteraction(options: InteractionOptions): void;
    init(): Promise<void>;
    rendercall(): void;
}
export type GraphDrawer3dOptions = {
    canvas: HTMLCanvasElement;
    width: number;
    height: number;
    graph?: Graph;
    geometryMap?: Map<any, any>;
    materialMap?: Map<any, any>;
    meshMap?: Map<any, any>;
    controls?: OrbitControls;
    renderer?: THREE.WebGLRenderer;
    camera?: THREE.PerspectiveCamera;
    scene?: THREE.Scene;
};
declare const _default: {
    GraphDrawer3d: typeof GraphDrawer3d;
};
export default _default;
