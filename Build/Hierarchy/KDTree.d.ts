import { Point } from '../HelperClasses/Point';
export declare function pointsWithinRadius(items: PointWithId[], radius: number): Map<number, number[]>;
export declare function buildKDT(items: PointWithId[], depth: number): KDTNode | null;
export declare function collectWithinRadius(items: PointWithId[], tree: KDTNode | null, radius: number): Map<number, number[]>;
export interface KDTNode {
    left?: KDTNode;
    right?: KDTNode;
    item: PointWithId;
}
export interface PointWithId {
    point: Point;
    nodeId: number;
}
export declare function rangeQuery(node: KDTNode, center: Point, dSq: number, depth: number, out: number[]): void;
export declare const axes: ('x' | 'y' | 'z')[];
export declare function sqDist(a: Point, b: Point): number;
export declare function validateRadiusQueryInputs(items: PointWithId[], radius: number): PointWithId[];
