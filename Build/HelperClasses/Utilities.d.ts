import { Point } from './Point';
export declare function calculateAverage(arr: number[]): number;
export declare function calculateDistance(p1: Point, p2: Point): number;
export declare function calculateSquaredDistance(p1: Point, p2: Point): number;
export declare function getRandomSubset(arr: any[], n: number): any[];
export declare function getRandomSubset_map(map: Map<number, any>, n: number): Map<number, any>;
declare const _default: {
    calculateAverage: typeof calculateAverage;
    calculateDistance: typeof calculateDistance;
    calculateSquaredDistance: typeof calculateSquaredDistance;
    getRandomSubset: typeof getRandomSubset;
    getRandomSubset_map: typeof getRandomSubset_map;
};
export default _default;
