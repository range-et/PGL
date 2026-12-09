export declare function buildOctree(points: OctreePoint[], minX: number, minY: number, minZ: number, size: number, depth?: number): OctreeCell | null;
export declare function computeRepulsionForce(cell: OctreeCell | null, px: number, py: number, pz: number, excludeIndex: number, repulsionValue: number, theta: number, out: {
    fx: number;
    fy: number;
    fz: number;
}): void;
export interface OctreeCell {
    cx: number;
    cy: number;
    cz: number;
    count: number;
    size: number;
    children: OctreeCell[] | null;
    point: OctreePoint | null;
}
export interface OctreePoint {
    x: number;
    y: number;
    z: number;
    index: number;
}
export declare function partitionOctants(points: OctreePoint[], midX: number, midY: number, midZ: number): OctreePoint[][];
