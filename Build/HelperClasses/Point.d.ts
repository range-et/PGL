export type NodeData = {
    pos?: PointLike;
} & Record<string, unknown>;
export declare class Point implements PointLike {
    x: number;
    y: number;
    z: number;
    constructor(x: number, y: number, z: number);
    translate(point: Point): void;
}
export type PointLike = {
    x: number;
    y: number;
    z: number;
};
export default Point;
