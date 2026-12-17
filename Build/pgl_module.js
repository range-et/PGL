import * as p from "three";
import { Controls as Ct, Vector3 as A, MOUSE as G, TOUCH as z, Quaternion as et, Spherical as nt, Vector2 as I, Ray as Lt, Plane as Ot, MathUtils as zt } from "three";
import * as Rt from "gl-matrix";
class k {
  // slate: nodes/Core/Edge/Edge/constructor
  // intent: Construct an Edge from start, end, and optional data.
  // contract: Assign this.start = start; this.end = end; this.data = { ...data }; with zero extra branches.
  constructor(t, n, o = {}) {
    this.start = t, this.end = n, this.data = { ...o };
  }
}
class N {
  // slate: nodes/Core/Graph/Graph/constructor
  // intent: Construct a Graph from node and edge maps without building adjacency yet.
  // contract: Assign this.nodes = nodes; this.edges = edges;. Compute let maxEdgeId = -1; loop for (const id of edges.keys()) if (id > maxEdgeId) maxEdgeId = id; (never spread keys so 200k+ edges never overflow stack). Set this._nextEdgeId = maxEdgeId + 1.
  constructor(t, n) {
    this.nodes = t, this.edges = n;
    let o = -1;
    for (const s of n.keys())
      s > o && (o = s);
    this._nextEdgeId = o + 1;
  }
  // slate: nodes/Core/Graph/Graph/add_edge
  // intent: Add an edge with auto-incremented ID and update undirected neighbours on existing non-self-loop endpoints.
  // contract: Edge and EdgeData are already in scope (do NOT import). Create const newEdge = new Edge(start, end, data); const edgeId = this._nextEdgeId++; this.edges.set(edgeId, newEdge); const startNode = this.nodes.get(start); const endNode = this.nodes.get(end); if (start !== end) { if (startNode && !startNode.neighbours.includes(end)) startNode.neighbours.push(end); if (endNode && !endNode.neighbours.includes(start)) endNode.neighbours.push(start); }.
  add_edge(t, n, o = {}) {
    const s = new k(t, n, o), r = this._nextEdgeId++;
    this.edges.set(r, s);
    const i = this.nodes.get(t), a = this.nodes.get(n);
    t !== n && (i && !i.neighbours.includes(n) && i.neighbours.push(n), a && !a.neighbours.includes(t) && a.neighbours.push(t));
  }
  // slate: nodes/Core/Graph/Graph/add_node
  // intent: Insert or replace a _Node in this.nodes by nodeID.
  // contract: Call this.nodes.set(nodeID, data);.
  add_node(t, n) {
    this.nodes.set(t, n);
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
    for (const n of t.keys())
      this.edges.get(n).data = { ...this.edges.get(n).data, ldata: t.get(n) };
  }
  // slate: nodes/Core/Graph/Graph/apply_position_map
  // intent: Merge pos coordinates from a Map<number, Point> onto matching nodes.
  // contract: Point is already in scope (do NOT import). For each n of data.keys(), set this.nodes.get(n)!.data = { ...this.nodes.get(n)!.data, pos: data.get(n) }; with zero extra null-check branches.
  apply_position_map(t) {
    for (const n of t.keys())
      this.nodes.get(n).data = { ...this.nodes.get(n).data, pos: t.get(n) };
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
      const n = this.nodes.get(t), o = [...new Set(n.neighbours)], s = o.indexOf(t);
      s > -1 && o.splice(s, 1), n.neighbours = o;
    }
  }
  // slate: nodes/Core/Graph/Graph/create
  // intent: Construct and asynchronously initialize a Graph from nodes and edges.
  // contract: const g = new Graph(nodes, edges); await g.initialize(); return g;.
  static async create(t, n) {
    const o = new N(t, n);
    return await o.initialize(), o;
  }
  // slate: nodes/Core/Graph/Graph/get_adjacency
  // intent: Return a Map from each node ID to its neighbours array.
  // contract: Create SparseMap = new Map<number, number[]>(); iterate key of this.nodes.keys() setting SparseMap.set(key, this.nodes.get(key)!.neighbours); return SparseMap.
  get_adjacency() {
    const t = /* @__PURE__ */ new Map();
    for (const n of this.nodes.keys())
      t.set(n, this.nodes.get(n).neighbours);
    return t;
  }
  // slate: nodes/Core/Graph/Graph/get_adjacency_matrix
  // intent: Build a row-major n-by-n Float32Array adjacency matrix and matching nodeIds order.
  // contract: Call const nodeIds = this.get_node_ids_order(); const n = nodeIds.length; const matrix = new Float32Array(n * n); const adj = this.get_adjacency(); map nodeIds to indices 0..n-1, then for each row i read const neighbours = adj.get(nodeIds[i])!; (NO || [] fallback!) and set matrix[i * n + j] = 1 when nbId has index j !== undefined. Return { matrix, nodeIds }.
  get_adjacency_matrix() {
    const t = this.get_node_ids_order(), n = t.length, o = new Float32Array(n * n), s = this.get_adjacency(), r = /* @__PURE__ */ new Map();
    for (let i = 0; i < n; i++)
      r.set(t[i], i);
    for (let i = 0; i < n; i++) {
      const a = t[i], c = s.get(a);
      for (const l of c) {
        const h = r.get(l);
        h !== void 0 && (o[i * n + h] = 1);
      }
    }
    return { matrix: o, nodeIds: t };
  }
  // slate: nodes/Core/Graph/Graph/get_edge_map
  // intent: Collect non-null ldata Line objects keyed by edge ID.
  // contract: Line is already in scope (do NOT import). Create lines = new Map<number, Line>(); for each key of this.edges.keys(), const ldata = this.edges.get(key)!.data.ldata; if (ldata != null) lines.set(key, ldata); return lines.
  get_edge_map() {
    const t = /* @__PURE__ */ new Map();
    for (const n of this.edges.keys()) {
      const o = this.edges.get(n).data.ldata;
      o != null && t.set(n, o);
    }
    return t;
  }
  // slate: nodes/Core/Graph/Graph/get_map
  // intent: Return both the node position map (pmap) and edge line map (emap).
  // contract: Point and Line are already in scope (do NOT import). Return { pmap: this.get_position_map(), emap: this.get_edge_map() };.
  get_map() {
    const t = this.get_position_map(), n = this.get_edge_map();
    return { pmap: t, emap: n };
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
    for (const n of this.nodes.keys()) {
      const o = this.nodes.get(n).data.pos;
      o != null && t.set(n, o);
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
    const n = this.edges.get(t);
    if (!n) return !1;
    const { start: o, end: s } = n;
    if (this.edges.delete(t), ![...this.edges.values()].some(
      (i) => i.start === o && i.end === s || i.start === s && i.end === o
    )) {
      const i = this.nodes.get(o), a = this.nodes.get(s);
      i && (i.neighbours = i.neighbours.filter((c) => c !== s)), a && (a.neighbours = a.neighbours.filter((c) => c !== o));
    }
    return !0;
  }
  // slate: nodes/Core/Graph/Graph/remove_node
  // intent: Remove a node, all incident edges, and references to nodeId in remaining neighbours.
  // contract: if (!this.nodes.has(nodeId)) return false; for (const [edgeId, edge] of this.edges) { if (edge.start === nodeId || edge.end === nodeId) this.edges.delete(edgeId); } this.nodes.delete(nodeId); for (const node of this.nodes.values()) { node.neighbours = node.neighbours.filter(id => id !== nodeId); } return true;.
  remove_node(t) {
    if (!this.nodes.has(t)) return !1;
    for (const [n, o] of this.edges)
      (o.start === t || o.end === t) && this.edges.delete(n);
    this.nodes.delete(t);
    for (const n of this.nodes.values())
      n.neighbours = n.neighbours.filter((o) => o !== t);
    return !0;
  }
}
class L {
  // slate: nodes/Core/_Node/_Node/constructor
  // intent: Construct a _Node by shallow-copying data and initializing neighbours to an empty array.
  // contract: Set this.data = { ...data }; this.neighbours = []; with zero extra branches.
  constructor(t = {}) {
    this.data = { ...t }, this.neighbours = [];
  }
}
async function lt(e, t) {
  const n = e.get_adjacency(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set([t]), r = [t];
  o.set(t, -1);
  for (let i = 0; i < r.length; i++) {
    const a = r[i], c = n.get(a) ?? [];
    for (const l of c)
      !s.has(l) && n.has(l) && (s.add(l), r.push(l), o.set(l, a));
  }
  return o;
}
async function H(e, t) {
  const n = await lt(e, t), o = /* @__PURE__ */ new Map();
  for (const [r, i] of n)
    o.set(r, r === t ? 0 : o.get(i) + 1);
  const s = /* @__PURE__ */ new Map();
  for (const r of e.nodes.keys()) {
    const i = o.get(r);
    i !== void 0 && s.set(r, i);
  }
  return s;
}
async function jt(e) {
  const t = [...e.nodes.keys()];
  if (t.length === 0) return { start: 0, end: 0, distance: 0 };
  if (t.length === 1) return { start: t[0], end: t[0], distance: 0 };
  const n = e.get_adjacency(), o = t.filter((u) => n.get(u).length > 0), s = o.length > 0 ? o : t, r = s[Math.floor(Math.random() * s.length)], i = await H(e, r);
  let a = r, c = 0;
  for (const [u, f] of i)
    f > c && (c = f, a = u);
  const l = await H(e, a);
  let h = a, d = 0;
  for (const [u, f] of l)
    f > d && (d = f, h = u);
  return { start: a, end: h, distance: d };
}
async function ht(e, t) {
  const n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const r of t) {
    const i = e.nodes.get(r);
    i && n.set(r, new L(i.data));
  }
  let s = 0;
  for (const r of e.edges.values())
    n.has(r.start) && n.has(r.end) && o.set(s++, new k(r.start, r.end, r.data));
  return await N.create(n, o);
}
const eo = { GraphDiameter: jt, Dijkstra: H, BFSSearch: lt, SelectSubgraph: ht };
class E {
  // slate: nodes/HelperClasses/Point/Point/constructor
  // intent: Construct a 3D Point from x, y, and z coordinates.
  // contract: Assign this.x = x; this.y = y; this.z = z; with zero extra branches.
  constructor(t, n, o) {
    this.x = t, this.y = n, this.z = o;
  }
  // slate: nodes/HelperClasses/Point/Point/translate
  // intent: Displace this Point in-place by adding another Point vector.
  // contract: Mutate this.x += point.x; this.y += point.y; this.z += point.z; returning void.
  translate(t) {
    this.x += t.x, this.y += t.y, this.z += t.z;
  }
}
async function dt(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (let s = 0; s < e.length; s++)
    n.set(e[s], new L(e[s].data));
  const o = /* @__PURE__ */ new Map();
  for (let s = 0; s < t.length; s++)
    o.set(s, new k(t[s][0], t[s][1], t[s].data));
  return await N.create(n, o);
}
const no = { ConstructGraphNodeEdgesList: dt }, ot = {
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
class B {
  // slate: nodes/HelperClasses/Line/Line/constructor
  // intent: Construct a Line by cloning each Point from the input array.
  // contract: Point is already in scope (do NOT import it). Initialize this.points = []; iterate points and push new Point(p.x, p.y, p.z) so mutating points later never mutates the caller inputs.
  constructor(t) {
    this.points = [];
    for (let n = 0; n < t.length; n++) {
      const o = t[n];
      this.points.push(new E(o.x, o.y, o.z));
    }
  }
}
function T(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++)
    t += e[o];
  const n = t / e.length;
  return Number.isNaN(n) ? 0 : n;
}
function ut(e, t) {
  const n = e.x - t.x, o = e.y - t.y, s = e.z - t.z;
  return Math.sqrt(n * n + o * o + s * s);
}
function ft(e, t) {
  const n = e.x - t.x, o = e.y - t.y, s = e.z - t.z;
  return n * n + o * o + s * s;
}
function Ft(e, t) {
  const n = e.length;
  if (t > n) throw new RangeError("getRandom: more elements taken than available");
  const o = new Array(t), s = new Array(n);
  let r = n;
  for (; t--; ) {
    const i = Math.floor(Math.random() * r);
    o[t] = e[i in s ? s[i] : i], s[i] = r - 1 in s ? s[r - 1] : r - 1, r--;
  }
  return o;
}
function Gt(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const o of e.keys())
    Math.random() < t && n.set(o, e.get(o));
  return n;
}
const oo = {
  calculateAverage: T,
  calculateDistance: ut,
  calculateSquaredDistance: ft,
  getRandomSubset: Ft,
  getRandomSubset_map: Gt
};
function b(e, t, n, o) {
  const s = n === void 0 ? -1 / 0 : n, r = o === void 0 ? 1 / 0 : o;
  if (!Number.isFinite(e) || e < s || e > r)
    throw new RangeError(`${t} must be finite and between ${s} and ${r}`);
}
function C(e, t, n = 0) {
  if (!Number.isSafeInteger(e) || e < n)
    throw new RangeError(`${t} must be a safe integer >= ${n}`);
}
function Q(e, t, n) {
  const o = ut(e, t), s = Bt(o, n);
  return Y(e, t, s);
}
function pt(e) {
  if (e.length === 0)
    throw new RangeError("centroid requires at least one point");
  let t = 0, n = 0, o = 0;
  for (const s of e)
    t += s.x, n += s.y, o += s.z;
  return new E(t / e.length, n / e.length, o / e.length);
}
function Bt(e, t) {
  return b(t, "distance", Number.MIN_VALUE), Math.round(e / t) + 2;
}
function Y(e, t, n) {
  C(n, "divisions", 1);
  const o = [];
  for (let s = 0; s <= n; s++) {
    const r = s / n;
    o.push(new E(
      (1 - r) * e.x + r * t.x,
      (1 - r) * e.y + r * t.y,
      (1 - r) * e.z + r * t.z
    ));
  }
  return new B(o);
}
const so = {
  line_from_start_end_divisions: Y,
  line_from_start_end_distance: Q,
  centroid: pt
};
async function Ut(e, t, n, o) {
  const s = await H(e, t), r = Vt(e, s, n, o), i = Kt(e, r), c = J(i, 1), d = await mt(c, 12, 5);
  return ne(r, d);
}
async function Ht(e, t, n, o, s) {
  const r = $t(e), i = Qt(r, n), a = oe(e, r, i, t, o, s), c = Zt(a);
  return gt(a, c);
}
function Kt(e, t) {
  return e.apply_position_map(t), e;
}
function Yt(e, t, n, o) {
  const s = [], r = [], i = [];
  for (const a of n.keys())
    if (a !== e) {
      const c = n.get(a);
      for (let l = 1; l <= c.points.length - 2; l++) {
        const h = c.points[l];
        ft(t, h) <= o && (s.push(h.x - t.x), r.push(h.y - t.y), i.push(h.z - t.z));
      }
    }
  return new E(
    t.x + 0.8 * T(s),
    t.y + 0.8 * T(r),
    t.z + 0.8 * T(i)
  );
}
function Vt(e, t, n, o) {
  const s = e.get_adjacency();
  let r = 0;
  for (const u of t.values())
    u > r && (r = u);
  if ([...s.keys()].some((u) => !t.has(u))) {
    r += 1;
    for (const u of s.keys())
      t.has(u) || t.set(u, r);
  }
  const a = /* @__PURE__ */ new Map();
  for (let u = 0; u <= r; u++)
    a.set(u, []);
  for (const u of s.keys()) {
    const f = t.get(u);
    a.get(f).push(u);
  }
  const { x: c, y: l, z: h } = o, d = /* @__PURE__ */ new Map();
  for (const u of s.keys()) {
    const f = t.get(u), m = f * n, g = a.get(f), _ = 2 * Math.PI * (g.indexOf(u) / g.length);
    d.set(u, new E(Math.sin(_) * m + c, -m + l, Math.cos(_) * m + h));
  }
  return d;
}
function Zt(e) {
  const t = [], n = [], o = [];
  for (const a of e.values())
    t.push(a.x), n.push(a.y), o.push(a.z);
  const s = T(t), r = T(n), i = T(o);
  return new E(-s, -r, -i);
}
function Wt(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const [o, s] of e) {
    const r = s.points.map((a) => new E(a.x, a.y, a.z)), i = new B(r);
    n.set(o, i);
  }
  for (const o of n.values()) {
    if (o.points.length < 2) continue;
    const s = o.points.length - 1;
    for (let r = 0; r < o.points.length; r++) {
      const i = Math.sin(Math.PI * r / s);
      o.points[r].y += t * i;
    }
  }
  return n;
}
function Xt(e, t, n) {
  const o = (r) => {
    const i = r[t];
    return typeof i == "number" ? i : Number(i) || 0;
  };
  let s = 0;
  for (const r of e.nodes.values()) {
    const i = o(r.data);
    i >= s && (s = i);
  }
  for (const r of e.nodes.values()) {
    const i = o(r.data);
    let a = s > 0 ? i / s * n : 0;
    a = Math.min(n, Math.max(0, a)), r.data.pos.y = a;
  }
}
async function mt(e, t, n) {
  const o = /* @__PURE__ */ new Map();
  for (const [r, i] of e)
    o.set(r, new B(i.points));
  const s = Math.pow(n, 2);
  for (let r = 0; r < t; r++)
    for (const i of o.keys()) {
      const a = o.get(i);
      for (let c = 1; c < a.points.length - 1; c++)
        a.points[c] = Yt(i, a.points[c], o, s);
    }
  return o;
}
function J(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const o of e.edges.keys()) {
    const s = e.edges.get(o), r = e.nodes.get(s.start).data.pos, i = e.nodes.get(s.end).data.pos;
    n.set(o, Q(r, i, t));
  }
  return n;
}
function qt(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const o of e.edges.keys()) {
    const s = e.edges.get(o), r = e.nodes.get(s.start).data.pos, i = e.nodes.get(s.end).data.pos;
    n.set(o, Y(r, i, t));
  }
  return n;
}
function $t(e) {
  return e.get_adjacency();
}
function Qt(e, t) {
  const n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const s of e.keys()) {
    const r = Math.random() * t, i = Math.random() * t;
    n.set(s, r), o.set(s, i);
  }
  return { posMapX: n, posMapY: o };
}
function Jt(e) {
  const t = e.get_adjacency(), n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  for (const r of t.keys())
    n.set(r, Math.random() * 200), o.set(r, Math.random() * 200);
  const s = /* @__PURE__ */ new Map();
  for (const r of t.keys()) {
    const i = n.get(r), a = o.get(r);
    s.set(r, new E(i, 0, a));
  }
  return s;
}
function te(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const o of e.keys()) {
    const r = e.get(o).points.map((i) => new E(i.x + t.x, i.y + t.y, i.z + t.z));
    n.set(o, new B(r));
  }
  return n;
}
function ee(e, t) {
  const n = e.get_map(), o = gt(n.pmap, t), s = te(n.emap, t);
  e.apply_drawing_maps({ pmap: o, emap: s });
}
function gt(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const o of e.keys()) {
    const s = e.get(o);
    n.set(o, new E(s.x + t.x, s.y + t.y, s.z + t.z));
  }
  return n;
}
function ne(e, t) {
  return { pmap: e, emap: t };
}
function oe(e, t, n, o, s, r) {
  const { posMapX: i, posMapY: a } = n;
  for (let l = 0; l < o; l++)
    for (const h of t.keys())
      ie(h, e, t, i, a, s, r);
  const c = /* @__PURE__ */ new Map();
  for (const l of i.keys())
    c.set(l, new E(i.get(l), 0, a.get(l)));
  return c;
}
async function se(e, t, n = 1e3, o = 1, s = 1) {
  return Ht(e, t, n, o, s);
}
function ie(e, t, n, o, s, r, i) {
  const a = n.get(e), c = o.get(e), l = s.get(e), h = [], d = [];
  a.forEach((O) => {
    h.push(o.get(O)), d.push(s.get(O));
  });
  const u = T(h), f = T(d), m = [], g = [];
  for (const O of t.nodes.keys())
    O !== e && (m.push(o.get(O) - c), g.push(s.get(O) - l));
  const _ = T(m), w = T(g), S = i * 1 / (_ * _), P = i * 1 / (w * w), x = r * (u - c), V = r * (f - l), Nt = r * (0 - c), kt = r * (0 - l);
  o.set(e, S + Nt + x + c), s.set(e, P + kt + V + l);
}
function re(e, t) {
  b(t, "divDistance", Number.MIN_VALUE);
  for (const n of e.edges.values()) {
    const o = e.nodes.get(n.start), s = e.nodes.get(n.end), r = o.data.pos, i = s.data.pos;
    n.data.ldata = Q(r, i, t);
  }
}
function ae(e, t) {
  for (const n of e.edges.values()) {
    const o = e.nodes.get(n.start), s = e.nodes.get(n.end), r = o.data.pos, i = s.data.pos;
    n.data.ldata = Y(r, i, t);
  }
}
const io = {
  SimulateKamadaKawai: se,
  DrawEdgeLines: J,
  DrawEdgeLinesDivisions: qt,
  DrawEdgeBundling: mt,
  HivePlot: Ut,
  DisplaceEdgeInY: Wt,
  MoveGraph: ee,
  InstanciateRandomPositions: Jt,
  DisplaceVertices: Xt,
  UpdateEdgeLinesDist: re,
  UpdateEdgeLinesDivs: ae
}, Z = {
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
async function ce(e) {
  const t = e.split(/\r?\n/), n = [], o = /* @__PURE__ */ new Set();
  for (const a of t) {
    const c = a.trim();
    if (!c || c.startsWith("#")) continue;
    const l = c.split(/\s+/);
    if (l.length < 2) continue;
    const h = l[0], d = l[1];
    if (!/^[+-]?\d+$/.test(h) || !/^[+-]?\d+$/.test(d)) continue;
    const u = Number(h), f = Number(d);
    !Number.isSafeInteger(u) || !Number.isSafeInteger(f) || (n.push([u, f]), o.add(u), o.add(f));
  }
  const s = /* @__PURE__ */ new Map();
  for (const a of o)
    s.set(a, new L({ pos: new E(0, 0, 0) }));
  const r = /* @__PURE__ */ new Map();
  let i = 0;
  for (const [a, c] of n)
    r.set(i++, new k(a, c, {}));
  return await N.create(s, r);
}
async function le(e) {
  const { vertices: t, edgeSet: n } = ue(e), o = t.length / 3, s = /* @__PURE__ */ new Map();
  for (let c = 0; c < o; c++)
    s.set(c, new L({ pos: new E(0, 0, 0) }));
  const r = /* @__PURE__ */ new Map();
  let i = 0;
  for (const c of n) {
    const [l, h] = c.split(","), d = parseInt(l, 10), u = parseInt(h, 10);
    r.set(i++, new k(d, u, {}));
  }
  return { graph: await N.create(s, r), positions: new Float32Array(t) };
}
async function he() {
  return await dt(ot.nodes, ot.edges);
}
async function de() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map();
  for (const s of Z.nodes)
    e.set(s.id, new L({
      pos: new E(s.px * 50, 0, s.py * 50),
      size: 10,
      info: "Node Info",
      modularity: s.member
    }));
  for (let s = 0; s < Z.edges.length; s++) {
    const r = Z.edges[s];
    t.set(s, new k(r[0], r[1], {}));
  }
  const n = await N.create(e, t), o = J(n, 20);
  return n.apply_edge_pos_maps(o), n;
}
function ue(e) {
  const t = [], n = /* @__PURE__ */ new Set(), o = [], s = [], r = e.split(/\r?\n/);
  for (const i of r) {
    const a = i.trim();
    if (!a || a.startsWith("#")) continue;
    const c = a.split(/\s+/);
    if (c[0] === "v") {
      const l = c.slice(1, 4).map(Number);
      l.length === 3 && l.every((h) => Number.isFinite(Math.fround(h))) ? (o.push(t.length / 3), t.push(...l)) : o.push(void 0);
    } else if (c[0] === "f") {
      const l = c.slice(1).map((d) => d.split("/")[0]);
      if (l.length < 3 || l.some((d) => !/^\d+$/.test(d))) continue;
      const h = l.map(Number);
      h.every((d) => Number.isSafeInteger(d) && d >= 1) && s.push(h);
    }
  }
  for (const i of s) {
    const a = i.map((c) => o[c - 1]);
    if (!a.some((c) => c === void 0))
      for (let c = 0; c < a.length; c++) {
        const l = a[c], h = a[(c + 1) % a.length];
        l !== h && n.add(l < h ? `${l},${h}` : `${h},${l}`);
      }
  }
  return { vertices: t, edgeSet: n };
}
async function fe() {
  const { dwt_1005: e } = await import("./dwt_1005-C8KXz1aw.mjs"), t = e, n = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  for (const c of Object.keys(t)) {
    const l = parseInt(c, 10);
    n.add(l);
    for (const h of t[c]) {
      n.add(h);
      const d = Math.min(l, h), u = Math.max(l, h);
      o.add(`${d},${u}`);
    }
  }
  const s = [...n].sort((c, l) => c - l), r = /* @__PURE__ */ new Map();
  for (const c of s)
    r.set(c, new L({ pos: new E(0, 0, 0) }));
  const i = /* @__PURE__ */ new Map();
  let a = 0;
  for (const c of o) {
    const [l, h] = c.split(",").map((d) => parseInt(d, 10));
    i.set(a++, new k(l, h, {}));
  }
  return await N.create(r, i);
}
const ro = {
  LoadZKC: he,
  LoadZKCSimulated: de,
  LoadGraphFromEdgeListText: ce,
  LoadGraphFromObjText: le,
  LoadDwt1005: fe
}, pe = `
attribute float size;
attribute vec3 customColor;

varying vec3 vColor;

void main() {
    vColor = customColor;
    vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
    gl_PointSize = size * ( 300.0 / -mvPosition.z );
    gl_Position = projectionMatrix * mvPosition;
}
`, me = `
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
`, ge = 65535;
function _e(e, t, n, o, s, r, i, a) {
  let c = t, l = n;
  const h = c, d = e.length;
  for (let u = 0; u < d; u++) {
    const f = e[u], m = u > 0 ? e[u - 1] : f, g = u < d - 1 ? e[u + 1] : f;
    for (let _ = -1; _ <= 1; _ += 2) {
      const w = c * 3;
      o[w] = f.x, o[w + 1] = f.y, o[w + 2] = f.z, s[w] = m.x, s[w + 1] = m.y, s[w + 2] = m.z, r[w] = g.x, r[w + 1] = g.y, r[w + 2] = g.z, i[c] = _, c++;
    }
  }
  for (let u = 0; u < d - 1; u++) {
    const f = h + u * 2;
    a[l++] = f, a[l++] = f + 1, a[l++] = f + 2, a[l++] = f + 2, a[l++] = f + 1, a[l++] = f + 3;
  }
  return { v: c, k: l };
}
function ye(e) {
  let t = 0, n = 0;
  for (const d of e)
    d.length >= 2 && (t += d.length * 2, n += (d.length - 1) * 6);
  const o = new Float32Array(t * 3), s = new Float32Array(t * 3), r = new Float32Array(t * 3), i = new Float32Array(t), a = t > ge ? new Uint32Array(n) : new Uint16Array(n);
  let c = 0, l = 0;
  for (const d of e) {
    if (d.length < 2) continue;
    const { v: u, k: f } = _e(d, c, l, o, s, r, i, a);
    c = u, l = f;
  }
  const h = new p.BufferGeometry();
  return h.setAttribute("position", new p.BufferAttribute(o, 3)), h.setAttribute("positionPrev", new p.BufferAttribute(s, 3)), h.setAttribute("positionNext", new p.BufferAttribute(r, 3)), h.setAttribute("side", new p.BufferAttribute(i, 1)), h.setIndex(new p.BufferAttribute(a, 1)), h.computeBoundingSphere(), h;
}
const we = `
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
`, be = `
uniform vec3 color;

void main() {
  gl_FragColor = vec4(color, 1.0);
}
`;
function Me(e = {}) {
  const t = e.color ?? 16777215, n = e.lineWidth ?? 2, o = e.resolution ?? new p.Vector2(800, 700), s = new p.Color(t);
  return new p.ShaderMaterial({
    uniforms: {
      resolution: { value: o },
      lineWidth: { value: n },
      color: { value: new p.Vector3(s.r, s.g, s.b) }
    },
    vertexShader: we,
    fragmentShader: be,
    transparent: !1,
    depthTest: !0,
    side: p.DoubleSide
  });
}
function xe(e, t, n) {
  const o = Te(n), s = Ie(t, o), r = Me(s), i = De(e), a = ye(i);
  return Ae(a, r, e);
}
function ve(e, t, n, o) {
  const s = Ee(e, t), r = Se(s);
  let i;
  return r ? i = xe(s, n, o) : i = Pe(), i;
}
function Ee(e, t) {
  const n = [], o = [], s = [];
  for (const [r, i] of e.entries()) {
    if (i.points.length < 2) continue;
    const a = i.points.map((c) => new p.Vector3(c.x * t, c.y * t, c.z * t));
    n.push(a);
    for (let c = 0; c < a.length - 1; c++) {
      const l = a[c], h = a[c + 1];
      o.push(l.x, l.y, l.z, h.x, h.y, h.z), s.push(r);
    }
  }
  return { polylines: n, segmentPositions: o, segmentEdgeIds: s };
}
function Pe() {
  return new p.Group();
}
function _t(e, t, n, o = 2) {
  return ve(e, t, n, o);
}
function De(e) {
  return e.polylines;
}
function Se(e) {
  return e.polylines.length > 0;
}
function Ie(e, t) {
  return { color: e, lineWidth: t };
}
function Te(e) {
  return e >= 1 ? Math.max(1, Math.round(e)) : Math.max(1, Math.round(e * 100));
}
function Ae(e, t, n) {
  const o = new p.Group(), s = new p.Mesh(e, t);
  s.userData = { segmentEdgeIds: n.segmentEdgeIds };
  const r = new p.LineSegments(new p.BufferGeometry().setAttribute("position", new p.Float32BufferAttribute(n.segmentPositions, 3)));
  return s.raycast = (i, a) => {
    r.matrixWorld.copy(s.matrixWorld);
    const c = [];
    r.raycast(i, c);
    for (const l of c) a.push({ ...l, object: s });
  }, s.onBeforeRender = (i) => {
    i.getSize(t.uniforms.resolution.value);
  }, o.add(s), o;
}
const R = new p.Matrix4(), j = new p.Vector3(), K = new p.Quaternion(), F = new p.Vector3();
async function Ne(e, t) {
  const n = Ke(e, t), o = [];
  for (const [r, i] of Array.from(n).entries()) {
    const a = await ke(e, i);
    o.push(a);
  }
  return Oe(o);
}
async function ke(e, t) {
  const n = He(t), o = await ht(e, n), r = Dt(o, 1), a = vt(o, 0.03);
  return Ye(t, r, a);
}
function yt(e, t = 1, n = 16777215, o = 10) {
  const s = Array.from(e.keys()), r = typeof o == "number" ? Array(s.length).fill(o) : o, i = wt(s, e, t, n, r), a = new p.Group();
  return a.add(i), a;
}
function Ce(e, t = 16, n = 16777215, o = 10) {
  const s = typeof o == "number" ? Array(e.size).fill(o) : o, r = new p.Group(), i = new p.MeshBasicMaterial({ color: n });
  let a = 0;
  for (const [c, l] of e) {
    const h = s[a], d = 2 * h * Math.PI, u = Math.ceil(d / t), f = new p.CylinderGeometry(h, h, 10, u);
    f.name = String(c);
    const m = new p.Mesh(f, i);
    m.position.set(l.x, l.y, l.z), r.add(m), a += 1;
  }
  return r;
}
function wt(e, t, n, o, s) {
  const r = e.length, i = new p.BoxGeometry(1, 1, 1), a = new p.MeshBasicMaterial({ color: o }), c = new p.InstancedMesh(i, a, r);
  c.name = "boxVertices", K.identity();
  for (let l = 0; l < r; l++) {
    const h = t.get(e[l]), d = s[l];
    j.set(h.x * n, h.y * n, h.z * n), F.set(d, d, d), R.compose(j, K, F), c.setMatrixAt(l, R);
  }
  return c.instanceMatrix.needsUpdate = !0, c.userData = { nodeIds: e.slice() }, c;
}
function bt(e, t) {
  let n = 0;
  for (const i of e.values())
    n += Math.max(0, i.points.length - 1);
  const o = new Float32Array(n * 6), s = [];
  let r = 0;
  for (const [i, a] of e.entries())
    for (let c = 0; c < a.points.length - 1; c++) {
      const l = a.points[c], h = a.points[c + 1];
      o[r++] = l.x * t, o[r++] = l.y * t, o[r++] = l.z * t, o[r++] = h.x * t, o[r++] = h.y * t, o[r++] = h.z * t, s.push(i);
    }
  return { positions: o, segmentEdgeIds: s };
}
function Mt(e, t, n, o, s) {
  const r = e.length, i = typeof o == "number" ? Array(r).fill(o) : o, a = [], c = [], l = e.slice(), h = new p.Color(s);
  for (let u = 0; u < r; u++) {
    const f = t.get(e[u]);
    a.push(f.x * n, f.y * n, f.z * n), h.toArray(c, u * 3);
  }
  const d = new p.BufferGeometry();
  return d.setAttribute("position", new p.Float32BufferAttribute(a, 3)), d.setAttribute("customColor", new p.Float32BufferAttribute(c, 3)), d.setAttribute("size", new p.Float32BufferAttribute(i, 1)), d.setAttribute("label", new p.Int32BufferAttribute(l, 1)), d.name = "nodes", d;
}
function Le(e, t, n) {
  try {
    const o = e instanceof p.Group ? e.children[0] : e, s = o == null ? void 0 : o.geometry;
    if (!(s != null && s.attributes)) return;
    const r = s.attributes.customColor, i = r == null ? void 0 : r.array;
    if (!i || i.length === 0) return;
    const a = new p.Color(n), c = s.attributes.label, l = c == null ? void 0 : c.array;
    if (l && l.length > 0) {
      for (const h of t)
        for (let d = 0; d < l.length; d++)
          if (l[d] === h) {
            const u = d * 3;
            u + 2 < i.length && (i[u] = a.r, i[u + 1] = a.g, i[u + 2] = a.b);
            break;
          }
    } else
      for (const h of t) {
        const d = h * 3;
        d + 2 < i.length && (i[d] = a.r, i[d + 1] = a.g, i[d + 2] = a.b);
      }
    r.needsUpdate = !0;
  } catch {
  }
}
function Oe(e) {
  const t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const o of e)
    t.set(o.modularity, o.vertices), n.set(o.modularity, o.edges);
  return { nodeGroups: t, EdgeGroups: n };
}
function xt(e) {
  return new p.ShaderMaterial({
    uniforms: {
      color: { value: new p.Color(16777215) },
      pointTexture: { value: new p.TextureLoader().load("./Textures/Square.png") },
      alpha: { value: e }
    },
    vertexShader: pe,
    fragmentShader: me,
    transparent: e < 1,
    depthWrite: e >= 1
  });
}
function vt(e, t, n = 16777215) {
  const o = new p.Group(), s = new p.LineBasicMaterial({ color: n });
  for (const r of e.edges.values())
    if (Math.random() <= t) {
      const i = e.nodes.get(r.start).data.pos, a = e.nodes.get(r.end).data.pos, c = [
        new p.Vector3(i.x, i.y, i.z),
        new p.Vector3(a.x, a.y, a.z)
      ], l = new p.BufferGeometry().setFromPoints(c), h = new p.Line(l, s);
      o.add(h);
    }
  return o;
}
function Et(e, t, n = 16777215, o = 0.4) {
  return _t(e, t, n, o);
}
function ze(e, t, n, o = 16777215, s = 5) {
  const r = e.get_position_map(), i = n.map((c) => r.get(c)).filter((c) => c != null);
  if (i.length < 2)
    return new p.Group();
  const a = new B(i);
  return _t(/* @__PURE__ */ new Map([[0, a]]), t, o, s);
}
function Pt(e, t = 1, n = 16777215) {
  const { positions: o, segmentEdgeIds: s } = bt(e, t), r = new p.BufferGeometry();
  r.setAttribute("position", new p.BufferAttribute(o, 3));
  const i = new p.LineSegments(r, new p.LineBasicMaterial({ color: n }));
  i.userData = { segmentEdgeIds: s };
  const a = new p.Group();
  return a.add(i), a;
}
function Re(e, t = 1, n = 16777215, o = 10) {
  const s = e.get_position_map();
  return yt(s, t, n, o);
}
function je(e, t = 1, n = 16777215, o = 10) {
  const s = e.get_node_ids_order(), r = s.length, i = e.get_position_map(), a = typeof o == "number" ? Array(r).fill(o) : o, c = wt(s, i, t, n, a), l = new p.Group();
  return l.add(c), { group: l, updatePositions: (d) => {
    if (d instanceof Float32Array)
      for (let u = 0; u < r; u++)
        j.set(
          d[u * 3] * t,
          d[u * 3 + 1] * t,
          d[u * 3 + 2] * t
        ), F.set(a[u], a[u], a[u]), R.compose(j, K, F), c.setMatrixAt(u, R);
    else
      for (let u = 0; u < r; u++) {
        const f = d.get(s[u]);
        j.set(f.x * t, f.y * t, f.z * t), F.set(a[u], a[u], a[u]), R.compose(j, K, F), c.setMatrixAt(u, R);
      }
    c.instanceMatrix.needsUpdate = !0;
  } };
}
function Fe(e, t = 1, n = 16777215, o = 0.4) {
  return Et(e.get_edge_map(), t, n, o);
}
function Ge(e, t = 1, n = 16777215) {
  const o = e.get_edge_map();
  return Pt(o, t, n);
}
function Be(e, t = 1, n = 16777215) {
  const o = new p.LineSegments(new p.BufferGeometry(), new p.LineBasicMaterial({ color: n })), s = new p.Group();
  s.add(o);
  const r = () => {
    const { positions: i, segmentEdgeIds: a } = bt(e.get_edge_map(), t), c = o.geometry.getAttribute("position");
    c && c.array.length === i.length ? (c.array.set(i), c.needsUpdate = !0, o.geometry.boundingSphere = null) : (o.geometry.dispose(), o.geometry = new p.BufferGeometry(), o.geometry.setAttribute("position", new p.BufferAttribute(i, 3))), o.userData = { segmentEdgeIds: a };
  };
  return r(), { group: s, updateEdges: r };
}
function Dt(e, t = 1, n = 1, o = 16777215, s = 1) {
  const r = Array.from(e.nodes.keys()), i = e.get_position_map(), a = Mt(r, i, t, n, o), c = xt(s), l = new p.Group();
  return l.add(new p.Points(a, c)), l;
}
function Ue(e, t = 1, n = 1, o = 16777215, s = 1) {
  const r = e.get_node_ids_order(), i = r.length, a = e.get_position_map(), c = Mt(r, a, t, n, o), l = xt(s), h = new p.Group();
  h.add(new p.Points(c, l));
  const d = c.getAttribute("position");
  return { group: h, updatePositions: (f) => {
    const m = d.array;
    if (f instanceof Float32Array)
      for (let g = 0; g < i * 3; g++)
        m[g] = f[g] * t;
    else
      for (let g = 0; g < i; g++) {
        const _ = f.get(r[g]);
        m[g * 3] = _.x * t, m[g * 3 + 1] = _.y * t, m[g * 3 + 2] = _.z * t;
      }
    d.needsUpdate = !0;
  } };
}
function He(e) {
  return e.nodeIds;
}
function Ke(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e.nodes.keys()) {
    const i = e.nodes.get(s).data[t], a = typeof i == "number" ? i : i != null ? Number(i) : void 0;
    a !== void 0 && (n.has(a) ? n.get(a).push(s) : n.set(a, [s]));
  }
  const o = [];
  for (const [s, r] of n.entries())
    o.push({ modularity: s, nodeIds: r });
  return o;
}
function Ye(e, t, n) {
  return { modularity: e.modularity, vertices: t, edges: n };
}
function Ve(e) {
  var t, n;
  try {
    const o = e instanceof p.Group ? e.children[0] : e, s = (n = (t = o == null ? void 0 : o.geometry) == null ? void 0 : t.attributes) == null ? void 0 : n.customColor, r = s == null ? void 0 : s.array;
    if (!r || r.length === 0) return;
    const i = s.count;
    for (let a = 0; a < i; a++) {
      const c = a * 3;
      r[c] = 1, r[c + 1] = 1, r[c + 2] = 1;
    }
    s.needsUpdate = !0;
  } catch {
  }
}
const ao = {
  DrawTHREEGraphVertices: Dt,
  DrawTHREEGraphVerticesMutable: Ue,
  DrawTHREEGraphEdgesThick: Fe,
  DrawTHREEGraphEdgesThin: Ge,
  DrawTHREEGraphEdgesThinMutable: Be,
  DrawThickPathFromNodeIds: ze,
  AddBoxBasedImaging: yt,
  AddInModularityBasedPointGroups: Ne,
  DrawThinEdgesFromEdgeMap: Pt,
  DrawThickEdgesFromEdgeMap: Et,
  AddCylinderBasedImaging: Ce,
  DrawSimplifiedEdges: vt,
  ChangeTheVertexColours: Le,
  ResetVertexColors: Ve,
  DrawTHREEBoxBasedVertices: Re,
  DrawTHREEBoxBasedVerticesMutable: je
}, st = { type: "change" }, tt = { type: "start" }, St = { type: "end" }, U = new Lt(), it = new Ot(), Ze = Math.cos(70 * zt.DEG2RAD), M = new A(), D = 2 * Math.PI, y = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, W = 1e-6;
class We extends Ct {
  constructor(t, n = null) {
    super(t, n), this.state = y.NONE, this.enabled = !0, this.target = new A(), this.cursor = new A(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: G.ROTATE, MIDDLE: G.DOLLY, RIGHT: G.PAN }, this.touches = { ONE: z.ROTATE, TWO: z.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._domElementKeyEvents = null, this._lastPosition = new A(), this._lastQuaternion = new et(), this._lastTargetPosition = new A(), this._quat = new et().setFromUnitVectors(t.up, new A(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new nt(), this._sphericalDelta = new nt(), this._scale = 1, this._panOffset = new A(), this._rotateStart = new I(), this._rotateEnd = new I(), this._rotateDelta = new I(), this._panStart = new I(), this._panEnd = new I(), this._panDelta = new I(), this._dollyStart = new I(), this._dollyEnd = new I(), this._dollyDelta = new I(), this._dollyDirection = new A(), this._mouse = new I(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = qe.bind(this), this._onPointerDown = Xe.bind(this), this._onPointerUp = $e.bind(this), this._onContextMenu = sn.bind(this), this._onMouseWheel = tn.bind(this), this._onKeyDown = en.bind(this), this._onTouchStart = nn.bind(this), this._onTouchMove = on.bind(this), this._onMouseDown = Qe.bind(this), this._onMouseMove = Je.bind(this), this._interceptControlDown = rn.bind(this), this._interceptControlUp = an.bind(this), this.domElement !== null && this.connect(), this.update();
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
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(st), this.update(), this.state = y.NONE;
  }
  update(t = null) {
    const n = this.object.position;
    M.copy(n).sub(this.target), M.applyQuaternion(this._quat), this._spherical.setFromVector3(M), this.autoRotate && this.state === y.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let o = this.minAzimuthAngle, s = this.maxAzimuthAngle;
    isFinite(o) && isFinite(s) && (o < -Math.PI ? o += D : o > Math.PI && (o -= D), s < -Math.PI ? s += D : s > Math.PI && (s -= D), o <= s ? this._spherical.theta = Math.max(o, Math.min(s, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (o + s) / 2 ? Math.max(o, this._spherical.theta) : Math.min(s, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
    let r = !1;
    if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera)
      this._spherical.radius = this._clampDistance(this._spherical.radius);
    else {
      const i = this._spherical.radius;
      this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale), r = i != this._spherical.radius;
    }
    if (M.setFromSpherical(this._spherical), M.applyQuaternion(this._quatInverse), n.copy(this.target).add(M), this.object.lookAt(this.target), this.enableDamping === !0 ? (this._sphericalDelta.theta *= 1 - this.dampingFactor, this._sphericalDelta.phi *= 1 - this.dampingFactor, this._panOffset.multiplyScalar(1 - this.dampingFactor)) : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)), this.zoomToCursor && this._performCursorZoom) {
      let i = null;
      if (this.object.isPerspectiveCamera) {
        const a = M.length();
        i = this._clampDistance(a * this._scale);
        const c = a - i;
        this.object.position.addScaledVector(this._dollyDirection, c), this.object.updateMatrixWorld(), r = !!c;
      } else if (this.object.isOrthographicCamera) {
        const a = new A(this._mouse.x, this._mouse.y, 0);
        a.unproject(this.object);
        const c = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), r = c !== this.object.zoom;
        const l = new A(this._mouse.x, this._mouse.y, 0);
        l.unproject(this.object), this.object.position.sub(l).add(a), this.object.updateMatrixWorld(), i = M.length();
      } else
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = !1;
      i !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(i).add(this.object.position) : (U.origin.copy(this.object.position), U.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(U.direction)) < Ze ? this.object.lookAt(this.target) : (it.setFromNormalAndCoplanarPoint(this.object.up, this.target), U.intersectPlane(it, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const i = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), i !== this.object.zoom && (this.object.updateProjectionMatrix(), r = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, r || this._lastPosition.distanceToSquared(this.object.position) > W || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > W || this._lastTargetPosition.distanceToSquared(this.target) > W ? (this.dispatchEvent(st), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(t) {
    return t !== null ? D / 60 * this.autoRotateSpeed * t : D / 60 / 60 * this.autoRotateSpeed;
  }
  _getZoomScale(t) {
    const n = Math.abs(t * 0.01);
    return Math.pow(0.95, this.zoomSpeed * n);
  }
  _rotateLeft(t) {
    this._sphericalDelta.theta -= t;
  }
  _rotateUp(t) {
    this._sphericalDelta.phi -= t;
  }
  _panLeft(t, n) {
    M.setFromMatrixColumn(n, 0), M.multiplyScalar(-t), this._panOffset.add(M);
  }
  _panUp(t, n) {
    this.screenSpacePanning === !0 ? M.setFromMatrixColumn(n, 1) : (M.setFromMatrixColumn(n, 0), M.crossVectors(this.object.up, M)), M.multiplyScalar(t), this._panOffset.add(M);
  }
  // deltaX and deltaY are in pixels; right and down are positive
  _pan(t, n) {
    const o = this.domElement;
    if (this.object.isPerspectiveCamera) {
      const s = this.object.position;
      M.copy(s).sub(this.target);
      let r = M.length();
      r *= Math.tan(this.object.fov / 2 * Math.PI / 180), this._panLeft(2 * t * r / o.clientHeight, this.object.matrix), this._panUp(2 * n * r / o.clientHeight, this.object.matrix);
    } else this.object.isOrthographicCamera ? (this._panLeft(t * (this.object.right - this.object.left) / this.object.zoom / o.clientWidth, this.object.matrix), this._panUp(n * (this.object.top - this.object.bottom) / this.object.zoom / o.clientHeight, this.object.matrix)) : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."), this.enablePan = !1);
  }
  _dollyOut(t) {
    this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale /= t : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = !1);
  }
  _dollyIn(t) {
    this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale *= t : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = !1);
  }
  _updateZoomParameters(t, n) {
    if (!this.zoomToCursor)
      return;
    this._performCursorZoom = !0;
    const o = this.domElement.getBoundingClientRect(), s = t - o.left, r = n - o.top, i = o.width, a = o.height;
    this._mouse.x = s / i * 2 - 1, this._mouse.y = -(r / a) * 2 + 1, this._dollyDirection.set(this._mouse.x, this._mouse.y, 1).unproject(this.object).sub(this.object.position).normalize();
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
    const n = this.domElement;
    this._rotateLeft(D * this._rotateDelta.x / n.clientHeight), this._rotateUp(D * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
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
    let n = !1;
    switch (t.code) {
      case this.keys.UP:
        t.ctrlKey || t.metaKey || t.shiftKey ? this._rotateUp(D * this.rotateSpeed / this.domElement.clientHeight) : this._pan(0, this.keyPanSpeed), n = !0;
        break;
      case this.keys.BOTTOM:
        t.ctrlKey || t.metaKey || t.shiftKey ? this._rotateUp(-D * this.rotateSpeed / this.domElement.clientHeight) : this._pan(0, -this.keyPanSpeed), n = !0;
        break;
      case this.keys.LEFT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this._rotateLeft(D * this.rotateSpeed / this.domElement.clientHeight) : this._pan(this.keyPanSpeed, 0), n = !0;
        break;
      case this.keys.RIGHT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this._rotateLeft(-D * this.rotateSpeed / this.domElement.clientHeight) : this._pan(-this.keyPanSpeed, 0), n = !0;
        break;
    }
    n && (t.preventDefault(), this.update());
  }
  _handleTouchStartRotate(t) {
    if (this._pointers.length === 1)
      this._rotateStart.set(t.pageX, t.pageY);
    else {
      const n = this._getSecondPointerPosition(t), o = 0.5 * (t.pageX + n.x), s = 0.5 * (t.pageY + n.y);
      this._rotateStart.set(o, s);
    }
  }
  _handleTouchStartPan(t) {
    if (this._pointers.length === 1)
      this._panStart.set(t.pageX, t.pageY);
    else {
      const n = this._getSecondPointerPosition(t), o = 0.5 * (t.pageX + n.x), s = 0.5 * (t.pageY + n.y);
      this._panStart.set(o, s);
    }
  }
  _handleTouchStartDolly(t) {
    const n = this._getSecondPointerPosition(t), o = t.pageX - n.x, s = t.pageY - n.y, r = Math.sqrt(o * o + s * s);
    this._dollyStart.set(0, r);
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
      const o = this._getSecondPointerPosition(t), s = 0.5 * (t.pageX + o.x), r = 0.5 * (t.pageY + o.y);
      this._rotateEnd.set(s, r);
    }
    this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const n = this.domElement;
    this._rotateLeft(D * this._rotateDelta.x / n.clientHeight), this._rotateUp(D * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd);
  }
  _handleTouchMovePan(t) {
    if (this._pointers.length === 1)
      this._panEnd.set(t.pageX, t.pageY);
    else {
      const n = this._getSecondPointerPosition(t), o = 0.5 * (t.pageX + n.x), s = 0.5 * (t.pageY + n.y);
      this._panEnd.set(o, s);
    }
    this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd);
  }
  _handleTouchMoveDolly(t) {
    const n = this._getSecondPointerPosition(t), o = t.pageX - n.x, s = t.pageY - n.y, r = Math.sqrt(o * o + s * s);
    this._dollyEnd.set(0, r), this._dollyDelta.set(0, Math.pow(this._dollyEnd.y / this._dollyStart.y, this.zoomSpeed)), this._dollyOut(this._dollyDelta.y), this._dollyStart.copy(this._dollyEnd);
    const i = (t.pageX + n.x) * 0.5, a = (t.pageY + n.y) * 0.5;
    this._updateZoomParameters(i, a);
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
    for (let n = 0; n < this._pointers.length; n++)
      if (this._pointers[n] == t.pointerId) {
        this._pointers.splice(n, 1);
        return;
      }
  }
  _isTrackingPointer(t) {
    for (let n = 0; n < this._pointers.length; n++)
      if (this._pointers[n] == t.pointerId) return !0;
    return !1;
  }
  _trackPointer(t) {
    let n = this._pointerPositions[t.pointerId];
    n === void 0 && (n = new I(), this._pointerPositions[t.pointerId] = n), n.set(t.pageX, t.pageY);
  }
  _getSecondPointerPosition(t) {
    const n = t.pointerId === this._pointers[0] ? this._pointers[1] : this._pointers[0];
    return this._pointerPositions[n];
  }
  //
  _customWheelEvent(t) {
    const n = t.deltaMode, o = {
      clientX: t.clientX,
      clientY: t.clientY,
      deltaY: t.deltaY
    };
    switch (n) {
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
function Xe(e) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(e.pointerId), this.domElement.addEventListener("pointermove", this._onPointerMove), this.domElement.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(e) && (this._addPointer(e), e.pointerType === "touch" ? this._onTouchStart(e) : this._onMouseDown(e)));
}
function qe(e) {
  this.enabled !== !1 && (e.pointerType === "touch" ? this._onTouchMove(e) : this._onMouseMove(e));
}
function $e(e) {
  switch (this._removePointer(e), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(e.pointerId), this.domElement.removeEventListener("pointermove", this._onPointerMove), this.domElement.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(St), this.state = y.NONE;
      break;
    case 1:
      const t = this._pointers[0], n = this._pointerPositions[t];
      this._onTouchStart({ pointerId: t, pageX: n.x, pageY: n.y });
      break;
  }
}
function Qe(e) {
  let t;
  switch (e.button) {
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
    case G.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(e), this.state = y.DOLLY;
      break;
    case G.ROTATE:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = y.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = y.ROTATE;
      }
      break;
    case G.PAN:
      if (e.ctrlKey || e.metaKey || e.shiftKey) {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(e), this.state = y.ROTATE;
      } else {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(e), this.state = y.PAN;
      }
      break;
    default:
      this.state = y.NONE;
  }
  this.state !== y.NONE && this.dispatchEvent(tt);
}
function Je(e) {
  switch (this.state) {
    case y.ROTATE:
      if (this.enableRotate === !1) return;
      this._handleMouseMoveRotate(e);
      break;
    case y.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseMoveDolly(e);
      break;
    case y.PAN:
      if (this.enablePan === !1) return;
      this._handleMouseMovePan(e);
      break;
  }
}
function tn(e) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== y.NONE || (e.preventDefault(), this.dispatchEvent(tt), this._handleMouseWheel(this._customWheelEvent(e)), this.dispatchEvent(St));
}
function en(e) {
  this.enabled === !1 || this.enablePan === !1 || this._handleKeyDown(e);
}
function nn(e) {
  switch (this._trackPointer(e), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case z.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(e), this.state = y.TOUCH_ROTATE;
          break;
        case z.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(e), this.state = y.TOUCH_PAN;
          break;
        default:
          this.state = y.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case z.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(e), this.state = y.TOUCH_DOLLY_PAN;
          break;
        case z.DOLLY_ROTATE:
          if (this.enableZoom === !1 && this.enableRotate === !1) return;
          this._handleTouchStartDollyRotate(e), this.state = y.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = y.NONE;
      }
      break;
    default:
      this.state = y.NONE;
  }
  this.state !== y.NONE && this.dispatchEvent(tt);
}
function on(e) {
  switch (this._trackPointer(e), this.state) {
    case y.TOUCH_ROTATE:
      if (this.enableRotate === !1) return;
      this._handleTouchMoveRotate(e), this.update();
      break;
    case y.TOUCH_PAN:
      if (this.enablePan === !1) return;
      this._handleTouchMovePan(e), this.update();
      break;
    case y.TOUCH_DOLLY_PAN:
      if (this.enableZoom === !1 && this.enablePan === !1) return;
      this._handleTouchMoveDollyPan(e), this.update();
      break;
    case y.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === !1 && this.enableRotate === !1) return;
      this._handleTouchMoveDollyRotate(e), this.update();
      break;
    default:
      this.state = y.NONE;
  }
}
function sn(e) {
  this.enabled !== !1 && e.preventDefault();
}
function rn(e) {
  e.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function an(e) {
  e.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
new p.Vector3();
new p.Plane();
new p.Vector3();
function rt(e, t) {
  const n = e.edges.get(t);
  return n ? {
    edgeId: t,
    start: n.start,
    end: n.end,
    data: n.data ?? {}
  } : null;
}
function at(e, t) {
  var o, s;
  const n = e.nodes.get(t);
  return {
    nodeId: t,
    data: (n == null ? void 0 : n.data) ?? {},
    neighbours: ((o = n == null ? void 0 : n.neighbours) == null ? void 0 : o.slice()) ?? [],
    position: ((s = n == null ? void 0 : n.data) == null ? void 0 : s.pos) ?? void 0
  };
}
class cn {
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/constructor
  // intent: Initialize InteractionLayer raycaster, options, bound listeners, and attach DOM listeners.
  // contract: Set scene, camera, domElement, graph, options, controls = options.controls; create raycaster = new THREE.Raycaster() (setting params.Line = { threshold: 5 } and params.Points = { threshold: 10 }), mouse = new THREE.Vector2(); set hoverEnabled = options.hoverEnabled !== false, lastHoverNodeId = null, lastHoverEdgeId = null, dragNodeId = null, wasDragging = false; bind boundOnClick = this.onClick.bind(this), boundOnPointerMove = this.onPointerMove.bind(this), boundOnPointerDown = this.onPointerDown.bind(this), boundOnPointerUp = this.onPointerUp.bind(this); check dragEnabled = !!(options.enableNodeDrag && options.onNodeDrag); attach click -> boundOnClick, if (this.hoverEnabled || dragEnabled) attach pointermove -> boundOnPointerMove, if (dragEnabled) attach pointerdown -> boundOnPointerDown, pointerup -> boundOnPointerUp, pointerleave -> boundOnPointerUp.
  constructor(t, n, o, s, r) {
    this.scene = t, this.camera = n, this.domElement = o, this.graph = s, this.options = r, this.controls = r.controls, this.raycaster = new p.Raycaster(), this.raycaster.params.Line = { threshold: 5 }, this.raycaster.params.Points = { threshold: 10 }, this.mouse = new p.Vector2(), this.hoverEnabled = r.hoverEnabled !== !1, this.lastHoverNodeId = null, this.lastHoverEdgeId = null, this.dragNodeId = null, this.wasDragging = !1, this.boundOnClick = this.onClick.bind(this), this.boundOnPointerMove = this.onPointerMove.bind(this), this.boundOnPointerDown = this.onPointerDown.bind(this), this.boundOnPointerUp = this.onPointerUp.bind(this);
    const i = !!(r.enableNodeDrag && r.onNodeDrag);
    this.domElement.addEventListener("click", this.boundOnClick), (this.hoverEnabled || i) && this.domElement.addEventListener("pointermove", this.boundOnPointerMove), i && (this.domElement.addEventListener("pointerdown", this.boundOnPointerDown), this.domElement.addEventListener("pointerup", this.boundOnPointerUp), this.domElement.addEventListener("pointerleave", this.boundOnPointerUp));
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
  fireHoverCallbacks(t, n) {
    if (this.options.onNodeHover && (t != null ? t !== this.lastHoverNodeId && (this.lastHoverNodeId = t, this.options.onNodeHover(at(this.graph, t))) : this.lastHoverNodeId != null && (this.lastHoverNodeId = null, this.options.onNodeHover(null))), this.options.onEdgeHover)
      if (n != null) {
        if (n !== this.lastHoverEdgeId) {
          this.lastHoverEdgeId = n;
          const o = rt(this.graph, n);
          o && this.options.onEdgeHover(o);
        }
      } else
        this.lastHoverEdgeId != null && (this.lastHoverEdgeId = null, this.options.onEdgeHover(null));
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/getDragPosition
  // intent: Project current mouse ray onto camera-facing plane through dragged node's position.
  // contract: _planeNormal, _plane, _intersectPoint are in scope (do NOT import). Look up const pos = this.graph.nodes.get(nodeId)?.data?.pos; if (!pos) return null; Set _planeNormal.set(0, 0, -1).applyQuaternion(this.camera.quaternion); _plane.setFromNormalAndCoplanarPoint(_planeNormal, new THREE.Vector3(pos.x, pos.y, pos.z)); this.raycaster.setFromCamera(this.mouse, this.camera); if (this.raycaster.ray.intersectPlane(_plane, _intersectPoint)) return { x: _intersectPoint.x, y: _intersectPoint.y, z: _intersectPoint.z }; return null;.
  getDragPosition(t) {
    var i, a;
    const n = (a = (i = this.graph.nodes.get(t)) == null ? void 0 : i.data) == null ? void 0 : a.pos;
    if (!n) return null;
    const o = new p.Vector3(0, 0, -1);
    o.applyQuaternion(this.camera.quaternion);
    const s = new p.Plane();
    s.setFromNormalAndCoplanarPoint(o, new p.Vector3(n.x, n.y, n.z)), this.raycaster.setFromCamera(this.mouse, this.camera);
    const r = new p.Vector3();
    return this.raycaster.ray.intersectPlane(s, r) ? { x: r.x, y: r.y, z: r.z } : null;
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/getMouseNDC
  // intent: Compute normalized device coordinates in this.mouse from DOM mouse/pointer event.
  // contract: Let el = this.domElement as HTMLCanvasElement; target = event.target as HTMLElement. If (target === el) { this.mouse.x = (event.offsetX / el.offsetWidth) * 2 - 1; this.mouse.y = -(event.offsetY / el.offsetHeight) * 2 + 1; } else { const rect = el.getBoundingClientRect(); this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1; this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1; }
  getMouseNDC(t) {
    const n = this.domElement;
    if (t.target === n)
      this.mouse.x = t.offsetX / n.offsetWidth * 2 - 1, this.mouse.y = -(t.offsetY / n.offsetHeight) * 2 + 1;
    else {
      const s = n.getBoundingClientRect();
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
    const { nodeId: n, edgeId: o } = this.pick();
    if (n != null && this.options.onNodeClick && this.options.onNodeClick(at(this.graph, n)), o != null && this.options.onEdgeClick) {
      const s = rt(this.graph, o);
      s && this.options.onEdgeClick(s);
    }
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/onPointerDown
  // intent: Start node drag on primary mouse button if a node is picked.
  // contract: Set this.wasDragging = false; if (event.button !== 0) return; Call this.getMouseNDC(event); const { nodeId } = this.pick(); If (nodeId != null && this.options.enableNodeDrag && this.options.onNodeDrag) { this.dragNodeId = nodeId; if (this.controls) this.controls.enabled = false; }
  onPointerDown(t) {
    if (this.wasDragging = !1, t.button !== 0) return;
    this.getMouseNDC(t);
    const { nodeId: n } = this.pick();
    n != null && this.options.enableNodeDrag && this.options.onNodeDrag && (this.dragNodeId = n, this.controls && (this.controls.enabled = !1));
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
    const { nodeId: n, edgeId: o } = this.pick();
    this.fireHoverCallbacks(n, o);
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
    let n = null, o = null, s = 1 / 0, r = 1 / 0;
    for (const i of t) {
      const a = hn(i), c = ln(i);
      a !== null && i.distance < s && (s = i.distance, n = a), c !== null && i.distance < r && (r = i.distance, o = c);
    }
    return n !== null && o !== null && (s <= r ? o = null : n = null), { nodeId: n, edgeId: o };
  }
}
function ln(e) {
  const { edgeId: t, segmentEdgeIds: n } = e.object.userData;
  return n && e.index != null ? n[Math.floor(e.index / 2)] ?? null : t ?? null;
}
function hn(e) {
  var n, o;
  const t = e.object;
  if (t instanceof p.Points) {
    const s = (o = (n = t.geometry) == null ? void 0 : n.attributes) == null ? void 0 : o.label;
    return s && e.index != null ? s.array[e.index] ?? null : null;
  }
  if (t instanceof p.InstancedMesh && e.instanceId != null) {
    const s = t.userData.nodeIds;
    return s && e.instanceId < s.length ? s[e.instanceId] : null;
  }
  return null;
}
class dn {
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
    const n = { ...t, controls: t.controls ?? this.controls };
    this.interactionLayer = new cn(this.scene, this.camera, this.renderer.domElement, t.graph, n);
  }
  // slate: nodes/Drawing/GraphDrawer/GraphDrawer3d/init
  // intent: Initialize PerspectiveCamera, Scene, WebGLRenderer, lights, OrbitControls, and log init duration.
  // contract: Exact steps: const t1 = performance.now(); MUST call this.camera = new THREE.PerspectiveCamera(); with ZERO arguments (preserving Three.js defaults fov=50, near=0.1, far=2000; do NOT pass 75 or 1000). this.scene = new THREE.Scene(); this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true }); this.renderer.setSize(this.width, this.height); this.renderer.setClearColor(0xff00ff, 0); this.camera.aspect = this.width / this.height; this.camera.updateProjectionMatrix(); this.scene.add(new THREE.AmbientLight(0xffffff)); const DirectionalLight = new THREE.DirectionalLight(0xffffff, 1); DirectionalLight.position.set(0, 10, 0); this.scene.add(DirectionalLight); this.controls = new OrbitControls(this.camera, this.renderer.domElement); this.camera.position.set(0, 100, 100); this.controls.autoRotate = true; this.controls.maxPolarAngle = Math.PI * 0.5; this.controls.maxDistance = 10000; this.controls.minDistance = 10; this.controls.update(); const t2 = performance.now(); console.log("initialization has finished"); console.log(`Time to initialize ${t2 - t1} milliseconds`);. NOTE FOR TESTS: await d.init(); assert d.camera.fov === 50, d.camera.far === 2000, d.camera.aspect === 1.5, d.controls.autoRotate === true, d.scene.children.length === 2; pass canvas: {} as HTMLCanvasElement; NEVER call document.createElement or jest/vi.
  async init() {
    const t = performance.now();
    this.camera = new p.PerspectiveCamera(), this.scene = new p.Scene(), this.renderer = new p.WebGLRenderer({ canvas: this.canvas, antialias: !0 }), this.renderer.setSize(this.width, this.height), this.renderer.setClearColor(16711935, 0), this.camera.aspect = this.width / this.height, this.camera.updateProjectionMatrix(), this.scene.add(new p.AmbientLight(16777215));
    const n = new p.DirectionalLight(16777215, 1);
    n.position.set(0, 10, 0), this.scene.add(n), this.controls = new We(this.camera, this.renderer.domElement), this.camera.position.set(0, 100, 100), this.controls.autoRotate = !0, this.controls.maxPolarAngle = Math.PI * 0.5, this.controls.maxDistance = 1e4, this.controls.minDistance = 10, this.controls.update();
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
const co = {
  GraphDrawer3d: dn
};
async function un(e, t) {
  C(e, "n"), b(t, "p", 0, 1);
  const n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  let s = 0;
  for (let r = 0; r < e; r++)
    n.set(r, new L({}));
  for (let r = 0; r < e; r++)
    for (let i = r + 1; i < e; i++)
      t > Math.random() && (o.set(s, new k(r, i, {})), s += 1);
  return N.create(n, o);
}
const lo = { GenerateErdosReyni_n_p: un };
function fn(e, t) {
  const n = _n(e, t), s = X(n, 0);
  return pn(n, s, t);
}
function X(e, t) {
  if (e.length === 0) return null;
  const n = It(t), o = e.slice().sort((c, l) => c.point[n] - l.point[n]), s = Math.floor(o.length / 2), r = { item: o[s] }, i = X(o.slice(0, s), t + 1), a = X(o.slice(s + 1), t + 1);
  return i && (r.left = i), a && (r.right = a), r;
}
function pn(e, t, n) {
  const o = n * n, s = /* @__PURE__ */ new Map();
  for (const r of e) {
    const i = [];
    q(t, r.point, o, 0, i), s.set(r.nodeId, i);
  }
  return s;
}
function q(e, t, n, o, s) {
  gn(t, e.item.point) <= n && s.push(e.item.nodeId);
  const r = It(o), i = t[r] - e.item.point[r], a = i <= 0 ? e.left : e.right, c = i <= 0 ? e.right : e.left;
  a && q(a, t, n, o + 1, s), i * i <= n && c && q(c, t, n, o + 1, s);
}
const mn = ["x", "y", "z"];
function It(e) {
  return mn[e % 3];
}
function gn(e, t) {
  const n = e.x - t.x, o = e.y - t.y, s = e.z - t.z;
  return n * n + o * o + s * s;
}
function _n(e, t) {
  b(t, "radius", 0);
  for (const n of e)
    b(n.point.x, "point coordinate"), b(n.point.y, "point coordinate"), b(n.point.z, "point coordinate");
  return e;
}
function yn() {
  return {
    cluster(e, t) {
      const { distanceThreshold: n } = t, o = e.get_position_map(), s = [];
      for (const [f, m] of o) s.push({ point: m, nodeId: f });
      if (s.length === 0) return { nodeToCluster: /* @__PURE__ */ new Map(), clusterCentroids: /* @__PURE__ */ new Map(), clusterIds: [] };
      const r = fn(s, n), i = new bn();
      for (const [f, m] of r)
        for (const g of m) i.union(f, g);
      const a = /* @__PURE__ */ new Map();
      let c = 0;
      const l = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
      for (const { nodeId: f } of s) {
        const m = i.find(f);
        a.has(m) || a.set(m, c++);
        const g = a.get(m);
        l.set(f, g), h.has(g) || h.set(g, []), h.get(g).push(f);
      }
      const d = /* @__PURE__ */ new Map();
      for (const [f, m] of h) {
        const g = m.map((_) => o.get(_));
        d.set(f, pt(g));
      }
      const u = [...h.keys()];
      return { nodeToCluster: l, clusterCentroids: d, clusterIds: u };
    }
  };
}
function wn(e, t, n) {
  return t.cluster(e, n);
}
class bn {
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
    let n = t;
    for (; this.parent.get(n) !== n; )
      n = this.parent.get(n);
    let o = t;
    for (; o !== n; ) {
      const s = this.parent.get(o);
      this.parent.set(o, n), o = s;
    }
    return n;
  }
  // slate: nodes/Hierarchy/KDDistanceStrategy/UnionFind/union
  // intent: Union sets containing x and y by size.
  // contract: Let px = this.find(x), py = this.find(y). If (px === py) return; if (this.size.get(px)! > this.size.get(py)!) [px, py] = [py, px]; this.parent.set(px, py); this.size.set(py, this.size.get(px)! + this.size.get(py)!);.
  union(t, n) {
    const o = this.find(t), s = this.find(n);
    if (o === s) return;
    let r = o, i = s;
    this.size.get(r) > this.size.get(i) && (r = s, i = o), this.parent.set(r, i), this.size.set(i, this.size.get(r) + this.size.get(i));
  }
}
async function Tt(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const a of t.clusterIds)
    n.set(a, new L({ pos: t.clusterCentroids.get(a) }));
  const o = /* @__PURE__ */ new Map();
  for (const a of e.edges.values()) {
    const c = t.nodeToCluster.get(a.start), l = t.nodeToCluster.get(a.end);
    if (c === void 0 || l === void 0 || c === l) continue;
    const h = Math.min(c, l), d = Math.max(c, l), u = `${h}:${d}`, f = o.get(u);
    f ? f.count++ : o.set(u, { a: h, b: d, count: 1 });
  }
  const s = /* @__PURE__ */ new Map();
  let r = 0;
  for (const { a, b: c, count: l } of o.values())
    s.set(r++, new k(a, c, { count: l }));
  const i = new N(n, s);
  return await i.initialize(), i;
}
async function Mn(e, t) {
  const n = yn(), o = wn(e, n, t);
  return await Tt(e, o);
}
async function xn(e, t, n) {
  const o = vn(e, t, n);
  return await Tt(e, o);
}
function vn(e, t, n) {
  return t.cluster(e, n);
}
const ho = { clusterByDistance: Mn, clusterByStrategy: xn };
function uo(e, t, n, o) {
  if (C(t, "n", 0), e.length !== t * t || n.length !== t || o.length !== t)
    throw new RangeError("matrix/vector dimensions must match n");
  for (let s = 0; s < t; s++) {
    let r = 0;
    for (let i = 0; i < t; i++)
      r += e[s * t + i] * n[i];
    o[s] = r;
  }
}
function fo(e) {
  let t = 0;
  for (let o = 0; o < e.length; o++)
    b(e[o], "vector coordinate"), t += e[o] * e[o];
  const n = Math.sqrt(t);
  if (n > 0)
    for (let o = 0; o < e.length; o++)
      e[o] /= n;
}
const En = 64, Pn = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [1, 1, 0],
  [0, 0, 1],
  [1, 0, 1],
  [0, 1, 1],
  [1, 1, 1]
];
function At(e, t, n, o, s, r = 0) {
  if (e.length === 0) return null;
  if (e.length === 1) {
    const _ = e[0];
    return { cx: _.x, cy: _.y, cz: _.z, count: 1, size: s, children: null, point: _ };
  }
  if (r >= En) {
    let _ = 0, w = 0, S = 0, P = e.length;
    for (const x of e)
      _ += x.x, w += x.y, S += x.z;
    return { cx: _ / P, cy: w / P, cz: S / P, count: P, size: s, children: null, point: null };
  }
  const i = t + s, a = n + s, c = o + s, l = s / 2, h = Dn(e, i, a, c), d = [];
  let u = 0, f = 0, m = 0, g = 0;
  for (let _ = 0; _ < 8; _++) {
    if (h[_].length === 0) continue;
    const [w, S, P] = Pn[_], x = At(h[_], t + w * s, n + S * s, o + P * s, l, r + 1);
    d.push(x), u += x.cx * x.count, f += x.cy * x.count, m += x.cz * x.count, g += x.count;
  }
  return { cx: u / g, cy: f / g, cz: m / g, count: g, size: s, children: d, point: null };
}
function $(e, t, n, o, s, r, i, a) {
  if (e === null) return;
  const c = e.cx - t, l = e.cy - n, h = e.cz - o, d = c * c + l * l + h * h;
  if (d < 1e-20) {
    if (e.children)
      for (const m of e.children)
        $(m, t, n, o, s, r, i, a);
    return;
  }
  const u = Math.sqrt(d);
  if (e.point !== null) {
    if (e.point.index === s) return;
    const m = r / d;
    a.fx -= c * m, a.fy -= l * m, a.fz -= h * m;
    return;
  }
  if (e.size / u < i || e.children === null) {
    const m = r * e.count / d;
    a.fx -= c * m, a.fy -= l * m, a.fz -= h * m;
    return;
  }
  for (const m of e.children)
    $(m, t, n, o, s, r, i, a);
}
function Dn(e, t, n, o) {
  const s = [[], [], [], [], [], [], [], []];
  for (const r of e) {
    let i = 0;
    r.x >= t && (i |= 1), r.y >= n && (i |= 2), r.z >= o && (i |= 4), s[i].push(r);
  }
  return s;
}
const { vec3: v } = Rt, Sn = {
  simulationBound: 1e3,
  cohesionValue: 1,
  repulsionValue: 1,
  centerPull: 0.1,
  iterationsPerStep: 1,
  useOctree: !0,
  octreeThreshold: 64,
  octreeTheta: 0.8
};
function In(e, t, n) {
  const o = zn(t), s = Ln(e, o);
  return Nn(s, n);
}
function Tn(e) {
  const t = Cn(e);
  On(e, t);
}
function An(e, t, n, o, s, r, i, a, c, l) {
  v.set(a.posI, n[e * 3], n[e * 3 + 1], n[e * 3 + 2]), v.set(a.force, 0, 0, 0);
  const h = s.get(o[e]);
  if (h && h.length > 0) {
    a.neighborAvg[0] = a.neighborAvg[1] = a.neighborAvg[2] = 0;
    for (const u of h) {
      const f = r.get(u);
      f !== void 0 && (a.neighborAvg[0] += n[f * 3], a.neighborAvg[1] += n[f * 3 + 1], a.neighborAvg[2] += n[f * 3 + 2]);
    }
    const d = 1 / h.length;
    a.neighborAvg[0] *= d, a.neighborAvg[1] *= d, a.neighborAvg[2] *= d, v.subtract(a.diff, a.neighborAvg, a.posI), v.scale(a.diff, a.diff, i.cohesionValue), v.add(a.force, a.force, a.diff);
  }
  if (c && l) {
    const d = { fx: 0, fy: 0, fz: 0 };
    $(l, a.posI[0], a.posI[1], a.posI[2], e, i.repulsionValue, i.octreeTheta, d), a.force[0] += d.fx, a.force[1] += d.fy, a.force[2] += d.fz;
  } else
    for (let d = 0; d < t; d++) {
      if (d === e) continue;
      v.set(a.posJ, n[d * 3], n[d * 3 + 1], n[d * 3 + 2]), v.subtract(a.diff, a.posJ, a.posI);
      const u = v.squaredLength(a.diff);
      if (u < 1e-10) continue;
      const f = i.repulsionValue / u;
      v.scale(a.diff, a.diff, f), v.subtract(a.force, a.force, a.diff);
    }
  v.scale(a.diff, a.posI, i.centerPull), v.subtract(a.force, a.force, a.diff), n[e * 3] += a.force[0], n[e * 3 + 1] += a.force[1], n[e * 3 + 2] += a.force[2];
}
function Nn(e, t) {
  function n(r) {
    for (let i = 0; i < Math.max(1, e.opts.iterationsPerStep); i++)
      t(e);
  }
  function o() {
    return e.positions;
  }
  function s() {
    const r = /* @__PURE__ */ new Map();
    for (let i = 0; i < e.n; i++) {
      const a = e.nodeIds[i], c = e.positions[i * 3], l = e.positions[i * 3 + 1], h = e.positions[i * 3 + 2];
      r.set(a, new E(c, l, h));
    }
    return r;
  }
  return { step: n, getPositions: o, getPositionMap: s };
}
function kn(e, t, n) {
  let o = 1 / 0, s = 1 / 0, r = 1 / 0, i = -1 / 0, a = -1 / 0, c = -1 / 0;
  for (let m = 0; m < n; m++) {
    const g = e[m * 3], _ = e[m * 3 + 1], w = e[m * 3 + 2];
    t[m].x = g, t[m].y = _, t[m].z = w, g < o && (o = g), g > i && (i = g), _ < s && (s = _), _ > a && (a = _), w < r && (r = w), w > c && (c = w);
  }
  const l = 1e-6, h = Math.max(i - o, a - s, c - r, l) / 2 + l, d = (o + i) / 2, u = (s + a) / 2, f = (r + c) / 2;
  return At(t, d - h, u - h, f - h, h);
}
function Cn(e) {
  return e.useOctree ? kn(e.positions, e.octreePoints, e.n) : null;
}
function po(e, t = {}) {
  return In(e, t, Tn);
}
function Ln(e, t) {
  const n = e.get_node_ids_order(), o = n.length, s = e.get_adjacency(), r = /* @__PURE__ */ new Map();
  for (let h = 0; h < o; h++)
    r.set(n[h], h);
  const i = new Float32Array(o * 3);
  for (let h = 0; h < o; h++)
    i[h * 3] = Math.random() * t.simulationBound, i[h * 3 + 1] = Math.random() * t.simulationBound, i[h * 3 + 2] = Math.random() * t.simulationBound;
  const a = {
    force: v.create(),
    diff: v.create(),
    neighborAvg: v.create(),
    posI: v.create(),
    posJ: v.create()
  }, c = t.useOctree && o >= t.octreeThreshold, l = c ? Array.from({ length: o }, (h, d) => ({ x: 0, y: 0, z: 0, index: d })) : [];
  return { opts: t, nodeIds: n, n: o, adj: s, idToIndex: r, positions: i, scratch: a, useOctree: c, octreePoints: l };
}
function On(e, t) {
  for (let n = 0; n < e.n; n++)
    An(n, e.n, e.positions, e.nodeIds, e.adj, e.idToIndex, e.opts, e.scratch, e.useOctree, t);
}
function zn(e) {
  const t = { ...Sn, ...e };
  return b(t.simulationBound, "simulationBound", 0), b(t.cohesionValue, "cohesionValue"), b(t.repulsionValue, "repulsionValue"), b(t.centerPull, "centerPull"), b(t.octreeTheta, "octreeTheta", 0), C(t.iterationsPerStep, "iterationsPerStep", 1), C(t.octreeThreshold, "octreeThreshold", 1), t;
}
const Rn = {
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
async function jn(e, t, n, o) {
  const s = qn(e), r = Jn(t, s), i = Un(e, s), a = Gn(i, r), c = Yn(r), l = Wn(s, r, c);
  return Fn(s, r, i, a, c, l, n, o);
}
function Fn(e, t, n, o, s, r, i, a) {
  const { nodeIds: c, n: l, idToIndex: h } = e, { positions: d, initialPositionsBackup: u } = r;
  let f = 0;
  return { step: (w) => {
    const S = Math.max(1, t.epochsPerStep), P = f;
    for (let x = 0; x < S && f < t.tMax; x++) {
      const V = t.useSchedule ? o(f) : t.learningRate;
      i(d, n, s, V, t.dimensions), f++;
    }
    f !== P && a(d, l, t, u);
  }, getPositions: () => d, getPositionMap: () => {
    const w = /* @__PURE__ */ new Map();
    for (let S = 0; S < l; S++) {
      const P = h.get(c[S]);
      w.set(c[S], new E(d[P * 3], d[P * 3 + 1], d[P * 3 + 2]));
    }
    return w;
  } };
}
function Gn(e, t) {
  return Hn(e, t.eps, t.tMax);
}
function Bn(e, t, n) {
  const o = t.length, s = e.get_adjacency(), r = t.map((u) => {
    const f = [];
    for (const m of s.get(u)) {
      const g = n.get(m);
      g !== void 0 && f.push(g);
    }
    return Uint32Array.from(f);
  }), i = new Int32Array(o), a = new Uint32Array(o), c = new Int32Array(o).fill(-1);
  let l = 0;
  for (let u = 0; u < o; u++) {
    if (c[u] !== -1) continue;
    ct(u, r, i, a);
    let f = 0;
    for (let m = 0; m < o; m++)
      i[m] >= 0 && (c[m] = u, f++);
    l += f * (f - 1) / 2;
  }
  const h = {
    i: new Uint32Array(l),
    j: new Uint32Array(l),
    d: new Float32Array(l)
  };
  let d = 0;
  for (let u = 0; u < o; u++) {
    ct(u, r, i, a);
    for (let f = u + 1; f < o; f++)
      i[f] > 0 && (h.i[d] = u, h.j[d] = f, h.d[d] = i[f], d++);
  }
  return h;
}
function Un(e, t) {
  return Bn(e, t.nodeIds, t.idToIndex);
}
function Hn(e, t, n) {
  let o = 1 / 0, s = -1 / 0;
  for (let c = 0; c < e.d.length; c++) {
    const l = 1 / (e.d[c] * e.d[c]);
    l < o && (o = l), l > s && (s = l);
  }
  (o <= 0 || s <= 0) && (o = 1), s <= 0 && (s = 1);
  const r = 1 / o, i = t / s, a = n > 1 ? Math.log(r / i) / (n - 1) : 0;
  return (c) => r * Math.exp(-a * c);
}
function Kn(e) {
  let t = e & 2147483647;
  return () => (t = Math.imul(t, 1103515245) + 12345 & 2147483647, t / 2147483648);
}
function Yn(e) {
  return Kn(e.seed);
}
async function mo(e, t = {}) {
  return jn(e, t, $n, Xn);
}
function Vn(e, t) {
  const n = e.d.length;
  for (let o = n - 1; o >= 1; o--) {
    const s = Math.floor(t() * (o + 1)), r = e.i[o];
    e.i[o] = e.i[s], e.i[s] = r;
    const i = e.j[o];
    e.j[o] = e.j[s], e.j[s] = i;
    const a = e.d[o];
    e.d[o] = e.d[s], e.d[s] = a;
  }
}
function Zn(e, t, n) {
  const o = new Float32Array(e * 3);
  let s = null;
  const r = t.dimensions;
  if (t.initialPositions) {
    if (o.set(t.initialPositions.subarray(0, e * 3)), t.initialPreservation > 0 && (s = new Float32Array(t.initialPositions.subarray(0, e * 3))), r === 2)
      for (let i = 0; i < e; i++)
        o[i * 3 + 2] = 0;
  } else {
    const i = t.simulationBound;
    for (let a = 0; a < e; a++)
      o[a * 3] = n() * i, o[a * 3 + 1] = n() * i, o[a * 3 + 2] = r === 2 ? 0 : n() * i;
  }
  return { positions: o, initialPositionsBackup: s };
}
function Wn(e, t, n) {
  return Zn(e.n, t, n);
}
function Xn(e, t, n, o) {
  const s = n.dimensions, r = n.initialPreservation;
  if (r > 0 && o)
    for (let i = 0; i < t * 3; i++)
      e[i] = (1 - r) * e[i] + r * o[i];
  if (n.centerPull > 0) {
    const i = n.centerPull;
    for (let a = 0; a < t; a++) {
      const c = a * 3;
      e[c] -= i * e[c], e[c + 1] -= i * e[c + 1], s === 3 && (e[c + 2] -= i * e[c + 2]);
    }
  }
  if (n.scaleBound > 0 && t > 0) {
    let i = 0, a = 0, c = 0;
    for (let h = 0; h < t; h++) {
      const d = h * 3;
      i += e[d], a += e[d + 1], c += e[d + 2];
    }
    i /= t, a /= t, c /= t;
    for (let h = 0; h < t; h++) {
      const d = h * 3;
      e[d] -= i, e[d + 1] -= a, e[d + 2] -= c;
    }
    let l = 0;
    for (let h = 0; h < t; h++) {
      const d = h * 3, u = e[d], f = e[d + 1], m = e[d + 2], g = Math.sqrt(s === 3 ? u * u + f * f + m * m : u * u + f * f);
      g > l && (l = g);
    }
    if (l > 0) {
      const h = n.scaleBound / l;
      for (let d = 0; d < t * 3; d++)
        e[d] *= h;
    }
  }
  if (s === 2)
    for (let i = 0; i < t; i++)
      e[i * 3 + 2] = 0;
}
function qn(e) {
  const t = e.get_node_ids_order(), n = t.length, o = /* @__PURE__ */ new Map();
  for (let s = 0; s < n; s++)
    o.set(t[s], s);
  return { nodeIds: t, n, idToIndex: o };
}
function ct(e, t, n, o) {
  const s = n.length;
  for (let a = 0; a < s; a++)
    n[a] = -1;
  n[e] = 0, o[0] = e;
  let r = 0, i = 1;
  for (; r < i; ) {
    const a = o[r++];
    for (let c = 0; c < t[a].length; c++) {
      const l = t[a][c];
      n[l] === -1 && (n[l] = n[a] + 1, o[i++] = l);
    }
  }
}
function $n(e, t, n, o, s) {
  Vn(t, n);
  const r = 1e-12;
  for (let i = 0; i < t.d.length; i++) {
    const a = t.i[i], c = t.j[i], l = t.d[i], h = Math.min(o / (l * l), 1), d = e[a * 3] - e[c * 3], u = e[a * 3 + 1] - e[c * 3 + 1], f = s === 3 ? e[a * 3 + 2] - e[c * 3 + 2] : 0, m = Math.max(Math.sqrt(d * d + u * u + f * f), r), g = h * (m - l) / (2 * m);
    e[a * 3] -= g * d, e[a * 3 + 1] -= g * u, s === 3 && (e[a * 3 + 2] -= g * f), e[c * 3] += g * d, e[c * 3 + 1] += g * u, s === 3 && (e[c * 3 + 2] += g * f);
  }
}
function Qn(e, t) {
  const n = { ...Rn, ...e, seed: e.seed ?? Math.floor(Math.random() * 2147483647) };
  if (n.dimensions !== 2 && n.dimensions !== 3)
    throw new RangeError("dimensions must be 2 or 3");
  if (C(n.epochsPerStep, "epochsPerStep", 1), C(n.tMax, "tMax", 1), C(n.seed, "seed", -Number.MAX_SAFE_INTEGER), b(n.simulationBound, "simulationBound", 0), b(n.centerPull, "centerPull"), b(n.scaleBound, "scaleBound", 0), b(n.learningRate, "learningRate", 0), b(n.eps, "eps", Number.MIN_VALUE, 1), b(n.initialPreservation, "initialPreservation", 0, 1), n.initialPositions) {
    if (n.initialPositions.length !== t * 3)
      throw new RangeError("initialPositions must contain n * 3 coordinates");
    for (const o of n.initialPositions)
      b(o, "initialPositions coordinate");
  }
  return n;
}
function Jn(e, t) {
  return Qn(e, t.n);
}
export {
  no as Constructors,
  io as Drawing,
  k as Edge,
  so as Geometry,
  N as Graph,
  co as GraphDrawer,
  eo as GraphMethods,
  ho as Hierarchy,
  B as Line,
  lo as Models,
  E as Point,
  ro as SampleData,
  ao as ThreeWrapper,
  oo as Utilities,
  L as _Node,
  po as createKamadaKawai3D,
  mo as createStressSGD3D,
  Rt as glMatrix,
  uo as matrixVectorMultiply,
  fo as normalizeVector
};
//# sourceMappingURL=pgl_module.js.map
