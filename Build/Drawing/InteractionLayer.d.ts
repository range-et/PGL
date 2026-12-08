import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { Graph } from '../Core/Graph';
import { PointLike, Point } from '../HelperClasses/Point';
import * as THREE from "three";
export declare function buildEdgePickDetails(graph: Graph, edgeId: number): EdgePickDetails | null;
export declare function buildNodePickDetails(graph: Graph, nodeId: number): NodePickDetails;
export interface EdgePickDetails {
    edgeId: number;
    start: number;
    end: number;
    data: unknown;
}
export declare class InteractionLayer {
    private scene;
    private camera;
    private domElement;
    private graph;
    private options;
    private raycaster;
    private mouse;
    private hoverEnabled;
    private lastHoverNodeId;
    private lastHoverEdgeId;
    private dragNodeId;
    private wasDragging;
    private controls;
    private boundOnClick;
    private boundOnPointerMove;
    private boundOnPointerDown;
    private boundOnPointerUp;
    constructor(scene: THREE.Scene, camera: THREE.Camera, domElement: HTMLElement, graph: Graph, options: InteractionOptions);
    dispose(): void;
    private fireHoverCallbacks;
    private getDragPosition;
    private getMouseNDC;
    private onClick;
    private onPointerDown;
    private onPointerMove;
    private onPointerUp;
    private pick;
}
export interface InteractionOptions {
    graph: Graph;
    onNodeClick?: (details: NodePickDetails) => void;
    onEdgeClick?: (details: EdgePickDetails) => void;
    onNodeHover?: (details: NodePickDetails | null) => void;
    onEdgeHover?: (details: EdgePickDetails | null) => void;
    hoverEnabled?: boolean;
    enableNodeDrag?: boolean;
    onNodeDrag?: (nodeId: number, newPosition: PointLike) => void;
    controls?: OrbitControls;
}
export interface NodePickDetails {
    nodeId: number;
    data: unknown;
    neighbours: number[];
    position?: Point;
}
export declare function resolveEdgeId(intersection: THREE.Intersection): number | null;
export declare function resolveNodeId(intersection: THREE.Intersection): number | null;
