import { Graph } from '../Core/Graph';
import { Point } from '../HelperClasses/Point';
import { Line } from '../HelperClasses/Line';
export declare function HivePlot(graph: Graph, selectedNode: number, step: number, startPosition: Point): Promise<{
    pmap: Map<any, any>;
    emap: Map<number, Line>;
}>;
export declare function simulateKamadaKawaiFlow(graph: Graph, iterations: number, simulationBound: number, cohesionValue: number, repulsionValue: number): Promise<Map<number, Point>>;
export declare function applyPositionMapToGraph(graph: Graph, pmap: Map<any, any>): Graph;
export declare function bundlePointStep(key: number, pnt: Point, returnArray: Map<number, Line>, distSq: number): Point;
export declare function computeHivePlotPositions(graph: Graph, dijkstraDepth: Map<number, number>, step: number, startPosition: Point): Map<any, any>;
export declare function computeNegativeCentroid(posMap: Map<number, Point>): Point;
export declare function DisplaceEdgeInY(lineMap: Map<number, Line>, displacement: number): Map<number, Line>;
export declare function DisplaceVertices(graph: Graph, parameter: string, displacement: number): void;
export declare function DrawEdgeBundling(lineMap: Map<number, Line>, iterations: number, distance: number): Promise<Map<number, Line>>;
export declare function DrawEdgeLines(graph: Graph, divDistance: number): Map<number, Line>;
export declare function DrawEdgeLinesDivisions(graph: Graph, numberOfDivs: number): Map<number, Line>;
export declare function getGraphAdjacency(graph: Graph): Map<number, number[]>;
export declare function initKamada2DPositions(adjList: Map<number, number[]>, simulationBound: number): {
    posMapX: Map<number, number>;
    posMapY: Map<number, number>;
};
export declare function InstanciateRandomPositions(graph: Graph): Map<number, Point>;
export declare function MoveEmap(lineMap: Map<number, Line>, displacement: Point): Map<number, Line>;
export declare function MoveGraph(graph: Graph, displacement: Point): void;
export declare function MovePmap(nodeMap: Map<number, Point>, displacement: Point): Map<number, Point>;
export declare function packHivePlotResult(pmap: Map<any, any>, emap: Map<number, Line>): {
    pmap: Map<any, any>;
    emap: Map<number, Line>;
};
export declare function runKamada2DIterations(graph: Graph, adjList: Map<number, number[]>, state: {
    posMapX: Map<number, number>;
    posMapY: Map<number, number>;
}, iterations: number, cohesionValue: number, repulsionValue: number): Map<number, Point>;
export declare function SimulateKamadaKawai(graph: Graph, iterations: number, simulationBound?: number, cohesionValue?: number, repulsionValue?: number): Promise<Map<number, Point>>;
export declare function stepKamada2DNode(node: number, graph: Graph, adjList: Map<number, number[]>, posMapX: Map<number, number>, posMapY: Map<number, number>, cohesionValue: number, repulsionValue: number): void;
export declare function UpdateEdgeLinesDist(graph: Graph, divDistance: number): void;
export declare function UpdateEdgeLinesDivs(graph: Graph, divs: number): void;
declare const _default: {
    SimulateKamadaKawai: typeof SimulateKamadaKawai;
    DrawEdgeLines: typeof DrawEdgeLines;
    DrawEdgeLinesDivisions: typeof DrawEdgeLinesDivisions;
    DrawEdgeBundling: typeof DrawEdgeBundling;
    HivePlot: typeof HivePlot;
    DisplaceEdgeInY: typeof DisplaceEdgeInY;
    MoveGraph: typeof MoveGraph;
    InstanciateRandomPositions: typeof InstanciateRandomPositions;
    DisplaceVertices: typeof DisplaceVertices;
    UpdateEdgeLinesDist: typeof UpdateEdgeLinesDist;
    UpdateEdgeLinesDivs: typeof UpdateEdgeLinesDivs;
};
export default _default;
