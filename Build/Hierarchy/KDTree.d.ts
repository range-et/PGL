import { Point } from '../HelperClasses/Point';
export declare function buildKDT(items: PointWithId[], depth: number): KDTNode | null;
export interface KDTNode {
    left?: KDTNode;
    right?: KDTNode;
    item: PointWithId;
}
export declare function pointsWithinRadius(items: PointWithId[], radius: number): Map<number, number[]>;
export interface PointWithId {
    point: Point;
    nodeId: number;
}
export declare function rangeQuery(node: KDTNode, center: Point, dSq: number, depth: number, out: number[]): void;
export declare const axes: ('x' | 'y' | 'z')[];
export declare function sqDist(a: Point, b: Point): number;
