import { Point } from './Point';
import { Line } from './Line';
export declare function line_from_start_end_distance(start: Point, end: Point, distance: number): Line;
export declare function centroid(points: Point[]): Point;
export declare function computeDistanceDivisions(dist: number, distance: number): number;
export declare function line_from_start_end_divisions(start: Point, end: Point, divisions: number): Line;
declare const _default: {
    line_from_start_end_divisions: typeof line_from_start_end_divisions;
    line_from_start_end_distance: typeof line_from_start_end_distance;
    centroid: typeof centroid;
};
export default _default;
