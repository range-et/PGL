import { Line } from '../HelperClasses/Line';
import * as THREE from "three";
export declare function createThickEdgesGroup(edgeMap: Map<number, Line>, bounds: number, color: number, thickness?: number): THREE.Group;
export declare function toPixelWidth(thickness: number): number;
