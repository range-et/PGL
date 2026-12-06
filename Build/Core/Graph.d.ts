import { _Node } from './_Node';
import { Edge, EdgeData } from './Edge';
import { Point } from '../HelperClasses/Point';
import { Line } from '../HelperClasses/Line';
export declare class Graph {
    nodes: Map<number, _Node>;
    edges: Map<number, Edge>;
    private _nextEdgeId;
    constructor(nodes: Map<number, _Node>, edges: Map<number, Edge>);
    add_edge(start: number, end: number, data?: EdgeData): void;
    add_node(nodeID: number, data: _Node): void;
    apply_drawing_maps(layout: {
        pmap?: Map<number, Point>;
        emap?: Map<number, Line>;
    }): void;
    apply_edge_pos_maps(data: Map<number, Line>): void;
    apply_position_map(data: Map<number, Point>): void;
    constructAdjacencyList(): Promise<void>;
    static create(nodes: Map<number, _Node>, edges: Map<number, Edge>): Promise<Graph>;
    get_adjacency(): Map<number, number[]>;
    get_adjacency_matrix(): {
        matrix: Float32Array;
        nodeIds: number[];
    };
    get_edge_map(): Map<number, Line>;
    get_map(): {
        pmap: Map<number, Point>;
        emap: Map<number, Line>;
    };
    get_node_ids_order(): number[];
    get_position_map(): Map<number, Point>;
    initialize(): Promise<void>;
    printData(): void;
    remove_edge(edgeId: number): boolean;
    remove_node(nodeId: number): boolean;
}
export default Graph;
