import { Line } from '../HelperClasses/Line';
export declare class Edge {
    start: number;
    end: number;
    data: any;
    constructor(start: number, end: number, data?: any);
}
export type EdgeData = {
    ldata?: Line;
} & Record<string, unknown>;
export default Edge;
