import * as g from "three";
import { Controls as Lt, Vector3 as A, MOUSE as B, TOUCH as j, Quaternion as tt, Spherical as et, Vector2 as T, Ray as Ct, Plane as zt, MathUtils as jt } from "three";
import * as Ot from "gl-matrix";
class k {
  // slate: nodes/Core/Edge/Edge/constructor
  // intent: Construct an Edge from start, end, and optional data.
  // contract: Assign this.start = start; this.end = end; this.data = { ...data }; with zero extra branches.
  constructor(t, e, o = {}) {
    this.start = t, this.end = e, this.data = { ...o };
  }
}
class N {
  // slate: nodes/Core/Graph/Graph/constructor
  // intent: Construct a Graph from node and edge maps without building adjacency yet.
  // contract: Assign this.nodes = nodes; this.edges = edges;. Compute let maxEdgeId = -1; loop for (const id of edges.keys()) if (id > maxEdgeId) maxEdgeId = id; (never spread keys so 200k+ edges never overflow stack). Set this._nextEdgeId = maxEdgeId + 1.
  constructor(t, e) {
    this.nodes = t, this.edges = e;
    let o = -1;
    for (const s of e.keys())
      s > o && (o = s);
    this._nextEdgeId = o + 1;
  }
  // slate: nodes/Core/Graph/Graph/add_edge
  // intent: Add an edge with auto-incremented ID and update undirected neighbours on existing non-self-loop endpoints.
  // contract: Edge and EdgeData are already in scope (do NOT import). Create const newEdge = new Edge(start, end, data); const edgeId = this._nextEdgeId++; this.edges.set(edgeId, newEdge); const startNode = this.nodes.get(start); const endNode = this.nodes.get(end); if (start !== end) { if (startNode && !startNode.neighbours.includes(end)) startNode.neighbours.push(end); if (endNode && !endNode.neighbours.includes(start)) endNode.neighbours.push(start); }.
  add_edge(t, e, o = {}) {
    const s = new k(t, e, o), i = this._nextEdgeId++;
    this.edges.set(i, s);
    const r = this.nodes.get(t), a = this.nodes.get(e);
    t !== e && (r && !r.neighbours.includes(e) && r.neighbours.push(e), a && !a.neighbours.includes(t) && a.neighbours.push(t));
  }
  // slate: nodes/Core/Graph/Graph/add_node
  // intent: Insert or replace a _Node in this.nodes by nodeID.
  // contract: Call this.nodes.set(nodeID, data);.
  add_node(t, e) {
    this.nodes.set(t, e);
  }
  // slate: nodes/Core/Graph/Graph/apply_drawing_maps
  // intent: Apply optional node position map and edge line map to the graph.
  // contract: Point and Line are already in scope (do NOT import). If (layout.pmap) this.apply_position_map(layout.pmap); if (layout.emap) this.apply_edge_pos_maps(layout.emap);.
  apply_drawing_maps(t) {
    t.pmap && this.apply_position_map(t.pmap), t.emap && this.apply_edge_pos_maps(t.emap);
  }
  // slate: nodes/Core/Graph/Graph/apply_edge_pos_maps
  // intent: Merge Line geometry (ldata) from a Map<number, Line> onto matching edges.
  // contract: Line is already in scope (do NOT import). For each key of data.keys(), set this.edges.get(key)!.data = { ...this.edges.get(key)!.data, ldata: data.get(key) }; with zero extra null-check branches.
  apply_edge_pos_maps(t) {
    for (const e of t.keys())
      this.edges.get(e).data = { ...this.edges.get(e).data, ldata: t.get(e) };
  }
  // slate: nodes/Core/Graph/Graph/apply_position_map
  // intent: Merge pos coordinates from a Map<number, Point> onto matching nodes.
  // contract: Point is already in scope (do NOT import). For each n of data.keys(), set this.nodes.get(n)!.data = { ...this.nodes.get(n)!.data, pos: data.get(n) }; with zero extra null-check branches.
  apply_position_map(t) {
    for (const e of t.keys())
      this.nodes.get(e).data = { ...this.nodes.get(e).data, pos: t.get(e) };
  }
  // slate: nodes/Core/Graph/Graph/constructAdjacencyList
  // intent: Rebuild deduplicated, self-loop-free undirected adjacency lists from this.edges.
  // contract: Reset every node.neighbours = [] in this.nodes.values(). Loop this.edges: for each edge, if this.nodes.get(edge.start) exists push edge.end, and if this.nodes.get(edge.end) exists push edge.start. Then await Promise.resolve(). Then for each key of this.nodes.keys(), deduplicate via new_neigh = [...new Set(neighs)], remove self-loop if new_neigh.indexOf(key) > -1 via splice(selfIndex, 1), and assign back to node.neighbours. Keep minimal branches for 100% coverage. NOTE FOR TESTS: Graph, _Node, and Edge are ALREADY in scope — NEVER declare local class Graph, class _Node, or class Edge inside test(); instantiate the real Graph, _Node, and Edge directly and await g.constructAdjacencyList().
  async constructAdjacencyList() {
    for (const t of this.nodes.values())
      t.neighbours = [];
    for (const t of this.edges.values())
      this.nodes.has(t.start) && this.nodes.get(t.start).neighbours.push(t.end), this.nodes.has(t.end) && this.nodes.get(t.end).neighbours.push(t.start);
    await Promise.resolve();
    for (const t of this.nodes.keys()) {
      const e = this.nodes.get(t), o = [...new Set(e.neighbours)], s = o.indexOf(t);
      s > -1 && o.splice(s, 1), e.neighbours = o;
    }
  }
  // slate: nodes/Core/Graph/Graph/create
  // intent: Construct and asynchronously initialize a Graph from nodes and edges.
  // contract: const g = new Graph(nodes, edges); await g.initialize(); return g;.
  static async create(t, e) {
    const o = new N(t, e);
    return await o.initialize(), o;
  }
  // slate: nodes/Core/Graph/Graph/get_adjacency
  // intent: Return a Map from each node ID to its neighbours array.
  // contract: Create SparseMap = new Map<number, number[]>(); iterate key of this.nodes.keys() setting SparseMap.set(key, this.nodes.get(key)!.neighbours); return SparseMap.
  get_adjacency() {
    const t = /* @__PURE__ */ new Map();
    for (const e of this.nodes.keys())
      t.set(e, this.nodes.get(e).neighbours);
    return t;
  }
  // slate: nodes/Core/Graph/Graph/get_adjacency_matrix
  // intent: Build a row-major n-by-n Float32Array adjacency matrix and matching nodeIds order.
  // contract: Call const nodeIds = this.get_node_ids_order(); const n = nodeIds.length; const matrix = new Float32Array(n * n); const adj = this.get_adjacency(); map nodeIds to indices 0..n-1, then for each row i read const neighbours = adj.get(nodeIds[i])!; (NO || [] fallback!) and set matrix[i * n + j] = 1 when nbId has index j !== undefined. Return { matrix, nodeIds }.
  get_adjacency_matrix() {
    const t = this.get_node_ids_order(), e = t.length, o = new Float32Array(e * e), s = this.get_adjacency(), i = /* @__PURE__ */ new Map();
    for (let r = 0; r < e; r++)
      i.set(t[r], r);
    for (let r = 0; r < e; r++) {
      const a = t[r], c = s.get(a);
      for (const l of c) {
        const d = i.get(l);
        d !== void 0 && (o[r * e + d] = 1);
      }
    }
    return { matrix: o, nodeIds: t };
  }
  // slate: nodes/Core/Graph/Graph/get_edge_map
  // intent: Collect non-null ldata Line objects keyed by edge ID.
  // contract: Line is already in scope (do NOT import). Create lines = new Map<number, Line>(); for each key of this.edges.keys(), const ldata = this.edges.get(key)!.data.ldata; if (ldata != null) lines.set(key, ldata); return lines.
  get_edge_map() {
    const t = /* @__PURE__ */ new Map();
    for (const e of this.edges.keys()) {
      const o = this.edges.get(e).data.ldata;
      o != null && t.set(e, o);
    }
    return t;
  }
  // slate: nodes/Core/Graph/Graph/get_map
  // intent: Return both the node position map (pmap) and edge line map (emap).
  // contract: Point and Line are already in scope (do NOT import). Return { pmap: this.get_position_map(), emap: this.get_edge_map() };.
  get_map() {
    const t = this.get_position_map(), e = this.get_edge_map();
    return { pmap: t, emap: e };
  }
  // slate: nodes/Core/Graph/Graph/get_node_ids_order
  // intent: Return node IDs in deterministic Map insertion order.
  // contract: Return Array.from(this.nodes.keys());.
  get_node_ids_order() {
    return Array.from(this.nodes.keys());
  }
  // slate: nodes/Core/Graph/Graph/get_position_map
  // intent: Collect non-null data.pos Point objects keyed by node ID.
  // contract: Point is already in scope (do NOT import). Create pmap = new Map<number, Point>(); for each nodeId of this.nodes.keys(), const pos = this.nodes.get(nodeId)!.data.pos; if (pos != null) pmap.set(nodeId, pos); return pmap. Do NOT use optional chaining (?.) so there are zero extra nullish branches.
  get_position_map() {
    const t = /* @__PURE__ */ new Map();
    for (const e of this.nodes.keys()) {
      const o = this.nodes.get(e).data.pos;
      o != null && t.set(e, o);
    }
    return t;
  }
  // slate: nodes/Core/Graph/Graph/initialize
  // intent: Initialize the graph by constructing its node adjacency list.
  // contract: await this.constructAdjacencyList();.
  async initialize() {
    await this.constructAdjacencyList();
  }
  // slate: nodes/Core/Graph/Graph/printData
  // intent: Log a summary line reporting node and edge counts.
  // contract: Call console.log("This is a graph with " + this.nodes.size + " nodes and " + this.edges.size + " edges");.
  printData() {
    console.log("This is a graph with " + this.nodes.size + " nodes and " + this.edges.size + " edges");
  }
  // slate: nodes/Core/Graph/Graph/remove_edge
  // intent: Remove an edge by ID and update endpoint adjacency lists only if no parallel edge remains.
  // contract: const edge = this.edges.get(edgeId); if (!edge) return false; const { start, end } = edge; this.edges.delete(edgeId); const stillConnected = [...this.edges.values()].some(other => (other.start === start && other.end === end) || (other.start === end && other.end === start)); if (!stillConnected) { const startNode = this.nodes.get(start); const endNode = this.nodes.get(end); if (startNode) startNode.neighbours = startNode.neighbours.filter(id => id !== end); if (endNode) endNode.neighbours = endNode.neighbours.filter(id => id !== start); } return true;. NOTE FOR TESTS: Graph, _Node, and Edge are ALREADY in scope — NEVER declare local class _Node or class Edge inside test(); instantiate the real Graph and _Node directly.
  remove_edge(t) {
    const e = this.edges.get(t);
    if (!e) return !1;
    const { start: o, end: s } = e;
    if (this.edges.delete(t), ![...this.edges.values()].some(
      (r) => r.start === o && r.end === s || r.start === s && r.end === o
    )) {
      const r = this.nodes.get(o), a = this.nodes.get(s);
      r && (r.neighbours = r.neighbours.filter((c) => c !== s)), a && (a.neighbours = a.neighbours.filter((c) => c !== o));
    }
    return !0;
  }
  // slate: nodes/Core/Graph/Graph/remove_node
  // intent: Remove a node, all incident edges, and references to nodeId in remaining neighbours.
  // contract: if (!this.nodes.has(nodeId)) return false; for (const [edgeId, edge] of this.edges) { if (edge.start === nodeId || edge.end === nodeId) this.edges.delete(edgeId); } this.nodes.delete(nodeId); for (const node of this.nodes.values()) { node.neighbours = node.neighbours.filter(id => id !== nodeId); } return true;.
  remove_node(t) {
    if (!this.nodes.has(t)) return !1;
    for (const [e, o] of this.edges)
      (o.start === t || o.end === t) && this.edges.delete(e);
    this.nodes.delete(t);
    for (const e of this.nodes.values())
      e.neighbours = e.neighbours.filter((o) => o !== t);
    return !0;
  }
}
class C {
  // slate: nodes/Core/_Node/_Node/constructor
  // intent: Construct a _Node by shallow-copying data and initializing neighbours to an empty array.
  // contract: Set this.data = { ...data }; this.neighbours = []; with zero extra branches.
  constructor(t = {}) {
    this.data = { ...t }, this.neighbours = [];
  }
}
async function ct(n, t) {
  const e = n.get_adjacency(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set([t]), i = [t];
  o.set(t, -1);
  for (let r = 0; r < i.length; r++) {
    const a = i[r], c = e.get(a) ?? [];
    for (const l of c)
      !s.has(l) && e.has(l) && (s.add(l), i.push(l), o.set(l, a));
  }
  return o;
}
async function H(n, t) {
  const e = await ct(n, t), o = /* @__PURE__ */ new Map();
  for (const [i, r] of e)
    o.set(i, i === t ? 0 : o.get(r) + 1);
  const s = /* @__PURE__ */ new Map();
  for (const i of n.nodes.keys()) {
    const r = o.get(i);
    r !== void 0 && s.set(i, r);
  }
  return s;
}
async function Rt(n) {
  const t = [...n.nodes.keys()];
  if (t.length === 0) return { start: 0, end: 0, distance: 0 };
  if (t.length === 1) return { start: t[0], end: t[0], distance: 0 };
  const e = n.get_adjacency(), o = t.filter((u) => e.get(u).length > 0), s = o.length > 0 ? o : t, i = s[Math.floor(Math.random() * s.length)], r = await H(n, i);
  let a = i, c = 0;
  for (const [u, f] of r)
    f > c && (c = f, a = u);
  const l = await H(n, a);
  let d = a, h = 0;
  for (const [u, f] of l)
    f > h && (h = f, d = u);
  return { start: a, end: d, distance: h };
}
async function lt(n, t) {
  const e = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const i of t) {
    const r = n.nodes.get(i);
    r && e.set(i, new C(r.data));
  }
  let s = 0;
  for (const i of n.edges.values())
    e.has(i.start) && e.has(i.end) && o.set(s++, new k(i.start, i.end, i.data));
  return await N.create(e, o);
}
const gn = { GraphDiameter: Rt, Dijkstra: H, BFSSearch: ct, SelectSubgraph: lt };
class E {
  // slate: nodes/HelperClasses/Point/Point/constructor
  // intent: Construct a 3D Point from x, y, and z coordinates.
  // contract: Assign this.x = x; this.y = y; this.z = z; with zero extra branches.
  constructor(t, e, o) {
    this.x = t, this.y = e, this.z = o;
  }
  // slate: nodes/HelperClasses/Point/Point/translate
  // intent: Displace this Point in-place by adding another Point vector.
  // contract: Mutate this.x += point.x; this.y += point.y; this.z += point.z; returning void.
  translate(t) {
    this.x += t.x, this.y += t.y, this.z += t.z;
  }
}
const nt = {
  nodes: [
    0,
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    12,
    13,
    14,
    15,
    16,
    17,
    18,
    19,
    20,
    21,
    22,
    23,
    24,
    25,
    26,
    27,
    28,
    29,
    30,
    31,
    32,
    33
  ],
  edges: [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
    [0, 6],
    [0, 7],
    [0, 8],
    [0, 10],
    [0, 11],
    [0, 12],
    [0, 13],
    [0, 17],
    [0, 19],
    [0, 21],
    [0, 31],
    [1, 2],
    [1, 3],
    [1, 7],
    [1, 13],
    [1, 17],
    [1, 19],
    [1, 21],
    [1, 30],
    [2, 3],
    [2, 7],
    [2, 8],
    [2, 9],
    [2, 13],
    [2, 27],
    [2, 28],
    [2, 32],
    [3, 7],
    [3, 12],
    [3, 13],
    [4, 6],
    [4, 10],
    [5, 6],
    [5, 10],
    [5, 16],
    [6, 16],
    [8, 30],
    [8, 32],
    [8, 33],
    [9, 33],
    [13, 33],
    [14, 32],
    [14, 33],
    [15, 32],
    [15, 33],
    [18, 32],
    [18, 33],
    [19, 33],
    [20, 32],
    [20, 33],
    [22, 32],
    [22, 33],
    [23, 25],
    [23, 27],
    [23, 29],
    [23, 32],
    [23, 33],
    [24, 25],
    [24, 27],
    [24, 31],
    [25, 31],
    [26, 29],
    [26, 33],
    [27, 33],
    [28, 31],
    [28, 33],
    [29, 32],
    [29, 33],
    [30, 32],
    [30, 33],
    [31, 32],
    [31, 33],
    [32, 33]
  ]
};
async function ht(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (let s = 0; s < n.length; s++)
    e.set(n[s], new C(n[s].data));
  const o = /* @__PURE__ */ new Map();
  for (let s = 0; s < t.length; s++)
    o.set(s, new k(t[s][0], t[s][1], t[s].data));
  return await N.create(e, o);
}
const yn = { ConstructGraphNodeEdgesList: ht }, K = {
  nodes: [
    { id: 0, px: 0.09083423378081436, py: 1.164162667707135, member: 0 },
    { id: 1, px: -0.5395391223661004, py: 0.8787097882002372, member: 0 },
    { id: 2, px: 0.25483951690897244, py: -0.011894166387290125, member: 0 },
    { id: 3, px: 0.5292273814873625, py: 0.8137715604013231, member: 0 },
    { id: 4, px: 0.6759740200024705, py: 2.010590015934319, member: 3 },
    { id: 5, px: 0.6648725961138767, py: 2.3765595730406712, member: 3 },
    { id: 6, px: -0.015476857282255526, py: 2.421851366492045, member: 3 },
    { id: 7, px: 0.9923183157183725, py: 0.7358251458599251, member: 0 },
    { id: 8, px: -0.6148021363450372, py: -0.03465499210385469, member: 1 },
    { id: 9, px: 0.24714516178546894, py: -1.012380550604274, member: 0 },
    { id: 10, px: 1.3293288757439443, py: 1.8641805845025743, member: 3 },
    { id: 11, px: -0.6571791278403557, py: 2.2163816367270526, member: 0 },
    { id: 12, px: 1.5181044222926994, py: 1.3282665066698078, member: 0 },
    { id: 13, px: -0.2979203330003603, py: 0.18438685313887027, member: 0 },
    { id: 14, px: -1.7502345807734376, py: -1.0935551887354324, member: 1 },
    { id: 15, px: -1.630224787934251, py: -1.5015879850995024, member: 1 },
    { id: 16, px: 0.5585243394360673, py: 3.5, member: 3 },
    { id: 17, px: -0.9776584881745712, py: 1.799718659872538, member: 0 },
    { id: 18, px: -1.385649185975611, py: -1.870388302312794, member: 1 },
    { id: 19, px: -0.9638464461397331, py: 0.24226946279518707, member: 0 },
    { id: 20, px: -1.0268125129631975, py: -2.1543990524894148, member: 1 },
    { id: 21, px: -1.3061680833745626, py: 1.527228276383933, member: 0 },
    { id: 22, px: -0.5552461198316926, py: -2.2498070887997685, member: 1 },
    { id: 23, px: 0.8262268914348979, py: -1.804253160744954, member: 2 },
    { id: 24, px: 1.9952840970427212, py: -1.0382885070400036, member: 2 },
    { id: 25, px: 1.9207660053211613, py: -0.5823795272244723, member: 2 },
    { id: 26, px: -0.1664715343791652, py: -2.6527209168204373, member: 1 },
    { id: 27, px: 0.9961959436268844, py: -1.0143754028553023, member: 2 },
    { id: 28, px: 0.6488880579857091, py: -1.024671500275854, member: 2 },
    { id: 29, px: 0.2398196340697841, py: -2.171491081802323, member: 1 },
    { id: 30, px: -1.3348117368940753, py: -0.31290471156377053, member: 1 },
    { id: 31, px: 0.6901260074375327, py: -0.2526601933356052, member: 2 },
    { id: 32, px: -0.6030949145287146, py: -1.0927507849665647, member: 1 },
    { id: 33, px: -0.3533395323856202, py: -1.1887389845640028, member: 1 }
  ],
  edges: [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
    [0, 6],
    [0, 7],
    [0, 8],
    [0, 10],
    [0, 11],
    [0, 12],
    [0, 13],
    [0, 17],
    [0, 19],
    [0, 21],
    [0, 31],
    [1, 2],
    [1, 3],
    [1, 7],
    [1, 13],
    [1, 17],
    [1, 19],
    [1, 21],
    [1, 30],
    [2, 3],
    [2, 7],
    [2, 8],
    [2, 9],
    [2, 13],
    [2, 27],
    [2, 28],
    [2, 32],
    [3, 7],
    [3, 12],
    [3, 13],
    [4, 6],
    [4, 10],
    [5, 6],
    [5, 10],
    [5, 16],
    [6, 16],
    [8, 30],
    [8, 32],
    [8, 33],
    [9, 33],
    [13, 33],
    [14, 32],
    [14, 33],
    [15, 32],
    [15, 33],
    [18, 32],
    [18, 33],
    [19, 33],
    [20, 32],
    [20, 33],
    [22, 32],
    [22, 33],
    [23, 25],
    [23, 27],
    [23, 29],
    [23, 32],
    [23, 33],
    [24, 25],
    [24, 27],
    [24, 31],
    [25, 31],
    [26, 29],
    [26, 33],
    [27, 33],
    [28, 31],
    [28, 33],
    [29, 32],
    [29, 33],
    [30, 32],
    [30, 33],
    [31, 32],
    [31, 33],
    [32, 33]
  ]
};
class F {
  // slate: nodes/HelperClasses/Line/Line/constructor
  // intent: Construct a Line by cloning each Point from the input array.
  // contract: Point is already in scope (do NOT import it). Initialize this.points = []; iterate points and push new Point(p.x, p.y, p.z) so mutating points later never mutates the caller inputs.
  constructor(t) {
    this.points = [];
    for (let e = 0; e < t.length; e++) {
      const o = t[e];
      this.points.push(new E(o.x, o.y, o.z));
    }
  }
}
function I(n) {
  let t = 0;
  for (let o = 0; o < n.length; o++)
    t += n[o];
  const e = t / n.length;
  return Number.isNaN(e) ? 0 : e;
}
function dt(n, t) {
  const e = n.x - t.x, o = n.y - t.y, s = n.z - t.z;
  return Math.sqrt(e * e + o * o + s * s);
}
function ut(n, t) {
  const e = n.x - t.x, o = n.y - t.y, s = n.z - t.z;
  return e * e + o * o + s * s;
}
function Ut(n, t) {
  const e = n.length;
  if (t > e) throw new RangeError("getRandom: more elements taken than available");
  const o = new Array(t), s = new Array(e);
  let i = e;
  for (; t--; ) {
    const r = Math.floor(Math.random() * i);
    o[t] = n[r in s ? s[r] : r], s[r] = i - 1 in s ? s[i - 1] : i - 1, i--;
  }
  return o;
}
function Bt(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const o of n.keys())
    Math.random() < t && e.set(o, n.get(o));
  return e;
}
const _n = {
  calculateAverage: I,
  calculateDistance: dt,
  calculateSquaredDistance: ut,
  getRandomSubset: Ut,
  getRandomSubset_map: Bt
};
function b(n, t, e, o) {
  const s = e === void 0 ? -1 / 0 : e, i = o === void 0 ? 1 / 0 : o;
  if (!Number.isFinite(n) || n < s || n > i)
    throw new RangeError(`${t} must be finite and between ${s} and ${i}`);
}
function L(n, t, e = 0) {
  if (!Number.isSafeInteger(n) || n < e)
    throw new RangeError(`${t} must be a safe integer >= ${e}`);
}
function ft(n) {
  if (n.length === 0)
    throw new RangeError("centroid requires at least one point");
  let t = 0, e = 0, o = 0;
  for (const s of n)
    t += s.x, e += s.y, o += s.z;
  return new E(t / n.length, e / n.length, o / n.length);
}
function $(n, t, e) {
  b(e, "distance", Number.MIN_VALUE);
  const o = dt(n, t), s = Math.round(o / e) + 2;
  return V(n, t, s);
}
function V(n, t, e) {
  L(e, "divisions", 1);
  const o = [];
  for (let s = 0; s <= e; s++) {
    const i = s / e;
    o.push(new E(
      (1 - i) * n.x + i * t.x,
      (1 - i) * n.y + i * t.y,
      (1 - i) * n.z + i * t.z
    ));
  }
  return new F(o);
}
const wn = {
  line_from_start_end_divisions: V,
  line_from_start_end_distance: $,
  centroid: ft
};
function Ft(n, t, e, o) {
  const s = [], i = [], r = [];
  for (const a of e.keys())
    if (a !== n) {
      const c = e.get(a);
      for (let l = 1; l <= c.points.length - 2; l++) {
        const d = c.points[l];
        ut(t, d) <= o && (s.push(d.x - t.x), i.push(d.y - t.y), r.push(d.z - t.z));
      }
    }
  return new E(
    t.x + 0.8 * I(s),
    t.y + 0.8 * I(i),
    t.z + 0.8 * I(r)
  );
}
function Gt(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const [o, s] of n) {
    const i = s.points.map((a) => new E(a.x, a.y, a.z)), r = new F(i);
    e.set(o, r);
  }
  for (const o of e.values()) {
    if (o.points.length < 2) continue;
    const s = o.points.length - 1;
    for (let i = 0; i < o.points.length; i++) {
      const r = Math.sin(Math.PI * i / s);
      o.points[i].y += t * r;
    }
  }
  return e;
}
function Ht(n, t, e) {
  const o = (i) => {
    const r = i[t];
    return typeof r == "number" ? r : Number(r) || 0;
  };
  let s = 0;
  for (const i of n.nodes.values()) {
    const r = o(i.data);
    r >= s && (s = r);
  }
  for (const i of n.nodes.values()) {
    const r = o(i.data);
    let a = s > 0 ? r / s * e : 0;
    a = Math.min(e, Math.max(0, a)), i.data.pos.y = a;
  }
}
async function pt(n, t, e) {
  const o = /* @__PURE__ */ new Map();
  for (const [i, r] of n)
    o.set(i, new F(r.points));
  const s = Math.pow(e, 2);
  for (let i = 0; i < t; i++)
    for (const r of o.keys()) {
      const a = o.get(r);
      for (let c = 1; c < a.points.length - 1; c++)
        a.points[c] = Ft(r, a.points[c], o, s);
    }
  return o;
}
function Q(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const o of n.edges.keys()) {
    const s = n.edges.get(o), i = n.nodes.get(s.start).data.pos, r = n.nodes.get(s.end).data.pos;
    e.set(o, $(i, r, t));
  }
  return e;
}
function Yt(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const o of n.edges.keys()) {
    const s = n.edges.get(o), i = n.nodes.get(s.start).data.pos, r = n.nodes.get(s.end).data.pos;
    e.set(o, V(i, r, t));
  }
  return e;
}
async function Vt(n, t, e, o) {
  const s = n.get_adjacency(), i = await H(n, t);
  let r = 0;
  for (const p of i.values()) p > r && (r = p);
  if ([...s.keys()].some((p) => !i.has(p))) {
    r += 1;
    for (const p of s.keys()) i.has(p) || i.set(p, r);
  }
  const c = /* @__PURE__ */ new Map();
  for (let p = 0; p <= r; p++) c.set(p, []);
  for (const p of s.keys()) {
    const y = i.get(p);
    c.get(y).push(p);
  }
  const l = /* @__PURE__ */ new Map(), { x: d, y: h, z: u } = o;
  for (const p of s.keys()) {
    const y = i.get(p), _ = y * e, S = c.get(y), D = 2 * Math.PI * (S.indexOf(p) / S.length);
    l.set(p, new E(Math.sin(D) * _ + d, -_ + h, Math.cos(D) * _ + u));
  }
  n.apply_position_map(l);
  const f = Q(n, 1), m = await pt(f, 12, 5);
  return { pmap: l, emap: m };
}
function Kt(n, t) {
  const e = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const s of n.keys()) {
    const i = Math.random() * t, r = Math.random() * t;
    e.set(s, i), o.set(s, r);
  }
  return { posMapX: e, posMapY: o };
}
function Zt(n) {
  const t = n.get_adjacency(), e = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const i of t.keys())
    e.set(i, Math.random() * 200), o.set(i, Math.random() * 200);
  const s = /* @__PURE__ */ new Map();
  for (const i of t.keys()) {
    const r = e.get(i), a = o.get(i);
    s.set(i, new E(r, 0, a));
  }
  return s;
}
function Wt(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const o of n.keys()) {
    const i = n.get(o).points.map((r) => new E(r.x + t.x, r.y + t.y, r.z + t.z));
    e.set(o, new F(i));
  }
  return e;
}
function Xt(n, t) {
  const e = n.get_map(), o = mt(e.pmap, t), s = Wt(e.emap, t);
  n.apply_drawing_maps({ pmap: o, emap: s });
}
function mt(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const o of n.keys()) {
    const s = n.get(o);
    e.set(o, new E(s.x + t.x, s.y + t.y, s.z + t.z));
  }
  return e;
}
async function qt(n, t, e = 1e3, o = 1, s = 1) {
  const i = n.get_adjacency(), { posMapX: r, posMapY: a } = Kt(i, e);
  for (let p = 0; p < t; p++)
    for (const y of i.keys())
      $t(y, n, i, r, a, o, s);
  const c = /* @__PURE__ */ new Map();
  for (const p of r.keys())
    c.set(p, new E(r.get(p), 0, a.get(p)));
  const l = [], d = [], h = [];
  for (const p of c.values())
    l.push(p.x), d.push(p.y), h.push(p.z);
  const u = I(l), f = I(d), m = I(h);
  return mt(c, new E(-u, -f, -m));
}
function $t(n, t, e, o, s, i, r) {
  const a = e.get(n), c = o.get(n), l = s.get(n), d = [], h = [];
  a.forEach((z) => {
    d.push(o.get(z)), h.push(s.get(z));
  });
  const u = I(d), f = I(h), m = [], p = [];
  for (const z of t.nodes.keys())
    z !== n && (m.push(o.get(z) - c), p.push(s.get(z) - l));
  const y = I(m), _ = I(p), S = r * 1 / (y * y), D = r * 1 / (_ * _), P = i * (u - c), At = i * (f - l), Nt = i * (0 - c), kt = i * (0 - l);
  o.set(n, S + Nt + P + c), s.set(n, D + kt + At + l);
}
function Qt(n, t) {
  b(t, "divDistance", Number.MIN_VALUE);
  for (const e of n.edges.values()) {
    const o = n.nodes.get(e.start), s = n.nodes.get(e.end), i = o.data.pos, r = s.data.pos;
    e.data.ldata = $(i, r, t);
  }
}
function Jt(n, t) {
  for (const e of n.edges.values()) {
    const o = n.nodes.get(e.start), s = n.nodes.get(e.end), i = o.data.pos, r = s.data.pos;
    e.data.ldata = V(i, r, t);
  }
}
const bn = {
  SimulateKamadaKawai: qt,
  DrawEdgeLines: Q,
  DrawEdgeLinesDivisions: Yt,
  DrawEdgeBundling: pt,
  HivePlot: Vt,
  DisplaceEdgeInY: Gt,
  MoveGraph: Xt,
  InstanciateRandomPositions: Zt,
  DisplaceVertices: Ht,
  UpdateEdgeLinesDist: Qt,
  UpdateEdgeLinesDivs: Jt
};
async function te(n) {
  const t = n.split(/\r?\n/), e = [], o = /* @__PURE__ */ new Set();
  for (const a of t) {
    const c = a.trim();
    if (!c || c.startsWith("#")) continue;
    const l = c.split(/\s+/);
    if (l.length < 2) continue;
    const d = l[0], h = l[1];
    if (!/^[+-]?\d+$/.test(d) || !/^[+-]?\d+$/.test(h)) continue;
    const u = Number(d), f = Number(h);
    !Number.isSafeInteger(u) || !Number.isSafeInteger(f) || (e.push([u, f]), o.add(u), o.add(f));
  }
  const s = /* @__PURE__ */ new Map();
  for (const a of o)
    s.set(a, new C({ pos: new E(0, 0, 0) }));
  const i = /* @__PURE__ */ new Map();
  let r = 0;
  for (const [a, c] of e)
    i.set(r++, new k(a, c, {}));
  return await N.create(s, i);
}
async function ee(n) {
  const { vertices: t, edgeSet: e } = se(n), o = t.length / 3, s = /* @__PURE__ */ new Map();
  for (let c = 0; c < o; c++)
    s.set(c, new C({ pos: new E(0, 0, 0) }));
  const i = /* @__PURE__ */ new Map();
  let r = 0;
  for (const c of e) {
    const [l, d] = c.split(","), h = parseInt(l, 10), u = parseInt(d, 10);
    i.set(r++, new k(h, u, {}));
  }
  return { graph: await N.create(s, i), positions: new Float32Array(t) };
}
async function ne() {
  return await ht(nt.nodes, nt.edges);
}
async function oe() {
  const n = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map();
  for (const s of K.nodes)
    n.set(s.id, new C({
      pos: new E(s.px * 50, 0, s.py * 50),
      size: 10,
      info: "Node Info",
      modularity: s.member
    }));
  for (let s = 0; s < K.edges.length; s++) {
    const i = K.edges[s];
    t.set(s, new k(i[0], i[1], {}));
  }
  const e = await N.create(n, t), o = Q(e, 20);
  return e.apply_edge_pos_maps(o), e;
}
function se(n) {
  const t = [], e = /* @__PURE__ */ new Set(), o = [], s = [], i = n.split(/\r?\n/);
  for (const r of i) {
    const a = r.trim();
    if (!a || a.startsWith("#")) continue;
    const c = a.split(/\s+/);
    if (c[0] === "v") {
      const l = c.slice(1, 4).map(Number);
      l.length === 3 && l.every((d) => Number.isFinite(Math.fround(d))) ? (o.push(t.length / 3), t.push(...l)) : o.push(void 0);
    } else if (c[0] === "f") {
      const l = c.slice(1).map((h) => h.split("/")[0]);
      if (l.length < 3 || l.some((h) => !/^\d+$/.test(h))) continue;
      const d = l.map(Number);
      d.every((h) => Number.isSafeInteger(h) && h >= 1) && s.push(d);
    }
  }
  for (const r of s) {
    const a = r.map((c) => o[c - 1]);
    if (!a.some((c) => c === void 0))
      for (let c = 0; c < a.length; c++) {
        const l = a[c], d = a[(c + 1) % a.length];
        l !== d && e.add(l < d ? `${l},${d}` : `${d},${l}`);
      }
  }
  return { vertices: t, edgeSet: e };
}
async function ie() {
  const { dwt_1005: n } = await import("./dwt_1005-C8KXz1aw.mjs"), t = n, e = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  for (const c of Object.keys(t)) {
    const l = parseInt(c, 10);
    e.add(l);
    for (const d of t[c]) {
      e.add(d);
      const h = Math.min(l, d), u = Math.max(l, d);
      o.add(`${h},${u}`);
    }
  }
  const s = [...e].sort((c, l) => c - l), i = /* @__PURE__ */ new Map();
  for (const c of s)
    i.set(c, new C({ pos: new E(0, 0, 0) }));
  const r = /* @__PURE__ */ new Map();
  let a = 0;
  for (const c of o) {
    const [l, d] = c.split(",").map((h) => parseInt(h, 10));
    r.set(a++, new k(l, d, {}));
  }
  return await N.create(i, r);
}
const Mn = {
  LoadZKC: ne,
  LoadZKCSimulated: oe,
  LoadGraphFromEdgeListText: te,
  LoadGraphFromObjText: ee,
  LoadDwt1005: ie
}, re = `
attribute float size;
attribute vec3 customColor;

varying vec3 vColor;

void main() {
    vColor = customColor;
    vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
    gl_PointSize = size * ( 300.0 / -mvPosition.z );
    gl_Position = projectionMatrix * mvPosition;
}
`, ae = `
uniform vec3 color;
uniform sampler2D pointTexture;
uniform float alpha;

varying vec3 vColor;

void main() {
    gl_FragColor = vec4( color * vColor, alpha );
    gl_FragColor = gl_FragColor * texture2D( pointTexture, gl_PointCoord );
    // colors are linear (THREE.Color); convert to the renderer's output color space
    #include <colorspace_fragment>
}
`, ce = `
attribute vec3 positionPrev;
attribute vec3 positionNext;
attribute float side;

uniform vec2 resolution;
uniform float lineWidth;

void main() {
  vec4 clipPos = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vec4 clipPrev = projectionMatrix * modelViewMatrix * vec4(positionPrev, 1.0);
  vec4 clipNext = projectionMatrix * modelViewMatrix * vec4(positionNext, 1.0);

  // Work in screen pixels so the width is the same along x and y on non-square canvases
  vec2 halfRes = resolution * 0.5;
  vec2 screenPrev = clipPrev.xy / clipPrev.w * halfRes;
  vec2 screenNext = clipNext.xy / clipNext.w * halfRes;

  vec2 dir = screenNext - screenPrev;
  float len = length(dir);
  dir = len > 0.0 ? dir / len : vec2(1.0, 0.0);
  vec2 perp = vec2(-dir.y, dir.x);

  vec2 offsetNdc = perp * side * (lineWidth * 0.5) / halfRes;
  clipPos.xy += offsetNdc * clipPos.w;

  gl_Position = clipPos;
}
`, le = `
uniform vec3 color;

void main() {
  gl_FragColor = vec4(color, 1.0);
}
`;
function he(n = {}) {
  const t = n.color ?? 16777215, e = n.lineWidth ?? 2, o = n.resolution ?? new g.Vector2(800, 700), s = new g.Color(t);
  return new g.ShaderMaterial({
    uniforms: {
      resolution: { value: o },
      lineWidth: { value: e },
      color: { value: new g.Vector3(s.r, s.g, s.b) }
    },
    vertexShader: ce,
    fragmentShader: le,
    transparent: !1,
    depthTest: !0,
    side: g.DoubleSide
  });
}
const de = 65535;
function ue(n, t, e, o, s, i, r, a) {
  let c = t, l = e;
  const d = c, h = n.length;
  for (let u = 0; u < h; u++) {
    const f = n[u], m = u > 0 ? n[u - 1] : f, p = u < h - 1 ? n[u + 1] : f;
    for (let y = -1; y <= 1; y += 2) {
      const _ = c * 3;
      o[_] = f.x, o[_ + 1] = f.y, o[_ + 2] = f.z, s[_] = m.x, s[_ + 1] = m.y, s[_ + 2] = m.z, i[_] = p.x, i[_ + 1] = p.y, i[_ + 2] = p.z, r[c] = y, c++;
    }
  }
  for (let u = 0; u < h - 1; u++) {
    const f = d + u * 2;
    a[l++] = f, a[l++] = f + 1, a[l++] = f + 2, a[l++] = f + 2, a[l++] = f + 1, a[l++] = f + 3;
  }
  return { v: c, k: l };
}
function fe(n) {
  let t = 0, e = 0;
  for (const h of n)
    h.length >= 2 && (t += h.length * 2, e += (h.length - 1) * 6);
  const o = new Float32Array(t * 3), s = new Float32Array(t * 3), i = new Float32Array(t * 3), r = new Float32Array(t), a = t > de ? new Uint32Array(e) : new Uint16Array(e);
  let c = 0, l = 0;
  for (const h of n) {
    if (h.length < 2) continue;
    const { v: u, k: f } = ue(h, c, l, o, s, i, r, a);
    c = u, l = f;
  }
  const d = new g.BufferGeometry();
  return d.setAttribute("position", new g.BufferAttribute(o, 3)), d.setAttribute("positionPrev", new g.BufferAttribute(s, 3)), d.setAttribute("positionNext", new g.BufferAttribute(i, 3)), d.setAttribute("side", new g.BufferAttribute(r, 1)), d.setIndex(new g.BufferAttribute(a, 1)), d.computeBoundingSphere(), d;
}
function gt(n, t, e, o = 2) {
  const s = [], i = [], r = [];
  for (const [h, u] of n.entries()) {
    if (u.points.length < 2) continue;
    const f = u.points.map((m) => new g.Vector3(m.x * t, m.y * t, m.z * t));
    s.push(f);
    for (let m = 0; m < f.length - 1; m++) {
      const p = f[m], y = f[m + 1];
      i.push(p.x, p.y, p.z), i.push(y.x, y.y, y.z), r.push(h);
    }
  }
  const a = new g.Group();
  if (s.length === 0) return a;
  const c = he({ color: e, lineWidth: pe(o) }), l = new g.Mesh(fe(s), c);
  l.userData = { segmentEdgeIds: r };
  const d = new g.LineSegments(
    new g.BufferGeometry().setAttribute("position", new g.Float32BufferAttribute(i, 3))
  );
  return l.raycast = (h, u) => {
    d.matrixWorld.copy(l.matrixWorld);
    const f = [];
    d.raycast(h, f);
    for (const m of f) u.push({ ...m, object: l });
  }, l.onBeforeRender = (h) => {
    h.getSize(c.uniforms.resolution.value);
  }, a.add(l), a;
}
function pe(n) {
  return n >= 1 ? Math.max(1, Math.round(n)) : Math.max(1, Math.round(n * 100));
}
const O = new g.Matrix4(), R = new g.Vector3(), Y = new g.Quaternion(), U = new g.Vector3();
function yt(n, t = 1, e = 16777215, o = 10) {
  const s = Array.from(n.keys()), i = typeof o == "number" ? Array(s.length).fill(o) : o, r = _t(s, n, t, e, i), a = new g.Group();
  return a.add(r), a;
}
function me(n, t = 16, e = 16777215, o = 10) {
  const s = typeof o == "number" ? Array(n.size).fill(o) : o, i = new g.Group(), r = new g.MeshBasicMaterial({ color: e });
  let a = 0;
  for (const [c, l] of n) {
    const d = s[a], h = 2 * d * Math.PI, u = Math.ceil(h / t), f = new g.CylinderGeometry(d, d, 10, u);
    f.name = String(c);
    const m = new g.Mesh(f, r);
    m.position.set(l.x, l.y, l.z), i.add(m), a += 1;
  }
  return i;
}
async function ge(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const i of n.nodes.keys()) {
    const a = n.nodes.get(i).data[t], c = typeof a == "number" ? a : a != null ? Number(a) : void 0;
    c !== void 0 && (e.has(c) ? e.get(c).push(i) : e.set(c, [i]));
  }
  const o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
  for (const i of e.keys()) {
    const r = e.get(i), a = await lt(n, r);
    o.set(i, vt(a, 1)), s.set(i, xt(a, 0.03));
  }
  return { nodeGroups: o, EdgeGroups: s };
}
function _t(n, t, e, o, s) {
  const i = n.length, r = new g.BoxGeometry(1, 1, 1), a = new g.MeshBasicMaterial({ color: o }), c = new g.InstancedMesh(r, a, i);
  c.name = "boxVertices", Y.identity();
  for (let l = 0; l < i; l++) {
    const d = t.get(n[l]), h = s[l];
    R.set(d.x * e, d.y * e, d.z * e), U.set(h, h, h), O.compose(R, Y, U), c.setMatrixAt(l, O);
  }
  return c.instanceMatrix.needsUpdate = !0, c.userData = { nodeIds: n.slice() }, c;
}
function wt(n, t) {
  let e = 0;
  for (const r of n.values())
    e += Math.max(0, r.points.length - 1);
  const o = new Float32Array(e * 6), s = [];
  let i = 0;
  for (const [r, a] of n.entries())
    for (let c = 0; c < a.points.length - 1; c++) {
      const l = a.points[c], d = a.points[c + 1];
      o[i++] = l.x * t, o[i++] = l.y * t, o[i++] = l.z * t, o[i++] = d.x * t, o[i++] = d.y * t, o[i++] = d.z * t, s.push(r);
    }
  return { positions: o, segmentEdgeIds: s };
}
function bt(n, t, e, o, s) {
  const i = n.length, r = typeof o == "number" ? Array(i).fill(o) : o, a = [], c = [], l = n.slice(), d = new g.Color(s);
  for (let u = 0; u < i; u++) {
    const f = t.get(n[u]);
    a.push(f.x * e, f.y * e, f.z * e), d.toArray(c, u * 3);
  }
  const h = new g.BufferGeometry();
  return h.setAttribute("position", new g.Float32BufferAttribute(a, 3)), h.setAttribute("customColor", new g.Float32BufferAttribute(c, 3)), h.setAttribute("size", new g.Float32BufferAttribute(r, 1)), h.setAttribute("label", new g.Int32BufferAttribute(l, 1)), h.name = "nodes", h;
}
function ye(n, t, e) {
  try {
    const o = n instanceof g.Group ? n.children[0] : n, s = o == null ? void 0 : o.geometry;
    if (!(s != null && s.attributes)) return;
    const i = s.attributes.customColor, r = i == null ? void 0 : i.array;
    if (!r || r.length === 0) return;
    const a = new g.Color(e), c = s.attributes.label, l = c == null ? void 0 : c.array;
    if (l && l.length > 0) {
      for (const d of t)
        for (let h = 0; h < l.length; h++)
          if (l[h] === d) {
            const u = h * 3;
            u + 2 < r.length && (r[u] = a.r, r[u + 1] = a.g, r[u + 2] = a.b);
            break;
          }
    } else
      for (const d of t) {
        const h = d * 3;
        h + 2 < r.length && (r[h] = a.r, r[h + 1] = a.g, r[h + 2] = a.b);
      }
    i.needsUpdate = !0;
  } catch {
  }
}
function Mt(n) {
  return new g.ShaderMaterial({
    uniforms: {
      color: { value: new g.Color(16777215) },
      pointTexture: { value: new g.TextureLoader().load("./Textures/Square.png") },
      alpha: { value: n }
    },
    vertexShader: re,
    fragmentShader: ae,
    transparent: n < 1,
    depthWrite: n >= 1
  });
}
function xt(n, t, e = 16777215) {
  const o = new g.Group(), s = new g.LineBasicMaterial({ color: e });
  for (const i of n.edges.values())
    if (Math.random() <= t) {
      const r = n.nodes.get(i.start).data.pos, a = n.nodes.get(i.end).data.pos, c = [
        new g.Vector3(r.x, r.y, r.z),
        new g.Vector3(a.x, a.y, a.z)
      ], l = new g.BufferGeometry().setFromPoints(c), d = new g.Line(l, s);
      o.add(d);
    }
  return o;
}
function Et(n, t, e = 16777215, o = 0.4) {
  return gt(n, t, e, o);
}
function _e(n, t, e, o = 16777215, s = 5) {
  const i = n.get_position_map(), r = e.map((c) => i.get(c)).filter((c) => c != null);
  if (r.length < 2)
    return new g.Group();
  const a = new F(r);
  return gt(/* @__PURE__ */ new Map([[0, a]]), t, o, s);
}
function Pt(n, t = 1, e = 16777215) {
  const { positions: o, segmentEdgeIds: s } = wt(n, t), i = new g.BufferGeometry();
  i.setAttribute("position", new g.BufferAttribute(o, 3));
  const r = new g.LineSegments(i, new g.LineBasicMaterial({ color: e }));
  r.userData = { segmentEdgeIds: s };
  const a = new g.Group();
  return a.add(r), a;
}
function we(n, t = 1, e = 16777215, o = 10) {
  const s = n.get_position_map();
  return yt(s, t, e, o);
}
function be(n, t = 1, e = 16777215, o = 10) {
  const s = n.get_node_ids_order(), i = s.length, r = n.get_position_map(), a = typeof o == "number" ? Array(i).fill(o) : o, c = _t(s, r, t, e, a), l = new g.Group();
  return l.add(c), { group: l, updatePositions: (h) => {
    if (h instanceof Float32Array)
      for (let u = 0; u < i; u++)
        R.set(
          h[u * 3] * t,
          h[u * 3 + 1] * t,
          h[u * 3 + 2] * t
        ), U.set(a[u], a[u], a[u]), O.compose(R, Y, U), c.setMatrixAt(u, O);
    else
      for (let u = 0; u < i; u++) {
        const f = h.get(s[u]);
        R.set(f.x * t, f.y * t, f.z * t), U.set(a[u], a[u], a[u]), O.compose(R, Y, U), c.setMatrixAt(u, O);
      }
    c.instanceMatrix.needsUpdate = !0;
  } };
}
function Me(n, t = 1, e = 16777215, o = 0.4) {
  return Et(n.get_edge_map(), t, e, o);
}
function xe(n, t = 1, e = 16777215) {
  const o = n.get_edge_map();
  return Pt(o, t, e);
}
function Ee(n, t = 1, e = 16777215) {
  const o = new g.LineSegments(new g.BufferGeometry(), new g.LineBasicMaterial({ color: e })), s = new g.Group();
  s.add(o);
  const i = () => {
    const { positions: r, segmentEdgeIds: a } = wt(n.get_edge_map(), t), c = o.geometry.getAttribute("position");
    c && c.array.length === r.length ? (c.array.set(r), c.needsUpdate = !0, o.geometry.boundingSphere = null) : (o.geometry.dispose(), o.geometry = new g.BufferGeometry(), o.geometry.setAttribute("position", new g.BufferAttribute(r, 3))), o.userData = { segmentEdgeIds: a };
  };
  return i(), { group: s, updateEdges: i };
}
function vt(n, t = 1, e = 1, o = 16777215, s = 1) {
  const i = Array.from(n.nodes.keys()), r = n.get_position_map(), a = bt(i, r, t, e, o), c = Mt(s), l = new g.Group();
  return l.add(new g.Points(a, c)), l;
}
function Pe(n, t = 1, e = 1, o = 16777215, s = 1) {
  const i = n.get_node_ids_order(), r = i.length, a = n.get_position_map(), c = bt(i, a, t, e, o), l = Mt(s), d = new g.Group();
  d.add(new g.Points(c, l));
  const h = c.getAttribute("position");
  return { group: d, updatePositions: (f) => {
    const m = h.array;
    if (f instanceof Float32Array)
      for (let p = 0; p < r * 3; p++)
        m[p] = f[p] * t;
    else
      for (let p = 0; p < r; p++) {
        const y = f.get(i[p]);
        m[p * 3] = y.x * t, m[p * 3 + 1] = y.y * t, m[p * 3 + 2] = y.z * t;
      }
    h.needsUpdate = !0;
  } };
}
function ve(n) {
  var t, e;
  try {
    const o = n instanceof g.Group ? n.children[0] : n, s = (e = (t = o == null ? void 0 : o.geometry) == null ? void 0 : t.attributes) == null ? void 0 : e.customColor, i = s == null ? void 0 : s.array;
    if (!i || i.length === 0) return;
    const r = s.count;
    for (let a = 0; a < r; a++) {
      const c = a * 3;
      i[c] = 1, i[c + 1] = 1, i[c + 2] = 1;
    }
    s.needsUpdate = !0;
  } catch {
  }
}
const xn = {
  DrawTHREEGraphVertices: vt,
  DrawTHREEGraphVerticesMutable: Pe,
  DrawTHREEGraphEdgesThick: Me,
  DrawTHREEGraphEdgesThin: xe,
  DrawTHREEGraphEdgesThinMutable: Ee,
  DrawThickPathFromNodeIds: _e,
  AddBoxBasedImaging: yt,
  AddInModularityBasedPointGroups: ge,
  DrawThinEdgesFromEdgeMap: Pt,
  DrawThickEdgesFromEdgeMap: Et,
  AddCylinderBasedImaging: me,
  DrawSimplifiedEdges: xt,
  ChangeTheVertexColours: ye,
  ResetVertexColors: ve,
  DrawTHREEBoxBasedVertices: we,
  DrawTHREEBoxBasedVerticesMutable: be
}, ot = { type: "change" }, J = { type: "start" }, Dt = { type: "end" }, G = new Ct(), st = new zt(), De = Math.cos(70 * jt.DEG2RAD), M = new A(), v = 2 * Math.PI, w = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, Z = 1e-6;
class Se extends Lt {
  constructor(t, e = null) {
    super(t, e), this.state = w.NONE, this.enabled = !0, this.target = new A(), this.cursor = new A(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: B.ROTATE, MIDDLE: B.DOLLY, RIGHT: B.PAN }, this.touches = { ONE: j.ROTATE, TWO: j.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._domElementKeyEvents = null, this._lastPosition = new A(), this._lastQuaternion = new tt(), this._lastTargetPosition = new A(), this._quat = new tt().setFromUnitVectors(t.up, new A(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new et(), this._sphericalDelta = new et(), this._scale = 1, this._panOffset = new A(), this._rotateStart = new T(), this._rotateEnd = new T(), this._rotateDelta = new T(), this._panStart = new T(), this._panEnd = new T(), this._panDelta = new T(), this._dollyStart = new T(), this._dollyEnd = new T(), this._dollyDelta = new T(), this._dollyDirection = new A(), this._mouse = new T(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = Ie.bind(this), this._onPointerDown = Te.bind(this), this._onPointerUp = Ae.bind(this), this._onContextMenu = Oe.bind(this), this._onMouseWheel = Le.bind(this), this._onKeyDown = Ce.bind(this), this._onTouchStart = ze.bind(this), this._onTouchMove = je.bind(this), this._onMouseDown = Ne.bind(this), this._onMouseMove = ke.bind(this), this._interceptControlDown = Re.bind(this), this._interceptControlUp = Ue.bind(this), this.domElement !== null && this.connect(), this.update();
  }
  connect() {
    this.domElement.addEventListener("pointerdown", this._onPointerDown), this.domElement.addEventListener("pointercancel", this._onPointerUp), this.domElement.addEventListener("contextmenu", this._onContextMenu), this.domElement.addEventListener("wheel", this._onMouseWheel, { passive: !1 }), this.domElement.getRootNode().addEventListener("keydown", this._interceptControlDown, { passive: !0, capture: !0 }), this.domElement.style.touchAction = "none";
  }
  disconnect() {
    this.domElement.removeEventListener("pointerdown", this._onPointerDown), this.domElement.removeEventListener("pointermove", this._onPointerMove), this.domElement.removeEventListener("pointerup", this._onPointerUp), this.domElement.removeEventListener("pointercancel", this._onPointerUp), this.domElement.removeEventListener("wheel", this._onMouseWheel), this.domElement.removeEventListener("contextmenu", this._onContextMenu), this.stopListenToKeyEvents(), this.domElement.getRootNode().removeEventListener("keydown", this._interceptControlDown, { capture: !0 }), this.domElement.style.touchAction = "auto";
  }
  dispose() {
    this.disconnect();
  }
  getPolarAngle() {
    return this._spherical.phi;
  }
  getAzimuthalAngle() {
    return this._spherical.theta;
  }
  getDistance() {
    return this.object.position.distanceTo(this.target);
  }
  listenToKeyEvents(t) {
    t.addEventListener("keydown", this._onKeyDown), this._domElementKeyEvents = t;
  }
  stopListenToKeyEvents() {
    this._domElementKeyEvents !== null && (this._domElementKeyEvents.removeEventListener("keydown", this._onKeyDown), this._domElementKeyEvents = null);
  }
  saveState() {
    this.target0.copy(this.target), this.position0.copy(this.object.position), this.zoom0 = this.object.zoom;
  }
  reset() {
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(ot), this.update(), this.state = w.NONE;
  }
  update(t = null) {
    const e = this.object.position;
    M.copy(e).sub(this.target), M.applyQuaternion(this._quat), this._spherical.setFromVector3(M), this.autoRotate && this.state === w.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let o = this.minAzimuthAngle, s = this.maxAzimuthAngle;
    isFinite(o) && isFinite(s) && (o < -Math.PI ? o += v : o > Math.PI && (o -= v), s < -Math.PI ? s += v : s > Math.PI && (s -= v), o <= s ? this._spherical.theta = Math.max(o, Math.min(s, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (o + s) / 2 ? Math.max(o, this._spherical.theta) : Math.min(s, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
    let i = !1;
    if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera)
      this._spherical.radius = this._clampDistance(this._spherical.radius);
    else {
      const r = this._spherical.radius;
      this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale), i = r != this._spherical.radius;
    }
    if (M.setFromSpherical(this._spherical), M.applyQuaternion(this._quatInverse), e.copy(this.target).add(M), this.object.lookAt(this.target), this.enableDamping === !0 ? (this._sphericalDelta.theta *= 1 - this.dampingFactor, this._sphericalDelta.phi *= 1 - this.dampingFactor, this._panOffset.multiplyScalar(1 - this.dampingFactor)) : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)), this.zoomToCursor && this._performCursorZoom) {
      let r = null;
      if (this.object.isPerspectiveCamera) {
        const a = M.length();
        r = this._clampDistance(a * this._scale);
        const c = a - r;
        this.object.position.addScaledVector(this._dollyDirection, c), this.object.updateMatrixWorld(), i = !!c;
      } else if (this.object.isOrthographicCamera) {
        const a = new A(this._mouse.x, this._mouse.y, 0);
        a.unproject(this.object);
        const c = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), i = c !== this.object.zoom;
        const l = new A(this._mouse.x, this._mouse.y, 0);
        l.unproject(this.object), this.object.position.sub(l).add(a), this.object.updateMatrixWorld(), r = M.length();
      } else
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = !1;
      r !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(r).add(this.object.position) : (G.origin.copy(this.object.position), G.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(G.direction)) < De ? this.object.lookAt(this.target) : (st.setFromNormalAndCoplanarPoint(this.object.up, this.target), G.intersectPlane(st, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const r = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), r !== this.object.zoom && (this.object.updateProjectionMatrix(), i = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, i || this._lastPosition.distanceToSquared(this.object.position) > Z || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > Z || this._lastTargetPosition.distanceToSquared(this.target) > Z ? (this.dispatchEvent(ot), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(t) {
    return t !== null ? v / 60 * this.autoRotateSpeed * t : v / 60 / 60 * this.autoRotateSpeed;
  }
  _getZoomScale(t) {
    const e = Math.abs(t * 0.01);
    return Math.pow(0.95, this.zoomSpeed * e);
  }
  _rotateLeft(t) {
    this._sphericalDelta.theta -= t;
  }
  _rotateUp(t) {
    this._sphericalDelta.phi -= t;
  }
  _panLeft(t, e) {
    M.setFromMatrixColumn(e, 0), M.multiplyScalar(-t), this._panOffset.add(M);
  }
  _panUp(t, e) {
    this.screenSpacePanning === !0 ? M.setFromMatrixColumn(e, 1) : (M.setFromMatrixColumn(e, 0), M.crossVectors(this.object.up, M)), M.multiplyScalar(t), this._panOffset.add(M);
  }
  // deltaX and deltaY are in pixels; right and down are positive
  _pan(t, e) {
    const o = this.domElement;
    if (this.object.isPerspectiveCamera) {
      const s = this.object.position;
      M.copy(s).sub(this.target);
      let i = M.length();
      i *= Math.tan(this.object.fov / 2 * Math.PI / 180), this._panLeft(2 * t * i / o.clientHeight, this.object.matrix), this._panUp(2 * e * i / o.clientHeight, this.object.matrix);
    } else this.object.isOrthographicCamera ? (this._panLeft(t * (this.object.right - this.object.left) / this.object.zoom / o.clientWidth, this.object.matrix), this._panUp(e * (this.object.top - this.object.bottom) / this.object.zoom / o.clientHeight, this.object.matrix)) : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."), this.enablePan = !1);
  }
  _dollyOut(t) {
    this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale /= t : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = !1);
  }
  _dollyIn(t) {
    this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale *= t : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = !1);
  }
  _updateZoomParameters(t, e) {
    if (!this.zoomToCursor)
      return;
    this._performCursorZoom = !0;
    const o = this.domElement.getBoundingClientRect(), s = t - o.left, i = e - o.top, r = o.width, a = o.height;
    this._mouse.x = s / r * 2 - 1, this._mouse.y = -(i / a) * 2 + 1, this._dollyDirection.set(this._mouse.x, this._mouse.y, 1).unproject(this.object).sub(this.object.position).normalize();
  }
  _clampDistance(t) {
    return Math.max(this.minDistance, Math.min(this.maxDistance, t));
  }
  //
  // event callbacks - update the object state
  //
  _handleMouseDownRotate(t) {
    this._rotateStart.set(t.clientX, t.clientY);
  }
  _handleMouseDownDolly(t) {
    this._updateZoomParameters(t.clientX, t.clientX), this._dollyStart.set(t.clientX, t.clientY);
  }
  _handleMouseDownPan(t) {
    this._panStart.set(t.clientX, t.clientY);
  }
  _handleMouseMoveRotate(t) {
    this._rotateEnd.set(t.clientX, t.clientY), this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const e = this.domElement;
    this._rotateLeft(v * this._rotateDelta.x / e.clientHeight), this._rotateUp(v * this._rotateDelta.y / e.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
  }
  _handleMouseMoveDolly(t) {
    this._dollyEnd.set(t.clientX, t.clientY), this._dollyDelta.subVectors(this._dollyEnd, this._dollyStart), this._dollyDelta.y > 0 ? this._dollyOut(this._getZoomScale(this._dollyDelta.y)) : this._dollyDelta.y < 0 && this._dollyIn(this._getZoomScale(this._dollyDelta.y)), this._dollyStart.copy(this._dollyEnd), this.update();
  }
  _handleMouseMovePan(t) {
    this._panEnd.set(t.clientX, t.clientY), this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd), this.update();
  }
  _handleMouseWheel(t) {
    this._updateZoomParameters(t.clientX, t.clientY), t.deltaY < 0 ? this._dollyIn(this._getZoomScale(t.deltaY)) : t.deltaY > 0 && this._dollyOut(this._getZoomScale(t.deltaY)), this.update();
  }
  _handleKeyDown(t) {
    let e = !1;
    switch (t.code) {
      case this.keys.UP:
        t.ctrlKey || t.metaKey || t.shiftKey ? this._rotateUp(v * this.rotateSpeed / this.domElement.clientHeight) : this._pan(0, this.keyPanSpeed), e = !0;
        break;
      case this.keys.BOTTOM:
        t.ctrlKey || t.metaKey || t.shiftKey ? this._rotateUp(-v * this.rotateSpeed / this.domElement.clientHeight) : this._pan(0, -this.keyPanSpeed), e = !0;
        break;
      case this.keys.LEFT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this._rotateLeft(v * this.rotateSpeed / this.domElement.clientHeight) : this._pan(this.keyPanSpeed, 0), e = !0;
        break;
      case this.keys.RIGHT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this._rotateLeft(-v * this.rotateSpeed / this.domElement.clientHeight) : this._pan(-this.keyPanSpeed, 0), e = !0;
        break;
    }
    e && (t.preventDefault(), this.update());
  }
  _handleTouchStartRotate(t) {
    if (this._pointers.length === 1)
      this._rotateStart.set(t.pageX, t.pageY);
    else {
      const e = this._getSecondPointerPosition(t), o = 0.5 * (t.pageX + e.x), s = 0.5 * (t.pageY + e.y);
      this._rotateStart.set(o, s);
    }
  }
  _handleTouchStartPan(t) {
    if (this._pointers.length === 1)
      this._panStart.set(t.pageX, t.pageY);
    else {
      const e = this._getSecondPointerPosition(t), o = 0.5 * (t.pageX + e.x), s = 0.5 * (t.pageY + e.y);
      this._panStart.set(o, s);
    }
  }
  _handleTouchStartDolly(t) {
    const e = this._getSecondPointerPosition(t), o = t.pageX - e.x, s = t.pageY - e.y, i = Math.sqrt(o * o + s * s);
    this._dollyStart.set(0, i);
  }
  _handleTouchStartDollyPan(t) {
    this.enableZoom && this._handleTouchStartDolly(t), this.enablePan && this._handleTouchStartPan(t);
  }
  _handleTouchStartDollyRotate(t) {
    this.enableZoom && this._handleTouchStartDolly(t), this.enableRotate && this._handleTouchStartRotate(t);
  }
  _handleTouchMoveRotate(t) {
    if (this._pointers.length == 1)
      this._rotateEnd.set(t.pageX, t.pageY);
    else {
      const o = this._getSecondPointerPosition(t), s = 0.5 * (t.pageX + o.x), i = 0.5 * (t.pageY + o.y);
      this._rotateEnd.set(s, i);
    }
    this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const e = this.domElement;
    this._rotateLeft(v * this._rotateDelta.x / e.clientHeight), this._rotateUp(v * this._rotateDelta.y / e.clientHeight), this._rotateStart.copy(this._rotateEnd);
  }
  _handleTouchMovePan(t) {
    if (this._pointers.length === 1)
      this._panEnd.set(t.pageX, t.pageY);
    else {
      const e = this._getSecondPointerPosition(t), o = 0.5 * (t.pageX + e.x), s = 0.5 * (t.pageY + e.y);
      this._panEnd.set(o, s);
    }
    this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd);
  }
  _handleTouchMoveDolly(t) {
    const e = this._getSecondPointerPosition(t), o = t.pageX - e.x, s = t.pageY - e.y, i = Math.sqrt(o * o + s * s);
    this._dollyEnd.set(0, i), this._dollyDelta.set(0, Math.pow(this._dollyEnd.y / this._dollyStart.y, this.zoomSpeed)), this._dollyOut(this._dollyDelta.y), this._dollyStart.copy(this._dollyEnd);
    const r = (t.pageX + e.x) * 0.5, a = (t.pageY + e.y) * 0.5;
    this._updateZoomParameters(r, a);
  }
  _handleTouchMoveDollyPan(t) {
    this.enableZoom && this._handleTouchMoveDolly(t), this.enablePan && this._handleTouchMovePan(t);
  }
  _handleTouchMoveDollyRotate(t) {
    this.enableZoom && this._handleTouchMoveDolly(t), this.enableRotate && this._handleTouchMoveRotate(t);
  }
  // pointers
  _addPointer(t) {
    this._pointers.push(t.pointerId);
  }
  _removePointer(t) {
    delete this._pointerPositions[t.pointerId];
    for (let e = 0; e < this._pointers.length; e++)
      if (this._pointers[e] == t.pointerId) {
        this._pointers.splice(e, 1);
        return;
      }
  }
  _isTrackingPointer(t) {
    for (let e = 0; e < this._pointers.length; e++)
      if (this._pointers[e] == t.pointerId) return !0;
    return !1;
  }
  _trackPointer(t) {
    let e = this._pointerPositions[t.pointerId];
    e === void 0 && (e = new T(), this._pointerPositions[t.pointerId] = e), e.set(t.pageX, t.pageY);
  }
  _getSecondPointerPosition(t) {
    const e = t.pointerId === this._pointers[0] ? this._pointers[1] : this._pointers[0];
    return this._pointerPositions[e];
  }
  //
  _customWheelEvent(t) {
    const e = t.deltaMode, o = {
      clientX: t.clientX,
      clientY: t.clientY,
      deltaY: t.deltaY
    };
    switch (e) {
      case 1:
        o.deltaY *= 16;
        break;
      case 2:
        o.deltaY *= 100;
        break;
    }
    return t.ctrlKey && !this._controlActive && (o.deltaY *= 10), o;
  }
}
function Te(n) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(n.pointerId), this.domElement.addEventListener("pointermove", this._onPointerMove), this.domElement.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(n) && (this._addPointer(n), n.pointerType === "touch" ? this._onTouchStart(n) : this._onMouseDown(n)));
}
function Ie(n) {
  this.enabled !== !1 && (n.pointerType === "touch" ? this._onTouchMove(n) : this._onMouseMove(n));
}
function Ae(n) {
  switch (this._removePointer(n), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(n.pointerId), this.domElement.removeEventListener("pointermove", this._onPointerMove), this.domElement.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(Dt), this.state = w.NONE;
      break;
    case 1:
      const t = this._pointers[0], e = this._pointerPositions[t];
      this._onTouchStart({ pointerId: t, pageX: e.x, pageY: e.y });
      break;
  }
}
function Ne(n) {
  let t;
  switch (n.button) {
    case 0:
      t = this.mouseButtons.LEFT;
      break;
    case 1:
      t = this.mouseButtons.MIDDLE;
      break;
    case 2:
      t = this.mouseButtons.RIGHT;
      break;
    default:
      t = -1;
  }
  switch (t) {
    case B.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(n), this.state = w.DOLLY;
      break;
    case B.ROTATE:
      if (n.ctrlKey || n.metaKey || n.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(n), this.state = w.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(n), this.state = w.ROTATE;
      }
      break;
    case B.PAN:
      if (n.ctrlKey || n.metaKey || n.shiftKey) {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(n), this.state = w.ROTATE;
      } else {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(n), this.state = w.PAN;
      }
      break;
    default:
      this.state = w.NONE;
  }
  this.state !== w.NONE && this.dispatchEvent(J);
}
function ke(n) {
  switch (this.state) {
    case w.ROTATE:
      if (this.enableRotate === !1) return;
      this._handleMouseMoveRotate(n);
      break;
    case w.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseMoveDolly(n);
      break;
    case w.PAN:
      if (this.enablePan === !1) return;
      this._handleMouseMovePan(n);
      break;
  }
}
function Le(n) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== w.NONE || (n.preventDefault(), this.dispatchEvent(J), this._handleMouseWheel(this._customWheelEvent(n)), this.dispatchEvent(Dt));
}
function Ce(n) {
  this.enabled === !1 || this.enablePan === !1 || this._handleKeyDown(n);
}
function ze(n) {
  switch (this._trackPointer(n), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case j.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(n), this.state = w.TOUCH_ROTATE;
          break;
        case j.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(n), this.state = w.TOUCH_PAN;
          break;
        default:
          this.state = w.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case j.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(n), this.state = w.TOUCH_DOLLY_PAN;
          break;
        case j.DOLLY_ROTATE:
          if (this.enableZoom === !1 && this.enableRotate === !1) return;
          this._handleTouchStartDollyRotate(n), this.state = w.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = w.NONE;
      }
      break;
    default:
      this.state = w.NONE;
  }
  this.state !== w.NONE && this.dispatchEvent(J);
}
function je(n) {
  switch (this._trackPointer(n), this.state) {
    case w.TOUCH_ROTATE:
      if (this.enableRotate === !1) return;
      this._handleTouchMoveRotate(n), this.update();
      break;
    case w.TOUCH_PAN:
      if (this.enablePan === !1) return;
      this._handleTouchMovePan(n), this.update();
      break;
    case w.TOUCH_DOLLY_PAN:
      if (this.enableZoom === !1 && this.enablePan === !1) return;
      this._handleTouchMoveDollyPan(n), this.update();
      break;
    case w.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === !1 && this.enableRotate === !1) return;
      this._handleTouchMoveDollyRotate(n), this.update();
      break;
    default:
      this.state = w.NONE;
  }
}
function Oe(n) {
  this.enabled !== !1 && n.preventDefault();
}
function Re(n) {
  n.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function Ue(n) {
  n.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
new g.Vector3();
new g.Plane();
new g.Vector3();
function it(n, t) {
  const e = n.edges.get(t);
  return e ? {
    edgeId: t,
    start: e.start,
    end: e.end,
    data: e.data ?? {}
  } : null;
}
function rt(n, t) {
  var o, s;
  const e = n.nodes.get(t);
  return {
    nodeId: t,
    data: (e == null ? void 0 : e.data) ?? {},
    neighbours: ((o = e == null ? void 0 : e.neighbours) == null ? void 0 : o.slice()) ?? [],
    position: ((s = e == null ? void 0 : e.data) == null ? void 0 : s.pos) ?? void 0
  };
}
class Be {
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/constructor
  // intent: Initialize InteractionLayer raycaster, options, bound listeners, and attach DOM listeners.
  // contract: Set scene, camera, domElement, graph, options, controls = options.controls; create raycaster = new THREE.Raycaster() (setting params.Line = { threshold: 5 } and params.Points = { threshold: 10 }), mouse = new THREE.Vector2(); set hoverEnabled = options.hoverEnabled !== false, lastHoverNodeId = null, lastHoverEdgeId = null, dragNodeId = null, wasDragging = false; bind boundOnClick = this.onClick.bind(this), boundOnPointerMove = this.onPointerMove.bind(this), boundOnPointerDown = this.onPointerDown.bind(this), boundOnPointerUp = this.onPointerUp.bind(this); check dragEnabled = !!(options.enableNodeDrag && options.onNodeDrag); attach click -> boundOnClick, if (this.hoverEnabled || dragEnabled) attach pointermove -> boundOnPointerMove, if (dragEnabled) attach pointerdown -> boundOnPointerDown, pointerup -> boundOnPointerUp, pointerleave -> boundOnPointerUp.
  constructor(t, e, o, s, i) {
    this.scene = t, this.camera = e, this.domElement = o, this.graph = s, this.options = i, this.controls = i.controls, this.raycaster = new g.Raycaster(), this.raycaster.params.Line = { threshold: 5 }, this.raycaster.params.Points = { threshold: 10 }, this.mouse = new g.Vector2(), this.hoverEnabled = i.hoverEnabled !== !1, this.lastHoverNodeId = null, this.lastHoverEdgeId = null, this.dragNodeId = null, this.wasDragging = !1, this.boundOnClick = this.onClick.bind(this), this.boundOnPointerMove = this.onPointerMove.bind(this), this.boundOnPointerDown = this.onPointerDown.bind(this), this.boundOnPointerUp = this.onPointerUp.bind(this);
    const r = !!(i.enableNodeDrag && i.onNodeDrag);
    this.domElement.addEventListener("click", this.boundOnClick), (this.hoverEnabled || r) && this.domElement.addEventListener("pointermove", this.boundOnPointerMove), r && (this.domElement.addEventListener("pointerdown", this.boundOnPointerDown), this.domElement.addEventListener("pointerup", this.boundOnPointerUp), this.domElement.addEventListener("pointerleave", this.boundOnPointerUp));
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/dispose
  // intent: Remove all DOM event listeners attached by InteractionLayer.
  // contract: Exact 5 statements only (do NOT add any if-guard and do NOT null out any fields): this.domElement.removeEventListener('click', this.boundOnClick); this.domElement.removeEventListener('pointermove', this.boundOnPointerMove); this.domElement.removeEventListener('pointerdown', this.boundOnPointerDown); this.domElement.removeEventListener('pointerup', this.boundOnPointerUp); this.domElement.removeEventListener('pointerleave', this.boundOnPointerUp); NOTE FOR TESTS: NEVER use jest or vi or spyOn. Use `const removed: string[] = []; const orig = dom.removeEventListener.bind(dom); dom.removeEventListener = ((t: string, cb: EventListenerOrEventListenerObject) => { removed.push(t); orig(t, cb); }) as typeof dom.removeEventListener;` and check `expect(removed).toEqual(['click', 'pointermove', 'pointerdown', 'pointerup', 'pointerleave'])`. Remember `new Graph(new Map(), new Map())` requires 2 Map arguments.
  dispose() {
    this.domElement.removeEventListener("click", this.boundOnClick), this.domElement.removeEventListener("pointermove", this.boundOnPointerMove), this.domElement.removeEventListener("pointerdown", this.boundOnPointerDown), this.domElement.removeEventListener("pointerup", this.boundOnPointerUp), this.domElement.removeEventListener("pointerleave", this.boundOnPointerUp);
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/fireHoverCallbacks
  // intent: Fire onNodeHover and onEdgeHover transition callbacks when hovered node or edge changes.
  // contract: buildNodePickDetails and buildEdgePickDetails are in scope (do NOT import). If (this.options.onNodeHover): if (nodeId != null) { if (nodeId !== this.lastHoverNodeId) { this.lastHoverNodeId = nodeId; this.options.onNodeHover(buildNodePickDetails(this.graph, nodeId)); } } else { if (this.lastHoverNodeId != null) { this.lastHoverNodeId = null; this.options.onNodeHover(null); } } If (this.options.onEdgeHover): if (edgeId != null) { if (edgeId !== this.lastHoverEdgeId) { this.lastHoverEdgeId = edgeId; const details = buildEdgePickDetails(this.graph, edgeId); if (details) this.options.onEdgeHover(details); } } else { if (this.lastHoverEdgeId != null) { this.lastHoverEdgeId = null; this.options.onEdgeHover(null); } }
  fireHoverCallbacks(t, e) {
    if (this.options.onNodeHover && (t != null ? t !== this.lastHoverNodeId && (this.lastHoverNodeId = t, this.options.onNodeHover(rt(this.graph, t))) : this.lastHoverNodeId != null && (this.lastHoverNodeId = null, this.options.onNodeHover(null))), this.options.onEdgeHover)
      if (e != null) {
        if (e !== this.lastHoverEdgeId) {
          this.lastHoverEdgeId = e;
          const o = it(this.graph, e);
          o && this.options.onEdgeHover(o);
        }
      } else
        this.lastHoverEdgeId != null && (this.lastHoverEdgeId = null, this.options.onEdgeHover(null));
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/getDragPosition
  // intent: Project current mouse ray onto camera-facing plane through dragged node's position.
  // contract: _planeNormal, _plane, _intersectPoint are in scope (do NOT import). Look up const pos = this.graph.nodes.get(nodeId)?.data?.pos; if (!pos) return null; Set _planeNormal.set(0, 0, -1).applyQuaternion(this.camera.quaternion); _plane.setFromNormalAndCoplanarPoint(_planeNormal, new THREE.Vector3(pos.x, pos.y, pos.z)); this.raycaster.setFromCamera(this.mouse, this.camera); if (this.raycaster.ray.intersectPlane(_plane, _intersectPoint)) return { x: _intersectPoint.x, y: _intersectPoint.y, z: _intersectPoint.z }; return null;.
  getDragPosition(t) {
    var r, a;
    const e = (a = (r = this.graph.nodes.get(t)) == null ? void 0 : r.data) == null ? void 0 : a.pos;
    if (!e) return null;
    const o = new g.Vector3(0, 0, -1);
    o.applyQuaternion(this.camera.quaternion);
    const s = new g.Plane();
    s.setFromNormalAndCoplanarPoint(o, new g.Vector3(e.x, e.y, e.z)), this.raycaster.setFromCamera(this.mouse, this.camera);
    const i = new g.Vector3();
    return this.raycaster.ray.intersectPlane(s, i) ? { x: i.x, y: i.y, z: i.z } : null;
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/getMouseNDC
  // intent: Compute normalized device coordinates in this.mouse from DOM mouse/pointer event.
  // contract: Let el = this.domElement as HTMLCanvasElement; target = event.target as HTMLElement. If (target === el) { this.mouse.x = (event.offsetX / el.offsetWidth) * 2 - 1; this.mouse.y = -(event.offsetY / el.offsetHeight) * 2 + 1; } else { const rect = el.getBoundingClientRect(); this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1; this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1; }
  getMouseNDC(t) {
    const e = this.domElement;
    if (t.target === e)
      this.mouse.x = t.offsetX / e.offsetWidth * 2 - 1, this.mouse.y = -(t.offsetY / e.offsetHeight) * 2 + 1;
    else {
      const s = e.getBoundingClientRect();
      this.mouse.x = (t.clientX - s.left) / s.width * 2 - 1, this.mouse.y = -((t.clientY - s.top) / s.height) * 2 + 1;
    }
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/onClick
  // intent: Handle click events by picking node/edge unless click followed a drag.
  // contract: buildNodePickDetails and buildEdgePickDetails are in scope (do NOT import). If (this.wasDragging) { this.wasDragging = false; return; } Call this.getMouseNDC(event); const { nodeId, edgeId } = this.pick(); If (nodeId != null && this.options.onNodeClick) this.options.onNodeClick(buildNodePickDetails(this.graph, nodeId)); If (edgeId != null && this.options.onEdgeClick) { const details = buildEdgePickDetails(this.graph, edgeId); if (details) this.options.onEdgeClick(details); }
  onClick(t) {
    if (this.wasDragging) {
      this.wasDragging = !1;
      return;
    }
    this.getMouseNDC(t);
    const { nodeId: e, edgeId: o } = this.pick();
    if (e != null && this.options.onNodeClick && this.options.onNodeClick(rt(this.graph, e)), o != null && this.options.onEdgeClick) {
      const s = it(this.graph, o);
      s && this.options.onEdgeClick(s);
    }
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/onPointerDown
  // intent: Start node drag on primary mouse button if a node is picked.
  // contract: Set this.wasDragging = false; if (event.button !== 0) return; Call this.getMouseNDC(event); const { nodeId } = this.pick(); If (nodeId != null && this.options.enableNodeDrag && this.options.onNodeDrag) { this.dragNodeId = nodeId; if (this.controls) this.controls.enabled = false; }
  onPointerDown(t) {
    if (this.wasDragging = !1, t.button !== 0) return;
    this.getMouseNDC(t);
    const { nodeId: e } = this.pick();
    e != null && this.options.enableNodeDrag && this.options.onNodeDrag && (this.dragNodeId = e, this.controls && (this.controls.enabled = !1));
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/onPointerMove
  // intent: Update dragged node position or perform hover picking on pointer move.
  // contract: Call this.getMouseNDC(event); If (this.dragNodeId != null && this.options.onNodeDrag) { const newPos = this.getDragPosition(this.dragNodeId); if (newPos) this.options.onNodeDrag(this.dragNodeId, newPos); return; } If (!this.hoverEnabled) return; const { nodeId, edgeId } = this.pick(); this.fireHoverCallbacks(nodeId, edgeId);
  onPointerMove(t) {
    if (this.getMouseNDC(t), this.dragNodeId != null && this.options.onNodeDrag) {
      const s = this.getDragPosition(this.dragNodeId);
      s && this.options.onNodeDrag(this.dragNodeId, s);
      return;
    }
    if (!this.hoverEnabled) return;
    const { nodeId: e, edgeId: o } = this.pick();
    this.fireHoverCallbacks(e, o);
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/onPointerUp
  // intent: Finish node drag, mark wasDragging, and re-enable OrbitControls.
  // contract: If (this.dragNodeId != null) { this.wasDragging = true; this.dragNodeId = null; if (this.controls) this.controls.enabled = true; }
  onPointerUp(t) {
    this.dragNodeId != null && (this.wasDragging = !0, this.dragNodeId = null, this.controls && (this.controls.enabled = !0));
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/pick
  // intent: Raycast scene and return nearest picked nodeId or edgeId (preferring node on ties).
  // contract: IMPORTANT: Start method signature with `private pick(): { nodeId: number | null; edgeId: number | null }` (keep `private` modifier!). resolveNodeId and resolveEdgeId are in scope (do NOT import). Call this.raycaster.setFromCamera(this.mouse, this.camera); intersects = this.raycaster.intersectObject(this.scene, true). Track nearest nodeId (nodeDistance = Infinity) and edgeId (edgeDistance = Infinity) across hits using resolveNodeId(hit) and resolveEdgeId(hit). If (nodeId != null && edgeId != null && nodeDistance <= edgeDistance) edgeId = null; else if (nodeId != null && edgeId != null) nodeId = null; Return { nodeId, edgeId }. NOTE FOR TESTS: To mock raycaster.intersectObject under strict TS, assign `(l as unknown as { raycaster: { intersectObject: unknown } }).raycaster.intersectObject = () => [...];` (cast through unknown, do NOT assign an untyped function directly to THREE.Raycaster.intersectObject).
  pick() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const t = this.raycaster.intersectObject(this.scene, !0);
    let e = null, o = null, s = 1 / 0, i = 1 / 0;
    for (const r of t) {
      const a = Ge(r), c = Fe(r);
      a !== null && r.distance < s && (s = r.distance, e = a), c !== null && r.distance < i && (i = r.distance, o = c);
    }
    return e !== null && o !== null && (s <= i ? o = null : e = null), { nodeId: e, edgeId: o };
  }
}
function Fe(n) {
  const { edgeId: t, segmentEdgeIds: e } = n.object.userData;
  return e && n.index != null ? e[Math.floor(n.index / 2)] ?? null : t ?? null;
}
function Ge(n) {
  var e, o;
  const t = n.object;
  if (t instanceof g.Points) {
    const s = (o = (e = t.geometry) == null ? void 0 : e.attributes) == null ? void 0 : o.label;
    return s && n.index != null ? s.array[n.index] ?? null : null;
  }
  if (t instanceof g.InstancedMesh && n.instanceId != null) {
    const s = t.userData.nodeIds;
    return s && n.instanceId < s.length ? s[n.instanceId] : null;
  }
  return null;
}
class He {
  // slate: nodes/Drawing/GraphDrawer/GraphDrawer3d/constructor
  // intent: Initialize GraphDrawer3d canvas, dimensions, scene resource maps, and optional graph.
  // contract: Set this.canvas = GraphDrawerOptions3d.canvas; this.width = GraphDrawerOptions3d.width; this.height = GraphDrawerOptions3d.height; this.geometryMap = new Map(); this.materialMap = new Map(); this.meshMap = new Map(); this.graphs = new Map(); if (GraphDrawerOptions3d.graph) this.graphs.set(0, GraphDrawerOptions3d.graph);.
  constructor(t) {
    this.canvas = t.canvas, this.width = t.width, this.height = t.height, this.geometryMap = /* @__PURE__ */ new Map(), this.materialMap = /* @__PURE__ */ new Map(), this.meshMap = /* @__PURE__ */ new Map(), this.graphs = /* @__PURE__ */ new Map(), t.graph && this.graphs.set(0, t.graph);
  }
  // slate: nodes/Drawing/GraphDrawer/GraphDrawer3d/addVisElement
  // intent: Add a Three.js visual element to the drawer scene.
  // contract: Call this.scene.add(element);.
  addVisElement(t) {
    this.scene.add(t);
  }
  // slate: nodes/Drawing/GraphDrawer/GraphDrawer3d/disableInteraction
  // intent: Dispose the active InteractionLayer if present and clear the reference.
  // contract: If (this.interactionLayer) { this.interactionLayer.dispose(); this.interactionLayer = undefined; }.
  disableInteraction() {
    this.interactionLayer && (this.interactionLayer.dispose(), this.interactionLayer = void 0);
  }
  // slate: nodes/Drawing/GraphDrawer/GraphDrawer3d/enableInteraction
  // intent: Replace any active InteractionLayer with a newly constructed InteractionLayer over scene, camera, renderer.domElement, and options.graph.
  // contract: Call this.disableInteraction(); const opts = { ...options, controls: options.controls ?? this.controls }; this.interactionLayer = new InteractionLayer(this.scene, this.camera, this.renderer.domElement, options.graph, opts);.
  enableInteraction(t) {
    this.disableInteraction();
    const e = { ...t, controls: t.controls ?? this.controls };
    this.interactionLayer = new Be(this.scene, this.camera, this.renderer.domElement, t.graph, e);
  }
  // slate: nodes/Drawing/GraphDrawer/GraphDrawer3d/init
  // intent: Initialize PerspectiveCamera, Scene, WebGLRenderer, lights, OrbitControls, and log init duration.
  // contract: Exact steps: const t1 = performance.now(); MUST call this.camera = new THREE.PerspectiveCamera(); with ZERO arguments (preserving Three.js defaults fov=50, near=0.1, far=2000; do NOT pass 75 or 1000). this.scene = new THREE.Scene(); this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true }); this.renderer.setSize(this.width, this.height); this.renderer.setClearColor(0xff00ff, 0); this.camera.aspect = this.width / this.height; this.camera.updateProjectionMatrix(); this.scene.add(new THREE.AmbientLight(0xffffff)); const DirectionalLight = new THREE.DirectionalLight(0xffffff, 1); DirectionalLight.position.set(0, 10, 0); this.scene.add(DirectionalLight); this.controls = new OrbitControls(this.camera, this.renderer.domElement); this.camera.position.set(0, 100, 100); this.controls.autoRotate = true; this.controls.maxPolarAngle = Math.PI * 0.5; this.controls.maxDistance = 10000; this.controls.minDistance = 10; this.controls.update(); const t2 = performance.now(); console.log("initialization has finished"); console.log(`Time to initialize ${t2 - t1} milliseconds`);. NOTE FOR TESTS: await d.init(); assert d.camera.fov === 50, d.camera.far === 2000, d.camera.aspect === 1.5, d.controls.autoRotate === true, d.scene.children.length === 2; pass canvas: {} as HTMLCanvasElement; NEVER call document.createElement or jest/vi.
  async init() {
    const t = performance.now();
    this.camera = new g.PerspectiveCamera(), this.scene = new g.Scene(), this.renderer = new g.WebGLRenderer({ canvas: this.canvas, antialias: !0 }), this.renderer.setSize(this.width, this.height), this.renderer.setClearColor(16711935, 0), this.camera.aspect = this.width / this.height, this.camera.updateProjectionMatrix(), this.scene.add(new g.AmbientLight(16777215));
    const e = new g.DirectionalLight(16777215, 1);
    e.position.set(0, 10, 0), this.scene.add(e), this.controls = new Se(this.camera, this.renderer.domElement), this.camera.position.set(0, 100, 100), this.controls.autoRotate = !0, this.controls.maxPolarAngle = Math.PI * 0.5, this.controls.maxDistance = 1e4, this.controls.minDistance = 10, this.controls.update();
    const o = performance.now();
    console.log("initialization has finished"), console.log(`Time to initialize ${o - t} milliseconds`);
  }
  // slate: nodes/Drawing/GraphDrawer/GraphDrawer3d/rendercall
  // intent: Render the scene with the active camera and update OrbitControls.
  // contract: Call this.renderer.render(this.scene, this.camera); this.controls.update();.
  rendercall() {
    this.renderer.render(this.scene, this.camera), this.controls.update();
  }
}
const En = {
  GraphDrawer3d: He
};
async function Ye(n, t) {
  L(n, "n"), b(t, "p", 0, 1);
  const e = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  let s = 0;
  for (let i = 0; i < n; i++)
    e.set(i, new C({}));
  for (let i = 0; i < n; i++)
    for (let r = i + 1; r < n; r++)
      t > Math.random() && (o.set(s, new k(i, r, {})), s += 1);
  return N.create(e, o);
}
const Pn = { GenerateErdosReyni_n_p: Ye };
function W(n, t) {
  if (n.length === 0) return null;
  const e = St(t), o = n.slice().sort((c, l) => c.point[e] - l.point[e]), s = Math.floor(o.length / 2), i = { item: o[s] }, r = W(o.slice(0, s), t + 1), a = W(o.slice(s + 1), t + 1);
  return r && (i.left = r), a && (i.right = a), i;
}
function Ve(n, t) {
  b(t, "radius", 0);
  for (const i of n)
    b(i.point.x, "point coordinate"), b(i.point.y, "point coordinate"), b(i.point.z, "point coordinate");
  const e = W(n, 0), o = t * t, s = /* @__PURE__ */ new Map();
  for (const i of n) {
    const r = [];
    X(e, i.point, o, 0, r), s.set(i.nodeId, r);
  }
  return s;
}
function X(n, t, e, o, s) {
  Ze(t, n.item.point) <= e && s.push(n.item.nodeId);
  const i = St(o), r = t[i] - n.item.point[i], a = r <= 0 ? n.left : n.right, c = r <= 0 ? n.right : n.left;
  a && X(a, t, e, o + 1, s), r * r <= e && c && X(c, t, e, o + 1, s);
}
const Ke = ["x", "y", "z"];
function St(n) {
  return Ke[n % 3];
}
function Ze(n, t) {
  const e = n.x - t.x, o = n.y - t.y, s = n.z - t.z;
  return e * e + o * o + s * s;
}
function We() {
  return {
    cluster(n, t) {
      const { distanceThreshold: e } = t, o = n.get_position_map(), s = [];
      for (const [f, m] of o) s.push({ point: m, nodeId: f });
      if (s.length === 0) return { nodeToCluster: /* @__PURE__ */ new Map(), clusterCentroids: /* @__PURE__ */ new Map(), clusterIds: [] };
      const i = Ve(s, e), r = new Xe();
      for (const [f, m] of i)
        for (const p of m) r.union(f, p);
      const a = /* @__PURE__ */ new Map();
      let c = 0;
      const l = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map();
      for (const { nodeId: f } of s) {
        const m = r.find(f);
        a.has(m) || a.set(m, c++);
        const p = a.get(m);
        l.set(f, p), d.has(p) || d.set(p, []), d.get(p).push(f);
      }
      const h = /* @__PURE__ */ new Map();
      for (const [f, m] of d) {
        const p = m.map((y) => o.get(y));
        h.set(f, ft(p));
      }
      const u = [...d.keys()];
      return { nodeToCluster: l, clusterCentroids: h, clusterIds: u };
    }
  };
}
class Xe {
  // slate: nodes/Hierarchy/KDDistanceStrategy/UnionFind/constructor
  // intent: Initialize parent and size maps on a UnionFind instance.
  // contract: Set this.parent = new Map<number, number>(); and this.size = new Map<number, number>();.
  constructor() {
    this.parent = /* @__PURE__ */ new Map(), this.size = /* @__PURE__ */ new Map();
  }
  // slate: nodes/Hierarchy/KDDistanceStrategy/UnionFind/find
  // intent: Find canonical root of x iteratively with path compression.
  // contract: Do NOT use recursion. If (!this.parent.has(x)) { this.parent.set(x, x); this.size.set(x, 1); return x; } Walk let root = x; while (this.parent.get(root)! !== root) root = this.parent.get(root)!; Then compress path: let curr = x; while (curr !== root) { const next = this.parent.get(curr)!; this.parent.set(curr, root); curr = next; } Return root.
  find(t) {
    if (!this.parent.has(t))
      return this.parent.set(t, t), this.size.set(t, 1), t;
    let e = t;
    for (; this.parent.get(e) !== e; )
      e = this.parent.get(e);
    let o = t;
    for (; o !== e; ) {
      const s = this.parent.get(o);
      this.parent.set(o, e), o = s;
    }
    return e;
  }
  // slate: nodes/Hierarchy/KDDistanceStrategy/UnionFind/union
  // intent: Union sets containing x and y by size.
  // contract: Let px = this.find(x), py = this.find(y). If (px === py) return; if (this.size.get(px)! > this.size.get(py)!) [px, py] = [py, px]; this.parent.set(px, py); this.size.set(py, this.size.get(px)! + this.size.get(py)!);.
  union(t, e) {
    const o = this.find(t), s = this.find(e);
    if (o === s) return;
    let i = o, r = s;
    this.size.get(i) > this.size.get(r) && (i = s, r = o), this.parent.set(i, r), this.size.set(r, this.size.get(i) + this.size.get(r));
  }
}
async function Tt(n, t) {
  const e = /* @__PURE__ */ new Map();
  for (const a of t.clusterIds)
    e.set(a, new C({ pos: t.clusterCentroids.get(a) }));
  const o = /* @__PURE__ */ new Map();
  for (const a of n.edges.values()) {
    const c = t.nodeToCluster.get(a.start), l = t.nodeToCluster.get(a.end);
    if (c === void 0 || l === void 0 || c === l) continue;
    const d = Math.min(c, l), h = Math.max(c, l), u = `${d}:${h}`, f = o.get(u);
    f ? f.count++ : o.set(u, { a: d, b: h, count: 1 });
  }
  const s = /* @__PURE__ */ new Map();
  let i = 0;
  for (const { a, b: c, count: l } of o.values())
    s.set(i++, new k(a, c, { count: l }));
  const r = new N(e, s);
  return await r.initialize(), r;
}
async function qe(n, t) {
  const o = We().cluster(n, t);
  return Tt(n, o);
}
async function $e(n, t, e) {
  const o = t.cluster(n, e);
  return Tt(n, o);
}
const vn = { clusterByDistance: qe, clusterByStrategy: $e };
function Dn(n, t, e, o) {
  if (L(t, "n", 0), n.length !== t * t || e.length !== t || o.length !== t)
    throw new RangeError("matrix/vector dimensions must match n");
  for (let s = 0; s < t; s++) {
    let i = 0;
    for (let r = 0; r < t; r++)
      i += n[s * t + r] * e[r];
    o[s] = i;
  }
}
function Sn(n) {
  let t = 0;
  for (let o = 0; o < n.length; o++)
    b(n[o], "vector coordinate"), t += n[o] * n[o];
  const e = Math.sqrt(t);
  if (e > 0)
    for (let o = 0; o < n.length; o++)
      n[o] /= e;
}
const Qe = 64, Je = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [1, 1, 0],
  [0, 0, 1],
  [1, 0, 1],
  [0, 1, 1],
  [1, 1, 1]
];
function It(n, t, e, o, s, i = 0) {
  if (n.length === 0) return null;
  if (n.length === 1) {
    const y = n[0];
    return { cx: y.x, cy: y.y, cz: y.z, count: 1, size: s, children: null, point: y };
  }
  if (i >= Qe) {
    let y = 0, _ = 0, S = 0, D = n.length;
    for (const P of n)
      y += P.x, _ += P.y, S += P.z;
    return { cx: y / D, cy: _ / D, cz: S / D, count: D, size: s, children: null, point: null };
  }
  const r = t + s, a = e + s, c = o + s, l = s / 2, d = tn(n, r, a, c), h = [];
  let u = 0, f = 0, m = 0, p = 0;
  for (let y = 0; y < 8; y++) {
    if (d[y].length === 0) continue;
    const [_, S, D] = Je[y], P = It(d[y], t + _ * s, e + S * s, o + D * s, l, i + 1);
    h.push(P), u += P.cx * P.count, f += P.cy * P.count, m += P.cz * P.count, p += P.count;
  }
  return { cx: u / p, cy: f / p, cz: m / p, count: p, size: s, children: h, point: null };
}
function q(n, t, e, o, s, i, r, a) {
  if (n === null) return;
  const c = n.cx - t, l = n.cy - e, d = n.cz - o, h = c * c + l * l + d * d;
  if (h < 1e-20) {
    if (n.children)
      for (const m of n.children)
        q(m, t, e, o, s, i, r, a);
    return;
  }
  const u = Math.sqrt(h);
  if (n.point !== null) {
    if (n.point.index === s) return;
    const m = i / h;
    a.fx -= c * m, a.fy -= l * m, a.fz -= d * m;
    return;
  }
  if (n.size / u < r || n.children === null) {
    const m = i * n.count / h;
    a.fx -= c * m, a.fy -= l * m, a.fz -= d * m;
    return;
  }
  for (const m of n.children)
    q(m, t, e, o, s, i, r, a);
}
function tn(n, t, e, o) {
  const s = [[], [], [], [], [], [], [], []];
  for (const i of n) {
    let r = 0;
    i.x >= t && (r |= 1), i.y >= e && (r |= 2), i.z >= o && (r |= 4), s[r].push(i);
  }
  return s;
}
const { vec3: x } = Ot, en = {
  simulationBound: 1e3,
  cohesionValue: 1,
  repulsionValue: 1,
  centerPull: 0.1,
  iterationsPerStep: 1,
  useOctree: !0,
  octreeThreshold: 64,
  octreeTheta: 0.8
};
function nn(n, t, e, o, s, i, r, a, c, l) {
  x.set(a.posI, e[n * 3], e[n * 3 + 1], e[n * 3 + 2]), x.set(a.force, 0, 0, 0);
  const d = s.get(o[n]);
  if (d && d.length > 0) {
    a.neighborAvg[0] = a.neighborAvg[1] = a.neighborAvg[2] = 0;
    for (const u of d) {
      const f = i.get(u);
      f !== void 0 && (a.neighborAvg[0] += e[f * 3], a.neighborAvg[1] += e[f * 3 + 1], a.neighborAvg[2] += e[f * 3 + 2]);
    }
    const h = 1 / d.length;
    a.neighborAvg[0] *= h, a.neighborAvg[1] *= h, a.neighborAvg[2] *= h, x.subtract(a.diff, a.neighborAvg, a.posI), x.scale(a.diff, a.diff, r.cohesionValue), x.add(a.force, a.force, a.diff);
  }
  if (c && l) {
    const h = { fx: 0, fy: 0, fz: 0 };
    q(l, a.posI[0], a.posI[1], a.posI[2], n, r.repulsionValue, r.octreeTheta, h), a.force[0] += h.fx, a.force[1] += h.fy, a.force[2] += h.fz;
  } else
    for (let h = 0; h < t; h++) {
      if (h === n) continue;
      x.set(a.posJ, e[h * 3], e[h * 3 + 1], e[h * 3 + 2]), x.subtract(a.diff, a.posJ, a.posI);
      const u = x.squaredLength(a.diff);
      if (u < 1e-10) continue;
      const f = r.repulsionValue / u;
      x.scale(a.diff, a.diff, f), x.subtract(a.force, a.force, a.diff);
    }
  x.scale(a.diff, a.posI, r.centerPull), x.subtract(a.force, a.force, a.diff), e[n * 3] += a.force[0], e[n * 3 + 1] += a.force[1], e[n * 3 + 2] += a.force[2];
}
function on(n, t, e) {
  let o = 1 / 0, s = 1 / 0, i = 1 / 0, r = -1 / 0, a = -1 / 0, c = -1 / 0;
  for (let m = 0; m < e; m++) {
    const p = n[m * 3], y = n[m * 3 + 1], _ = n[m * 3 + 2];
    t[m].x = p, t[m].y = y, t[m].z = _, p < o && (o = p), p > r && (r = p), y < s && (s = y), y > a && (a = y), _ < i && (i = _), _ > c && (c = _);
  }
  const l = 1e-6, d = Math.max(r - o, a - s, c - i, l) / 2 + l, h = (o + r) / 2, u = (s + a) / 2, f = (i + c) / 2;
  return It(t, h - d, u - d, f - d, d);
}
function Tn(n, t = {}) {
  const e = sn(t), o = n.get_node_ids_order(), s = o.length, i = n.get_adjacency(), r = /* @__PURE__ */ new Map();
  for (let m = 0; m < s; m++) r.set(o[m], m);
  const a = new Float32Array(s * 3);
  for (let m = 0; m < s; m++)
    a[m * 3] = Math.random() * e.simulationBound, a[m * 3 + 1] = Math.random() * e.simulationBound, a[m * 3 + 2] = Math.random() * e.simulationBound;
  const c = {
    force: x.create(),
    diff: x.create(),
    neighborAvg: x.create(),
    posI: x.create(),
    posJ: x.create()
  }, l = e.useOctree && s >= e.octreeThreshold, d = l ? Array.from({ length: s }, (m, p) => ({ x: 0, y: 0, z: 0, index: p })) : [];
  return { step: (m) => {
    for (let p = 0; p < Math.max(1, e.iterationsPerStep); p++) {
      const y = l ? on(a, d, s) : null;
      for (let _ = 0; _ < s; _++)
        nn(_, s, a, o, i, r, e, c, l, y);
    }
  }, getPositions: () => a, getPositionMap: () => {
    const m = /* @__PURE__ */ new Map();
    for (let p = 0; p < s; p++) {
      const y = o[p], _ = a[p * 3], S = a[p * 3 + 1], D = a[p * 3 + 2];
      m.set(y, new E(_, S, D));
    }
    return m;
  } };
}
function sn(n) {
  const t = { ...en, ...n };
  return b(t.simulationBound, "simulationBound", 0), b(t.cohesionValue, "cohesionValue"), b(t.repulsionValue, "repulsionValue"), b(t.centerPull, "centerPull"), b(t.octreeTheta, "octreeTheta", 0), L(t.iterationsPerStep, "iterationsPerStep", 1), L(t.octreeThreshold, "octreeThreshold", 1), t;
}
const rn = {
  dimensions: 2,
  simulationBound: 1,
  epochsPerStep: 1,
  centerPull: 0,
  scaleBound: 0,
  useSchedule: !0,
  learningRate: 0.08,
  tMax: 80,
  eps: 0.01,
  initialPreservation: 0
};
function an(n, t, e) {
  const o = t.length, s = n.get_adjacency(), i = t.map((u) => {
    const f = [];
    for (const m of s.get(u)) {
      const p = e.get(m);
      p !== void 0 && f.push(p);
    }
    return Uint32Array.from(f);
  }), r = new Int32Array(o), a = new Uint32Array(o), c = new Int32Array(o).fill(-1);
  let l = 0;
  for (let u = 0; u < o; u++) {
    if (c[u] !== -1) continue;
    at(u, i, r, a);
    let f = 0;
    for (let m = 0; m < o; m++)
      r[m] >= 0 && (c[m] = u, f++);
    l += f * (f - 1) / 2;
  }
  const d = {
    i: new Uint32Array(l),
    j: new Uint32Array(l),
    d: new Float32Array(l)
  };
  let h = 0;
  for (let u = 0; u < o; u++) {
    at(u, i, r, a);
    for (let f = u + 1; f < o; f++)
      r[f] > 0 && (d.i[h] = u, d.j[h] = f, d.d[h] = r[f], h++);
  }
  return d;
}
function cn(n, t, e) {
  let o = 1 / 0, s = -1 / 0;
  for (let c = 0; c < n.d.length; c++) {
    const l = 1 / (n.d[c] * n.d[c]);
    l < o && (o = l), l > s && (s = l);
  }
  (o <= 0 || s <= 0) && (o = 1), s <= 0 && (s = 1);
  const i = 1 / o, r = t / s, a = e > 1 ? Math.log(i / r) / (e - 1) : 0;
  return (c) => i * Math.exp(-a * c);
}
function ln(n) {
  let t = n & 2147483647;
  return () => (t = Math.imul(t, 1103515245) + 12345 & 2147483647, t / 2147483648);
}
async function In(n, t = {}) {
  const e = n.get_node_ids_order(), o = e.length, s = pn(t, o), i = /* @__PURE__ */ new Map();
  for (let u = 0; u < o; u++) i.set(e[u], u);
  const r = an(n, e, i), a = cn(r, s.eps, s.tMax), c = ln(s.seed), { positions: l, initialPositionsBackup: d } = dn(o, s, c);
  let h = 0;
  return {
    step(u) {
      const f = Math.max(1, s.epochsPerStep), m = h;
      for (let p = 0; p < f && h < s.tMax; p++) {
        const y = s.useSchedule ? a(h) : s.learningRate;
        fn(l, r, c, y, s.dimensions), h++;
      }
      h !== m && un(l, o, s, d);
    },
    getPositions() {
      return l;
    },
    getPositionMap() {
      const u = /* @__PURE__ */ new Map();
      for (let f = 0; f < o; f++) {
        const m = i.get(e[f]), p = l[m * 3], y = l[m * 3 + 1], _ = l[m * 3 + 2];
        u.set(e[f], new E(p, y, _));
      }
      return u;
    }
  };
}
function hn(n, t) {
  const e = n.d.length;
  for (let o = e - 1; o >= 1; o--) {
    const s = Math.floor(t() * (o + 1)), i = n.i[o];
    n.i[o] = n.i[s], n.i[s] = i;
    const r = n.j[o];
    n.j[o] = n.j[s], n.j[s] = r;
    const a = n.d[o];
    n.d[o] = n.d[s], n.d[s] = a;
  }
}
function dn(n, t, e) {
  const o = new Float32Array(n * 3);
  let s = null;
  const i = t.dimensions;
  if (t.initialPositions) {
    if (o.set(t.initialPositions.subarray(0, n * 3)), t.initialPreservation > 0 && (s = new Float32Array(t.initialPositions.subarray(0, n * 3))), i === 2)
      for (let r = 0; r < n; r++)
        o[r * 3 + 2] = 0;
  } else {
    const r = t.simulationBound;
    for (let a = 0; a < n; a++)
      o[a * 3] = e() * r, o[a * 3 + 1] = e() * r, o[a * 3 + 2] = i === 2 ? 0 : e() * r;
  }
  return { positions: o, initialPositionsBackup: s };
}
function un(n, t, e, o) {
  const s = e.dimensions, i = e.initialPreservation;
  if (i > 0 && o)
    for (let r = 0; r < t * 3; r++)
      n[r] = (1 - i) * n[r] + i * o[r];
  if (e.centerPull > 0) {
    const r = e.centerPull;
    for (let a = 0; a < t; a++) {
      const c = a * 3;
      n[c] -= r * n[c], n[c + 1] -= r * n[c + 1], s === 3 && (n[c + 2] -= r * n[c + 2]);
    }
  }
  if (e.scaleBound > 0 && t > 0) {
    let r = 0, a = 0, c = 0;
    for (let d = 0; d < t; d++) {
      const h = d * 3;
      r += n[h], a += n[h + 1], c += n[h + 2];
    }
    r /= t, a /= t, c /= t;
    for (let d = 0; d < t; d++) {
      const h = d * 3;
      n[h] -= r, n[h + 1] -= a, n[h + 2] -= c;
    }
    let l = 0;
    for (let d = 0; d < t; d++) {
      const h = d * 3, u = n[h], f = n[h + 1], m = n[h + 2], p = Math.sqrt(s === 3 ? u * u + f * f + m * m : u * u + f * f);
      p > l && (l = p);
    }
    if (l > 0) {
      const d = e.scaleBound / l;
      for (let h = 0; h < t * 3; h++)
        n[h] *= d;
    }
  }
  if (s === 2)
    for (let r = 0; r < t; r++)
      n[r * 3 + 2] = 0;
}
function at(n, t, e, o) {
  const s = e.length;
  for (let a = 0; a < s; a++)
    e[a] = -1;
  e[n] = 0, o[0] = n;
  let i = 0, r = 1;
  for (; i < r; ) {
    const a = o[i++];
    for (let c = 0; c < t[a].length; c++) {
      const l = t[a][c];
      e[l] === -1 && (e[l] = e[a] + 1, o[r++] = l);
    }
  }
}
function fn(n, t, e, o, s) {
  hn(t, e);
  const i = 1e-12;
  for (let r = 0; r < t.d.length; r++) {
    const a = t.i[r], c = t.j[r], l = t.d[r], d = Math.min(o / (l * l), 1), h = n[a * 3] - n[c * 3], u = n[a * 3 + 1] - n[c * 3 + 1], f = s === 3 ? n[a * 3 + 2] - n[c * 3 + 2] : 0, m = Math.max(Math.sqrt(h * h + u * u + f * f), i), p = d * (m - l) / (2 * m);
    n[a * 3] -= p * h, n[a * 3 + 1] -= p * u, s === 3 && (n[a * 3 + 2] -= p * f), n[c * 3] += p * h, n[c * 3 + 1] += p * u, s === 3 && (n[c * 3 + 2] += p * f);
  }
}
function pn(n, t) {
  const e = { ...rn, ...n, seed: n.seed ?? Math.floor(Math.random() * 2147483647) };
  if (e.dimensions !== 2 && e.dimensions !== 3)
    throw new RangeError("dimensions must be 2 or 3");
  if (L(e.epochsPerStep, "epochsPerStep", 1), L(e.tMax, "tMax", 1), L(e.seed, "seed", -Number.MAX_SAFE_INTEGER), b(e.simulationBound, "simulationBound", 0), b(e.centerPull, "centerPull"), b(e.scaleBound, "scaleBound", 0), b(e.learningRate, "learningRate", 0), b(e.eps, "eps", Number.MIN_VALUE, 1), b(e.initialPreservation, "initialPreservation", 0, 1), e.initialPositions) {
    if (e.initialPositions.length !== t * 3)
      throw new RangeError("initialPositions must contain n * 3 coordinates");
    for (const o of e.initialPositions)
      b(o, "initialPositions coordinate");
  }
  return e;
}
export {
  yn as Constructors,
  bn as Drawing,
  k as Edge,
  wn as Geometry,
  N as Graph,
  En as GraphDrawer,
  gn as GraphMethods,
  vn as Hierarchy,
  F as Line,
  Pn as Models,
  E as Point,
  Mn as SampleData,
  xn as ThreeWrapper,
  _n as Utilities,
  C as _Node,
  Tn as createKamadaKawai3D,
  In as createStressSGD3D,
  Ot as glMatrix,
  Dn as matrixVectorMultiply,
  Sn as normalizeVector
};
//# sourceMappingURL=pgl_module.js.map
