import { Graph } from '../Core/Graph';
export declare function BFSSearch(graph: Graph, node: number): Promise<Map<number, number>>;
export declare function Dijkstra(graph: Graph, startNode: number): Promise<Map<number, number>>;
export declare function GraphDiameter(graph: Graph): Promise<{
    start: number;
    end: number;
    distance: number;
}>;
export declare function SelectSubgraph(graph: Graph, nodeList: number[]): Promise<Graph>;
declare const _default: {
    GraphDiameter: typeof GraphDiameter;
    Dijkstra: typeof Dijkstra;
    BFSSearch: typeof BFSSearch;
    SelectSubgraph: typeof SelectSubgraph;
};
export default _default;
