class _n {
  // slate: nodes/Core/Edge/Edge/constructor
  // intent: Construct an Edge from start, end, and optional data.
  // contract: Assign this.start = start; this.end = end; this.data = { ...data }; with zero extra branches.
  constructor(e, n, i = {}) {
    this.start = e, this.end = n, this.data = { ...i };
  }
}
class rn {
  // slate: nodes/Core/Graph/Graph/constructor
  // intent: Construct a Graph from node and edge maps without building adjacency yet.
  // contract: Assign this.nodes = nodes; this.edges = edges;. Compute let maxEdgeId = -1; loop for (const id of edges.keys()) if (id > maxEdgeId) maxEdgeId = id; (never spread keys so 200k+ edges never overflow stack). Set this._nextEdgeId = maxEdgeId + 1.
  constructor(e, n) {
    this.nodes = e, this.edges = n;
    let i = -1;
    for (const r of n.keys())
      r > i && (i = r);
    this._nextEdgeId = i + 1;
  }
  // slate: nodes/Core/Graph/Graph/add_edge
  // intent: Add an edge with auto-incremented ID and update undirected neighbours on existing non-self-loop endpoints.
  // contract: Edge and EdgeData are already in scope (do NOT import). Create const newEdge = new Edge(start, end, data); const edgeId = this._nextEdgeId++; this.edges.set(edgeId, newEdge); const startNode = this.nodes.get(start); const endNode = this.nodes.get(end); if (start !== end) { if (startNode && !startNode.neighbours.includes(end)) startNode.neighbours.push(end); if (endNode && !endNode.neighbours.includes(start)) endNode.neighbours.push(start); }.
  add_edge(e, n, i = {}) {
    const r = new _n(e, n, i), s = this._nextEdgeId++;
    this.edges.set(s, r);
    const a = this.nodes.get(e), o = this.nodes.get(n);
    e !== n && (a && !a.neighbours.includes(n) && a.neighbours.push(n), o && !o.neighbours.includes(e) && o.neighbours.push(e));
  }
  // slate: nodes/Core/Graph/Graph/add_node
  // intent: Insert or replace a _Node in this.nodes by nodeID.
  // contract: Call this.nodes.set(nodeID, data);.
  add_node(e, n) {
    this.nodes.set(e, n);
  }
  // slate: nodes/Core/Graph/Graph/apply_drawing_maps
  // intent: Apply optional node position map and edge line map to the graph.
  // contract: Point and Line are already in scope (do NOT import). If (layout.pmap) this.apply_position_map(layout.pmap); if (layout.emap) this.apply_edge_pos_maps(layout.emap);.
  apply_drawing_maps(e) {
    e.pmap && this.apply_position_map(e.pmap), e.emap && this.apply_edge_pos_maps(e.emap);
  }
  // slate: nodes/Core/Graph/Graph/apply_edge_pos_maps
  // intent: Merge Line geometry (ldata) from a Map<number, Line> onto matching edges.
  // contract: Line is already in scope (do NOT import). For each key of data.keys(), set this.edges.get(key)!.data = { ...this.edges.get(key)!.data, ldata: data.get(key) }; with zero extra null-check branches.
  apply_edge_pos_maps(e) {
    for (const n of e.keys())
      this.edges.get(n).data = { ...this.edges.get(n).data, ldata: e.get(n) };
  }
  // slate: nodes/Core/Graph/Graph/apply_position_map
  // intent: Merge pos coordinates from a Map<number, Point> onto matching nodes.
  // contract: Point is already in scope (do NOT import). For each n of data.keys(), set this.nodes.get(n)!.data = { ...this.nodes.get(n)!.data, pos: data.get(n) }; with zero extra null-check branches.
  apply_position_map(e) {
    for (const n of e.keys())
      this.nodes.get(n).data = { ...this.nodes.get(n).data, pos: e.get(n) };
  }
  // slate: nodes/Core/Graph/Graph/constructAdjacencyList
  // intent: Rebuild deduplicated, self-loop-free undirected adjacency lists from this.edges.
  // contract: Reset every node.neighbours = [] in this.nodes.values(). Loop this.edges: for each edge, if this.nodes.get(edge.start) exists push edge.end, and if this.nodes.get(edge.end) exists push edge.start. Then await Promise.resolve(). Then for each key of this.nodes.keys(), deduplicate via new_neigh = [...new Set(neighs)], remove self-loop if new_neigh.indexOf(key) > -1 via splice(selfIndex, 1), and assign back to node.neighbours. Keep minimal branches for 100% coverage. NOTE FOR TESTS: Graph, _Node, and Edge are ALREADY in scope — NEVER declare local class Graph, class _Node, or class Edge inside test(); instantiate the real Graph, _Node, and Edge directly and await g.constructAdjacencyList().
  async constructAdjacencyList() {
    for (const e of this.nodes.values())
      e.neighbours = [];
    for (const e of this.edges.values())
      this.nodes.has(e.start) && this.nodes.get(e.start).neighbours.push(e.end), this.nodes.has(e.end) && this.nodes.get(e.end).neighbours.push(e.start);
    await Promise.resolve();
    for (const e of this.nodes.keys()) {
      const n = this.nodes.get(e), i = [...new Set(n.neighbours)], r = i.indexOf(e);
      r > -1 && i.splice(r, 1), n.neighbours = i;
    }
  }
  // slate: nodes/Core/Graph/Graph/create
  // intent: Construct and asynchronously initialize a Graph from nodes and edges.
  // contract: const g = new Graph(nodes, edges); await g.initialize(); return g;.
  static async create(e, n) {
    const i = new rn(e, n);
    return await i.initialize(), i;
  }
  // slate: nodes/Core/Graph/Graph/get_adjacency
  // intent: Return a Map from each node ID to its neighbours array.
  // contract: Create SparseMap = new Map<number, number[]>(); iterate key of this.nodes.keys() setting SparseMap.set(key, this.nodes.get(key)!.neighbours); return SparseMap.
  get_adjacency() {
    const e = /* @__PURE__ */ new Map();
    for (const n of this.nodes.keys())
      e.set(n, this.nodes.get(n).neighbours);
    return e;
  }
  // slate: nodes/Core/Graph/Graph/get_adjacency_matrix
  // intent: Build a row-major n-by-n Float32Array adjacency matrix and matching nodeIds order.
  // contract: Call const nodeIds = this.get_node_ids_order(); const n = nodeIds.length; const matrix = new Float32Array(n * n); const adj = this.get_adjacency(); map nodeIds to indices 0..n-1, then for each row i read const neighbours = adj.get(nodeIds[i])!; (NO || [] fallback!) and set matrix[i * n + j] = 1 when nbId has index j !== undefined. Return { matrix, nodeIds }.
  get_adjacency_matrix() {
    const e = this.get_node_ids_order(), n = e.length, i = new Float32Array(n * n), r = this.get_adjacency(), s = /* @__PURE__ */ new Map();
    for (let a = 0; a < n; a++)
      s.set(e[a], a);
    for (let a = 0; a < n; a++) {
      const o = e[a], c = r.get(o);
      for (const l of c) {
        const h = s.get(l);
        h !== void 0 && (i[a * n + h] = 1);
      }
    }
    return { matrix: i, nodeIds: e };
  }
  // slate: nodes/Core/Graph/Graph/get_edge_map
  // intent: Collect non-null ldata Line objects keyed by edge ID.
  // contract: Line is already in scope (do NOT import). Create lines = new Map<number, Line>(); for each key of this.edges.keys(), const ldata = this.edges.get(key)!.data.ldata; if (ldata != null) lines.set(key, ldata); return lines.
  get_edge_map() {
    const e = /* @__PURE__ */ new Map();
    for (const n of this.edges.keys()) {
      const i = this.edges.get(n).data.ldata;
      i != null && e.set(n, i);
    }
    return e;
  }
  // slate: nodes/Core/Graph/Graph/get_map
  // intent: Return both the node position map (pmap) and edge line map (emap).
  // contract: Point and Line are already in scope (do NOT import). Return { pmap: this.get_position_map(), emap: this.get_edge_map() };.
  get_map() {
    const e = this.get_position_map(), n = this.get_edge_map();
    return { pmap: e, emap: n };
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
    const e = /* @__PURE__ */ new Map();
    for (const n of this.nodes.keys()) {
      const i = this.nodes.get(n).data.pos;
      i != null && e.set(n, i);
    }
    return e;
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
  remove_edge(e) {
    const n = this.edges.get(e);
    if (!n) return !1;
    const { start: i, end: r } = n;
    if (this.edges.delete(e), ![...this.edges.values()].some(
      (a) => a.start === i && a.end === r || a.start === r && a.end === i
    )) {
      const a = this.nodes.get(i), o = this.nodes.get(r);
      a && (a.neighbours = a.neighbours.filter((c) => c !== r)), o && (o.neighbours = o.neighbours.filter((c) => c !== i));
    }
    return !0;
  }
  // slate: nodes/Core/Graph/Graph/remove_node
  // intent: Remove a node, all incident edges, and references to nodeId in remaining neighbours.
  // contract: if (!this.nodes.has(nodeId)) return false; for (const [edgeId, edge] of this.edges) { if (edge.start === nodeId || edge.end === nodeId) this.edges.delete(edgeId); } this.nodes.delete(nodeId); for (const node of this.nodes.values()) { node.neighbours = node.neighbours.filter(id => id !== nodeId); } return true;.
  remove_node(e) {
    if (!this.nodes.has(e)) return !1;
    for (const [n, i] of this.edges)
      (i.start === e || i.end === e) && this.edges.delete(n);
    this.nodes.delete(e);
    for (const n of this.nodes.values())
      n.neighbours = n.neighbours.filter((i) => i !== e);
    return !0;
  }
}
class Ln {
  // slate: nodes/Core/_Node/_Node/constructor
  // intent: Construct a _Node by shallow-copying data and initializing neighbours to an empty array.
  // contract: Set this.data = { ...data }; this.neighbours = []; with zero extra branches.
  constructor(e = {}) {
    this.data = { ...e }, this.neighbours = [];
  }
}
async function Sc(t, e) {
  const n = t.get_adjacency(), i = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set([e]), s = [e];
  i.set(e, -1);
  for (let a = 0; a < s.length; a++) {
    const o = s[a], c = n.get(o) ?? [];
    for (const l of c)
      !r.has(l) && n.has(l) && (r.add(l), s.push(l), i.set(l, o));
  }
  return i;
}
async function Ir(t, e) {
  const n = await Sc(t, e), i = /* @__PURE__ */ new Map();
  for (const [s, a] of n)
    i.set(s, s === e ? 0 : i.get(a) + 1);
  const r = /* @__PURE__ */ new Map();
  for (const s of t.nodes.keys()) {
    const a = i.get(s);
    a !== void 0 && r.set(s, a);
  }
  return r;
}
async function Uh(t) {
  const e = [...t.nodes.keys()];
  if (e.length === 0) return { start: 0, end: 0, distance: 0 };
  if (e.length === 1) return { start: e[0], end: e[0], distance: 0 };
  const n = t.get_adjacency(), i = e.filter((f) => n.get(f).length > 0), r = i.length > 0 ? i : e, s = r[Math.floor(Math.random() * r.length)], a = await Ir(t, s);
  let o = s, c = 0;
  for (const [f, u] of a)
    u > c && (c = u, o = f);
  const l = await Ir(t, o);
  let h = o, d = 0;
  for (const [f, u] of l)
    u > d && (d = u, h = f);
  return { start: o, end: h, distance: d };
}
async function Ec(t, e) {
  const n = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
  for (const s of e) {
    const a = t.nodes.get(s);
    a && n.set(s, new Ln(a.data));
  }
  let r = 0;
  for (const s of t.edges.values())
    n.has(s.start) && n.has(s.end) && i.set(r++, new _n(s.start, s.end, s.data));
  return await rn.create(n, i);
}
const IS = { GraphDiameter: Uh, Dijkstra: Ir, BFSSearch: Sc, SelectSubgraph: Ec };
class vt {
  // slate: nodes/HelperClasses/Point/Point/constructor
  // intent: Construct a 3D Point from x, y, and z coordinates.
  // contract: Assign this.x = x; this.y = y; this.z = z; with zero extra branches.
  constructor(e, n, i) {
    this.x = e, this.y = n, this.z = i;
  }
  // slate: nodes/HelperClasses/Point/Point/translate
  // intent: Displace this Point in-place by adding another Point vector.
  // contract: Mutate this.x += point.x; this.y += point.y; this.z += point.z; returning void.
  translate(e) {
    this.x += e.x, this.y += e.y, this.z += e.z;
  }
}
async function Tc(t, e) {
  const n = /* @__PURE__ */ new Map();
  for (let r = 0; r < t.length; r++)
    n.set(t[r], new Ln(t[r].data));
  const i = /* @__PURE__ */ new Map();
  for (let r = 0; r < e.length; r++)
    i.set(r, new _n(e[r][0], e[r][1], e[r].data));
  return await rn.create(n, i);
}
const US = { ConstructGraphNodeEdgesList: Tc }, no = {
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
let Xi = class {
  // slate: nodes/HelperClasses/Line/Line/constructor
  // intent: Construct a Line by cloning each Point from the input array.
  // contract: Point is already in scope (do NOT import it). Initialize this.points = []; iterate points and push new Point(p.x, p.y, p.z) so mutating points later never mutates the caller inputs.
  constructor(e) {
    this.points = [];
    for (let n = 0; n < e.length; n++) {
      const i = e[n];
      this.points.push(new vt(i.x, i.y, i.z));
    }
  }
};
function qt(t) {
  let e = 0;
  for (let i = 0; i < t.length; i++)
    e += t[i];
  const n = e / t.length;
  return Number.isNaN(n) ? 0 : n;
}
function bc(t, e) {
  const n = t.x - e.x, i = t.y - e.y, r = t.z - e.z;
  return Math.sqrt(n * n + i * i + r * r);
}
function Ac(t, e) {
  const n = t.x - e.x, i = t.y - e.y, r = t.z - e.z;
  return n * n + i * i + r * r;
}
function Nh(t, e) {
  const n = t.length;
  if (e > n) throw new RangeError("getRandom: more elements taken than available");
  const i = new Array(e), r = new Array(n);
  let s = n;
  for (; e--; ) {
    const a = Math.floor(Math.random() * s);
    i[e] = t[a in r ? r[a] : a], r[a] = s - 1 in r ? r[s - 1] : s - 1, s--;
  }
  return i;
}
function Fh(t, e) {
  const n = /* @__PURE__ */ new Map();
  for (const i of t.keys())
    Math.random() < e && n.set(i, t.get(i));
  return n;
}
const FS = {
  calculateAverage: qt,
  calculateDistance: bc,
  calculateSquaredDistance: Ac,
  getRandomSubset: Nh,
  getRandomSubset_map: Fh
};
function ct(t, e, n, i) {
  const r = n === void 0 ? -1 / 0 : n, s = i === void 0 ? 1 / 0 : i;
  if (!Number.isFinite(t) || t < r || t > s)
    throw new RangeError(`${e} must be finite and between ${r} and ${s}`);
}
function wn(t, e, n = 0) {
  if (!Number.isSafeInteger(t) || t < n)
    throw new RangeError(`${e} must be a safe integer >= ${n}`);
}
function ya(t, e, n) {
  const i = bc(t, e), r = Oh(i, n);
  return Br(t, e, r);
}
function wc(t) {
  if (t.length === 0)
    throw new RangeError("centroid requires at least one point");
  let e = 0, n = 0, i = 0;
  for (const r of t)
    e += r.x, n += r.y, i += r.z;
  return new vt(e / t.length, n / t.length, i / t.length);
}
function Oh(t, e) {
  return ct(e, "distance", Number.MIN_VALUE), Math.round(t / e) + 2;
}
function Br(t, e, n) {
  wn(n, "divisions", 1);
  const i = [];
  for (let r = 0; r <= n; r++) {
    const s = r / n;
    i.push(new vt(
      (1 - s) * t.x + s * e.x,
      (1 - s) * t.y + s * e.y,
      (1 - s) * t.z + s * e.z
    ));
  }
  return new Xi(i);
}
const OS = {
  line_from_start_end_divisions: Br,
  line_from_start_end_distance: ya,
  centroid: wc
};
async function zh(t, e, n, i) {
  const r = await Ir(t, e), s = Vh(t, r, n, i), a = Hh(t, s), c = Sa(a, 1), d = await Rc(c, 12, 5);
  return Jh(s, d);
}
async function Bh(t, e, n, i, r) {
  const s = $h(t), a = Yh(s, n), o = Qh(t, s, a, e, i, r), c = Gh(o);
  return Cc(o, c);
}
function Hh(t, e) {
  return t.apply_position_map(e), t;
}
function kh(t, e, n, i) {
  const r = [], s = [], a = [];
  for (const o of n.keys())
    if (o !== t) {
      const c = n.get(o);
      for (let l = 1; l <= c.points.length - 2; l++) {
        const h = c.points[l];
        Ac(e, h) <= i && (r.push(h.x - e.x), s.push(h.y - e.y), a.push(h.z - e.z));
      }
    }
  return new vt(
    e.x + 0.8 * qt(r),
    e.y + 0.8 * qt(s),
    e.z + 0.8 * qt(a)
  );
}
function Vh(t, e, n, i) {
  const r = t.get_adjacency();
  let s = 0;
  for (const f of e.values())
    f > s && (s = f);
  if ([...r.keys()].some((f) => !e.has(f))) {
    s += 1;
    for (const f of r.keys())
      e.has(f) || e.set(f, s);
  }
  const o = /* @__PURE__ */ new Map();
  for (let f = 0; f <= s; f++)
    o.set(f, []);
  for (const f of r.keys()) {
    const u = e.get(f);
    o.get(u).push(f);
  }
  const { x: c, y: l, z: h } = i, d = /* @__PURE__ */ new Map();
  for (const f of r.keys()) {
    const u = e.get(f), g = u * n, _ = o.get(u), p = 2 * Math.PI * (_.indexOf(f) / _.length);
    d.set(f, new vt(Math.sin(p) * g + c, -g + l, Math.cos(p) * g + h));
  }
  return d;
}
function Gh(t) {
  const e = [], n = [], i = [];
  for (const o of t.values())
    e.push(o.x), n.push(o.y), i.push(o.z);
  const r = qt(e), s = qt(n), a = qt(i);
  return new vt(-r, -s, -a);
}
function Wh(t, e) {
  const n = /* @__PURE__ */ new Map();
  for (const [i, r] of t) {
    const s = r.points.map((o) => new vt(o.x, o.y, o.z)), a = new Xi(s);
    n.set(i, a);
  }
  for (const i of n.values()) {
    if (i.points.length < 2) continue;
    const r = i.points.length - 1;
    for (let s = 0; s < i.points.length; s++) {
      const a = Math.sin(Math.PI * s / r);
      i.points[s].y += e * a;
    }
  }
  return n;
}
function Xh(t, e, n) {
  const i = (s) => {
    const a = s[e];
    return typeof a == "number" ? a : Number(a) || 0;
  };
  let r = 0;
  for (const s of t.nodes.values()) {
    const a = i(s.data);
    a >= r && (r = a);
  }
  for (const s of t.nodes.values()) {
    const a = i(s.data);
    let o = r > 0 ? a / r * n : 0;
    o = Math.min(n, Math.max(0, o)), s.data.pos.y = o;
  }
}
async function Rc(t, e, n) {
  const i = /* @__PURE__ */ new Map();
  for (const [s, a] of t)
    i.set(s, new Xi(a.points));
  const r = Math.pow(n, 2);
  for (let s = 0; s < e; s++)
    for (const a of i.keys()) {
      const o = i.get(a);
      for (let c = 1; c < o.points.length - 1; c++)
        o.points[c] = kh(a, o.points[c], i, r);
    }
  return i;
}
function Sa(t, e) {
  const n = /* @__PURE__ */ new Map();
  for (const i of t.edges.keys()) {
    const r = t.edges.get(i), s = t.nodes.get(r.start).data.pos, a = t.nodes.get(r.end).data.pos;
    n.set(i, ya(s, a, e));
  }
  return n;
}
function qh(t, e) {
  const n = /* @__PURE__ */ new Map();
  for (const i of t.edges.keys()) {
    const r = t.edges.get(i), s = t.nodes.get(r.start).data.pos, a = t.nodes.get(r.end).data.pos;
    n.set(i, Br(s, a, e));
  }
  return n;
}
function $h(t) {
  return t.get_adjacency();
}
function Yh(t, e) {
  const n = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
  for (const r of t.keys()) {
    const s = Math.random() * e, a = Math.random() * e;
    n.set(r, s), i.set(r, a);
  }
  return { posMapX: n, posMapY: i };
}
function jh(t) {
  const e = t.get_adjacency(), n = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
  for (const s of e.keys())
    n.set(s, Math.random() * 200), i.set(s, Math.random() * 200);
  const r = /* @__PURE__ */ new Map();
  for (const s of e.keys()) {
    const a = n.get(s), o = i.get(s);
    r.set(s, new vt(a, 0, o));
  }
  return r;
}
function Kh(t, e) {
  const n = /* @__PURE__ */ new Map();
  for (const i of t.keys()) {
    const s = t.get(i).points.map((a) => new vt(a.x + e.x, a.y + e.y, a.z + e.z));
    n.set(i, new Xi(s));
  }
  return n;
}
function Zh(t, e) {
  const n = t.get_map(), i = Cc(n.pmap, e), r = Kh(n.emap, e);
  t.apply_drawing_maps({ pmap: i, emap: r });
}
function Cc(t, e) {
  const n = /* @__PURE__ */ new Map();
  for (const i of t.keys()) {
    const r = t.get(i);
    n.set(i, new vt(r.x + e.x, r.y + e.y, r.z + e.z));
  }
  return n;
}
function Jh(t, e) {
  return { pmap: t, emap: e };
}
function Qh(t, e, n, i, r, s) {
  const { posMapX: a, posMapY: o } = n;
  for (let l = 0; l < i; l++)
    for (const h of e.keys())
      td(h, t, e, a, o, r, s);
  const c = /* @__PURE__ */ new Map();
  for (const l of a.keys())
    c.set(l, new vt(a.get(l), 0, o.get(l)));
  return c;
}
async function ed(t, e, n = 1e3, i = 1, r = 1) {
  return Bh(t, e, n, i, r);
}
function td(t, e, n, i, r, s, a) {
  const o = n.get(t), c = i.get(t), l = r.get(t), h = [], d = [];
  o.forEach((C) => {
    h.push(i.get(C)), d.push(r.get(C));
  });
  const f = qt(h), u = qt(d), g = [], _ = [];
  for (const C of e.nodes.keys())
    C !== t && (g.push(i.get(C) - c), _.push(r.get(C) - l));
  const p = qt(g), m = qt(_), T = a * 1 / (p * p), E = a * 1 / (m * m), x = s * (f - c), P = s * (u - l), A = s * (0 - c), w = s * (0 - l);
  i.set(t, T + A + x + c), r.set(t, E + w + P + l);
}
function nd(t, e) {
  ct(e, "divDistance", Number.MIN_VALUE);
  for (const n of t.edges.values()) {
    const i = t.nodes.get(n.start), r = t.nodes.get(n.end), s = i.data.pos, a = r.data.pos;
    n.data.ldata = ya(s, a, e);
  }
}
function id(t, e) {
  for (const n of t.edges.values()) {
    const i = t.nodes.get(n.start), r = t.nodes.get(n.end), s = i.data.pos, a = r.data.pos;
    n.data.ldata = Br(s, a, e);
  }
}
const zS = {
  SimulateKamadaKawai: ed,
  DrawEdgeLines: Sa,
  DrawEdgeLinesDivisions: qh,
  DrawEdgeBundling: Rc,
  HivePlot: zh,
  DisplaceEdgeInY: Wh,
  MoveGraph: Zh,
  InstanciateRandomPositions: jh,
  DisplaceVertices: Xh,
  UpdateEdgeLinesDist: nd,
  UpdateEdgeLinesDivs: id
}, jr = {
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
async function rd(t) {
  const e = t.split(/\r?\n/), n = [], i = /* @__PURE__ */ new Set();
  for (const o of e) {
    const c = o.trim();
    if (!c || c.startsWith("#")) continue;
    const l = c.split(/\s+/);
    if (l.length < 2) continue;
    const h = l[0], d = l[1];
    if (!/^[+-]?\d+$/.test(h) || !/^[+-]?\d+$/.test(d)) continue;
    const f = Number(h), u = Number(d);
    !Number.isSafeInteger(f) || !Number.isSafeInteger(u) || (n.push([f, u]), i.add(f), i.add(u));
  }
  const r = /* @__PURE__ */ new Map();
  for (const o of i)
    r.set(o, new Ln({ pos: new vt(0, 0, 0) }));
  const s = /* @__PURE__ */ new Map();
  let a = 0;
  for (const [o, c] of n)
    s.set(a++, new _n(o, c, {}));
  return await rn.create(r, s);
}
async function sd(t) {
  const { vertices: e, edgeSet: n } = cd(t), i = e.length / 3, r = /* @__PURE__ */ new Map();
  for (let c = 0; c < i; c++)
    r.set(c, new Ln({ pos: new vt(0, 0, 0) }));
  const s = /* @__PURE__ */ new Map();
  let a = 0;
  for (const c of n) {
    const [l, h] = c.split(","), d = parseInt(l, 10), f = parseInt(h, 10);
    s.set(a++, new _n(d, f, {}));
  }
  return { graph: await rn.create(r, s), positions: new Float32Array(e) };
}
async function ad() {
  return await Tc(no.nodes, no.edges);
}
async function od() {
  const t = /* @__PURE__ */ new Map(), e = /* @__PURE__ */ new Map();
  for (const r of jr.nodes)
    t.set(r.id, new Ln({
      pos: new vt(r.px * 50, 0, r.py * 50),
      size: 10,
      info: "Node Info",
      modularity: r.member
    }));
  for (let r = 0; r < jr.edges.length; r++) {
    const s = jr.edges[r];
    e.set(r, new _n(s[0], s[1], {}));
  }
  const n = await rn.create(t, e), i = Sa(n, 20);
  return n.apply_edge_pos_maps(i), n;
}
function cd(t) {
  const e = [], n = /* @__PURE__ */ new Set(), i = [], r = [], s = t.split(/\r?\n/);
  for (const a of s) {
    const o = a.trim();
    if (!o || o.startsWith("#")) continue;
    const c = o.split(/\s+/);
    if (c[0] === "v") {
      const l = c.slice(1, 4).map(Number);
      l.length === 3 && l.every((h) => Number.isFinite(Math.fround(h))) ? (i.push(e.length / 3), e.push(...l)) : i.push(void 0);
    } else if (c[0] === "f") {
      const l = c.slice(1).map((d) => d.split("/")[0]);
      if (l.length < 3 || l.some((d) => !/^\d+$/.test(d))) continue;
      const h = l.map(Number);
      h.every((d) => Number.isSafeInteger(d) && d >= 1) && r.push(h);
    }
  }
  for (const a of r) {
    const o = a.map((c) => i[c - 1]);
    if (!o.some((c) => c === void 0))
      for (let c = 0; c < o.length; c++) {
        const l = o[c], h = o[(c + 1) % o.length];
        l !== h && n.add(l < h ? `${l},${h}` : `${h},${l}`);
      }
  }
  return { vertices: e, edgeSet: n };
}
async function ld() {
  const { dwt_1005: t } = await import("./dwt_1005-C8KXz1aw.mjs"), e = t, n = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
  for (const c of Object.keys(e)) {
    const l = parseInt(c, 10);
    n.add(l);
    for (const h of e[c]) {
      n.add(h);
      const d = Math.min(l, h), f = Math.max(l, h);
      i.add(`${d},${f}`);
    }
  }
  const r = [...n].sort((c, l) => c - l), s = /* @__PURE__ */ new Map();
  for (const c of r)
    s.set(c, new Ln({ pos: new vt(0, 0, 0) }));
  const a = /* @__PURE__ */ new Map();
  let o = 0;
  for (const c of i) {
    const [l, h] = c.split(",").map((d) => parseInt(d, 10));
    a.set(o++, new _n(l, h, {}));
  }
  return await rn.create(s, a);
}
const BS = {
  LoadZKC: ad,
  LoadZKCSimulated: od,
  LoadGraphFromEdgeListText: rd,
  LoadGraphFromObjText: sd,
  LoadDwt1005: ld
};
/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */
const Ea = "170", _i = { ROTATE: 0, DOLLY: 1, PAN: 2 }, fi = { ROTATE: 0, PAN: 1, DOLLY_PAN: 2, DOLLY_ROTATE: 3 }, hd = 0, io = 1, dd = 2, Pc = 1, fd = 2, fn = 3, Pn = 0, Ct = 1, Jt = 2, Rn = 0, vi = 1, ro = 2, so = 3, ao = 4, ud = 5, kn = 100, pd = 101, md = 102, gd = 103, _d = 104, vd = 200, xd = 201, Md = 202, yd = 203, Rs = 204, Cs = 205, Sd = 206, Ed = 207, Td = 208, bd = 209, Ad = 210, wd = 211, Rd = 212, Cd = 213, Pd = 214, Ps = 0, Ds = 1, Ls = 2, yi = 3, Is = 4, Us = 5, Ns = 6, Fs = 7, Dc = 0, Dd = 1, Ld = 2, Cn = 0, Id = 1, Ud = 2, Nd = 3, Fd = 4, Od = 5, zd = 6, Bd = 7, Lc = 300, Si = 301, Ei = 302, Os = 303, zs = 304, Hr = 306, Bs = 1e3, Gn = 1001, Hs = 1002, Ut = 1003, Hd = 1004, Zi = 1005, Qt = 1006, Kr = 1007, Wn = 1008, mn = 1009, Ic = 1010, Uc = 1011, Gi = 1012, Ta = 1013, Xn = 1014, en = 1015, qi = 1016, ba = 1017, Aa = 1018, Ti = 1020, Nc = 35902, Fc = 1021, Oc = 1022, $t = 1023, zc = 1024, Bc = 1025, xi = 1026, bi = 1027, wa = 1028, Ra = 1029, Hc = 1030, Ca = 1031, Pa = 1033, Tr = 33776, br = 33777, Ar = 33778, wr = 33779, ks = 35840, Vs = 35841, Gs = 35842, Ws = 35843, Xs = 36196, qs = 37492, $s = 37496, Ys = 37808, js = 37809, Ks = 37810, Zs = 37811, Js = 37812, Qs = 37813, ea = 37814, ta = 37815, na = 37816, ia = 37817, ra = 37818, sa = 37819, aa = 37820, oa = 37821, Rr = 36492, ca = 36494, la = 36495, kc = 36283, ha = 36284, da = 36285, fa = 36286, kd = 3200, Vd = 3201, Gd = 0, Wd = 1, An = "", zt = "srgb", wi = "srgb-linear", kr = "linear", je = "srgb", Zn = 7680, oo = 519, Xd = 512, qd = 513, $d = 514, Vc = 515, Yd = 516, jd = 517, Kd = 518, Zd = 519, co = 35044, lo = "300 es", un = 2e3, Ur = 2001;
class $n {
  addEventListener(e, n) {
    this._listeners === void 0 && (this._listeners = {});
    const i = this._listeners;
    i[e] === void 0 && (i[e] = []), i[e].indexOf(n) === -1 && i[e].push(n);
  }
  hasEventListener(e, n) {
    if (this._listeners === void 0) return !1;
    const i = this._listeners;
    return i[e] !== void 0 && i[e].indexOf(n) !== -1;
  }
  removeEventListener(e, n) {
    if (this._listeners === void 0) return;
    const r = this._listeners[e];
    if (r !== void 0) {
      const s = r.indexOf(n);
      s !== -1 && r.splice(s, 1);
    }
  }
  dispatchEvent(e) {
    if (this._listeners === void 0) return;
    const i = this._listeners[e.type];
    if (i !== void 0) {
      e.target = this;
      const r = i.slice(0);
      for (let s = 0, a = r.length; s < a; s++)
        r[s].call(this, e);
      e.target = null;
    }
  }
}
const Mt = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "0a", "0b", "0c", "0d", "0e", "0f", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "1a", "1b", "1c", "1d", "1e", "1f", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "2a", "2b", "2c", "2d", "2e", "2f", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "3a", "3b", "3c", "3d", "3e", "3f", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "4a", "4b", "4c", "4d", "4e", "4f", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "5a", "5b", "5c", "5d", "5e", "5f", "60", "61", "62", "63", "64", "65", "66", "67", "68", "69", "6a", "6b", "6c", "6d", "6e", "6f", "70", "71", "72", "73", "74", "75", "76", "77", "78", "79", "7a", "7b", "7c", "7d", "7e", "7f", "80", "81", "82", "83", "84", "85", "86", "87", "88", "89", "8a", "8b", "8c", "8d", "8e", "8f", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99", "9a", "9b", "9c", "9d", "9e", "9f", "a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "aa", "ab", "ac", "ad", "ae", "af", "b0", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9", "ba", "bb", "bc", "bd", "be", "bf", "c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "ca", "cb", "cc", "cd", "ce", "cf", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9", "da", "db", "dc", "dd", "de", "df", "e0", "e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "ea", "eb", "ec", "ed", "ee", "ef", "f0", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "fa", "fb", "fc", "fd", "fe", "ff"], Cr = Math.PI / 180, ua = 180 / Math.PI;
function $i() {
  const t = Math.random() * 4294967295 | 0, e = Math.random() * 4294967295 | 0, n = Math.random() * 4294967295 | 0, i = Math.random() * 4294967295 | 0;
  return (Mt[t & 255] + Mt[t >> 8 & 255] + Mt[t >> 16 & 255] + Mt[t >> 24 & 255] + "-" + Mt[e & 255] + Mt[e >> 8 & 255] + "-" + Mt[e >> 16 & 15 | 64] + Mt[e >> 24 & 255] + "-" + Mt[n & 63 | 128] + Mt[n >> 8 & 255] + "-" + Mt[n >> 16 & 255] + Mt[n >> 24 & 255] + Mt[i & 255] + Mt[i >> 8 & 255] + Mt[i >> 16 & 255] + Mt[i >> 24 & 255]).toLowerCase();
}
function bt(t, e, n) {
  return Math.max(e, Math.min(n, t));
}
function Jd(t, e) {
  return (t % e + e) % e;
}
function Zr(t, e, n) {
  return (1 - n) * t + n * e;
}
function Ii(t, e) {
  switch (e.constructor) {
    case Float32Array:
      return t;
    case Uint32Array:
      return t / 4294967295;
    case Uint16Array:
      return t / 65535;
    case Uint8Array:
      return t / 255;
    case Int32Array:
      return Math.max(t / 2147483647, -1);
    case Int16Array:
      return Math.max(t / 32767, -1);
    case Int8Array:
      return Math.max(t / 127, -1);
    default:
      throw new Error("Invalid component type.");
  }
}
function wt(t, e) {
  switch (e.constructor) {
    case Float32Array:
      return t;
    case Uint32Array:
      return Math.round(t * 4294967295);
    case Uint16Array:
      return Math.round(t * 65535);
    case Uint8Array:
      return Math.round(t * 255);
    case Int32Array:
      return Math.round(t * 2147483647);
    case Int16Array:
      return Math.round(t * 32767);
    case Int8Array:
      return Math.round(t * 127);
    default:
      throw new Error("Invalid component type.");
  }
}
const Qd = {
  DEG2RAD: Cr
};
class we {
  constructor(e = 0, n = 0) {
    we.prototype.isVector2 = !0, this.x = e, this.y = n;
  }
  get width() {
    return this.x;
  }
  set width(e) {
    this.x = e;
  }
  get height() {
    return this.y;
  }
  set height(e) {
    this.y = e;
  }
  set(e, n) {
    return this.x = e, this.y = n, this;
  }
  setScalar(e) {
    return this.x = e, this.y = e, this;
  }
  setX(e) {
    return this.x = e, this;
  }
  setY(e) {
    return this.y = e, this;
  }
  setComponent(e, n) {
    switch (e) {
      case 0:
        this.x = n;
        break;
      case 1:
        this.y = n;
        break;
      default:
        throw new Error("index is out of range: " + e);
    }
    return this;
  }
  getComponent(e) {
    switch (e) {
      case 0:
        return this.x;
      case 1:
        return this.y;
      default:
        throw new Error("index is out of range: " + e);
    }
  }
  clone() {
    return new this.constructor(this.x, this.y);
  }
  copy(e) {
    return this.x = e.x, this.y = e.y, this;
  }
  add(e) {
    return this.x += e.x, this.y += e.y, this;
  }
  addScalar(e) {
    return this.x += e, this.y += e, this;
  }
  addVectors(e, n) {
    return this.x = e.x + n.x, this.y = e.y + n.y, this;
  }
  addScaledVector(e, n) {
    return this.x += e.x * n, this.y += e.y * n, this;
  }
  sub(e) {
    return this.x -= e.x, this.y -= e.y, this;
  }
  subScalar(e) {
    return this.x -= e, this.y -= e, this;
  }
  subVectors(e, n) {
    return this.x = e.x - n.x, this.y = e.y - n.y, this;
  }
  multiply(e) {
    return this.x *= e.x, this.y *= e.y, this;
  }
  multiplyScalar(e) {
    return this.x *= e, this.y *= e, this;
  }
  divide(e) {
    return this.x /= e.x, this.y /= e.y, this;
  }
  divideScalar(e) {
    return this.multiplyScalar(1 / e);
  }
  applyMatrix3(e) {
    const n = this.x, i = this.y, r = e.elements;
    return this.x = r[0] * n + r[3] * i + r[6], this.y = r[1] * n + r[4] * i + r[7], this;
  }
  min(e) {
    return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this;
  }
  max(e) {
    return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this;
  }
  clamp(e, n) {
    return this.x = Math.max(e.x, Math.min(n.x, this.x)), this.y = Math.max(e.y, Math.min(n.y, this.y)), this;
  }
  clampScalar(e, n) {
    return this.x = Math.max(e, Math.min(n, this.x)), this.y = Math.max(e, Math.min(n, this.y)), this;
  }
  clampLength(e, n) {
    const i = this.length();
    return this.divideScalar(i || 1).multiplyScalar(Math.max(e, Math.min(n, i)));
  }
  floor() {
    return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
  }
  ceil() {
    return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
  }
  round() {
    return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
  }
  roundToZero() {
    return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this;
  }
  negate() {
    return this.x = -this.x, this.y = -this.y, this;
  }
  dot(e) {
    return this.x * e.x + this.y * e.y;
  }
  cross(e) {
    return this.x * e.y - this.y * e.x;
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y;
  }
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y);
  }
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  angle() {
    return Math.atan2(-this.y, -this.x) + Math.PI;
  }
  angleTo(e) {
    const n = Math.sqrt(this.lengthSq() * e.lengthSq());
    if (n === 0) return Math.PI / 2;
    const i = this.dot(e) / n;
    return Math.acos(bt(i, -1, 1));
  }
  distanceTo(e) {
    return Math.sqrt(this.distanceToSquared(e));
  }
  distanceToSquared(e) {
    const n = this.x - e.x, i = this.y - e.y;
    return n * n + i * i;
  }
  manhattanDistanceTo(e) {
    return Math.abs(this.x - e.x) + Math.abs(this.y - e.y);
  }
  setLength(e) {
    return this.normalize().multiplyScalar(e);
  }
  lerp(e, n) {
    return this.x += (e.x - this.x) * n, this.y += (e.y - this.y) * n, this;
  }
  lerpVectors(e, n, i) {
    return this.x = e.x + (n.x - e.x) * i, this.y = e.y + (n.y - e.y) * i, this;
  }
  equals(e) {
    return e.x === this.x && e.y === this.y;
  }
  fromArray(e, n = 0) {
    return this.x = e[n], this.y = e[n + 1], this;
  }
  toArray(e = [], n = 0) {
    return e[n] = this.x, e[n + 1] = this.y, e;
  }
  fromBufferAttribute(e, n) {
    return this.x = e.getX(n), this.y = e.getY(n), this;
  }
  rotateAround(e, n) {
    const i = Math.cos(n), r = Math.sin(n), s = this.x - e.x, a = this.y - e.y;
    return this.x = s * i - a * r + e.x, this.y = s * r + a * i + e.y, this;
  }
  random() {
    return this.x = Math.random(), this.y = Math.random(), this;
  }
  *[Symbol.iterator]() {
    yield this.x, yield this.y;
  }
}
class De {
  constructor(e, n, i, r, s, a, o, c, l) {
    De.prototype.isMatrix3 = !0, this.elements = [
      1,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      1
    ], e !== void 0 && this.set(e, n, i, r, s, a, o, c, l);
  }
  set(e, n, i, r, s, a, o, c, l) {
    const h = this.elements;
    return h[0] = e, h[1] = r, h[2] = o, h[3] = n, h[4] = s, h[5] = c, h[6] = i, h[7] = a, h[8] = l, this;
  }
  identity() {
    return this.set(
      1,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      1
    ), this;
  }
  copy(e) {
    const n = this.elements, i = e.elements;
    return n[0] = i[0], n[1] = i[1], n[2] = i[2], n[3] = i[3], n[4] = i[4], n[5] = i[5], n[6] = i[6], n[7] = i[7], n[8] = i[8], this;
  }
  extractBasis(e, n, i) {
    return e.setFromMatrix3Column(this, 0), n.setFromMatrix3Column(this, 1), i.setFromMatrix3Column(this, 2), this;
  }
  setFromMatrix4(e) {
    const n = e.elements;
    return this.set(
      n[0],
      n[4],
      n[8],
      n[1],
      n[5],
      n[9],
      n[2],
      n[6],
      n[10]
    ), this;
  }
  multiply(e) {
    return this.multiplyMatrices(this, e);
  }
  premultiply(e) {
    return this.multiplyMatrices(e, this);
  }
  multiplyMatrices(e, n) {
    const i = e.elements, r = n.elements, s = this.elements, a = i[0], o = i[3], c = i[6], l = i[1], h = i[4], d = i[7], f = i[2], u = i[5], g = i[8], _ = r[0], p = r[3], m = r[6], T = r[1], E = r[4], x = r[7], P = r[2], A = r[5], w = r[8];
    return s[0] = a * _ + o * T + c * P, s[3] = a * p + o * E + c * A, s[6] = a * m + o * x + c * w, s[1] = l * _ + h * T + d * P, s[4] = l * p + h * E + d * A, s[7] = l * m + h * x + d * w, s[2] = f * _ + u * T + g * P, s[5] = f * p + u * E + g * A, s[8] = f * m + u * x + g * w, this;
  }
  multiplyScalar(e) {
    const n = this.elements;
    return n[0] *= e, n[3] *= e, n[6] *= e, n[1] *= e, n[4] *= e, n[7] *= e, n[2] *= e, n[5] *= e, n[8] *= e, this;
  }
  determinant() {
    const e = this.elements, n = e[0], i = e[1], r = e[2], s = e[3], a = e[4], o = e[5], c = e[6], l = e[7], h = e[8];
    return n * a * h - n * o * l - i * s * h + i * o * c + r * s * l - r * a * c;
  }
  invert() {
    const e = this.elements, n = e[0], i = e[1], r = e[2], s = e[3], a = e[4], o = e[5], c = e[6], l = e[7], h = e[8], d = h * a - o * l, f = o * c - h * s, u = l * s - a * c, g = n * d + i * f + r * u;
    if (g === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
    const _ = 1 / g;
    return e[0] = d * _, e[1] = (r * l - h * i) * _, e[2] = (o * i - r * a) * _, e[3] = f * _, e[4] = (h * n - r * c) * _, e[5] = (r * s - o * n) * _, e[6] = u * _, e[7] = (i * c - l * n) * _, e[8] = (a * n - i * s) * _, this;
  }
  transpose() {
    let e;
    const n = this.elements;
    return e = n[1], n[1] = n[3], n[3] = e, e = n[2], n[2] = n[6], n[6] = e, e = n[5], n[5] = n[7], n[7] = e, this;
  }
  getNormalMatrix(e) {
    return this.setFromMatrix4(e).invert().transpose();
  }
  transposeIntoArray(e) {
    const n = this.elements;
    return e[0] = n[0], e[1] = n[3], e[2] = n[6], e[3] = n[1], e[4] = n[4], e[5] = n[7], e[6] = n[2], e[7] = n[5], e[8] = n[8], this;
  }
  setUvTransform(e, n, i, r, s, a, o) {
    const c = Math.cos(s), l = Math.sin(s);
    return this.set(
      i * c,
      i * l,
      -i * (c * a + l * o) + a + e,
      -r * l,
      r * c,
      -r * (-l * a + c * o) + o + n,
      0,
      0,
      1
    ), this;
  }
  //
  scale(e, n) {
    return this.premultiply(Jr.makeScale(e, n)), this;
  }
  rotate(e) {
    return this.premultiply(Jr.makeRotation(-e)), this;
  }
  translate(e, n) {
    return this.premultiply(Jr.makeTranslation(e, n)), this;
  }
  // for 2D Transforms
  makeTranslation(e, n) {
    return e.isVector2 ? this.set(
      1,
      0,
      e.x,
      0,
      1,
      e.y,
      0,
      0,
      1
    ) : this.set(
      1,
      0,
      e,
      0,
      1,
      n,
      0,
      0,
      1
    ), this;
  }
  makeRotation(e) {
    const n = Math.cos(e), i = Math.sin(e);
    return this.set(
      n,
      -i,
      0,
      i,
      n,
      0,
      0,
      0,
      1
    ), this;
  }
  makeScale(e, n) {
    return this.set(
      e,
      0,
      0,
      0,
      n,
      0,
      0,
      0,
      1
    ), this;
  }
  //
  equals(e) {
    const n = this.elements, i = e.elements;
    for (let r = 0; r < 9; r++)
      if (n[r] !== i[r]) return !1;
    return !0;
  }
  fromArray(e, n = 0) {
    for (let i = 0; i < 9; i++)
      this.elements[i] = e[i + n];
    return this;
  }
  toArray(e = [], n = 0) {
    const i = this.elements;
    return e[n] = i[0], e[n + 1] = i[1], e[n + 2] = i[2], e[n + 3] = i[3], e[n + 4] = i[4], e[n + 5] = i[5], e[n + 6] = i[6], e[n + 7] = i[7], e[n + 8] = i[8], e;
  }
  clone() {
    return new this.constructor().fromArray(this.elements);
  }
}
const Jr = /* @__PURE__ */ new De();
function Gc(t) {
  for (let e = t.length - 1; e >= 0; --e)
    if (t[e] >= 65535) return !0;
  return !1;
}
function Wi(t) {
  return document.createElementNS("http://www.w3.org/1999/xhtml", t);
}
function ef() {
  const t = Wi("canvas");
  return t.style.display = "block", t;
}
const ho = {};
function ki(t) {
  t in ho || (ho[t] = !0, console.warn(t));
}
function tf(t, e, n) {
  return new Promise(function(i, r) {
    function s() {
      switch (t.clientWaitSync(e, t.SYNC_FLUSH_COMMANDS_BIT, 0)) {
        case t.WAIT_FAILED:
          r();
          break;
        case t.TIMEOUT_EXPIRED:
          setTimeout(s, n);
          break;
        default:
          i();
      }
    }
    setTimeout(s, n);
  });
}
function nf(t) {
  const e = t.elements;
  e[2] = 0.5 * e[2] + 0.5 * e[3], e[6] = 0.5 * e[6] + 0.5 * e[7], e[10] = 0.5 * e[10] + 0.5 * e[11], e[14] = 0.5 * e[14] + 0.5 * e[15];
}
function rf(t) {
  const e = t.elements;
  e[11] === -1 ? (e[10] = -e[10] - 1, e[14] = -e[14]) : (e[10] = -e[10], e[14] = -e[14] + 1);
}
const Ge = {
  enabled: !0,
  workingColorSpace: wi,
  /**
   * Implementations of supported color spaces.
   *
   * Required:
   *	- primaries: chromaticity coordinates [ rx ry gx gy bx by ]
   *	- whitePoint: reference white [ x y ]
   *	- transfer: transfer function (pre-defined)
   *	- toXYZ: Matrix3 RGB to XYZ transform
   *	- fromXYZ: Matrix3 XYZ to RGB transform
   *	- luminanceCoefficients: RGB luminance coefficients
   *
   * Optional:
   *  - outputColorSpaceConfig: { drawingBufferColorSpace: ColorSpace }
   *  - workingColorSpaceConfig: { unpackColorSpace: ColorSpace }
   *
   * Reference:
   * - https://www.russellcottrell.com/photo/matrixCalculator.htm
   */
  spaces: {},
  convert: function(t, e, n) {
    return this.enabled === !1 || e === n || !e || !n || (this.spaces[e].transfer === je && (t.r = pn(t.r), t.g = pn(t.g), t.b = pn(t.b)), this.spaces[e].primaries !== this.spaces[n].primaries && (t.applyMatrix3(this.spaces[e].toXYZ), t.applyMatrix3(this.spaces[n].fromXYZ)), this.spaces[n].transfer === je && (t.r = Mi(t.r), t.g = Mi(t.g), t.b = Mi(t.b))), t;
  },
  fromWorkingColorSpace: function(t, e) {
    return this.convert(t, this.workingColorSpace, e);
  },
  toWorkingColorSpace: function(t, e) {
    return this.convert(t, e, this.workingColorSpace);
  },
  getPrimaries: function(t) {
    return this.spaces[t].primaries;
  },
  getTransfer: function(t) {
    return t === An ? kr : this.spaces[t].transfer;
  },
  getLuminanceCoefficients: function(t, e = this.workingColorSpace) {
    return t.fromArray(this.spaces[e].luminanceCoefficients);
  },
  define: function(t) {
    Object.assign(this.spaces, t);
  },
  // Internal APIs
  _getMatrix: function(t, e, n) {
    return t.copy(this.spaces[e].toXYZ).multiply(this.spaces[n].fromXYZ);
  },
  _getDrawingBufferColorSpace: function(t) {
    return this.spaces[t].outputColorSpaceConfig.drawingBufferColorSpace;
  },
  _getUnpackColorSpace: function(t = this.workingColorSpace) {
    return this.spaces[t].workingColorSpaceConfig.unpackColorSpace;
  }
};
function pn(t) {
  return t < 0.04045 ? t * 0.0773993808 : Math.pow(t * 0.9478672986 + 0.0521327014, 2.4);
}
function Mi(t) {
  return t < 31308e-7 ? t * 12.92 : 1.055 * Math.pow(t, 0.41666) - 0.055;
}
const fo = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06], uo = [0.2126, 0.7152, 0.0722], po = [0.3127, 0.329], mo = /* @__PURE__ */ new De().set(
  0.4123908,
  0.3575843,
  0.1804808,
  0.212639,
  0.7151687,
  0.0721923,
  0.0193308,
  0.1191948,
  0.9505322
), go = /* @__PURE__ */ new De().set(
  3.2409699,
  -1.5373832,
  -0.4986108,
  -0.9692436,
  1.8759675,
  0.0415551,
  0.0556301,
  -0.203977,
  1.0569715
);
Ge.define({
  [wi]: {
    primaries: fo,
    whitePoint: po,
    transfer: kr,
    toXYZ: mo,
    fromXYZ: go,
    luminanceCoefficients: uo,
    workingColorSpaceConfig: { unpackColorSpace: zt },
    outputColorSpaceConfig: { drawingBufferColorSpace: zt }
  },
  [zt]: {
    primaries: fo,
    whitePoint: po,
    transfer: je,
    toXYZ: mo,
    fromXYZ: go,
    luminanceCoefficients: uo,
    outputColorSpaceConfig: { drawingBufferColorSpace: zt }
  }
});
let Jn;
class sf {
  static getDataURL(e) {
    if (/^data:/i.test(e.src) || typeof HTMLCanvasElement > "u")
      return e.src;
    let n;
    if (e instanceof HTMLCanvasElement)
      n = e;
    else {
      Jn === void 0 && (Jn = Wi("canvas")), Jn.width = e.width, Jn.height = e.height;
      const i = Jn.getContext("2d");
      e instanceof ImageData ? i.putImageData(e, 0, 0) : i.drawImage(e, 0, 0, e.width, e.height), n = Jn;
    }
    return n.width > 2048 || n.height > 2048 ? (console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons", e), n.toDataURL("image/jpeg", 0.6)) : n.toDataURL("image/png");
  }
  static sRGBToLinear(e) {
    if (typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap) {
      const n = Wi("canvas");
      n.width = e.width, n.height = e.height;
      const i = n.getContext("2d");
      i.drawImage(e, 0, 0, e.width, e.height);
      const r = i.getImageData(0, 0, e.width, e.height), s = r.data;
      for (let a = 0; a < s.length; a++)
        s[a] = pn(s[a] / 255) * 255;
      return i.putImageData(r, 0, 0), n;
    } else if (e.data) {
      const n = e.data.slice(0);
      for (let i = 0; i < n.length; i++)
        n instanceof Uint8Array || n instanceof Uint8ClampedArray ? n[i] = Math.floor(pn(n[i] / 255) * 255) : n[i] = pn(n[i]);
      return {
        data: n,
        width: e.width,
        height: e.height
      };
    } else
      return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), e;
  }
}
let af = 0;
class Wc {
  constructor(e = null) {
    this.isSource = !0, Object.defineProperty(this, "id", { value: af++ }), this.uuid = $i(), this.data = e, this.dataReady = !0, this.version = 0;
  }
  set needsUpdate(e) {
    e === !0 && this.version++;
  }
  toJSON(e) {
    const n = e === void 0 || typeof e == "string";
    if (!n && e.images[this.uuid] !== void 0)
      return e.images[this.uuid];
    const i = {
      uuid: this.uuid,
      url: ""
    }, r = this.data;
    if (r !== null) {
      let s;
      if (Array.isArray(r)) {
        s = [];
        for (let a = 0, o = r.length; a < o; a++)
          r[a].isDataTexture ? s.push(Qr(r[a].image)) : s.push(Qr(r[a]));
      } else
        s = Qr(r);
      i.url = s;
    }
    return n || (e.images[this.uuid] = i), i;
  }
}
function Qr(t) {
  return typeof HTMLImageElement < "u" && t instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && t instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && t instanceof ImageBitmap ? sf.getDataURL(t) : t.data ? {
    data: Array.from(t.data),
    width: t.width,
    height: t.height,
    type: t.data.constructor.name
  } : (console.warn("THREE.Texture: Unable to serialize Texture."), {});
}
let of = 0;
class St extends $n {
  constructor(e = St.DEFAULT_IMAGE, n = St.DEFAULT_MAPPING, i = Gn, r = Gn, s = Qt, a = Wn, o = $t, c = mn, l = St.DEFAULT_ANISOTROPY, h = An) {
    super(), this.isTexture = !0, Object.defineProperty(this, "id", { value: of++ }), this.uuid = $i(), this.name = "", this.source = new Wc(e), this.mipmaps = [], this.mapping = n, this.channel = 0, this.wrapS = i, this.wrapT = r, this.magFilter = s, this.minFilter = a, this.anisotropy = l, this.format = o, this.internalFormat = null, this.type = c, this.offset = new we(0, 0), this.repeat = new we(1, 1), this.center = new we(0, 0), this.rotation = 0, this.matrixAutoUpdate = !0, this.matrix = new De(), this.generateMipmaps = !0, this.premultiplyAlpha = !1, this.flipY = !0, this.unpackAlignment = 4, this.colorSpace = h, this.userData = {}, this.version = 0, this.onUpdate = null, this.isRenderTargetTexture = !1, this.pmremVersion = 0;
  }
  get image() {
    return this.source.data;
  }
  set image(e = null) {
    this.source.data = e;
  }
  updateMatrix() {
    this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(e) {
    return this.name = e.name, this.source = e.source, this.mipmaps = e.mipmaps.slice(0), this.mapping = e.mapping, this.channel = e.channel, this.wrapS = e.wrapS, this.wrapT = e.wrapT, this.magFilter = e.magFilter, this.minFilter = e.minFilter, this.anisotropy = e.anisotropy, this.format = e.format, this.internalFormat = e.internalFormat, this.type = e.type, this.offset.copy(e.offset), this.repeat.copy(e.repeat), this.center.copy(e.center), this.rotation = e.rotation, this.matrixAutoUpdate = e.matrixAutoUpdate, this.matrix.copy(e.matrix), this.generateMipmaps = e.generateMipmaps, this.premultiplyAlpha = e.premultiplyAlpha, this.flipY = e.flipY, this.unpackAlignment = e.unpackAlignment, this.colorSpace = e.colorSpace, this.userData = JSON.parse(JSON.stringify(e.userData)), this.needsUpdate = !0, this;
  }
  toJSON(e) {
    const n = e === void 0 || typeof e == "string";
    if (!n && e.textures[this.uuid] !== void 0)
      return e.textures[this.uuid];
    const i = {
      metadata: {
        version: 4.6,
        type: "Texture",
        generator: "Texture.toJSON"
      },
      uuid: this.uuid,
      name: this.name,
      image: this.source.toJSON(e).uuid,
      mapping: this.mapping,
      channel: this.channel,
      repeat: [this.repeat.x, this.repeat.y],
      offset: [this.offset.x, this.offset.y],
      center: [this.center.x, this.center.y],
      rotation: this.rotation,
      wrap: [this.wrapS, this.wrapT],
      format: this.format,
      internalFormat: this.internalFormat,
      type: this.type,
      colorSpace: this.colorSpace,
      minFilter: this.minFilter,
      magFilter: this.magFilter,
      anisotropy: this.anisotropy,
      flipY: this.flipY,
      generateMipmaps: this.generateMipmaps,
      premultiplyAlpha: this.premultiplyAlpha,
      unpackAlignment: this.unpackAlignment
    };
    return Object.keys(this.userData).length > 0 && (i.userData = this.userData), n || (e.textures[this.uuid] = i), i;
  }
  dispose() {
    this.dispatchEvent({ type: "dispose" });
  }
  transformUv(e) {
    if (this.mapping !== Lc) return e;
    if (e.applyMatrix3(this.matrix), e.x < 0 || e.x > 1)
      switch (this.wrapS) {
        case Bs:
          e.x = e.x - Math.floor(e.x);
          break;
        case Gn:
          e.x = e.x < 0 ? 0 : 1;
          break;
        case Hs:
          Math.abs(Math.floor(e.x) % 2) === 1 ? e.x = Math.ceil(e.x) - e.x : e.x = e.x - Math.floor(e.x);
          break;
      }
    if (e.y < 0 || e.y > 1)
      switch (this.wrapT) {
        case Bs:
          e.y = e.y - Math.floor(e.y);
          break;
        case Gn:
          e.y = e.y < 0 ? 0 : 1;
          break;
        case Hs:
          Math.abs(Math.floor(e.y) % 2) === 1 ? e.y = Math.ceil(e.y) - e.y : e.y = e.y - Math.floor(e.y);
          break;
      }
    return this.flipY && (e.y = 1 - e.y), e;
  }
  set needsUpdate(e) {
    e === !0 && (this.version++, this.source.needsUpdate = !0);
  }
  set needsPMREMUpdate(e) {
    e === !0 && this.pmremVersion++;
  }
}
St.DEFAULT_IMAGE = null;
St.DEFAULT_MAPPING = Lc;
St.DEFAULT_ANISOTROPY = 1;
class st {
  constructor(e = 0, n = 0, i = 0, r = 1) {
    st.prototype.isVector4 = !0, this.x = e, this.y = n, this.z = i, this.w = r;
  }
  get width() {
    return this.z;
  }
  set width(e) {
    this.z = e;
  }
  get height() {
    return this.w;
  }
  set height(e) {
    this.w = e;
  }
  set(e, n, i, r) {
    return this.x = e, this.y = n, this.z = i, this.w = r, this;
  }
  setScalar(e) {
    return this.x = e, this.y = e, this.z = e, this.w = e, this;
  }
  setX(e) {
    return this.x = e, this;
  }
  setY(e) {
    return this.y = e, this;
  }
  setZ(e) {
    return this.z = e, this;
  }
  setW(e) {
    return this.w = e, this;
  }
  setComponent(e, n) {
    switch (e) {
      case 0:
        this.x = n;
        break;
      case 1:
        this.y = n;
        break;
      case 2:
        this.z = n;
        break;
      case 3:
        this.w = n;
        break;
      default:
        throw new Error("index is out of range: " + e);
    }
    return this;
  }
  getComponent(e) {
    switch (e) {
      case 0:
        return this.x;
      case 1:
        return this.y;
      case 2:
        return this.z;
      case 3:
        return this.w;
      default:
        throw new Error("index is out of range: " + e);
    }
  }
  clone() {
    return new this.constructor(this.x, this.y, this.z, this.w);
  }
  copy(e) {
    return this.x = e.x, this.y = e.y, this.z = e.z, this.w = e.w !== void 0 ? e.w : 1, this;
  }
  add(e) {
    return this.x += e.x, this.y += e.y, this.z += e.z, this.w += e.w, this;
  }
  addScalar(e) {
    return this.x += e, this.y += e, this.z += e, this.w += e, this;
  }
  addVectors(e, n) {
    return this.x = e.x + n.x, this.y = e.y + n.y, this.z = e.z + n.z, this.w = e.w + n.w, this;
  }
  addScaledVector(e, n) {
    return this.x += e.x * n, this.y += e.y * n, this.z += e.z * n, this.w += e.w * n, this;
  }
  sub(e) {
    return this.x -= e.x, this.y -= e.y, this.z -= e.z, this.w -= e.w, this;
  }
  subScalar(e) {
    return this.x -= e, this.y -= e, this.z -= e, this.w -= e, this;
  }
  subVectors(e, n) {
    return this.x = e.x - n.x, this.y = e.y - n.y, this.z = e.z - n.z, this.w = e.w - n.w, this;
  }
  multiply(e) {
    return this.x *= e.x, this.y *= e.y, this.z *= e.z, this.w *= e.w, this;
  }
  multiplyScalar(e) {
    return this.x *= e, this.y *= e, this.z *= e, this.w *= e, this;
  }
  applyMatrix4(e) {
    const n = this.x, i = this.y, r = this.z, s = this.w, a = e.elements;
    return this.x = a[0] * n + a[4] * i + a[8] * r + a[12] * s, this.y = a[1] * n + a[5] * i + a[9] * r + a[13] * s, this.z = a[2] * n + a[6] * i + a[10] * r + a[14] * s, this.w = a[3] * n + a[7] * i + a[11] * r + a[15] * s, this;
  }
  divide(e) {
    return this.x /= e.x, this.y /= e.y, this.z /= e.z, this.w /= e.w, this;
  }
  divideScalar(e) {
    return this.multiplyScalar(1 / e);
  }
  setAxisAngleFromQuaternion(e) {
    this.w = 2 * Math.acos(e.w);
    const n = Math.sqrt(1 - e.w * e.w);
    return n < 1e-4 ? (this.x = 1, this.y = 0, this.z = 0) : (this.x = e.x / n, this.y = e.y / n, this.z = e.z / n), this;
  }
  setAxisAngleFromRotationMatrix(e) {
    let n, i, r, s;
    const c = e.elements, l = c[0], h = c[4], d = c[8], f = c[1], u = c[5], g = c[9], _ = c[2], p = c[6], m = c[10];
    if (Math.abs(h - f) < 0.01 && Math.abs(d - _) < 0.01 && Math.abs(g - p) < 0.01) {
      if (Math.abs(h + f) < 0.1 && Math.abs(d + _) < 0.1 && Math.abs(g + p) < 0.1 && Math.abs(l + u + m - 3) < 0.1)
        return this.set(1, 0, 0, 0), this;
      n = Math.PI;
      const E = (l + 1) / 2, x = (u + 1) / 2, P = (m + 1) / 2, A = (h + f) / 4, w = (d + _) / 4, C = (g + p) / 4;
      return E > x && E > P ? E < 0.01 ? (i = 0, r = 0.707106781, s = 0.707106781) : (i = Math.sqrt(E), r = A / i, s = w / i) : x > P ? x < 0.01 ? (i = 0.707106781, r = 0, s = 0.707106781) : (r = Math.sqrt(x), i = A / r, s = C / r) : P < 0.01 ? (i = 0.707106781, r = 0.707106781, s = 0) : (s = Math.sqrt(P), i = w / s, r = C / s), this.set(i, r, s, n), this;
    }
    let T = Math.sqrt((p - g) * (p - g) + (d - _) * (d - _) + (f - h) * (f - h));
    return Math.abs(T) < 1e-3 && (T = 1), this.x = (p - g) / T, this.y = (d - _) / T, this.z = (f - h) / T, this.w = Math.acos((l + u + m - 1) / 2), this;
  }
  setFromMatrixPosition(e) {
    const n = e.elements;
    return this.x = n[12], this.y = n[13], this.z = n[14], this.w = n[15], this;
  }
  min(e) {
    return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this.z = Math.min(this.z, e.z), this.w = Math.min(this.w, e.w), this;
  }
  max(e) {
    return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this.z = Math.max(this.z, e.z), this.w = Math.max(this.w, e.w), this;
  }
  clamp(e, n) {
    return this.x = Math.max(e.x, Math.min(n.x, this.x)), this.y = Math.max(e.y, Math.min(n.y, this.y)), this.z = Math.max(e.z, Math.min(n.z, this.z)), this.w = Math.max(e.w, Math.min(n.w, this.w)), this;
  }
  clampScalar(e, n) {
    return this.x = Math.max(e, Math.min(n, this.x)), this.y = Math.max(e, Math.min(n, this.y)), this.z = Math.max(e, Math.min(n, this.z)), this.w = Math.max(e, Math.min(n, this.w)), this;
  }
  clampLength(e, n) {
    const i = this.length();
    return this.divideScalar(i || 1).multiplyScalar(Math.max(e, Math.min(n, i)));
  }
  floor() {
    return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this.w = Math.floor(this.w), this;
  }
  ceil() {
    return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this.w = Math.ceil(this.w), this;
  }
  round() {
    return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this.w = Math.round(this.w), this;
  }
  roundToZero() {
    return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this.w = Math.trunc(this.w), this;
  }
  negate() {
    return this.x = -this.x, this.y = -this.y, this.z = -this.z, this.w = -this.w, this;
  }
  dot(e) {
    return this.x * e.x + this.y * e.y + this.z * e.z + this.w * e.w;
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
  }
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
  }
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
  }
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  setLength(e) {
    return this.normalize().multiplyScalar(e);
  }
  lerp(e, n) {
    return this.x += (e.x - this.x) * n, this.y += (e.y - this.y) * n, this.z += (e.z - this.z) * n, this.w += (e.w - this.w) * n, this;
  }
  lerpVectors(e, n, i) {
    return this.x = e.x + (n.x - e.x) * i, this.y = e.y + (n.y - e.y) * i, this.z = e.z + (n.z - e.z) * i, this.w = e.w + (n.w - e.w) * i, this;
  }
  equals(e) {
    return e.x === this.x && e.y === this.y && e.z === this.z && e.w === this.w;
  }
  fromArray(e, n = 0) {
    return this.x = e[n], this.y = e[n + 1], this.z = e[n + 2], this.w = e[n + 3], this;
  }
  toArray(e = [], n = 0) {
    return e[n] = this.x, e[n + 1] = this.y, e[n + 2] = this.z, e[n + 3] = this.w, e;
  }
  fromBufferAttribute(e, n) {
    return this.x = e.getX(n), this.y = e.getY(n), this.z = e.getZ(n), this.w = e.getW(n), this;
  }
  random() {
    return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this.w = Math.random(), this;
  }
  *[Symbol.iterator]() {
    yield this.x, yield this.y, yield this.z, yield this.w;
  }
}
class cf extends $n {
  constructor(e = 1, n = 1, i = {}) {
    super(), this.isRenderTarget = !0, this.width = e, this.height = n, this.depth = 1, this.scissor = new st(0, 0, e, n), this.scissorTest = !1, this.viewport = new st(0, 0, e, n);
    const r = { width: e, height: n, depth: 1 };
    i = Object.assign({
      generateMipmaps: !1,
      internalFormat: null,
      minFilter: Qt,
      depthBuffer: !0,
      stencilBuffer: !1,
      resolveDepthBuffer: !0,
      resolveStencilBuffer: !0,
      depthTexture: null,
      samples: 0,
      count: 1
    }, i);
    const s = new St(r, i.mapping, i.wrapS, i.wrapT, i.magFilter, i.minFilter, i.format, i.type, i.anisotropy, i.colorSpace);
    s.flipY = !1, s.generateMipmaps = i.generateMipmaps, s.internalFormat = i.internalFormat, this.textures = [];
    const a = i.count;
    for (let o = 0; o < a; o++)
      this.textures[o] = s.clone(), this.textures[o].isRenderTargetTexture = !0;
    this.depthBuffer = i.depthBuffer, this.stencilBuffer = i.stencilBuffer, this.resolveDepthBuffer = i.resolveDepthBuffer, this.resolveStencilBuffer = i.resolveStencilBuffer, this.depthTexture = i.depthTexture, this.samples = i.samples;
  }
  get texture() {
    return this.textures[0];
  }
  set texture(e) {
    this.textures[0] = e;
  }
  setSize(e, n, i = 1) {
    if (this.width !== e || this.height !== n || this.depth !== i) {
      this.width = e, this.height = n, this.depth = i;
      for (let r = 0, s = this.textures.length; r < s; r++)
        this.textures[r].image.width = e, this.textures[r].image.height = n, this.textures[r].image.depth = i;
      this.dispose();
    }
    this.viewport.set(0, 0, e, n), this.scissor.set(0, 0, e, n);
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(e) {
    this.width = e.width, this.height = e.height, this.depth = e.depth, this.scissor.copy(e.scissor), this.scissorTest = e.scissorTest, this.viewport.copy(e.viewport), this.textures.length = 0;
    for (let i = 0, r = e.textures.length; i < r; i++)
      this.textures[i] = e.textures[i].clone(), this.textures[i].isRenderTargetTexture = !0;
    const n = Object.assign({}, e.texture.image);
    return this.texture.source = new Wc(n), this.depthBuffer = e.depthBuffer, this.stencilBuffer = e.stencilBuffer, this.resolveDepthBuffer = e.resolveDepthBuffer, this.resolveStencilBuffer = e.resolveStencilBuffer, e.depthTexture !== null && (this.depthTexture = e.depthTexture.clone()), this.samples = e.samples, this;
  }
  dispose() {
    this.dispatchEvent({ type: "dispose" });
  }
}
class qn extends cf {
  constructor(e = 1, n = 1, i = {}) {
    super(e, n, i), this.isWebGLRenderTarget = !0;
  }
}
class Xc extends St {
  constructor(e = null, n = 1, i = 1, r = 1) {
    super(null), this.isDataArrayTexture = !0, this.image = { data: e, width: n, height: i, depth: r }, this.magFilter = Ut, this.minFilter = Ut, this.wrapR = Gn, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1, this.layerUpdates = /* @__PURE__ */ new Set();
  }
  addLayerUpdate(e) {
    this.layerUpdates.add(e);
  }
  clearLayerUpdates() {
    this.layerUpdates.clear();
  }
}
class lf extends St {
  constructor(e = null, n = 1, i = 1, r = 1) {
    super(null), this.isData3DTexture = !0, this.image = { data: e, width: n, height: i, depth: r }, this.magFilter = Ut, this.minFilter = Ut, this.wrapR = Gn, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1;
  }
}
class Dn {
  constructor(e = 0, n = 0, i = 0, r = 1) {
    this.isQuaternion = !0, this._x = e, this._y = n, this._z = i, this._w = r;
  }
  static slerpFlat(e, n, i, r, s, a, o) {
    let c = i[r + 0], l = i[r + 1], h = i[r + 2], d = i[r + 3];
    const f = s[a + 0], u = s[a + 1], g = s[a + 2], _ = s[a + 3];
    if (o === 0) {
      e[n + 0] = c, e[n + 1] = l, e[n + 2] = h, e[n + 3] = d;
      return;
    }
    if (o === 1) {
      e[n + 0] = f, e[n + 1] = u, e[n + 2] = g, e[n + 3] = _;
      return;
    }
    if (d !== _ || c !== f || l !== u || h !== g) {
      let p = 1 - o;
      const m = c * f + l * u + h * g + d * _, T = m >= 0 ? 1 : -1, E = 1 - m * m;
      if (E > Number.EPSILON) {
        const P = Math.sqrt(E), A = Math.atan2(P, m * T);
        p = Math.sin(p * A) / P, o = Math.sin(o * A) / P;
      }
      const x = o * T;
      if (c = c * p + f * x, l = l * p + u * x, h = h * p + g * x, d = d * p + _ * x, p === 1 - o) {
        const P = 1 / Math.sqrt(c * c + l * l + h * h + d * d);
        c *= P, l *= P, h *= P, d *= P;
      }
    }
    e[n] = c, e[n + 1] = l, e[n + 2] = h, e[n + 3] = d;
  }
  static multiplyQuaternionsFlat(e, n, i, r, s, a) {
    const o = i[r], c = i[r + 1], l = i[r + 2], h = i[r + 3], d = s[a], f = s[a + 1], u = s[a + 2], g = s[a + 3];
    return e[n] = o * g + h * d + c * u - l * f, e[n + 1] = c * g + h * f + l * d - o * u, e[n + 2] = l * g + h * u + o * f - c * d, e[n + 3] = h * g - o * d - c * f - l * u, e;
  }
  get x() {
    return this._x;
  }
  set x(e) {
    this._x = e, this._onChangeCallback();
  }
  get y() {
    return this._y;
  }
  set y(e) {
    this._y = e, this._onChangeCallback();
  }
  get z() {
    return this._z;
  }
  set z(e) {
    this._z = e, this._onChangeCallback();
  }
  get w() {
    return this._w;
  }
  set w(e) {
    this._w = e, this._onChangeCallback();
  }
  set(e, n, i, r) {
    return this._x = e, this._y = n, this._z = i, this._w = r, this._onChangeCallback(), this;
  }
  clone() {
    return new this.constructor(this._x, this._y, this._z, this._w);
  }
  copy(e) {
    return this._x = e.x, this._y = e.y, this._z = e.z, this._w = e.w, this._onChangeCallback(), this;
  }
  setFromEuler(e, n = !0) {
    const i = e._x, r = e._y, s = e._z, a = e._order, o = Math.cos, c = Math.sin, l = o(i / 2), h = o(r / 2), d = o(s / 2), f = c(i / 2), u = c(r / 2), g = c(s / 2);
    switch (a) {
      case "XYZ":
        this._x = f * h * d + l * u * g, this._y = l * u * d - f * h * g, this._z = l * h * g + f * u * d, this._w = l * h * d - f * u * g;
        break;
      case "YXZ":
        this._x = f * h * d + l * u * g, this._y = l * u * d - f * h * g, this._z = l * h * g - f * u * d, this._w = l * h * d + f * u * g;
        break;
      case "ZXY":
        this._x = f * h * d - l * u * g, this._y = l * u * d + f * h * g, this._z = l * h * g + f * u * d, this._w = l * h * d - f * u * g;
        break;
      case "ZYX":
        this._x = f * h * d - l * u * g, this._y = l * u * d + f * h * g, this._z = l * h * g - f * u * d, this._w = l * h * d + f * u * g;
        break;
      case "YZX":
        this._x = f * h * d + l * u * g, this._y = l * u * d + f * h * g, this._z = l * h * g - f * u * d, this._w = l * h * d - f * u * g;
        break;
      case "XZY":
        this._x = f * h * d - l * u * g, this._y = l * u * d - f * h * g, this._z = l * h * g + f * u * d, this._w = l * h * d + f * u * g;
        break;
      default:
        console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: " + a);
    }
    return n === !0 && this._onChangeCallback(), this;
  }
  setFromAxisAngle(e, n) {
    const i = n / 2, r = Math.sin(i);
    return this._x = e.x * r, this._y = e.y * r, this._z = e.z * r, this._w = Math.cos(i), this._onChangeCallback(), this;
  }
  setFromRotationMatrix(e) {
    const n = e.elements, i = n[0], r = n[4], s = n[8], a = n[1], o = n[5], c = n[9], l = n[2], h = n[6], d = n[10], f = i + o + d;
    if (f > 0) {
      const u = 0.5 / Math.sqrt(f + 1);
      this._w = 0.25 / u, this._x = (h - c) * u, this._y = (s - l) * u, this._z = (a - r) * u;
    } else if (i > o && i > d) {
      const u = 2 * Math.sqrt(1 + i - o - d);
      this._w = (h - c) / u, this._x = 0.25 * u, this._y = (r + a) / u, this._z = (s + l) / u;
    } else if (o > d) {
      const u = 2 * Math.sqrt(1 + o - i - d);
      this._w = (s - l) / u, this._x = (r + a) / u, this._y = 0.25 * u, this._z = (c + h) / u;
    } else {
      const u = 2 * Math.sqrt(1 + d - i - o);
      this._w = (a - r) / u, this._x = (s + l) / u, this._y = (c + h) / u, this._z = 0.25 * u;
    }
    return this._onChangeCallback(), this;
  }
  setFromUnitVectors(e, n) {
    let i = e.dot(n) + 1;
    return i < Number.EPSILON ? (i = 0, Math.abs(e.x) > Math.abs(e.z) ? (this._x = -e.y, this._y = e.x, this._z = 0, this._w = i) : (this._x = 0, this._y = -e.z, this._z = e.y, this._w = i)) : (this._x = e.y * n.z - e.z * n.y, this._y = e.z * n.x - e.x * n.z, this._z = e.x * n.y - e.y * n.x, this._w = i), this.normalize();
  }
  angleTo(e) {
    return 2 * Math.acos(Math.abs(bt(this.dot(e), -1, 1)));
  }
  rotateTowards(e, n) {
    const i = this.angleTo(e);
    if (i === 0) return this;
    const r = Math.min(1, n / i);
    return this.slerp(e, r), this;
  }
  identity() {
    return this.set(0, 0, 0, 1);
  }
  invert() {
    return this.conjugate();
  }
  conjugate() {
    return this._x *= -1, this._y *= -1, this._z *= -1, this._onChangeCallback(), this;
  }
  dot(e) {
    return this._x * e._x + this._y * e._y + this._z * e._z + this._w * e._w;
  }
  lengthSq() {
    return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
  }
  length() {
    return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
  }
  normalize() {
    let e = this.length();
    return e === 0 ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (e = 1 / e, this._x = this._x * e, this._y = this._y * e, this._z = this._z * e, this._w = this._w * e), this._onChangeCallback(), this;
  }
  multiply(e) {
    return this.multiplyQuaternions(this, e);
  }
  premultiply(e) {
    return this.multiplyQuaternions(e, this);
  }
  multiplyQuaternions(e, n) {
    const i = e._x, r = e._y, s = e._z, a = e._w, o = n._x, c = n._y, l = n._z, h = n._w;
    return this._x = i * h + a * o + r * l - s * c, this._y = r * h + a * c + s * o - i * l, this._z = s * h + a * l + i * c - r * o, this._w = a * h - i * o - r * c - s * l, this._onChangeCallback(), this;
  }
  slerp(e, n) {
    if (n === 0) return this;
    if (n === 1) return this.copy(e);
    const i = this._x, r = this._y, s = this._z, a = this._w;
    let o = a * e._w + i * e._x + r * e._y + s * e._z;
    if (o < 0 ? (this._w = -e._w, this._x = -e._x, this._y = -e._y, this._z = -e._z, o = -o) : this.copy(e), o >= 1)
      return this._w = a, this._x = i, this._y = r, this._z = s, this;
    const c = 1 - o * o;
    if (c <= Number.EPSILON) {
      const u = 1 - n;
      return this._w = u * a + n * this._w, this._x = u * i + n * this._x, this._y = u * r + n * this._y, this._z = u * s + n * this._z, this.normalize(), this;
    }
    const l = Math.sqrt(c), h = Math.atan2(l, o), d = Math.sin((1 - n) * h) / l, f = Math.sin(n * h) / l;
    return this._w = a * d + this._w * f, this._x = i * d + this._x * f, this._y = r * d + this._y * f, this._z = s * d + this._z * f, this._onChangeCallback(), this;
  }
  slerpQuaternions(e, n, i) {
    return this.copy(e).slerp(n, i);
  }
  random() {
    const e = 2 * Math.PI * Math.random(), n = 2 * Math.PI * Math.random(), i = Math.random(), r = Math.sqrt(1 - i), s = Math.sqrt(i);
    return this.set(
      r * Math.sin(e),
      r * Math.cos(e),
      s * Math.sin(n),
      s * Math.cos(n)
    );
  }
  equals(e) {
    return e._x === this._x && e._y === this._y && e._z === this._z && e._w === this._w;
  }
  fromArray(e, n = 0) {
    return this._x = e[n], this._y = e[n + 1], this._z = e[n + 2], this._w = e[n + 3], this._onChangeCallback(), this;
  }
  toArray(e = [], n = 0) {
    return e[n] = this._x, e[n + 1] = this._y, e[n + 2] = this._z, e[n + 3] = this._w, e;
  }
  fromBufferAttribute(e, n) {
    return this._x = e.getX(n), this._y = e.getY(n), this._z = e.getZ(n), this._w = e.getW(n), this._onChangeCallback(), this;
  }
  toJSON() {
    return this.toArray();
  }
  _onChange(e) {
    return this._onChangeCallback = e, this;
  }
  _onChangeCallback() {
  }
  *[Symbol.iterator]() {
    yield this._x, yield this._y, yield this._z, yield this._w;
  }
}
class N {
  constructor(e = 0, n = 0, i = 0) {
    N.prototype.isVector3 = !0, this.x = e, this.y = n, this.z = i;
  }
  set(e, n, i) {
    return i === void 0 && (i = this.z), this.x = e, this.y = n, this.z = i, this;
  }
  setScalar(e) {
    return this.x = e, this.y = e, this.z = e, this;
  }
  setX(e) {
    return this.x = e, this;
  }
  setY(e) {
    return this.y = e, this;
  }
  setZ(e) {
    return this.z = e, this;
  }
  setComponent(e, n) {
    switch (e) {
      case 0:
        this.x = n;
        break;
      case 1:
        this.y = n;
        break;
      case 2:
        this.z = n;
        break;
      default:
        throw new Error("index is out of range: " + e);
    }
    return this;
  }
  getComponent(e) {
    switch (e) {
      case 0:
        return this.x;
      case 1:
        return this.y;
      case 2:
        return this.z;
      default:
        throw new Error("index is out of range: " + e);
    }
  }
  clone() {
    return new this.constructor(this.x, this.y, this.z);
  }
  copy(e) {
    return this.x = e.x, this.y = e.y, this.z = e.z, this;
  }
  add(e) {
    return this.x += e.x, this.y += e.y, this.z += e.z, this;
  }
  addScalar(e) {
    return this.x += e, this.y += e, this.z += e, this;
  }
  addVectors(e, n) {
    return this.x = e.x + n.x, this.y = e.y + n.y, this.z = e.z + n.z, this;
  }
  addScaledVector(e, n) {
    return this.x += e.x * n, this.y += e.y * n, this.z += e.z * n, this;
  }
  sub(e) {
    return this.x -= e.x, this.y -= e.y, this.z -= e.z, this;
  }
  subScalar(e) {
    return this.x -= e, this.y -= e, this.z -= e, this;
  }
  subVectors(e, n) {
    return this.x = e.x - n.x, this.y = e.y - n.y, this.z = e.z - n.z, this;
  }
  multiply(e) {
    return this.x *= e.x, this.y *= e.y, this.z *= e.z, this;
  }
  multiplyScalar(e) {
    return this.x *= e, this.y *= e, this.z *= e, this;
  }
  multiplyVectors(e, n) {
    return this.x = e.x * n.x, this.y = e.y * n.y, this.z = e.z * n.z, this;
  }
  applyEuler(e) {
    return this.applyQuaternion(_o.setFromEuler(e));
  }
  applyAxisAngle(e, n) {
    return this.applyQuaternion(_o.setFromAxisAngle(e, n));
  }
  applyMatrix3(e) {
    const n = this.x, i = this.y, r = this.z, s = e.elements;
    return this.x = s[0] * n + s[3] * i + s[6] * r, this.y = s[1] * n + s[4] * i + s[7] * r, this.z = s[2] * n + s[5] * i + s[8] * r, this;
  }
  applyNormalMatrix(e) {
    return this.applyMatrix3(e).normalize();
  }
  applyMatrix4(e) {
    const n = this.x, i = this.y, r = this.z, s = e.elements, a = 1 / (s[3] * n + s[7] * i + s[11] * r + s[15]);
    return this.x = (s[0] * n + s[4] * i + s[8] * r + s[12]) * a, this.y = (s[1] * n + s[5] * i + s[9] * r + s[13]) * a, this.z = (s[2] * n + s[6] * i + s[10] * r + s[14]) * a, this;
  }
  applyQuaternion(e) {
    const n = this.x, i = this.y, r = this.z, s = e.x, a = e.y, o = e.z, c = e.w, l = 2 * (a * r - o * i), h = 2 * (o * n - s * r), d = 2 * (s * i - a * n);
    return this.x = n + c * l + a * d - o * h, this.y = i + c * h + o * l - s * d, this.z = r + c * d + s * h - a * l, this;
  }
  project(e) {
    return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix);
  }
  unproject(e) {
    return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld);
  }
  transformDirection(e) {
    const n = this.x, i = this.y, r = this.z, s = e.elements;
    return this.x = s[0] * n + s[4] * i + s[8] * r, this.y = s[1] * n + s[5] * i + s[9] * r, this.z = s[2] * n + s[6] * i + s[10] * r, this.normalize();
  }
  divide(e) {
    return this.x /= e.x, this.y /= e.y, this.z /= e.z, this;
  }
  divideScalar(e) {
    return this.multiplyScalar(1 / e);
  }
  min(e) {
    return this.x = Math.min(this.x, e.x), this.y = Math.min(this.y, e.y), this.z = Math.min(this.z, e.z), this;
  }
  max(e) {
    return this.x = Math.max(this.x, e.x), this.y = Math.max(this.y, e.y), this.z = Math.max(this.z, e.z), this;
  }
  clamp(e, n) {
    return this.x = Math.max(e.x, Math.min(n.x, this.x)), this.y = Math.max(e.y, Math.min(n.y, this.y)), this.z = Math.max(e.z, Math.min(n.z, this.z)), this;
  }
  clampScalar(e, n) {
    return this.x = Math.max(e, Math.min(n, this.x)), this.y = Math.max(e, Math.min(n, this.y)), this.z = Math.max(e, Math.min(n, this.z)), this;
  }
  clampLength(e, n) {
    const i = this.length();
    return this.divideScalar(i || 1).multiplyScalar(Math.max(e, Math.min(n, i)));
  }
  floor() {
    return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this;
  }
  ceil() {
    return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this;
  }
  round() {
    return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this;
  }
  roundToZero() {
    return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this;
  }
  negate() {
    return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
  }
  dot(e) {
    return this.x * e.x + this.y * e.y + this.z * e.z;
  }
  // TODO lengthSquared?
  lengthSq() {
    return this.x * this.x + this.y * this.y + this.z * this.z;
  }
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
  }
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
  }
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  setLength(e) {
    return this.normalize().multiplyScalar(e);
  }
  lerp(e, n) {
    return this.x += (e.x - this.x) * n, this.y += (e.y - this.y) * n, this.z += (e.z - this.z) * n, this;
  }
  lerpVectors(e, n, i) {
    return this.x = e.x + (n.x - e.x) * i, this.y = e.y + (n.y - e.y) * i, this.z = e.z + (n.z - e.z) * i, this;
  }
  cross(e) {
    return this.crossVectors(this, e);
  }
  crossVectors(e, n) {
    const i = e.x, r = e.y, s = e.z, a = n.x, o = n.y, c = n.z;
    return this.x = r * c - s * o, this.y = s * a - i * c, this.z = i * o - r * a, this;
  }
  projectOnVector(e) {
    const n = e.lengthSq();
    if (n === 0) return this.set(0, 0, 0);
    const i = e.dot(this) / n;
    return this.copy(e).multiplyScalar(i);
  }
  projectOnPlane(e) {
    return es.copy(this).projectOnVector(e), this.sub(es);
  }
  reflect(e) {
    return this.sub(es.copy(e).multiplyScalar(2 * this.dot(e)));
  }
  angleTo(e) {
    const n = Math.sqrt(this.lengthSq() * e.lengthSq());
    if (n === 0) return Math.PI / 2;
    const i = this.dot(e) / n;
    return Math.acos(bt(i, -1, 1));
  }
  distanceTo(e) {
    return Math.sqrt(this.distanceToSquared(e));
  }
  distanceToSquared(e) {
    const n = this.x - e.x, i = this.y - e.y, r = this.z - e.z;
    return n * n + i * i + r * r;
  }
  manhattanDistanceTo(e) {
    return Math.abs(this.x - e.x) + Math.abs(this.y - e.y) + Math.abs(this.z - e.z);
  }
  setFromSpherical(e) {
    return this.setFromSphericalCoords(e.radius, e.phi, e.theta);
  }
  setFromSphericalCoords(e, n, i) {
    const r = Math.sin(n) * e;
    return this.x = r * Math.sin(i), this.y = Math.cos(n) * e, this.z = r * Math.cos(i), this;
  }
  setFromCylindrical(e) {
    return this.setFromCylindricalCoords(e.radius, e.theta, e.y);
  }
  setFromCylindricalCoords(e, n, i) {
    return this.x = e * Math.sin(n), this.y = i, this.z = e * Math.cos(n), this;
  }
  setFromMatrixPosition(e) {
    const n = e.elements;
    return this.x = n[12], this.y = n[13], this.z = n[14], this;
  }
  setFromMatrixScale(e) {
    const n = this.setFromMatrixColumn(e, 0).length(), i = this.setFromMatrixColumn(e, 1).length(), r = this.setFromMatrixColumn(e, 2).length();
    return this.x = n, this.y = i, this.z = r, this;
  }
  setFromMatrixColumn(e, n) {
    return this.fromArray(e.elements, n * 4);
  }
  setFromMatrix3Column(e, n) {
    return this.fromArray(e.elements, n * 3);
  }
  setFromEuler(e) {
    return this.x = e._x, this.y = e._y, this.z = e._z, this;
  }
  setFromColor(e) {
    return this.x = e.r, this.y = e.g, this.z = e.b, this;
  }
  equals(e) {
    return e.x === this.x && e.y === this.y && e.z === this.z;
  }
  fromArray(e, n = 0) {
    return this.x = e[n], this.y = e[n + 1], this.z = e[n + 2], this;
  }
  toArray(e = [], n = 0) {
    return e[n] = this.x, e[n + 1] = this.y, e[n + 2] = this.z, e;
  }
  fromBufferAttribute(e, n) {
    return this.x = e.getX(n), this.y = e.getY(n), this.z = e.getZ(n), this;
  }
  random() {
    return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
  }
  randomDirection() {
    const e = Math.random() * Math.PI * 2, n = Math.random() * 2 - 1, i = Math.sqrt(1 - n * n);
    return this.x = i * Math.cos(e), this.y = n, this.z = i * Math.sin(e), this;
  }
  *[Symbol.iterator]() {
    yield this.x, yield this.y, yield this.z;
  }
}
const es = /* @__PURE__ */ new N(), _o = /* @__PURE__ */ new Dn();
class Yn {
  constructor(e = new N(1 / 0, 1 / 0, 1 / 0), n = new N(-1 / 0, -1 / 0, -1 / 0)) {
    this.isBox3 = !0, this.min = e, this.max = n;
  }
  set(e, n) {
    return this.min.copy(e), this.max.copy(n), this;
  }
  setFromArray(e) {
    this.makeEmpty();
    for (let n = 0, i = e.length; n < i; n += 3)
      this.expandByPoint(Vt.fromArray(e, n));
    return this;
  }
  setFromBufferAttribute(e) {
    this.makeEmpty();
    for (let n = 0, i = e.count; n < i; n++)
      this.expandByPoint(Vt.fromBufferAttribute(e, n));
    return this;
  }
  setFromPoints(e) {
    this.makeEmpty();
    for (let n = 0, i = e.length; n < i; n++)
      this.expandByPoint(e[n]);
    return this;
  }
  setFromCenterAndSize(e, n) {
    const i = Vt.copy(n).multiplyScalar(0.5);
    return this.min.copy(e).sub(i), this.max.copy(e).add(i), this;
  }
  setFromObject(e, n = !1) {
    return this.makeEmpty(), this.expandByObject(e, n);
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(e) {
    return this.min.copy(e.min), this.max.copy(e.max), this;
  }
  makeEmpty() {
    return this.min.x = this.min.y = this.min.z = 1 / 0, this.max.x = this.max.y = this.max.z = -1 / 0, this;
  }
  isEmpty() {
    return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
  }
  getCenter(e) {
    return this.isEmpty() ? e.set(0, 0, 0) : e.addVectors(this.min, this.max).multiplyScalar(0.5);
  }
  getSize(e) {
    return this.isEmpty() ? e.set(0, 0, 0) : e.subVectors(this.max, this.min);
  }
  expandByPoint(e) {
    return this.min.min(e), this.max.max(e), this;
  }
  expandByVector(e) {
    return this.min.sub(e), this.max.add(e), this;
  }
  expandByScalar(e) {
    return this.min.addScalar(-e), this.max.addScalar(e), this;
  }
  expandByObject(e, n = !1) {
    e.updateWorldMatrix(!1, !1);
    const i = e.geometry;
    if (i !== void 0) {
      const s = i.getAttribute("position");
      if (n === !0 && s !== void 0 && e.isInstancedMesh !== !0)
        for (let a = 0, o = s.count; a < o; a++)
          e.isMesh === !0 ? e.getVertexPosition(a, Vt) : Vt.fromBufferAttribute(s, a), Vt.applyMatrix4(e.matrixWorld), this.expandByPoint(Vt);
      else
        e.boundingBox !== void 0 ? (e.boundingBox === null && e.computeBoundingBox(), Ji.copy(e.boundingBox)) : (i.boundingBox === null && i.computeBoundingBox(), Ji.copy(i.boundingBox)), Ji.applyMatrix4(e.matrixWorld), this.union(Ji);
    }
    const r = e.children;
    for (let s = 0, a = r.length; s < a; s++)
      this.expandByObject(r[s], n);
    return this;
  }
  containsPoint(e) {
    return e.x >= this.min.x && e.x <= this.max.x && e.y >= this.min.y && e.y <= this.max.y && e.z >= this.min.z && e.z <= this.max.z;
  }
  containsBox(e) {
    return this.min.x <= e.min.x && e.max.x <= this.max.x && this.min.y <= e.min.y && e.max.y <= this.max.y && this.min.z <= e.min.z && e.max.z <= this.max.z;
  }
  getParameter(e, n) {
    return n.set(
      (e.x - this.min.x) / (this.max.x - this.min.x),
      (e.y - this.min.y) / (this.max.y - this.min.y),
      (e.z - this.min.z) / (this.max.z - this.min.z)
    );
  }
  intersectsBox(e) {
    return e.max.x >= this.min.x && e.min.x <= this.max.x && e.max.y >= this.min.y && e.min.y <= this.max.y && e.max.z >= this.min.z && e.min.z <= this.max.z;
  }
  intersectsSphere(e) {
    return this.clampPoint(e.center, Vt), Vt.distanceToSquared(e.center) <= e.radius * e.radius;
  }
  intersectsPlane(e) {
    let n, i;
    return e.normal.x > 0 ? (n = e.normal.x * this.min.x, i = e.normal.x * this.max.x) : (n = e.normal.x * this.max.x, i = e.normal.x * this.min.x), e.normal.y > 0 ? (n += e.normal.y * this.min.y, i += e.normal.y * this.max.y) : (n += e.normal.y * this.max.y, i += e.normal.y * this.min.y), e.normal.z > 0 ? (n += e.normal.z * this.min.z, i += e.normal.z * this.max.z) : (n += e.normal.z * this.max.z, i += e.normal.z * this.min.z), n <= -e.constant && i >= -e.constant;
  }
  intersectsTriangle(e) {
    if (this.isEmpty())
      return !1;
    this.getCenter(Ui), Qi.subVectors(this.max, Ui), Qn.subVectors(e.a, Ui), ei.subVectors(e.b, Ui), ti.subVectors(e.c, Ui), Mn.subVectors(ei, Qn), yn.subVectors(ti, ei), Un.subVectors(Qn, ti);
    let n = [
      0,
      -Mn.z,
      Mn.y,
      0,
      -yn.z,
      yn.y,
      0,
      -Un.z,
      Un.y,
      Mn.z,
      0,
      -Mn.x,
      yn.z,
      0,
      -yn.x,
      Un.z,
      0,
      -Un.x,
      -Mn.y,
      Mn.x,
      0,
      -yn.y,
      yn.x,
      0,
      -Un.y,
      Un.x,
      0
    ];
    return !ts(n, Qn, ei, ti, Qi) || (n = [1, 0, 0, 0, 1, 0, 0, 0, 1], !ts(n, Qn, ei, ti, Qi)) ? !1 : (er.crossVectors(Mn, yn), n = [er.x, er.y, er.z], ts(n, Qn, ei, ti, Qi));
  }
  clampPoint(e, n) {
    return n.copy(e).clamp(this.min, this.max);
  }
  distanceToPoint(e) {
    return this.clampPoint(e, Vt).distanceTo(e);
  }
  getBoundingSphere(e) {
    return this.isEmpty() ? e.makeEmpty() : (this.getCenter(e.center), e.radius = this.getSize(Vt).length() * 0.5), e;
  }
  intersect(e) {
    return this.min.max(e.min), this.max.min(e.max), this.isEmpty() && this.makeEmpty(), this;
  }
  union(e) {
    return this.min.min(e.min), this.max.max(e.max), this;
  }
  applyMatrix4(e) {
    return this.isEmpty() ? this : (on[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(e), on[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(e), on[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(e), on[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(e), on[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(e), on[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(e), on[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(e), on[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(e), this.setFromPoints(on), this);
  }
  translate(e) {
    return this.min.add(e), this.max.add(e), this;
  }
  equals(e) {
    return e.min.equals(this.min) && e.max.equals(this.max);
  }
}
const on = [
  /* @__PURE__ */ new N(),
  /* @__PURE__ */ new N(),
  /* @__PURE__ */ new N(),
  /* @__PURE__ */ new N(),
  /* @__PURE__ */ new N(),
  /* @__PURE__ */ new N(),
  /* @__PURE__ */ new N(),
  /* @__PURE__ */ new N()
], Vt = /* @__PURE__ */ new N(), Ji = /* @__PURE__ */ new Yn(), Qn = /* @__PURE__ */ new N(), ei = /* @__PURE__ */ new N(), ti = /* @__PURE__ */ new N(), Mn = /* @__PURE__ */ new N(), yn = /* @__PURE__ */ new N(), Un = /* @__PURE__ */ new N(), Ui = /* @__PURE__ */ new N(), Qi = /* @__PURE__ */ new N(), er = /* @__PURE__ */ new N(), Nn = /* @__PURE__ */ new N();
function ts(t, e, n, i, r) {
  for (let s = 0, a = t.length - 3; s <= a; s += 3) {
    Nn.fromArray(t, s);
    const o = r.x * Math.abs(Nn.x) + r.y * Math.abs(Nn.y) + r.z * Math.abs(Nn.z), c = e.dot(Nn), l = n.dot(Nn), h = i.dot(Nn);
    if (Math.max(-Math.max(c, l, h), Math.min(c, l, h)) > o)
      return !1;
  }
  return !0;
}
const hf = /* @__PURE__ */ new Yn(), Ni = /* @__PURE__ */ new N(), ns = /* @__PURE__ */ new N();
class jn {
  constructor(e = new N(), n = -1) {
    this.isSphere = !0, this.center = e, this.radius = n;
  }
  set(e, n) {
    return this.center.copy(e), this.radius = n, this;
  }
  setFromPoints(e, n) {
    const i = this.center;
    n !== void 0 ? i.copy(n) : hf.setFromPoints(e).getCenter(i);
    let r = 0;
    for (let s = 0, a = e.length; s < a; s++)
      r = Math.max(r, i.distanceToSquared(e[s]));
    return this.radius = Math.sqrt(r), this;
  }
  copy(e) {
    return this.center.copy(e.center), this.radius = e.radius, this;
  }
  isEmpty() {
    return this.radius < 0;
  }
  makeEmpty() {
    return this.center.set(0, 0, 0), this.radius = -1, this;
  }
  containsPoint(e) {
    return e.distanceToSquared(this.center) <= this.radius * this.radius;
  }
  distanceToPoint(e) {
    return e.distanceTo(this.center) - this.radius;
  }
  intersectsSphere(e) {
    const n = this.radius + e.radius;
    return e.center.distanceToSquared(this.center) <= n * n;
  }
  intersectsBox(e) {
    return e.intersectsSphere(this);
  }
  intersectsPlane(e) {
    return Math.abs(e.distanceToPoint(this.center)) <= this.radius;
  }
  clampPoint(e, n) {
    const i = this.center.distanceToSquared(e);
    return n.copy(e), i > this.radius * this.radius && (n.sub(this.center).normalize(), n.multiplyScalar(this.radius).add(this.center)), n;
  }
  getBoundingBox(e) {
    return this.isEmpty() ? (e.makeEmpty(), e) : (e.set(this.center, this.center), e.expandByScalar(this.radius), e);
  }
  applyMatrix4(e) {
    return this.center.applyMatrix4(e), this.radius = this.radius * e.getMaxScaleOnAxis(), this;
  }
  translate(e) {
    return this.center.add(e), this;
  }
  expandByPoint(e) {
    if (this.isEmpty())
      return this.center.copy(e), this.radius = 0, this;
    Ni.subVectors(e, this.center);
    const n = Ni.lengthSq();
    if (n > this.radius * this.radius) {
      const i = Math.sqrt(n), r = (i - this.radius) * 0.5;
      this.center.addScaledVector(Ni, r / i), this.radius += r;
    }
    return this;
  }
  union(e) {
    return e.isEmpty() ? this : this.isEmpty() ? (this.copy(e), this) : (this.center.equals(e.center) === !0 ? this.radius = Math.max(this.radius, e.radius) : (ns.subVectors(e.center, this.center).setLength(e.radius), this.expandByPoint(Ni.copy(e.center).add(ns)), this.expandByPoint(Ni.copy(e.center).sub(ns))), this);
  }
  equals(e) {
    return e.center.equals(this.center) && e.radius === this.radius;
  }
  clone() {
    return new this.constructor().copy(this);
  }
}
const cn = /* @__PURE__ */ new N(), is = /* @__PURE__ */ new N(), tr = /* @__PURE__ */ new N(), Sn = /* @__PURE__ */ new N(), rs = /* @__PURE__ */ new N(), nr = /* @__PURE__ */ new N(), ss = /* @__PURE__ */ new N();
class Yi {
  constructor(e = new N(), n = new N(0, 0, -1)) {
    this.origin = e, this.direction = n;
  }
  set(e, n) {
    return this.origin.copy(e), this.direction.copy(n), this;
  }
  copy(e) {
    return this.origin.copy(e.origin), this.direction.copy(e.direction), this;
  }
  at(e, n) {
    return n.copy(this.origin).addScaledVector(this.direction, e);
  }
  lookAt(e) {
    return this.direction.copy(e).sub(this.origin).normalize(), this;
  }
  recast(e) {
    return this.origin.copy(this.at(e, cn)), this;
  }
  closestPointToPoint(e, n) {
    n.subVectors(e, this.origin);
    const i = n.dot(this.direction);
    return i < 0 ? n.copy(this.origin) : n.copy(this.origin).addScaledVector(this.direction, i);
  }
  distanceToPoint(e) {
    return Math.sqrt(this.distanceSqToPoint(e));
  }
  distanceSqToPoint(e) {
    const n = cn.subVectors(e, this.origin).dot(this.direction);
    return n < 0 ? this.origin.distanceToSquared(e) : (cn.copy(this.origin).addScaledVector(this.direction, n), cn.distanceToSquared(e));
  }
  distanceSqToSegment(e, n, i, r) {
    is.copy(e).add(n).multiplyScalar(0.5), tr.copy(n).sub(e).normalize(), Sn.copy(this.origin).sub(is);
    const s = e.distanceTo(n) * 0.5, a = -this.direction.dot(tr), o = Sn.dot(this.direction), c = -Sn.dot(tr), l = Sn.lengthSq(), h = Math.abs(1 - a * a);
    let d, f, u, g;
    if (h > 0)
      if (d = a * c - o, f = a * o - c, g = s * h, d >= 0)
        if (f >= -g)
          if (f <= g) {
            const _ = 1 / h;
            d *= _, f *= _, u = d * (d + a * f + 2 * o) + f * (a * d + f + 2 * c) + l;
          } else
            f = s, d = Math.max(0, -(a * f + o)), u = -d * d + f * (f + 2 * c) + l;
        else
          f = -s, d = Math.max(0, -(a * f + o)), u = -d * d + f * (f + 2 * c) + l;
      else
        f <= -g ? (d = Math.max(0, -(-a * s + o)), f = d > 0 ? -s : Math.min(Math.max(-s, -c), s), u = -d * d + f * (f + 2 * c) + l) : f <= g ? (d = 0, f = Math.min(Math.max(-s, -c), s), u = f * (f + 2 * c) + l) : (d = Math.max(0, -(a * s + o)), f = d > 0 ? s : Math.min(Math.max(-s, -c), s), u = -d * d + f * (f + 2 * c) + l);
    else
      f = a > 0 ? -s : s, d = Math.max(0, -(a * f + o)), u = -d * d + f * (f + 2 * c) + l;
    return i && i.copy(this.origin).addScaledVector(this.direction, d), r && r.copy(is).addScaledVector(tr, f), u;
  }
  intersectSphere(e, n) {
    cn.subVectors(e.center, this.origin);
    const i = cn.dot(this.direction), r = cn.dot(cn) - i * i, s = e.radius * e.radius;
    if (r > s) return null;
    const a = Math.sqrt(s - r), o = i - a, c = i + a;
    return c < 0 ? null : o < 0 ? this.at(c, n) : this.at(o, n);
  }
  intersectsSphere(e) {
    return this.distanceSqToPoint(e.center) <= e.radius * e.radius;
  }
  distanceToPlane(e) {
    const n = e.normal.dot(this.direction);
    if (n === 0)
      return e.distanceToPoint(this.origin) === 0 ? 0 : null;
    const i = -(this.origin.dot(e.normal) + e.constant) / n;
    return i >= 0 ? i : null;
  }
  intersectPlane(e, n) {
    const i = this.distanceToPlane(e);
    return i === null ? null : this.at(i, n);
  }
  intersectsPlane(e) {
    const n = e.distanceToPoint(this.origin);
    return n === 0 || e.normal.dot(this.direction) * n < 0;
  }
  intersectBox(e, n) {
    let i, r, s, a, o, c;
    const l = 1 / this.direction.x, h = 1 / this.direction.y, d = 1 / this.direction.z, f = this.origin;
    return l >= 0 ? (i = (e.min.x - f.x) * l, r = (e.max.x - f.x) * l) : (i = (e.max.x - f.x) * l, r = (e.min.x - f.x) * l), h >= 0 ? (s = (e.min.y - f.y) * h, a = (e.max.y - f.y) * h) : (s = (e.max.y - f.y) * h, a = (e.min.y - f.y) * h), i > a || s > r || ((s > i || isNaN(i)) && (i = s), (a < r || isNaN(r)) && (r = a), d >= 0 ? (o = (e.min.z - f.z) * d, c = (e.max.z - f.z) * d) : (o = (e.max.z - f.z) * d, c = (e.min.z - f.z) * d), i > c || o > r) || ((o > i || i !== i) && (i = o), (c < r || r !== r) && (r = c), r < 0) ? null : this.at(i >= 0 ? i : r, n);
  }
  intersectsBox(e) {
    return this.intersectBox(e, cn) !== null;
  }
  intersectTriangle(e, n, i, r, s) {
    rs.subVectors(n, e), nr.subVectors(i, e), ss.crossVectors(rs, nr);
    let a = this.direction.dot(ss), o;
    if (a > 0) {
      if (r) return null;
      o = 1;
    } else if (a < 0)
      o = -1, a = -a;
    else
      return null;
    Sn.subVectors(this.origin, e);
    const c = o * this.direction.dot(nr.crossVectors(Sn, nr));
    if (c < 0)
      return null;
    const l = o * this.direction.dot(rs.cross(Sn));
    if (l < 0 || c + l > a)
      return null;
    const h = -o * Sn.dot(ss);
    return h < 0 ? null : this.at(h / a, s);
  }
  applyMatrix4(e) {
    return this.origin.applyMatrix4(e), this.direction.transformDirection(e), this;
  }
  equals(e) {
    return e.origin.equals(this.origin) && e.direction.equals(this.direction);
  }
  clone() {
    return new this.constructor().copy(this);
  }
}
class Ye {
  constructor(e, n, i, r, s, a, o, c, l, h, d, f, u, g, _, p) {
    Ye.prototype.isMatrix4 = !0, this.elements = [
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    ], e !== void 0 && this.set(e, n, i, r, s, a, o, c, l, h, d, f, u, g, _, p);
  }
  set(e, n, i, r, s, a, o, c, l, h, d, f, u, g, _, p) {
    const m = this.elements;
    return m[0] = e, m[4] = n, m[8] = i, m[12] = r, m[1] = s, m[5] = a, m[9] = o, m[13] = c, m[2] = l, m[6] = h, m[10] = d, m[14] = f, m[3] = u, m[7] = g, m[11] = _, m[15] = p, this;
  }
  identity() {
    return this.set(
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  clone() {
    return new Ye().fromArray(this.elements);
  }
  copy(e) {
    const n = this.elements, i = e.elements;
    return n[0] = i[0], n[1] = i[1], n[2] = i[2], n[3] = i[3], n[4] = i[4], n[5] = i[5], n[6] = i[6], n[7] = i[7], n[8] = i[8], n[9] = i[9], n[10] = i[10], n[11] = i[11], n[12] = i[12], n[13] = i[13], n[14] = i[14], n[15] = i[15], this;
  }
  copyPosition(e) {
    const n = this.elements, i = e.elements;
    return n[12] = i[12], n[13] = i[13], n[14] = i[14], this;
  }
  setFromMatrix3(e) {
    const n = e.elements;
    return this.set(
      n[0],
      n[3],
      n[6],
      0,
      n[1],
      n[4],
      n[7],
      0,
      n[2],
      n[5],
      n[8],
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  extractBasis(e, n, i) {
    return e.setFromMatrixColumn(this, 0), n.setFromMatrixColumn(this, 1), i.setFromMatrixColumn(this, 2), this;
  }
  makeBasis(e, n, i) {
    return this.set(
      e.x,
      n.x,
      i.x,
      0,
      e.y,
      n.y,
      i.y,
      0,
      e.z,
      n.z,
      i.z,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  extractRotation(e) {
    const n = this.elements, i = e.elements, r = 1 / ni.setFromMatrixColumn(e, 0).length(), s = 1 / ni.setFromMatrixColumn(e, 1).length(), a = 1 / ni.setFromMatrixColumn(e, 2).length();
    return n[0] = i[0] * r, n[1] = i[1] * r, n[2] = i[2] * r, n[3] = 0, n[4] = i[4] * s, n[5] = i[5] * s, n[6] = i[6] * s, n[7] = 0, n[8] = i[8] * a, n[9] = i[9] * a, n[10] = i[10] * a, n[11] = 0, n[12] = 0, n[13] = 0, n[14] = 0, n[15] = 1, this;
  }
  makeRotationFromEuler(e) {
    const n = this.elements, i = e.x, r = e.y, s = e.z, a = Math.cos(i), o = Math.sin(i), c = Math.cos(r), l = Math.sin(r), h = Math.cos(s), d = Math.sin(s);
    if (e.order === "XYZ") {
      const f = a * h, u = a * d, g = o * h, _ = o * d;
      n[0] = c * h, n[4] = -c * d, n[8] = l, n[1] = u + g * l, n[5] = f - _ * l, n[9] = -o * c, n[2] = _ - f * l, n[6] = g + u * l, n[10] = a * c;
    } else if (e.order === "YXZ") {
      const f = c * h, u = c * d, g = l * h, _ = l * d;
      n[0] = f + _ * o, n[4] = g * o - u, n[8] = a * l, n[1] = a * d, n[5] = a * h, n[9] = -o, n[2] = u * o - g, n[6] = _ + f * o, n[10] = a * c;
    } else if (e.order === "ZXY") {
      const f = c * h, u = c * d, g = l * h, _ = l * d;
      n[0] = f - _ * o, n[4] = -a * d, n[8] = g + u * o, n[1] = u + g * o, n[5] = a * h, n[9] = _ - f * o, n[2] = -a * l, n[6] = o, n[10] = a * c;
    } else if (e.order === "ZYX") {
      const f = a * h, u = a * d, g = o * h, _ = o * d;
      n[0] = c * h, n[4] = g * l - u, n[8] = f * l + _, n[1] = c * d, n[5] = _ * l + f, n[9] = u * l - g, n[2] = -l, n[6] = o * c, n[10] = a * c;
    } else if (e.order === "YZX") {
      const f = a * c, u = a * l, g = o * c, _ = o * l;
      n[0] = c * h, n[4] = _ - f * d, n[8] = g * d + u, n[1] = d, n[5] = a * h, n[9] = -o * h, n[2] = -l * h, n[6] = u * d + g, n[10] = f - _ * d;
    } else if (e.order === "XZY") {
      const f = a * c, u = a * l, g = o * c, _ = o * l;
      n[0] = c * h, n[4] = -d, n[8] = l * h, n[1] = f * d + _, n[5] = a * h, n[9] = u * d - g, n[2] = g * d - u, n[6] = o * h, n[10] = _ * d + f;
    }
    return n[3] = 0, n[7] = 0, n[11] = 0, n[12] = 0, n[13] = 0, n[14] = 0, n[15] = 1, this;
  }
  makeRotationFromQuaternion(e) {
    return this.compose(df, e, ff);
  }
  lookAt(e, n, i) {
    const r = this.elements;
    return Dt.subVectors(e, n), Dt.lengthSq() === 0 && (Dt.z = 1), Dt.normalize(), En.crossVectors(i, Dt), En.lengthSq() === 0 && (Math.abs(i.z) === 1 ? Dt.x += 1e-4 : Dt.z += 1e-4, Dt.normalize(), En.crossVectors(i, Dt)), En.normalize(), ir.crossVectors(Dt, En), r[0] = En.x, r[4] = ir.x, r[8] = Dt.x, r[1] = En.y, r[5] = ir.y, r[9] = Dt.y, r[2] = En.z, r[6] = ir.z, r[10] = Dt.z, this;
  }
  multiply(e) {
    return this.multiplyMatrices(this, e);
  }
  premultiply(e) {
    return this.multiplyMatrices(e, this);
  }
  multiplyMatrices(e, n) {
    const i = e.elements, r = n.elements, s = this.elements, a = i[0], o = i[4], c = i[8], l = i[12], h = i[1], d = i[5], f = i[9], u = i[13], g = i[2], _ = i[6], p = i[10], m = i[14], T = i[3], E = i[7], x = i[11], P = i[15], A = r[0], w = r[4], C = r[8], S = r[12], v = r[1], R = r[5], z = r[9], F = r[13], O = r[2], q = r[6], G = r[10], Z = r[14], V = r[3], ne = r[7], le = r[11], Me = r[15];
    return s[0] = a * A + o * v + c * O + l * V, s[4] = a * w + o * R + c * q + l * ne, s[8] = a * C + o * z + c * G + l * le, s[12] = a * S + o * F + c * Z + l * Me, s[1] = h * A + d * v + f * O + u * V, s[5] = h * w + d * R + f * q + u * ne, s[9] = h * C + d * z + f * G + u * le, s[13] = h * S + d * F + f * Z + u * Me, s[2] = g * A + _ * v + p * O + m * V, s[6] = g * w + _ * R + p * q + m * ne, s[10] = g * C + _ * z + p * G + m * le, s[14] = g * S + _ * F + p * Z + m * Me, s[3] = T * A + E * v + x * O + P * V, s[7] = T * w + E * R + x * q + P * ne, s[11] = T * C + E * z + x * G + P * le, s[15] = T * S + E * F + x * Z + P * Me, this;
  }
  multiplyScalar(e) {
    const n = this.elements;
    return n[0] *= e, n[4] *= e, n[8] *= e, n[12] *= e, n[1] *= e, n[5] *= e, n[9] *= e, n[13] *= e, n[2] *= e, n[6] *= e, n[10] *= e, n[14] *= e, n[3] *= e, n[7] *= e, n[11] *= e, n[15] *= e, this;
  }
  determinant() {
    const e = this.elements, n = e[0], i = e[4], r = e[8], s = e[12], a = e[1], o = e[5], c = e[9], l = e[13], h = e[2], d = e[6], f = e[10], u = e[14], g = e[3], _ = e[7], p = e[11], m = e[15];
    return g * (+s * c * d - r * l * d - s * o * f + i * l * f + r * o * u - i * c * u) + _ * (+n * c * u - n * l * f + s * a * f - r * a * u + r * l * h - s * c * h) + p * (+n * l * d - n * o * u - s * a * d + i * a * u + s * o * h - i * l * h) + m * (-r * o * h - n * c * d + n * o * f + r * a * d - i * a * f + i * c * h);
  }
  transpose() {
    const e = this.elements;
    let n;
    return n = e[1], e[1] = e[4], e[4] = n, n = e[2], e[2] = e[8], e[8] = n, n = e[6], e[6] = e[9], e[9] = n, n = e[3], e[3] = e[12], e[12] = n, n = e[7], e[7] = e[13], e[13] = n, n = e[11], e[11] = e[14], e[14] = n, this;
  }
  setPosition(e, n, i) {
    const r = this.elements;
    return e.isVector3 ? (r[12] = e.x, r[13] = e.y, r[14] = e.z) : (r[12] = e, r[13] = n, r[14] = i), this;
  }
  invert() {
    const e = this.elements, n = e[0], i = e[1], r = e[2], s = e[3], a = e[4], o = e[5], c = e[6], l = e[7], h = e[8], d = e[9], f = e[10], u = e[11], g = e[12], _ = e[13], p = e[14], m = e[15], T = d * p * l - _ * f * l + _ * c * u - o * p * u - d * c * m + o * f * m, E = g * f * l - h * p * l - g * c * u + a * p * u + h * c * m - a * f * m, x = h * _ * l - g * d * l + g * o * u - a * _ * u - h * o * m + a * d * m, P = g * d * c - h * _ * c - g * o * f + a * _ * f + h * o * p - a * d * p, A = n * T + i * E + r * x + s * P;
    if (A === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    const w = 1 / A;
    return e[0] = T * w, e[1] = (_ * f * s - d * p * s - _ * r * u + i * p * u + d * r * m - i * f * m) * w, e[2] = (o * p * s - _ * c * s + _ * r * l - i * p * l - o * r * m + i * c * m) * w, e[3] = (d * c * s - o * f * s - d * r * l + i * f * l + o * r * u - i * c * u) * w, e[4] = E * w, e[5] = (h * p * s - g * f * s + g * r * u - n * p * u - h * r * m + n * f * m) * w, e[6] = (g * c * s - a * p * s - g * r * l + n * p * l + a * r * m - n * c * m) * w, e[7] = (a * f * s - h * c * s + h * r * l - n * f * l - a * r * u + n * c * u) * w, e[8] = x * w, e[9] = (g * d * s - h * _ * s - g * i * u + n * _ * u + h * i * m - n * d * m) * w, e[10] = (a * _ * s - g * o * s + g * i * l - n * _ * l - a * i * m + n * o * m) * w, e[11] = (h * o * s - a * d * s - h * i * l + n * d * l + a * i * u - n * o * u) * w, e[12] = P * w, e[13] = (h * _ * r - g * d * r + g * i * f - n * _ * f - h * i * p + n * d * p) * w, e[14] = (g * o * r - a * _ * r - g * i * c + n * _ * c + a * i * p - n * o * p) * w, e[15] = (a * d * r - h * o * r + h * i * c - n * d * c - a * i * f + n * o * f) * w, this;
  }
  scale(e) {
    const n = this.elements, i = e.x, r = e.y, s = e.z;
    return n[0] *= i, n[4] *= r, n[8] *= s, n[1] *= i, n[5] *= r, n[9] *= s, n[2] *= i, n[6] *= r, n[10] *= s, n[3] *= i, n[7] *= r, n[11] *= s, this;
  }
  getMaxScaleOnAxis() {
    const e = this.elements, n = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], i = e[4] * e[4] + e[5] * e[5] + e[6] * e[6], r = e[8] * e[8] + e[9] * e[9] + e[10] * e[10];
    return Math.sqrt(Math.max(n, i, r));
  }
  makeTranslation(e, n, i) {
    return e.isVector3 ? this.set(
      1,
      0,
      0,
      e.x,
      0,
      1,
      0,
      e.y,
      0,
      0,
      1,
      e.z,
      0,
      0,
      0,
      1
    ) : this.set(
      1,
      0,
      0,
      e,
      0,
      1,
      0,
      n,
      0,
      0,
      1,
      i,
      0,
      0,
      0,
      1
    ), this;
  }
  makeRotationX(e) {
    const n = Math.cos(e), i = Math.sin(e);
    return this.set(
      1,
      0,
      0,
      0,
      0,
      n,
      -i,
      0,
      0,
      i,
      n,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  makeRotationY(e) {
    const n = Math.cos(e), i = Math.sin(e);
    return this.set(
      n,
      0,
      i,
      0,
      0,
      1,
      0,
      0,
      -i,
      0,
      n,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  makeRotationZ(e) {
    const n = Math.cos(e), i = Math.sin(e);
    return this.set(
      n,
      -i,
      0,
      0,
      i,
      n,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  makeRotationAxis(e, n) {
    const i = Math.cos(n), r = Math.sin(n), s = 1 - i, a = e.x, o = e.y, c = e.z, l = s * a, h = s * o;
    return this.set(
      l * a + i,
      l * o - r * c,
      l * c + r * o,
      0,
      l * o + r * c,
      h * o + i,
      h * c - r * a,
      0,
      l * c - r * o,
      h * c + r * a,
      s * c * c + i,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  makeScale(e, n, i) {
    return this.set(
      e,
      0,
      0,
      0,
      0,
      n,
      0,
      0,
      0,
      0,
      i,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  makeShear(e, n, i, r, s, a) {
    return this.set(
      1,
      i,
      s,
      0,
      e,
      1,
      a,
      0,
      n,
      r,
      1,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  compose(e, n, i) {
    const r = this.elements, s = n._x, a = n._y, o = n._z, c = n._w, l = s + s, h = a + a, d = o + o, f = s * l, u = s * h, g = s * d, _ = a * h, p = a * d, m = o * d, T = c * l, E = c * h, x = c * d, P = i.x, A = i.y, w = i.z;
    return r[0] = (1 - (_ + m)) * P, r[1] = (u + x) * P, r[2] = (g - E) * P, r[3] = 0, r[4] = (u - x) * A, r[5] = (1 - (f + m)) * A, r[6] = (p + T) * A, r[7] = 0, r[8] = (g + E) * w, r[9] = (p - T) * w, r[10] = (1 - (f + _)) * w, r[11] = 0, r[12] = e.x, r[13] = e.y, r[14] = e.z, r[15] = 1, this;
  }
  decompose(e, n, i) {
    const r = this.elements;
    let s = ni.set(r[0], r[1], r[2]).length();
    const a = ni.set(r[4], r[5], r[6]).length(), o = ni.set(r[8], r[9], r[10]).length();
    this.determinant() < 0 && (s = -s), e.x = r[12], e.y = r[13], e.z = r[14], Gt.copy(this);
    const l = 1 / s, h = 1 / a, d = 1 / o;
    return Gt.elements[0] *= l, Gt.elements[1] *= l, Gt.elements[2] *= l, Gt.elements[4] *= h, Gt.elements[5] *= h, Gt.elements[6] *= h, Gt.elements[8] *= d, Gt.elements[9] *= d, Gt.elements[10] *= d, n.setFromRotationMatrix(Gt), i.x = s, i.y = a, i.z = o, this;
  }
  makePerspective(e, n, i, r, s, a, o = un) {
    const c = this.elements, l = 2 * s / (n - e), h = 2 * s / (i - r), d = (n + e) / (n - e), f = (i + r) / (i - r);
    let u, g;
    if (o === un)
      u = -(a + s) / (a - s), g = -2 * a * s / (a - s);
    else if (o === Ur)
      u = -a / (a - s), g = -a * s / (a - s);
    else
      throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + o);
    return c[0] = l, c[4] = 0, c[8] = d, c[12] = 0, c[1] = 0, c[5] = h, c[9] = f, c[13] = 0, c[2] = 0, c[6] = 0, c[10] = u, c[14] = g, c[3] = 0, c[7] = 0, c[11] = -1, c[15] = 0, this;
  }
  makeOrthographic(e, n, i, r, s, a, o = un) {
    const c = this.elements, l = 1 / (n - e), h = 1 / (i - r), d = 1 / (a - s), f = (n + e) * l, u = (i + r) * h;
    let g, _;
    if (o === un)
      g = (a + s) * d, _ = -2 * d;
    else if (o === Ur)
      g = s * d, _ = -1 * d;
    else
      throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + o);
    return c[0] = 2 * l, c[4] = 0, c[8] = 0, c[12] = -f, c[1] = 0, c[5] = 2 * h, c[9] = 0, c[13] = -u, c[2] = 0, c[6] = 0, c[10] = _, c[14] = -g, c[3] = 0, c[7] = 0, c[11] = 0, c[15] = 1, this;
  }
  equals(e) {
    const n = this.elements, i = e.elements;
    for (let r = 0; r < 16; r++)
      if (n[r] !== i[r]) return !1;
    return !0;
  }
  fromArray(e, n = 0) {
    for (let i = 0; i < 16; i++)
      this.elements[i] = e[i + n];
    return this;
  }
  toArray(e = [], n = 0) {
    const i = this.elements;
    return e[n] = i[0], e[n + 1] = i[1], e[n + 2] = i[2], e[n + 3] = i[3], e[n + 4] = i[4], e[n + 5] = i[5], e[n + 6] = i[6], e[n + 7] = i[7], e[n + 8] = i[8], e[n + 9] = i[9], e[n + 10] = i[10], e[n + 11] = i[11], e[n + 12] = i[12], e[n + 13] = i[13], e[n + 14] = i[14], e[n + 15] = i[15], e;
  }
}
const ni = /* @__PURE__ */ new N(), Gt = /* @__PURE__ */ new Ye(), df = /* @__PURE__ */ new N(0, 0, 0), ff = /* @__PURE__ */ new N(1, 1, 1), En = /* @__PURE__ */ new N(), ir = /* @__PURE__ */ new N(), Dt = /* @__PURE__ */ new N(), vo = /* @__PURE__ */ new Ye(), xo = /* @__PURE__ */ new Dn();
class gn {
  constructor(e = 0, n = 0, i = 0, r = gn.DEFAULT_ORDER) {
    this.isEuler = !0, this._x = e, this._y = n, this._z = i, this._order = r;
  }
  get x() {
    return this._x;
  }
  set x(e) {
    this._x = e, this._onChangeCallback();
  }
  get y() {
    return this._y;
  }
  set y(e) {
    this._y = e, this._onChangeCallback();
  }
  get z() {
    return this._z;
  }
  set z(e) {
    this._z = e, this._onChangeCallback();
  }
  get order() {
    return this._order;
  }
  set order(e) {
    this._order = e, this._onChangeCallback();
  }
  set(e, n, i, r = this._order) {
    return this._x = e, this._y = n, this._z = i, this._order = r, this._onChangeCallback(), this;
  }
  clone() {
    return new this.constructor(this._x, this._y, this._z, this._order);
  }
  copy(e) {
    return this._x = e._x, this._y = e._y, this._z = e._z, this._order = e._order, this._onChangeCallback(), this;
  }
  setFromRotationMatrix(e, n = this._order, i = !0) {
    const r = e.elements, s = r[0], a = r[4], o = r[8], c = r[1], l = r[5], h = r[9], d = r[2], f = r[6], u = r[10];
    switch (n) {
      case "XYZ":
        this._y = Math.asin(bt(o, -1, 1)), Math.abs(o) < 0.9999999 ? (this._x = Math.atan2(-h, u), this._z = Math.atan2(-a, s)) : (this._x = Math.atan2(f, l), this._z = 0);
        break;
      case "YXZ":
        this._x = Math.asin(-bt(h, -1, 1)), Math.abs(h) < 0.9999999 ? (this._y = Math.atan2(o, u), this._z = Math.atan2(c, l)) : (this._y = Math.atan2(-d, s), this._z = 0);
        break;
      case "ZXY":
        this._x = Math.asin(bt(f, -1, 1)), Math.abs(f) < 0.9999999 ? (this._y = Math.atan2(-d, u), this._z = Math.atan2(-a, l)) : (this._y = 0, this._z = Math.atan2(c, s));
        break;
      case "ZYX":
        this._y = Math.asin(-bt(d, -1, 1)), Math.abs(d) < 0.9999999 ? (this._x = Math.atan2(f, u), this._z = Math.atan2(c, s)) : (this._x = 0, this._z = Math.atan2(-a, l));
        break;
      case "YZX":
        this._z = Math.asin(bt(c, -1, 1)), Math.abs(c) < 0.9999999 ? (this._x = Math.atan2(-h, l), this._y = Math.atan2(-d, s)) : (this._x = 0, this._y = Math.atan2(o, u));
        break;
      case "XZY":
        this._z = Math.asin(-bt(a, -1, 1)), Math.abs(a) < 0.9999999 ? (this._x = Math.atan2(f, l), this._y = Math.atan2(o, s)) : (this._x = Math.atan2(-h, u), this._y = 0);
        break;
      default:
        console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: " + n);
    }
    return this._order = n, i === !0 && this._onChangeCallback(), this;
  }
  setFromQuaternion(e, n, i) {
    return vo.makeRotationFromQuaternion(e), this.setFromRotationMatrix(vo, n, i);
  }
  setFromVector3(e, n = this._order) {
    return this.set(e.x, e.y, e.z, n);
  }
  reorder(e) {
    return xo.setFromEuler(this), this.setFromQuaternion(xo, e);
  }
  equals(e) {
    return e._x === this._x && e._y === this._y && e._z === this._z && e._order === this._order;
  }
  fromArray(e) {
    return this._x = e[0], this._y = e[1], this._z = e[2], e[3] !== void 0 && (this._order = e[3]), this._onChangeCallback(), this;
  }
  toArray(e = [], n = 0) {
    return e[n] = this._x, e[n + 1] = this._y, e[n + 2] = this._z, e[n + 3] = this._order, e;
  }
  _onChange(e) {
    return this._onChangeCallback = e, this;
  }
  _onChangeCallback() {
  }
  *[Symbol.iterator]() {
    yield this._x, yield this._y, yield this._z, yield this._order;
  }
}
gn.DEFAULT_ORDER = "XYZ";
class Da {
  constructor() {
    this.mask = 1;
  }
  set(e) {
    this.mask = (1 << e | 0) >>> 0;
  }
  enable(e) {
    this.mask |= 1 << e | 0;
  }
  enableAll() {
    this.mask = -1;
  }
  toggle(e) {
    this.mask ^= 1 << e | 0;
  }
  disable(e) {
    this.mask &= ~(1 << e | 0);
  }
  disableAll() {
    this.mask = 0;
  }
  test(e) {
    return (this.mask & e.mask) !== 0;
  }
  isEnabled(e) {
    return (this.mask & (1 << e | 0)) !== 0;
  }
}
let uf = 0;
const Mo = /* @__PURE__ */ new N(), ii = /* @__PURE__ */ new Dn(), ln = /* @__PURE__ */ new Ye(), rr = /* @__PURE__ */ new N(), Fi = /* @__PURE__ */ new N(), pf = /* @__PURE__ */ new N(), mf = /* @__PURE__ */ new Dn(), yo = /* @__PURE__ */ new N(1, 0, 0), So = /* @__PURE__ */ new N(0, 1, 0), Eo = /* @__PURE__ */ new N(0, 0, 1), To = { type: "added" }, gf = { type: "removed" }, ri = { type: "childadded", child: null }, as = { type: "childremoved", child: null };
class pt extends $n {
  constructor() {
    super(), this.isObject3D = !0, Object.defineProperty(this, "id", { value: uf++ }), this.uuid = $i(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = pt.DEFAULT_UP.clone();
    const e = new N(), n = new gn(), i = new Dn(), r = new N(1, 1, 1);
    function s() {
      i.setFromEuler(n, !1);
    }
    function a() {
      n.setFromQuaternion(i, void 0, !1);
    }
    n._onChange(s), i._onChange(a), Object.defineProperties(this, {
      position: {
        configurable: !0,
        enumerable: !0,
        value: e
      },
      rotation: {
        configurable: !0,
        enumerable: !0,
        value: n
      },
      quaternion: {
        configurable: !0,
        enumerable: !0,
        value: i
      },
      scale: {
        configurable: !0,
        enumerable: !0,
        value: r
      },
      modelViewMatrix: {
        value: new Ye()
      },
      normalMatrix: {
        value: new De()
      }
    }), this.matrix = new Ye(), this.matrixWorld = new Ye(), this.matrixAutoUpdate = pt.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = pt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = !1, this.layers = new Da(), this.visible = !0, this.castShadow = !1, this.receiveShadow = !1, this.frustumCulled = !0, this.renderOrder = 0, this.animations = [], this.userData = {};
  }
  onBeforeShadow() {
  }
  onAfterShadow() {
  }
  onBeforeRender() {
  }
  onAfterRender() {
  }
  applyMatrix4(e) {
    this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(e), this.matrix.decompose(this.position, this.quaternion, this.scale);
  }
  applyQuaternion(e) {
    return this.quaternion.premultiply(e), this;
  }
  setRotationFromAxisAngle(e, n) {
    this.quaternion.setFromAxisAngle(e, n);
  }
  setRotationFromEuler(e) {
    this.quaternion.setFromEuler(e, !0);
  }
  setRotationFromMatrix(e) {
    this.quaternion.setFromRotationMatrix(e);
  }
  setRotationFromQuaternion(e) {
    this.quaternion.copy(e);
  }
  rotateOnAxis(e, n) {
    return ii.setFromAxisAngle(e, n), this.quaternion.multiply(ii), this;
  }
  rotateOnWorldAxis(e, n) {
    return ii.setFromAxisAngle(e, n), this.quaternion.premultiply(ii), this;
  }
  rotateX(e) {
    return this.rotateOnAxis(yo, e);
  }
  rotateY(e) {
    return this.rotateOnAxis(So, e);
  }
  rotateZ(e) {
    return this.rotateOnAxis(Eo, e);
  }
  translateOnAxis(e, n) {
    return Mo.copy(e).applyQuaternion(this.quaternion), this.position.add(Mo.multiplyScalar(n)), this;
  }
  translateX(e) {
    return this.translateOnAxis(yo, e);
  }
  translateY(e) {
    return this.translateOnAxis(So, e);
  }
  translateZ(e) {
    return this.translateOnAxis(Eo, e);
  }
  localToWorld(e) {
    return this.updateWorldMatrix(!0, !1), e.applyMatrix4(this.matrixWorld);
  }
  worldToLocal(e) {
    return this.updateWorldMatrix(!0, !1), e.applyMatrix4(ln.copy(this.matrixWorld).invert());
  }
  lookAt(e, n, i) {
    e.isVector3 ? rr.copy(e) : rr.set(e, n, i);
    const r = this.parent;
    this.updateWorldMatrix(!0, !1), Fi.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? ln.lookAt(Fi, rr, this.up) : ln.lookAt(rr, Fi, this.up), this.quaternion.setFromRotationMatrix(ln), r && (ln.extractRotation(r.matrixWorld), ii.setFromRotationMatrix(ln), this.quaternion.premultiply(ii.invert()));
  }
  add(e) {
    if (arguments.length > 1) {
      for (let n = 0; n < arguments.length; n++)
        this.add(arguments[n]);
      return this;
    }
    return e === this ? (console.error("THREE.Object3D.add: object can't be added as a child of itself.", e), this) : (e && e.isObject3D ? (e.removeFromParent(), e.parent = this, this.children.push(e), e.dispatchEvent(To), ri.child = e, this.dispatchEvent(ri), ri.child = null) : console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.", e), this);
  }
  remove(e) {
    if (arguments.length > 1) {
      for (let i = 0; i < arguments.length; i++)
        this.remove(arguments[i]);
      return this;
    }
    const n = this.children.indexOf(e);
    return n !== -1 && (e.parent = null, this.children.splice(n, 1), e.dispatchEvent(gf), as.child = e, this.dispatchEvent(as), as.child = null), this;
  }
  removeFromParent() {
    const e = this.parent;
    return e !== null && e.remove(this), this;
  }
  clear() {
    return this.remove(...this.children);
  }
  attach(e) {
    return this.updateWorldMatrix(!0, !1), ln.copy(this.matrixWorld).invert(), e.parent !== null && (e.parent.updateWorldMatrix(!0, !1), ln.multiply(e.parent.matrixWorld)), e.applyMatrix4(ln), e.removeFromParent(), e.parent = this, this.children.push(e), e.updateWorldMatrix(!1, !0), e.dispatchEvent(To), ri.child = e, this.dispatchEvent(ri), ri.child = null, this;
  }
  getObjectById(e) {
    return this.getObjectByProperty("id", e);
  }
  getObjectByName(e) {
    return this.getObjectByProperty("name", e);
  }
  getObjectByProperty(e, n) {
    if (this[e] === n) return this;
    for (let i = 0, r = this.children.length; i < r; i++) {
      const a = this.children[i].getObjectByProperty(e, n);
      if (a !== void 0)
        return a;
    }
  }
  getObjectsByProperty(e, n, i = []) {
    this[e] === n && i.push(this);
    const r = this.children;
    for (let s = 0, a = r.length; s < a; s++)
      r[s].getObjectsByProperty(e, n, i);
    return i;
  }
  getWorldPosition(e) {
    return this.updateWorldMatrix(!0, !1), e.setFromMatrixPosition(this.matrixWorld);
  }
  getWorldQuaternion(e) {
    return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Fi, e, pf), e;
  }
  getWorldScale(e) {
    return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Fi, mf, e), e;
  }
  getWorldDirection(e) {
    this.updateWorldMatrix(!0, !1);
    const n = this.matrixWorld.elements;
    return e.set(n[8], n[9], n[10]).normalize();
  }
  raycast() {
  }
  traverse(e) {
    e(this);
    const n = this.children;
    for (let i = 0, r = n.length; i < r; i++)
      n[i].traverse(e);
  }
  traverseVisible(e) {
    if (this.visible === !1) return;
    e(this);
    const n = this.children;
    for (let i = 0, r = n.length; i < r; i++)
      n[i].traverseVisible(e);
  }
  traverseAncestors(e) {
    const n = this.parent;
    n !== null && (e(n), n.traverseAncestors(e));
  }
  updateMatrix() {
    this.matrix.compose(this.position, this.quaternion, this.scale), this.matrixWorldNeedsUpdate = !0;
  }
  updateMatrixWorld(e) {
    this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || e) && (this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = !1, e = !0);
    const n = this.children;
    for (let i = 0, r = n.length; i < r; i++)
      n[i].updateMatrixWorld(e);
  }
  updateWorldMatrix(e, n) {
    const i = this.parent;
    if (e === !0 && i !== null && i.updateWorldMatrix(!0, !1), this.matrixAutoUpdate && this.updateMatrix(), this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), n === !0) {
      const r = this.children;
      for (let s = 0, a = r.length; s < a; s++)
        r[s].updateWorldMatrix(!1, !0);
    }
  }
  toJSON(e) {
    const n = e === void 0 || typeof e == "string", i = {};
    n && (e = {
      geometries: {},
      materials: {},
      textures: {},
      images: {},
      shapes: {},
      skeletons: {},
      animations: {},
      nodes: {}
    }, i.metadata = {
      version: 4.6,
      type: "Object",
      generator: "Object3D.toJSON"
    });
    const r = {};
    r.uuid = this.uuid, r.type = this.type, this.name !== "" && (r.name = this.name), this.castShadow === !0 && (r.castShadow = !0), this.receiveShadow === !0 && (r.receiveShadow = !0), this.visible === !1 && (r.visible = !1), this.frustumCulled === !1 && (r.frustumCulled = !1), this.renderOrder !== 0 && (r.renderOrder = this.renderOrder), Object.keys(this.userData).length > 0 && (r.userData = this.userData), r.layers = this.layers.mask, r.matrix = this.matrix.toArray(), r.up = this.up.toArray(), this.matrixAutoUpdate === !1 && (r.matrixAutoUpdate = !1), this.isInstancedMesh && (r.type = "InstancedMesh", r.count = this.count, r.instanceMatrix = this.instanceMatrix.toJSON(), this.instanceColor !== null && (r.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (r.type = "BatchedMesh", r.perObjectFrustumCulled = this.perObjectFrustumCulled, r.sortObjects = this.sortObjects, r.drawRanges = this._drawRanges, r.reservedRanges = this._reservedRanges, r.visibility = this._visibility, r.active = this._active, r.bounds = this._bounds.map((o) => ({
      boxInitialized: o.boxInitialized,
      boxMin: o.box.min.toArray(),
      boxMax: o.box.max.toArray(),
      sphereInitialized: o.sphereInitialized,
      sphereRadius: o.sphere.radius,
      sphereCenter: o.sphere.center.toArray()
    })), r.maxInstanceCount = this._maxInstanceCount, r.maxVertexCount = this._maxVertexCount, r.maxIndexCount = this._maxIndexCount, r.geometryInitialized = this._geometryInitialized, r.geometryCount = this._geometryCount, r.matricesTexture = this._matricesTexture.toJSON(e), this._colorsTexture !== null && (r.colorsTexture = this._colorsTexture.toJSON(e)), this.boundingSphere !== null && (r.boundingSphere = {
      center: r.boundingSphere.center.toArray(),
      radius: r.boundingSphere.radius
    }), this.boundingBox !== null && (r.boundingBox = {
      min: r.boundingBox.min.toArray(),
      max: r.boundingBox.max.toArray()
    }));
    function s(o, c) {
      return o[c.uuid] === void 0 && (o[c.uuid] = c.toJSON(e)), c.uuid;
    }
    if (this.isScene)
      this.background && (this.background.isColor ? r.background = this.background.toJSON() : this.background.isTexture && (r.background = this.background.toJSON(e).uuid)), this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== !0 && (r.environment = this.environment.toJSON(e).uuid);
    else if (this.isMesh || this.isLine || this.isPoints) {
      r.geometry = s(e.geometries, this.geometry);
      const o = this.geometry.parameters;
      if (o !== void 0 && o.shapes !== void 0) {
        const c = o.shapes;
        if (Array.isArray(c))
          for (let l = 0, h = c.length; l < h; l++) {
            const d = c[l];
            s(e.shapes, d);
          }
        else
          s(e.shapes, c);
      }
    }
    if (this.isSkinnedMesh && (r.bindMode = this.bindMode, r.bindMatrix = this.bindMatrix.toArray(), this.skeleton !== void 0 && (s(e.skeletons, this.skeleton), r.skeleton = this.skeleton.uuid)), this.material !== void 0)
      if (Array.isArray(this.material)) {
        const o = [];
        for (let c = 0, l = this.material.length; c < l; c++)
          o.push(s(e.materials, this.material[c]));
        r.material = o;
      } else
        r.material = s(e.materials, this.material);
    if (this.children.length > 0) {
      r.children = [];
      for (let o = 0; o < this.children.length; o++)
        r.children.push(this.children[o].toJSON(e).object);
    }
    if (this.animations.length > 0) {
      r.animations = [];
      for (let o = 0; o < this.animations.length; o++) {
        const c = this.animations[o];
        r.animations.push(s(e.animations, c));
      }
    }
    if (n) {
      const o = a(e.geometries), c = a(e.materials), l = a(e.textures), h = a(e.images), d = a(e.shapes), f = a(e.skeletons), u = a(e.animations), g = a(e.nodes);
      o.length > 0 && (i.geometries = o), c.length > 0 && (i.materials = c), l.length > 0 && (i.textures = l), h.length > 0 && (i.images = h), d.length > 0 && (i.shapes = d), f.length > 0 && (i.skeletons = f), u.length > 0 && (i.animations = u), g.length > 0 && (i.nodes = g);
    }
    return i.object = r, i;
    function a(o) {
      const c = [];
      for (const l in o) {
        const h = o[l];
        delete h.metadata, c.push(h);
      }
      return c;
    }
  }
  clone(e) {
    return new this.constructor().copy(this, e);
  }
  copy(e, n = !0) {
    if (this.name = e.name, this.up.copy(e.up), this.position.copy(e.position), this.rotation.order = e.rotation.order, this.quaternion.copy(e.quaternion), this.scale.copy(e.scale), this.matrix.copy(e.matrix), this.matrixWorld.copy(e.matrixWorld), this.matrixAutoUpdate = e.matrixAutoUpdate, this.matrixWorldAutoUpdate = e.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = e.matrixWorldNeedsUpdate, this.layers.mask = e.layers.mask, this.visible = e.visible, this.castShadow = e.castShadow, this.receiveShadow = e.receiveShadow, this.frustumCulled = e.frustumCulled, this.renderOrder = e.renderOrder, this.animations = e.animations.slice(), this.userData = JSON.parse(JSON.stringify(e.userData)), n === !0)
      for (let i = 0; i < e.children.length; i++) {
        const r = e.children[i];
        this.add(r.clone());
      }
    return this;
  }
}
pt.DEFAULT_UP = /* @__PURE__ */ new N(0, 1, 0);
pt.DEFAULT_MATRIX_AUTO_UPDATE = !0;
pt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0;
const Wt = /* @__PURE__ */ new N(), hn = /* @__PURE__ */ new N(), os = /* @__PURE__ */ new N(), dn = /* @__PURE__ */ new N(), si = /* @__PURE__ */ new N(), ai = /* @__PURE__ */ new N(), bo = /* @__PURE__ */ new N(), cs = /* @__PURE__ */ new N(), ls = /* @__PURE__ */ new N(), hs = /* @__PURE__ */ new N(), ds = /* @__PURE__ */ new st(), fs = /* @__PURE__ */ new st(), us = /* @__PURE__ */ new st();
class Xt {
  constructor(e = new N(), n = new N(), i = new N()) {
    this.a = e, this.b = n, this.c = i;
  }
  static getNormal(e, n, i, r) {
    r.subVectors(i, n), Wt.subVectors(e, n), r.cross(Wt);
    const s = r.lengthSq();
    return s > 0 ? r.multiplyScalar(1 / Math.sqrt(s)) : r.set(0, 0, 0);
  }
  // static/instance method to calculate barycentric coordinates
  // based on: http://www.blackpawn.com/texts/pointinpoly/default.html
  static getBarycoord(e, n, i, r, s) {
    Wt.subVectors(r, n), hn.subVectors(i, n), os.subVectors(e, n);
    const a = Wt.dot(Wt), o = Wt.dot(hn), c = Wt.dot(os), l = hn.dot(hn), h = hn.dot(os), d = a * l - o * o;
    if (d === 0)
      return s.set(0, 0, 0), null;
    const f = 1 / d, u = (l * c - o * h) * f, g = (a * h - o * c) * f;
    return s.set(1 - u - g, g, u);
  }
  static containsPoint(e, n, i, r) {
    return this.getBarycoord(e, n, i, r, dn) === null ? !1 : dn.x >= 0 && dn.y >= 0 && dn.x + dn.y <= 1;
  }
  static getInterpolation(e, n, i, r, s, a, o, c) {
    return this.getBarycoord(e, n, i, r, dn) === null ? (c.x = 0, c.y = 0, "z" in c && (c.z = 0), "w" in c && (c.w = 0), null) : (c.setScalar(0), c.addScaledVector(s, dn.x), c.addScaledVector(a, dn.y), c.addScaledVector(o, dn.z), c);
  }
  static getInterpolatedAttribute(e, n, i, r, s, a) {
    return ds.setScalar(0), fs.setScalar(0), us.setScalar(0), ds.fromBufferAttribute(e, n), fs.fromBufferAttribute(e, i), us.fromBufferAttribute(e, r), a.setScalar(0), a.addScaledVector(ds, s.x), a.addScaledVector(fs, s.y), a.addScaledVector(us, s.z), a;
  }
  static isFrontFacing(e, n, i, r) {
    return Wt.subVectors(i, n), hn.subVectors(e, n), Wt.cross(hn).dot(r) < 0;
  }
  set(e, n, i) {
    return this.a.copy(e), this.b.copy(n), this.c.copy(i), this;
  }
  setFromPointsAndIndices(e, n, i, r) {
    return this.a.copy(e[n]), this.b.copy(e[i]), this.c.copy(e[r]), this;
  }
  setFromAttributeAndIndices(e, n, i, r) {
    return this.a.fromBufferAttribute(e, n), this.b.fromBufferAttribute(e, i), this.c.fromBufferAttribute(e, r), this;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(e) {
    return this.a.copy(e.a), this.b.copy(e.b), this.c.copy(e.c), this;
  }
  getArea() {
    return Wt.subVectors(this.c, this.b), hn.subVectors(this.a, this.b), Wt.cross(hn).length() * 0.5;
  }
  getMidpoint(e) {
    return e.addVectors(this.a, this.b).add(this.c).multiplyScalar(1 / 3);
  }
  getNormal(e) {
    return Xt.getNormal(this.a, this.b, this.c, e);
  }
  getPlane(e) {
    return e.setFromCoplanarPoints(this.a, this.b, this.c);
  }
  getBarycoord(e, n) {
    return Xt.getBarycoord(e, this.a, this.b, this.c, n);
  }
  getInterpolation(e, n, i, r, s) {
    return Xt.getInterpolation(e, this.a, this.b, this.c, n, i, r, s);
  }
  containsPoint(e) {
    return Xt.containsPoint(e, this.a, this.b, this.c);
  }
  isFrontFacing(e) {
    return Xt.isFrontFacing(this.a, this.b, this.c, e);
  }
  intersectsBox(e) {
    return e.intersectsTriangle(this);
  }
  closestPointToPoint(e, n) {
    const i = this.a, r = this.b, s = this.c;
    let a, o;
    si.subVectors(r, i), ai.subVectors(s, i), cs.subVectors(e, i);
    const c = si.dot(cs), l = ai.dot(cs);
    if (c <= 0 && l <= 0)
      return n.copy(i);
    ls.subVectors(e, r);
    const h = si.dot(ls), d = ai.dot(ls);
    if (h >= 0 && d <= h)
      return n.copy(r);
    const f = c * d - h * l;
    if (f <= 0 && c >= 0 && h <= 0)
      return a = c / (c - h), n.copy(i).addScaledVector(si, a);
    hs.subVectors(e, s);
    const u = si.dot(hs), g = ai.dot(hs);
    if (g >= 0 && u <= g)
      return n.copy(s);
    const _ = u * l - c * g;
    if (_ <= 0 && l >= 0 && g <= 0)
      return o = l / (l - g), n.copy(i).addScaledVector(ai, o);
    const p = h * g - u * d;
    if (p <= 0 && d - h >= 0 && u - g >= 0)
      return bo.subVectors(s, r), o = (d - h) / (d - h + (u - g)), n.copy(r).addScaledVector(bo, o);
    const m = 1 / (p + _ + f);
    return a = _ * m, o = f * m, n.copy(i).addScaledVector(si, a).addScaledVector(ai, o);
  }
  equals(e) {
    return e.a.equals(this.a) && e.b.equals(this.b) && e.c.equals(this.c);
  }
}
const qc = {
  aliceblue: 15792383,
  antiquewhite: 16444375,
  aqua: 65535,
  aquamarine: 8388564,
  azure: 15794175,
  beige: 16119260,
  bisque: 16770244,
  black: 0,
  blanchedalmond: 16772045,
  blue: 255,
  blueviolet: 9055202,
  brown: 10824234,
  burlywood: 14596231,
  cadetblue: 6266528,
  chartreuse: 8388352,
  chocolate: 13789470,
  coral: 16744272,
  cornflowerblue: 6591981,
  cornsilk: 16775388,
  crimson: 14423100,
  cyan: 65535,
  darkblue: 139,
  darkcyan: 35723,
  darkgoldenrod: 12092939,
  darkgray: 11119017,
  darkgreen: 25600,
  darkgrey: 11119017,
  darkkhaki: 12433259,
  darkmagenta: 9109643,
  darkolivegreen: 5597999,
  darkorange: 16747520,
  darkorchid: 10040012,
  darkred: 9109504,
  darksalmon: 15308410,
  darkseagreen: 9419919,
  darkslateblue: 4734347,
  darkslategray: 3100495,
  darkslategrey: 3100495,
  darkturquoise: 52945,
  darkviolet: 9699539,
  deeppink: 16716947,
  deepskyblue: 49151,
  dimgray: 6908265,
  dimgrey: 6908265,
  dodgerblue: 2003199,
  firebrick: 11674146,
  floralwhite: 16775920,
  forestgreen: 2263842,
  fuchsia: 16711935,
  gainsboro: 14474460,
  ghostwhite: 16316671,
  gold: 16766720,
  goldenrod: 14329120,
  gray: 8421504,
  green: 32768,
  greenyellow: 11403055,
  grey: 8421504,
  honeydew: 15794160,
  hotpink: 16738740,
  indianred: 13458524,
  indigo: 4915330,
  ivory: 16777200,
  khaki: 15787660,
  lavender: 15132410,
  lavenderblush: 16773365,
  lawngreen: 8190976,
  lemonchiffon: 16775885,
  lightblue: 11393254,
  lightcoral: 15761536,
  lightcyan: 14745599,
  lightgoldenrodyellow: 16448210,
  lightgray: 13882323,
  lightgreen: 9498256,
  lightgrey: 13882323,
  lightpink: 16758465,
  lightsalmon: 16752762,
  lightseagreen: 2142890,
  lightskyblue: 8900346,
  lightslategray: 7833753,
  lightslategrey: 7833753,
  lightsteelblue: 11584734,
  lightyellow: 16777184,
  lime: 65280,
  limegreen: 3329330,
  linen: 16445670,
  magenta: 16711935,
  maroon: 8388608,
  mediumaquamarine: 6737322,
  mediumblue: 205,
  mediumorchid: 12211667,
  mediumpurple: 9662683,
  mediumseagreen: 3978097,
  mediumslateblue: 8087790,
  mediumspringgreen: 64154,
  mediumturquoise: 4772300,
  mediumvioletred: 13047173,
  midnightblue: 1644912,
  mintcream: 16121850,
  mistyrose: 16770273,
  moccasin: 16770229,
  navajowhite: 16768685,
  navy: 128,
  oldlace: 16643558,
  olive: 8421376,
  olivedrab: 7048739,
  orange: 16753920,
  orangered: 16729344,
  orchid: 14315734,
  palegoldenrod: 15657130,
  palegreen: 10025880,
  paleturquoise: 11529966,
  palevioletred: 14381203,
  papayawhip: 16773077,
  peachpuff: 16767673,
  peru: 13468991,
  pink: 16761035,
  plum: 14524637,
  powderblue: 11591910,
  purple: 8388736,
  rebeccapurple: 6697881,
  red: 16711680,
  rosybrown: 12357519,
  royalblue: 4286945,
  saddlebrown: 9127187,
  salmon: 16416882,
  sandybrown: 16032864,
  seagreen: 3050327,
  seashell: 16774638,
  sienna: 10506797,
  silver: 12632256,
  skyblue: 8900331,
  slateblue: 6970061,
  slategray: 7372944,
  slategrey: 7372944,
  snow: 16775930,
  springgreen: 65407,
  steelblue: 4620980,
  tan: 13808780,
  teal: 32896,
  thistle: 14204888,
  tomato: 16737095,
  turquoise: 4251856,
  violet: 15631086,
  wheat: 16113331,
  white: 16777215,
  whitesmoke: 16119285,
  yellow: 16776960,
  yellowgreen: 10145074
}, Tn = { h: 0, s: 0, l: 0 }, sr = { h: 0, s: 0, l: 0 };
function ps(t, e, n) {
  return n < 0 && (n += 1), n > 1 && (n -= 1), n < 1 / 6 ? t + (e - t) * 6 * n : n < 1 / 2 ? e : n < 2 / 3 ? t + (e - t) * 6 * (2 / 3 - n) : t;
}
class Oe {
  constructor(e, n, i) {
    return this.isColor = !0, this.r = 1, this.g = 1, this.b = 1, this.set(e, n, i);
  }
  set(e, n, i) {
    if (n === void 0 && i === void 0) {
      const r = e;
      r && r.isColor ? this.copy(r) : typeof r == "number" ? this.setHex(r) : typeof r == "string" && this.setStyle(r);
    } else
      this.setRGB(e, n, i);
    return this;
  }
  setScalar(e) {
    return this.r = e, this.g = e, this.b = e, this;
  }
  setHex(e, n = zt) {
    return e = Math.floor(e), this.r = (e >> 16 & 255) / 255, this.g = (e >> 8 & 255) / 255, this.b = (e & 255) / 255, Ge.toWorkingColorSpace(this, n), this;
  }
  setRGB(e, n, i, r = Ge.workingColorSpace) {
    return this.r = e, this.g = n, this.b = i, Ge.toWorkingColorSpace(this, r), this;
  }
  setHSL(e, n, i, r = Ge.workingColorSpace) {
    if (e = Jd(e, 1), n = bt(n, 0, 1), i = bt(i, 0, 1), n === 0)
      this.r = this.g = this.b = i;
    else {
      const s = i <= 0.5 ? i * (1 + n) : i + n - i * n, a = 2 * i - s;
      this.r = ps(a, s, e + 1 / 3), this.g = ps(a, s, e), this.b = ps(a, s, e - 1 / 3);
    }
    return Ge.toWorkingColorSpace(this, r), this;
  }
  setStyle(e, n = zt) {
    function i(s) {
      s !== void 0 && parseFloat(s) < 1 && console.warn("THREE.Color: Alpha component of " + e + " will be ignored.");
    }
    let r;
    if (r = /^(\w+)\(([^\)]*)\)/.exec(e)) {
      let s;
      const a = r[1], o = r[2];
      switch (a) {
        case "rgb":
        case "rgba":
          if (s = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))
            return i(s[4]), this.setRGB(
              Math.min(255, parseInt(s[1], 10)) / 255,
              Math.min(255, parseInt(s[2], 10)) / 255,
              Math.min(255, parseInt(s[3], 10)) / 255,
              n
            );
          if (s = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))
            return i(s[4]), this.setRGB(
              Math.min(100, parseInt(s[1], 10)) / 100,
              Math.min(100, parseInt(s[2], 10)) / 100,
              Math.min(100, parseInt(s[3], 10)) / 100,
              n
            );
          break;
        case "hsl":
        case "hsla":
          if (s = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))
            return i(s[4]), this.setHSL(
              parseFloat(s[1]) / 360,
              parseFloat(s[2]) / 100,
              parseFloat(s[3]) / 100,
              n
            );
          break;
        default:
          console.warn("THREE.Color: Unknown color model " + e);
      }
    } else if (r = /^\#([A-Fa-f\d]+)$/.exec(e)) {
      const s = r[1], a = s.length;
      if (a === 3)
        return this.setRGB(
          parseInt(s.charAt(0), 16) / 15,
          parseInt(s.charAt(1), 16) / 15,
          parseInt(s.charAt(2), 16) / 15,
          n
        );
      if (a === 6)
        return this.setHex(parseInt(s, 16), n);
      console.warn("THREE.Color: Invalid hex color " + e);
    } else if (e && e.length > 0)
      return this.setColorName(e, n);
    return this;
  }
  setColorName(e, n = zt) {
    const i = qc[e.toLowerCase()];
    return i !== void 0 ? this.setHex(i, n) : console.warn("THREE.Color: Unknown color " + e), this;
  }
  clone() {
    return new this.constructor(this.r, this.g, this.b);
  }
  copy(e) {
    return this.r = e.r, this.g = e.g, this.b = e.b, this;
  }
  copySRGBToLinear(e) {
    return this.r = pn(e.r), this.g = pn(e.g), this.b = pn(e.b), this;
  }
  copyLinearToSRGB(e) {
    return this.r = Mi(e.r), this.g = Mi(e.g), this.b = Mi(e.b), this;
  }
  convertSRGBToLinear() {
    return this.copySRGBToLinear(this), this;
  }
  convertLinearToSRGB() {
    return this.copyLinearToSRGB(this), this;
  }
  getHex(e = zt) {
    return Ge.fromWorkingColorSpace(yt.copy(this), e), Math.round(bt(yt.r * 255, 0, 255)) * 65536 + Math.round(bt(yt.g * 255, 0, 255)) * 256 + Math.round(bt(yt.b * 255, 0, 255));
  }
  getHexString(e = zt) {
    return ("000000" + this.getHex(e).toString(16)).slice(-6);
  }
  getHSL(e, n = Ge.workingColorSpace) {
    Ge.fromWorkingColorSpace(yt.copy(this), n);
    const i = yt.r, r = yt.g, s = yt.b, a = Math.max(i, r, s), o = Math.min(i, r, s);
    let c, l;
    const h = (o + a) / 2;
    if (o === a)
      c = 0, l = 0;
    else {
      const d = a - o;
      switch (l = h <= 0.5 ? d / (a + o) : d / (2 - a - o), a) {
        case i:
          c = (r - s) / d + (r < s ? 6 : 0);
          break;
        case r:
          c = (s - i) / d + 2;
          break;
        case s:
          c = (i - r) / d + 4;
          break;
      }
      c /= 6;
    }
    return e.h = c, e.s = l, e.l = h, e;
  }
  getRGB(e, n = Ge.workingColorSpace) {
    return Ge.fromWorkingColorSpace(yt.copy(this), n), e.r = yt.r, e.g = yt.g, e.b = yt.b, e;
  }
  getStyle(e = zt) {
    Ge.fromWorkingColorSpace(yt.copy(this), e);
    const n = yt.r, i = yt.g, r = yt.b;
    return e !== zt ? `color(${e} ${n.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})` : `rgb(${Math.round(n * 255)},${Math.round(i * 255)},${Math.round(r * 255)})`;
  }
  offsetHSL(e, n, i) {
    return this.getHSL(Tn), this.setHSL(Tn.h + e, Tn.s + n, Tn.l + i);
  }
  add(e) {
    return this.r += e.r, this.g += e.g, this.b += e.b, this;
  }
  addColors(e, n) {
    return this.r = e.r + n.r, this.g = e.g + n.g, this.b = e.b + n.b, this;
  }
  addScalar(e) {
    return this.r += e, this.g += e, this.b += e, this;
  }
  sub(e) {
    return this.r = Math.max(0, this.r - e.r), this.g = Math.max(0, this.g - e.g), this.b = Math.max(0, this.b - e.b), this;
  }
  multiply(e) {
    return this.r *= e.r, this.g *= e.g, this.b *= e.b, this;
  }
  multiplyScalar(e) {
    return this.r *= e, this.g *= e, this.b *= e, this;
  }
  lerp(e, n) {
    return this.r += (e.r - this.r) * n, this.g += (e.g - this.g) * n, this.b += (e.b - this.b) * n, this;
  }
  lerpColors(e, n, i) {
    return this.r = e.r + (n.r - e.r) * i, this.g = e.g + (n.g - e.g) * i, this.b = e.b + (n.b - e.b) * i, this;
  }
  lerpHSL(e, n) {
    this.getHSL(Tn), e.getHSL(sr);
    const i = Zr(Tn.h, sr.h, n), r = Zr(Tn.s, sr.s, n), s = Zr(Tn.l, sr.l, n);
    return this.setHSL(i, r, s), this;
  }
  setFromVector3(e) {
    return this.r = e.x, this.g = e.y, this.b = e.z, this;
  }
  applyMatrix3(e) {
    const n = this.r, i = this.g, r = this.b, s = e.elements;
    return this.r = s[0] * n + s[3] * i + s[6] * r, this.g = s[1] * n + s[4] * i + s[7] * r, this.b = s[2] * n + s[5] * i + s[8] * r, this;
  }
  equals(e) {
    return e.r === this.r && e.g === this.g && e.b === this.b;
  }
  fromArray(e, n = 0) {
    return this.r = e[n], this.g = e[n + 1], this.b = e[n + 2], this;
  }
  toArray(e = [], n = 0) {
    return e[n] = this.r, e[n + 1] = this.g, e[n + 2] = this.b, e;
  }
  fromBufferAttribute(e, n) {
    return this.r = e.getX(n), this.g = e.getY(n), this.b = e.getZ(n), this;
  }
  toJSON() {
    return this.getHex();
  }
  *[Symbol.iterator]() {
    yield this.r, yield this.g, yield this.b;
  }
}
const yt = /* @__PURE__ */ new Oe();
Oe.NAMES = qc;
let _f = 0;
class Ri extends $n {
  static get type() {
    return "Material";
  }
  get type() {
    return this.constructor.type;
  }
  set type(e) {
  }
  constructor() {
    super(), this.isMaterial = !0, Object.defineProperty(this, "id", { value: _f++ }), this.uuid = $i(), this.name = "", this.blending = vi, this.side = Pn, this.vertexColors = !1, this.opacity = 1, this.transparent = !1, this.alphaHash = !1, this.blendSrc = Rs, this.blendDst = Cs, this.blendEquation = kn, this.blendSrcAlpha = null, this.blendDstAlpha = null, this.blendEquationAlpha = null, this.blendColor = new Oe(0, 0, 0), this.blendAlpha = 0, this.depthFunc = yi, this.depthTest = !0, this.depthWrite = !0, this.stencilWriteMask = 255, this.stencilFunc = oo, this.stencilRef = 0, this.stencilFuncMask = 255, this.stencilFail = Zn, this.stencilZFail = Zn, this.stencilZPass = Zn, this.stencilWrite = !1, this.clippingPlanes = null, this.clipIntersection = !1, this.clipShadows = !1, this.shadowSide = null, this.colorWrite = !0, this.precision = null, this.polygonOffset = !1, this.polygonOffsetFactor = 0, this.polygonOffsetUnits = 0, this.dithering = !1, this.alphaToCoverage = !1, this.premultipliedAlpha = !1, this.forceSinglePass = !1, this.visible = !0, this.toneMapped = !0, this.userData = {}, this.version = 0, this._alphaTest = 0;
  }
  get alphaTest() {
    return this._alphaTest;
  }
  set alphaTest(e) {
    this._alphaTest > 0 != e > 0 && this.version++, this._alphaTest = e;
  }
  // onBeforeRender and onBeforeCompile only supported in WebGLRenderer
  onBeforeRender() {
  }
  onBeforeCompile() {
  }
  customProgramCacheKey() {
    return this.onBeforeCompile.toString();
  }
  setValues(e) {
    if (e !== void 0)
      for (const n in e) {
        const i = e[n];
        if (i === void 0) {
          console.warn(`THREE.Material: parameter '${n}' has value of undefined.`);
          continue;
        }
        const r = this[n];
        if (r === void 0) {
          console.warn(`THREE.Material: '${n}' is not a property of THREE.${this.type}.`);
          continue;
        }
        r && r.isColor ? r.set(i) : r && r.isVector3 && i && i.isVector3 ? r.copy(i) : this[n] = i;
      }
  }
  toJSON(e) {
    const n = e === void 0 || typeof e == "string";
    n && (e = {
      textures: {},
      images: {}
    });
    const i = {
      metadata: {
        version: 4.6,
        type: "Material",
        generator: "Material.toJSON"
      }
    };
    i.uuid = this.uuid, i.type = this.type, this.name !== "" && (i.name = this.name), this.color && this.color.isColor && (i.color = this.color.getHex()), this.roughness !== void 0 && (i.roughness = this.roughness), this.metalness !== void 0 && (i.metalness = this.metalness), this.sheen !== void 0 && (i.sheen = this.sheen), this.sheenColor && this.sheenColor.isColor && (i.sheenColor = this.sheenColor.getHex()), this.sheenRoughness !== void 0 && (i.sheenRoughness = this.sheenRoughness), this.emissive && this.emissive.isColor && (i.emissive = this.emissive.getHex()), this.emissiveIntensity !== void 0 && this.emissiveIntensity !== 1 && (i.emissiveIntensity = this.emissiveIntensity), this.specular && this.specular.isColor && (i.specular = this.specular.getHex()), this.specularIntensity !== void 0 && (i.specularIntensity = this.specularIntensity), this.specularColor && this.specularColor.isColor && (i.specularColor = this.specularColor.getHex()), this.shininess !== void 0 && (i.shininess = this.shininess), this.clearcoat !== void 0 && (i.clearcoat = this.clearcoat), this.clearcoatRoughness !== void 0 && (i.clearcoatRoughness = this.clearcoatRoughness), this.clearcoatMap && this.clearcoatMap.isTexture && (i.clearcoatMap = this.clearcoatMap.toJSON(e).uuid), this.clearcoatRoughnessMap && this.clearcoatRoughnessMap.isTexture && (i.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(e).uuid), this.clearcoatNormalMap && this.clearcoatNormalMap.isTexture && (i.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(e).uuid, i.clearcoatNormalScale = this.clearcoatNormalScale.toArray()), this.dispersion !== void 0 && (i.dispersion = this.dispersion), this.iridescence !== void 0 && (i.iridescence = this.iridescence), this.iridescenceIOR !== void 0 && (i.iridescenceIOR = this.iridescenceIOR), this.iridescenceThicknessRange !== void 0 && (i.iridescenceThicknessRange = this.iridescenceThicknessRange), this.iridescenceMap && this.iridescenceMap.isTexture && (i.iridescenceMap = this.iridescenceMap.toJSON(e).uuid), this.iridescenceThicknessMap && this.iridescenceThicknessMap.isTexture && (i.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(e).uuid), this.anisotropy !== void 0 && (i.anisotropy = this.anisotropy), this.anisotropyRotation !== void 0 && (i.anisotropyRotation = this.anisotropyRotation), this.anisotropyMap && this.anisotropyMap.isTexture && (i.anisotropyMap = this.anisotropyMap.toJSON(e).uuid), this.map && this.map.isTexture && (i.map = this.map.toJSON(e).uuid), this.matcap && this.matcap.isTexture && (i.matcap = this.matcap.toJSON(e).uuid), this.alphaMap && this.alphaMap.isTexture && (i.alphaMap = this.alphaMap.toJSON(e).uuid), this.lightMap && this.lightMap.isTexture && (i.lightMap = this.lightMap.toJSON(e).uuid, i.lightMapIntensity = this.lightMapIntensity), this.aoMap && this.aoMap.isTexture && (i.aoMap = this.aoMap.toJSON(e).uuid, i.aoMapIntensity = this.aoMapIntensity), this.bumpMap && this.bumpMap.isTexture && (i.bumpMap = this.bumpMap.toJSON(e).uuid, i.bumpScale = this.bumpScale), this.normalMap && this.normalMap.isTexture && (i.normalMap = this.normalMap.toJSON(e).uuid, i.normalMapType = this.normalMapType, i.normalScale = this.normalScale.toArray()), this.displacementMap && this.displacementMap.isTexture && (i.displacementMap = this.displacementMap.toJSON(e).uuid, i.displacementScale = this.displacementScale, i.displacementBias = this.displacementBias), this.roughnessMap && this.roughnessMap.isTexture && (i.roughnessMap = this.roughnessMap.toJSON(e).uuid), this.metalnessMap && this.metalnessMap.isTexture && (i.metalnessMap = this.metalnessMap.toJSON(e).uuid), this.emissiveMap && this.emissiveMap.isTexture && (i.emissiveMap = this.emissiveMap.toJSON(e).uuid), this.specularMap && this.specularMap.isTexture && (i.specularMap = this.specularMap.toJSON(e).uuid), this.specularIntensityMap && this.specularIntensityMap.isTexture && (i.specularIntensityMap = this.specularIntensityMap.toJSON(e).uuid), this.specularColorMap && this.specularColorMap.isTexture && (i.specularColorMap = this.specularColorMap.toJSON(e).uuid), this.envMap && this.envMap.isTexture && (i.envMap = this.envMap.toJSON(e).uuid, this.combine !== void 0 && (i.combine = this.combine)), this.envMapRotation !== void 0 && (i.envMapRotation = this.envMapRotation.toArray()), this.envMapIntensity !== void 0 && (i.envMapIntensity = this.envMapIntensity), this.reflectivity !== void 0 && (i.reflectivity = this.reflectivity), this.refractionRatio !== void 0 && (i.refractionRatio = this.refractionRatio), this.gradientMap && this.gradientMap.isTexture && (i.gradientMap = this.gradientMap.toJSON(e).uuid), this.transmission !== void 0 && (i.transmission = this.transmission), this.transmissionMap && this.transmissionMap.isTexture && (i.transmissionMap = this.transmissionMap.toJSON(e).uuid), this.thickness !== void 0 && (i.thickness = this.thickness), this.thicknessMap && this.thicknessMap.isTexture && (i.thicknessMap = this.thicknessMap.toJSON(e).uuid), this.attenuationDistance !== void 0 && this.attenuationDistance !== 1 / 0 && (i.attenuationDistance = this.attenuationDistance), this.attenuationColor !== void 0 && (i.attenuationColor = this.attenuationColor.getHex()), this.size !== void 0 && (i.size = this.size), this.shadowSide !== null && (i.shadowSide = this.shadowSide), this.sizeAttenuation !== void 0 && (i.sizeAttenuation = this.sizeAttenuation), this.blending !== vi && (i.blending = this.blending), this.side !== Pn && (i.side = this.side), this.vertexColors === !0 && (i.vertexColors = !0), this.opacity < 1 && (i.opacity = this.opacity), this.transparent === !0 && (i.transparent = !0), this.blendSrc !== Rs && (i.blendSrc = this.blendSrc), this.blendDst !== Cs && (i.blendDst = this.blendDst), this.blendEquation !== kn && (i.blendEquation = this.blendEquation), this.blendSrcAlpha !== null && (i.blendSrcAlpha = this.blendSrcAlpha), this.blendDstAlpha !== null && (i.blendDstAlpha = this.blendDstAlpha), this.blendEquationAlpha !== null && (i.blendEquationAlpha = this.blendEquationAlpha), this.blendColor && this.blendColor.isColor && (i.blendColor = this.blendColor.getHex()), this.blendAlpha !== 0 && (i.blendAlpha = this.blendAlpha), this.depthFunc !== yi && (i.depthFunc = this.depthFunc), this.depthTest === !1 && (i.depthTest = this.depthTest), this.depthWrite === !1 && (i.depthWrite = this.depthWrite), this.colorWrite === !1 && (i.colorWrite = this.colorWrite), this.stencilWriteMask !== 255 && (i.stencilWriteMask = this.stencilWriteMask), this.stencilFunc !== oo && (i.stencilFunc = this.stencilFunc), this.stencilRef !== 0 && (i.stencilRef = this.stencilRef), this.stencilFuncMask !== 255 && (i.stencilFuncMask = this.stencilFuncMask), this.stencilFail !== Zn && (i.stencilFail = this.stencilFail), this.stencilZFail !== Zn && (i.stencilZFail = this.stencilZFail), this.stencilZPass !== Zn && (i.stencilZPass = this.stencilZPass), this.stencilWrite === !0 && (i.stencilWrite = this.stencilWrite), this.rotation !== void 0 && this.rotation !== 0 && (i.rotation = this.rotation), this.polygonOffset === !0 && (i.polygonOffset = !0), this.polygonOffsetFactor !== 0 && (i.polygonOffsetFactor = this.polygonOffsetFactor), this.polygonOffsetUnits !== 0 && (i.polygonOffsetUnits = this.polygonOffsetUnits), this.linewidth !== void 0 && this.linewidth !== 1 && (i.linewidth = this.linewidth), this.dashSize !== void 0 && (i.dashSize = this.dashSize), this.gapSize !== void 0 && (i.gapSize = this.gapSize), this.scale !== void 0 && (i.scale = this.scale), this.dithering === !0 && (i.dithering = !0), this.alphaTest > 0 && (i.alphaTest = this.alphaTest), this.alphaHash === !0 && (i.alphaHash = !0), this.alphaToCoverage === !0 && (i.alphaToCoverage = !0), this.premultipliedAlpha === !0 && (i.premultipliedAlpha = !0), this.forceSinglePass === !0 && (i.forceSinglePass = !0), this.wireframe === !0 && (i.wireframe = !0), this.wireframeLinewidth > 1 && (i.wireframeLinewidth = this.wireframeLinewidth), this.wireframeLinecap !== "round" && (i.wireframeLinecap = this.wireframeLinecap), this.wireframeLinejoin !== "round" && (i.wireframeLinejoin = this.wireframeLinejoin), this.flatShading === !0 && (i.flatShading = !0), this.visible === !1 && (i.visible = !1), this.toneMapped === !1 && (i.toneMapped = !1), this.fog === !1 && (i.fog = !1), Object.keys(this.userData).length > 0 && (i.userData = this.userData);
    function r(s) {
      const a = [];
      for (const o in s) {
        const c = s[o];
        delete c.metadata, a.push(c);
      }
      return a;
    }
    if (n) {
      const s = r(e.textures), a = r(e.images);
      s.length > 0 && (i.textures = s), a.length > 0 && (i.images = a);
    }
    return i;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(e) {
    this.name = e.name, this.blending = e.blending, this.side = e.side, this.vertexColors = e.vertexColors, this.opacity = e.opacity, this.transparent = e.transparent, this.blendSrc = e.blendSrc, this.blendDst = e.blendDst, this.blendEquation = e.blendEquation, this.blendSrcAlpha = e.blendSrcAlpha, this.blendDstAlpha = e.blendDstAlpha, this.blendEquationAlpha = e.blendEquationAlpha, this.blendColor.copy(e.blendColor), this.blendAlpha = e.blendAlpha, this.depthFunc = e.depthFunc, this.depthTest = e.depthTest, this.depthWrite = e.depthWrite, this.stencilWriteMask = e.stencilWriteMask, this.stencilFunc = e.stencilFunc, this.stencilRef = e.stencilRef, this.stencilFuncMask = e.stencilFuncMask, this.stencilFail = e.stencilFail, this.stencilZFail = e.stencilZFail, this.stencilZPass = e.stencilZPass, this.stencilWrite = e.stencilWrite;
    const n = e.clippingPlanes;
    let i = null;
    if (n !== null) {
      const r = n.length;
      i = new Array(r);
      for (let s = 0; s !== r; ++s)
        i[s] = n[s].clone();
    }
    return this.clippingPlanes = i, this.clipIntersection = e.clipIntersection, this.clipShadows = e.clipShadows, this.shadowSide = e.shadowSide, this.colorWrite = e.colorWrite, this.precision = e.precision, this.polygonOffset = e.polygonOffset, this.polygonOffsetFactor = e.polygonOffsetFactor, this.polygonOffsetUnits = e.polygonOffsetUnits, this.dithering = e.dithering, this.alphaTest = e.alphaTest, this.alphaHash = e.alphaHash, this.alphaToCoverage = e.alphaToCoverage, this.premultipliedAlpha = e.premultipliedAlpha, this.forceSinglePass = e.forceSinglePass, this.visible = e.visible, this.toneMapped = e.toneMapped, this.userData = JSON.parse(JSON.stringify(e.userData)), this;
  }
  dispose() {
    this.dispatchEvent({ type: "dispose" });
  }
  set needsUpdate(e) {
    e === !0 && this.version++;
  }
  onBuild() {
    console.warn("Material: onBuild() has been removed.");
  }
}
class Vr extends Ri {
  static get type() {
    return "MeshBasicMaterial";
  }
  constructor(e) {
    super(), this.isMeshBasicMaterial = !0, this.color = new Oe(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new gn(), this.combine = Dc, this.reflectivity = 1, this.refractionRatio = 0.98, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.fog = !0, this.setValues(e);
  }
  copy(e) {
    return super.copy(e), this.color.copy(e.color), this.map = e.map, this.lightMap = e.lightMap, this.lightMapIntensity = e.lightMapIntensity, this.aoMap = e.aoMap, this.aoMapIntensity = e.aoMapIntensity, this.specularMap = e.specularMap, this.alphaMap = e.alphaMap, this.envMap = e.envMap, this.envMapRotation.copy(e.envMapRotation), this.combine = e.combine, this.reflectivity = e.reflectivity, this.refractionRatio = e.refractionRatio, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.wireframeLinecap = e.wireframeLinecap, this.wireframeLinejoin = e.wireframeLinejoin, this.fog = e.fog, this;
  }
}
const ot = /* @__PURE__ */ new N(), ar = /* @__PURE__ */ new we();
class ht {
  constructor(e, n, i = !1) {
    if (Array.isArray(e))
      throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");
    this.isBufferAttribute = !0, this.name = "", this.array = e, this.itemSize = n, this.count = e !== void 0 ? e.length / n : 0, this.normalized = i, this.usage = co, this.updateRanges = [], this.gpuType = en, this.version = 0;
  }
  onUploadCallback() {
  }
  set needsUpdate(e) {
    e === !0 && this.version++;
  }
  setUsage(e) {
    return this.usage = e, this;
  }
  addUpdateRange(e, n) {
    this.updateRanges.push({ start: e, count: n });
  }
  clearUpdateRanges() {
    this.updateRanges.length = 0;
  }
  copy(e) {
    return this.name = e.name, this.array = new e.array.constructor(e.array), this.itemSize = e.itemSize, this.count = e.count, this.normalized = e.normalized, this.usage = e.usage, this.gpuType = e.gpuType, this;
  }
  copyAt(e, n, i) {
    e *= this.itemSize, i *= n.itemSize;
    for (let r = 0, s = this.itemSize; r < s; r++)
      this.array[e + r] = n.array[i + r];
    return this;
  }
  copyArray(e) {
    return this.array.set(e), this;
  }
  applyMatrix3(e) {
    if (this.itemSize === 2)
      for (let n = 0, i = this.count; n < i; n++)
        ar.fromBufferAttribute(this, n), ar.applyMatrix3(e), this.setXY(n, ar.x, ar.y);
    else if (this.itemSize === 3)
      for (let n = 0, i = this.count; n < i; n++)
        ot.fromBufferAttribute(this, n), ot.applyMatrix3(e), this.setXYZ(n, ot.x, ot.y, ot.z);
    return this;
  }
  applyMatrix4(e) {
    for (let n = 0, i = this.count; n < i; n++)
      ot.fromBufferAttribute(this, n), ot.applyMatrix4(e), this.setXYZ(n, ot.x, ot.y, ot.z);
    return this;
  }
  applyNormalMatrix(e) {
    for (let n = 0, i = this.count; n < i; n++)
      ot.fromBufferAttribute(this, n), ot.applyNormalMatrix(e), this.setXYZ(n, ot.x, ot.y, ot.z);
    return this;
  }
  transformDirection(e) {
    for (let n = 0, i = this.count; n < i; n++)
      ot.fromBufferAttribute(this, n), ot.transformDirection(e), this.setXYZ(n, ot.x, ot.y, ot.z);
    return this;
  }
  set(e, n = 0) {
    return this.array.set(e, n), this;
  }
  getComponent(e, n) {
    let i = this.array[e * this.itemSize + n];
    return this.normalized && (i = Ii(i, this.array)), i;
  }
  setComponent(e, n, i) {
    return this.normalized && (i = wt(i, this.array)), this.array[e * this.itemSize + n] = i, this;
  }
  getX(e) {
    let n = this.array[e * this.itemSize];
    return this.normalized && (n = Ii(n, this.array)), n;
  }
  setX(e, n) {
    return this.normalized && (n = wt(n, this.array)), this.array[e * this.itemSize] = n, this;
  }
  getY(e) {
    let n = this.array[e * this.itemSize + 1];
    return this.normalized && (n = Ii(n, this.array)), n;
  }
  setY(e, n) {
    return this.normalized && (n = wt(n, this.array)), this.array[e * this.itemSize + 1] = n, this;
  }
  getZ(e) {
    let n = this.array[e * this.itemSize + 2];
    return this.normalized && (n = Ii(n, this.array)), n;
  }
  setZ(e, n) {
    return this.normalized && (n = wt(n, this.array)), this.array[e * this.itemSize + 2] = n, this;
  }
  getW(e) {
    let n = this.array[e * this.itemSize + 3];
    return this.normalized && (n = Ii(n, this.array)), n;
  }
  setW(e, n) {
    return this.normalized && (n = wt(n, this.array)), this.array[e * this.itemSize + 3] = n, this;
  }
  setXY(e, n, i) {
    return e *= this.itemSize, this.normalized && (n = wt(n, this.array), i = wt(i, this.array)), this.array[e + 0] = n, this.array[e + 1] = i, this;
  }
  setXYZ(e, n, i, r) {
    return e *= this.itemSize, this.normalized && (n = wt(n, this.array), i = wt(i, this.array), r = wt(r, this.array)), this.array[e + 0] = n, this.array[e + 1] = i, this.array[e + 2] = r, this;
  }
  setXYZW(e, n, i, r, s) {
    return e *= this.itemSize, this.normalized && (n = wt(n, this.array), i = wt(i, this.array), r = wt(r, this.array), s = wt(s, this.array)), this.array[e + 0] = n, this.array[e + 1] = i, this.array[e + 2] = r, this.array[e + 3] = s, this;
  }
  onUpload(e) {
    return this.onUploadCallback = e, this;
  }
  clone() {
    return new this.constructor(this.array, this.itemSize).copy(this);
  }
  toJSON() {
    const e = {
      itemSize: this.itemSize,
      type: this.array.constructor.name,
      array: Array.from(this.array),
      normalized: this.normalized
    };
    return this.name !== "" && (e.name = this.name), this.usage !== co && (e.usage = this.usage), e;
  }
}
class $c extends ht {
  constructor(e, n, i) {
    super(new Uint16Array(e), n, i);
  }
}
class vf extends ht {
  constructor(e, n, i) {
    super(new Int32Array(e), n, i);
  }
}
class Yc extends ht {
  constructor(e, n, i) {
    super(new Uint32Array(e), n, i);
  }
}
class Et extends ht {
  constructor(e, n, i) {
    super(new Float32Array(e), n, i);
  }
}
let xf = 0;
const Ot = /* @__PURE__ */ new Ye(), ms = /* @__PURE__ */ new pt(), oi = /* @__PURE__ */ new N(), Lt = /* @__PURE__ */ new Yn(), Oi = /* @__PURE__ */ new Yn(), ut = /* @__PURE__ */ new N();
class _t extends $n {
  constructor() {
    super(), this.isBufferGeometry = !0, Object.defineProperty(this, "id", { value: xf++ }), this.uuid = $i(), this.name = "", this.type = "BufferGeometry", this.index = null, this.indirect = null, this.attributes = {}, this.morphAttributes = {}, this.morphTargetsRelative = !1, this.groups = [], this.boundingBox = null, this.boundingSphere = null, this.drawRange = { start: 0, count: 1 / 0 }, this.userData = {};
  }
  getIndex() {
    return this.index;
  }
  setIndex(e) {
    return Array.isArray(e) ? this.index = new (Gc(e) ? Yc : $c)(e, 1) : this.index = e, this;
  }
  setIndirect(e) {
    return this.indirect = e, this;
  }
  getIndirect() {
    return this.indirect;
  }
  getAttribute(e) {
    return this.attributes[e];
  }
  setAttribute(e, n) {
    return this.attributes[e] = n, this;
  }
  deleteAttribute(e) {
    return delete this.attributes[e], this;
  }
  hasAttribute(e) {
    return this.attributes[e] !== void 0;
  }
  addGroup(e, n, i = 0) {
    this.groups.push({
      start: e,
      count: n,
      materialIndex: i
    });
  }
  clearGroups() {
    this.groups = [];
  }
  setDrawRange(e, n) {
    this.drawRange.start = e, this.drawRange.count = n;
  }
  applyMatrix4(e) {
    const n = this.attributes.position;
    n !== void 0 && (n.applyMatrix4(e), n.needsUpdate = !0);
    const i = this.attributes.normal;
    if (i !== void 0) {
      const s = new De().getNormalMatrix(e);
      i.applyNormalMatrix(s), i.needsUpdate = !0;
    }
    const r = this.attributes.tangent;
    return r !== void 0 && (r.transformDirection(e), r.needsUpdate = !0), this.boundingBox !== null && this.computeBoundingBox(), this.boundingSphere !== null && this.computeBoundingSphere(), this;
  }
  applyQuaternion(e) {
    return Ot.makeRotationFromQuaternion(e), this.applyMatrix4(Ot), this;
  }
  rotateX(e) {
    return Ot.makeRotationX(e), this.applyMatrix4(Ot), this;
  }
  rotateY(e) {
    return Ot.makeRotationY(e), this.applyMatrix4(Ot), this;
  }
  rotateZ(e) {
    return Ot.makeRotationZ(e), this.applyMatrix4(Ot), this;
  }
  translate(e, n, i) {
    return Ot.makeTranslation(e, n, i), this.applyMatrix4(Ot), this;
  }
  scale(e, n, i) {
    return Ot.makeScale(e, n, i), this.applyMatrix4(Ot), this;
  }
  lookAt(e) {
    return ms.lookAt(e), ms.updateMatrix(), this.applyMatrix4(ms.matrix), this;
  }
  center() {
    return this.computeBoundingBox(), this.boundingBox.getCenter(oi).negate(), this.translate(oi.x, oi.y, oi.z), this;
  }
  setFromPoints(e) {
    const n = this.getAttribute("position");
    if (n === void 0) {
      const i = [];
      for (let r = 0, s = e.length; r < s; r++) {
        const a = e[r];
        i.push(a.x, a.y, a.z || 0);
      }
      this.setAttribute("position", new Et(i, 3));
    } else {
      for (let i = 0, r = n.count; i < r; i++) {
        const s = e[i];
        n.setXYZ(i, s.x, s.y, s.z || 0);
      }
      e.length > n.count && console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."), n.needsUpdate = !0;
    }
    return this;
  }
  computeBoundingBox() {
    this.boundingBox === null && (this.boundingBox = new Yn());
    const e = this.attributes.position, n = this.morphAttributes.position;
    if (e && e.isGLBufferAttribute) {
      console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.", this), this.boundingBox.set(
        new N(-1 / 0, -1 / 0, -1 / 0),
        new N(1 / 0, 1 / 0, 1 / 0)
      );
      return;
    }
    if (e !== void 0) {
      if (this.boundingBox.setFromBufferAttribute(e), n)
        for (let i = 0, r = n.length; i < r; i++) {
          const s = n[i];
          Lt.setFromBufferAttribute(s), this.morphTargetsRelative ? (ut.addVectors(this.boundingBox.min, Lt.min), this.boundingBox.expandByPoint(ut), ut.addVectors(this.boundingBox.max, Lt.max), this.boundingBox.expandByPoint(ut)) : (this.boundingBox.expandByPoint(Lt.min), this.boundingBox.expandByPoint(Lt.max));
        }
    } else
      this.boundingBox.makeEmpty();
    (isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) && console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.', this);
  }
  computeBoundingSphere() {
    this.boundingSphere === null && (this.boundingSphere = new jn());
    const e = this.attributes.position, n = this.morphAttributes.position;
    if (e && e.isGLBufferAttribute) {
      console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.", this), this.boundingSphere.set(new N(), 1 / 0);
      return;
    }
    if (e) {
      const i = this.boundingSphere.center;
      if (Lt.setFromBufferAttribute(e), n)
        for (let s = 0, a = n.length; s < a; s++) {
          const o = n[s];
          Oi.setFromBufferAttribute(o), this.morphTargetsRelative ? (ut.addVectors(Lt.min, Oi.min), Lt.expandByPoint(ut), ut.addVectors(Lt.max, Oi.max), Lt.expandByPoint(ut)) : (Lt.expandByPoint(Oi.min), Lt.expandByPoint(Oi.max));
        }
      Lt.getCenter(i);
      let r = 0;
      for (let s = 0, a = e.count; s < a; s++)
        ut.fromBufferAttribute(e, s), r = Math.max(r, i.distanceToSquared(ut));
      if (n)
        for (let s = 0, a = n.length; s < a; s++) {
          const o = n[s], c = this.morphTargetsRelative;
          for (let l = 0, h = o.count; l < h; l++)
            ut.fromBufferAttribute(o, l), c && (oi.fromBufferAttribute(e, l), ut.add(oi)), r = Math.max(r, i.distanceToSquared(ut));
        }
      this.boundingSphere.radius = Math.sqrt(r), isNaN(this.boundingSphere.radius) && console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.', this);
    }
  }
  computeTangents() {
    const e = this.index, n = this.attributes;
    if (e === null || n.position === void 0 || n.normal === void 0 || n.uv === void 0) {
      console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");
      return;
    }
    const i = n.position, r = n.normal, s = n.uv;
    this.hasAttribute("tangent") === !1 && this.setAttribute("tangent", new ht(new Float32Array(4 * i.count), 4));
    const a = this.getAttribute("tangent"), o = [], c = [];
    for (let C = 0; C < i.count; C++)
      o[C] = new N(), c[C] = new N();
    const l = new N(), h = new N(), d = new N(), f = new we(), u = new we(), g = new we(), _ = new N(), p = new N();
    function m(C, S, v) {
      l.fromBufferAttribute(i, C), h.fromBufferAttribute(i, S), d.fromBufferAttribute(i, v), f.fromBufferAttribute(s, C), u.fromBufferAttribute(s, S), g.fromBufferAttribute(s, v), h.sub(l), d.sub(l), u.sub(f), g.sub(f);
      const R = 1 / (u.x * g.y - g.x * u.y);
      isFinite(R) && (_.copy(h).multiplyScalar(g.y).addScaledVector(d, -u.y).multiplyScalar(R), p.copy(d).multiplyScalar(u.x).addScaledVector(h, -g.x).multiplyScalar(R), o[C].add(_), o[S].add(_), o[v].add(_), c[C].add(p), c[S].add(p), c[v].add(p));
    }
    let T = this.groups;
    T.length === 0 && (T = [{
      start: 0,
      count: e.count
    }]);
    for (let C = 0, S = T.length; C < S; ++C) {
      const v = T[C], R = v.start, z = v.count;
      for (let F = R, O = R + z; F < O; F += 3)
        m(
          e.getX(F + 0),
          e.getX(F + 1),
          e.getX(F + 2)
        );
    }
    const E = new N(), x = new N(), P = new N(), A = new N();
    function w(C) {
      P.fromBufferAttribute(r, C), A.copy(P);
      const S = o[C];
      E.copy(S), E.sub(P.multiplyScalar(P.dot(S))).normalize(), x.crossVectors(A, S);
      const R = x.dot(c[C]) < 0 ? -1 : 1;
      a.setXYZW(C, E.x, E.y, E.z, R);
    }
    for (let C = 0, S = T.length; C < S; ++C) {
      const v = T[C], R = v.start, z = v.count;
      for (let F = R, O = R + z; F < O; F += 3)
        w(e.getX(F + 0)), w(e.getX(F + 1)), w(e.getX(F + 2));
    }
  }
  computeVertexNormals() {
    const e = this.index, n = this.getAttribute("position");
    if (n !== void 0) {
      let i = this.getAttribute("normal");
      if (i === void 0)
        i = new ht(new Float32Array(n.count * 3), 3), this.setAttribute("normal", i);
      else
        for (let f = 0, u = i.count; f < u; f++)
          i.setXYZ(f, 0, 0, 0);
      const r = new N(), s = new N(), a = new N(), o = new N(), c = new N(), l = new N(), h = new N(), d = new N();
      if (e)
        for (let f = 0, u = e.count; f < u; f += 3) {
          const g = e.getX(f + 0), _ = e.getX(f + 1), p = e.getX(f + 2);
          r.fromBufferAttribute(n, g), s.fromBufferAttribute(n, _), a.fromBufferAttribute(n, p), h.subVectors(a, s), d.subVectors(r, s), h.cross(d), o.fromBufferAttribute(i, g), c.fromBufferAttribute(i, _), l.fromBufferAttribute(i, p), o.add(h), c.add(h), l.add(h), i.setXYZ(g, o.x, o.y, o.z), i.setXYZ(_, c.x, c.y, c.z), i.setXYZ(p, l.x, l.y, l.z);
        }
      else
        for (let f = 0, u = n.count; f < u; f += 3)
          r.fromBufferAttribute(n, f + 0), s.fromBufferAttribute(n, f + 1), a.fromBufferAttribute(n, f + 2), h.subVectors(a, s), d.subVectors(r, s), h.cross(d), i.setXYZ(f + 0, h.x, h.y, h.z), i.setXYZ(f + 1, h.x, h.y, h.z), i.setXYZ(f + 2, h.x, h.y, h.z);
      this.normalizeNormals(), i.needsUpdate = !0;
    }
  }
  normalizeNormals() {
    const e = this.attributes.normal;
    for (let n = 0, i = e.count; n < i; n++)
      ut.fromBufferAttribute(e, n), ut.normalize(), e.setXYZ(n, ut.x, ut.y, ut.z);
  }
  toNonIndexed() {
    function e(o, c) {
      const l = o.array, h = o.itemSize, d = o.normalized, f = new l.constructor(c.length * h);
      let u = 0, g = 0;
      for (let _ = 0, p = c.length; _ < p; _++) {
        o.isInterleavedBufferAttribute ? u = c[_] * o.data.stride + o.offset : u = c[_] * h;
        for (let m = 0; m < h; m++)
          f[g++] = l[u++];
      }
      return new ht(f, h, d);
    }
    if (this.index === null)
      return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."), this;
    const n = new _t(), i = this.index.array, r = this.attributes;
    for (const o in r) {
      const c = r[o], l = e(c, i);
      n.setAttribute(o, l);
    }
    const s = this.morphAttributes;
    for (const o in s) {
      const c = [], l = s[o];
      for (let h = 0, d = l.length; h < d; h++) {
        const f = l[h], u = e(f, i);
        c.push(u);
      }
      n.morphAttributes[o] = c;
    }
    n.morphTargetsRelative = this.morphTargetsRelative;
    const a = this.groups;
    for (let o = 0, c = a.length; o < c; o++) {
      const l = a[o];
      n.addGroup(l.start, l.count, l.materialIndex);
    }
    return n;
  }
  toJSON() {
    const e = {
      metadata: {
        version: 4.6,
        type: "BufferGeometry",
        generator: "BufferGeometry.toJSON"
      }
    };
    if (e.uuid = this.uuid, e.type = this.type, this.name !== "" && (e.name = this.name), Object.keys(this.userData).length > 0 && (e.userData = this.userData), this.parameters !== void 0) {
      const c = this.parameters;
      for (const l in c)
        c[l] !== void 0 && (e[l] = c[l]);
      return e;
    }
    e.data = { attributes: {} };
    const n = this.index;
    n !== null && (e.data.index = {
      type: n.array.constructor.name,
      array: Array.prototype.slice.call(n.array)
    });
    const i = this.attributes;
    for (const c in i) {
      const l = i[c];
      e.data.attributes[c] = l.toJSON(e.data);
    }
    const r = {};
    let s = !1;
    for (const c in this.morphAttributes) {
      const l = this.morphAttributes[c], h = [];
      for (let d = 0, f = l.length; d < f; d++) {
        const u = l[d];
        h.push(u.toJSON(e.data));
      }
      h.length > 0 && (r[c] = h, s = !0);
    }
    s && (e.data.morphAttributes = r, e.data.morphTargetsRelative = this.morphTargetsRelative);
    const a = this.groups;
    a.length > 0 && (e.data.groups = JSON.parse(JSON.stringify(a)));
    const o = this.boundingSphere;
    return o !== null && (e.data.boundingSphere = {
      center: o.center.toArray(),
      radius: o.radius
    }), e;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(e) {
    this.index = null, this.attributes = {}, this.morphAttributes = {}, this.groups = [], this.boundingBox = null, this.boundingSphere = null;
    const n = {};
    this.name = e.name;
    const i = e.index;
    i !== null && this.setIndex(i.clone(n));
    const r = e.attributes;
    for (const l in r) {
      const h = r[l];
      this.setAttribute(l, h.clone(n));
    }
    const s = e.morphAttributes;
    for (const l in s) {
      const h = [], d = s[l];
      for (let f = 0, u = d.length; f < u; f++)
        h.push(d[f].clone(n));
      this.morphAttributes[l] = h;
    }
    this.morphTargetsRelative = e.morphTargetsRelative;
    const a = e.groups;
    for (let l = 0, h = a.length; l < h; l++) {
      const d = a[l];
      this.addGroup(d.start, d.count, d.materialIndex);
    }
    const o = e.boundingBox;
    o !== null && (this.boundingBox = o.clone());
    const c = e.boundingSphere;
    return c !== null && (this.boundingSphere = c.clone()), this.drawRange.start = e.drawRange.start, this.drawRange.count = e.drawRange.count, this.userData = e.userData, this;
  }
  dispose() {
    this.dispatchEvent({ type: "dispose" });
  }
}
const Ao = /* @__PURE__ */ new Ye(), Fn = /* @__PURE__ */ new Yi(), or = /* @__PURE__ */ new jn(), wo = /* @__PURE__ */ new N(), cr = /* @__PURE__ */ new N(), lr = /* @__PURE__ */ new N(), hr = /* @__PURE__ */ new N(), gs = /* @__PURE__ */ new N(), dr = /* @__PURE__ */ new N(), Ro = /* @__PURE__ */ new N(), fr = /* @__PURE__ */ new N();
class It extends pt {
  constructor(e = new _t(), n = new Vr()) {
    super(), this.isMesh = !0, this.type = "Mesh", this.geometry = e, this.material = n, this.updateMorphTargets();
  }
  copy(e, n) {
    return super.copy(e, n), e.morphTargetInfluences !== void 0 && (this.morphTargetInfluences = e.morphTargetInfluences.slice()), e.morphTargetDictionary !== void 0 && (this.morphTargetDictionary = Object.assign({}, e.morphTargetDictionary)), this.material = Array.isArray(e.material) ? e.material.slice() : e.material, this.geometry = e.geometry, this;
  }
  updateMorphTargets() {
    const n = this.geometry.morphAttributes, i = Object.keys(n);
    if (i.length > 0) {
      const r = n[i[0]];
      if (r !== void 0) {
        this.morphTargetInfluences = [], this.morphTargetDictionary = {};
        for (let s = 0, a = r.length; s < a; s++) {
          const o = r[s].name || String(s);
          this.morphTargetInfluences.push(0), this.morphTargetDictionary[o] = s;
        }
      }
    }
  }
  getVertexPosition(e, n) {
    const i = this.geometry, r = i.attributes.position, s = i.morphAttributes.position, a = i.morphTargetsRelative;
    n.fromBufferAttribute(r, e);
    const o = this.morphTargetInfluences;
    if (s && o) {
      dr.set(0, 0, 0);
      for (let c = 0, l = s.length; c < l; c++) {
        const h = o[c], d = s[c];
        h !== 0 && (gs.fromBufferAttribute(d, e), a ? dr.addScaledVector(gs, h) : dr.addScaledVector(gs.sub(n), h));
      }
      n.add(dr);
    }
    return n;
  }
  raycast(e, n) {
    const i = this.geometry, r = this.material, s = this.matrixWorld;
    r !== void 0 && (i.boundingSphere === null && i.computeBoundingSphere(), or.copy(i.boundingSphere), or.applyMatrix4(s), Fn.copy(e.ray).recast(e.near), !(or.containsPoint(Fn.origin) === !1 && (Fn.intersectSphere(or, wo) === null || Fn.origin.distanceToSquared(wo) > (e.far - e.near) ** 2)) && (Ao.copy(s).invert(), Fn.copy(e.ray).applyMatrix4(Ao), !(i.boundingBox !== null && Fn.intersectsBox(i.boundingBox) === !1) && this._computeIntersections(e, n, Fn)));
  }
  _computeIntersections(e, n, i) {
    let r;
    const s = this.geometry, a = this.material, o = s.index, c = s.attributes.position, l = s.attributes.uv, h = s.attributes.uv1, d = s.attributes.normal, f = s.groups, u = s.drawRange;
    if (o !== null)
      if (Array.isArray(a))
        for (let g = 0, _ = f.length; g < _; g++) {
          const p = f[g], m = a[p.materialIndex], T = Math.max(p.start, u.start), E = Math.min(o.count, Math.min(p.start + p.count, u.start + u.count));
          for (let x = T, P = E; x < P; x += 3) {
            const A = o.getX(x), w = o.getX(x + 1), C = o.getX(x + 2);
            r = ur(this, m, e, i, l, h, d, A, w, C), r && (r.faceIndex = Math.floor(x / 3), r.face.materialIndex = p.materialIndex, n.push(r));
          }
        }
      else {
        const g = Math.max(0, u.start), _ = Math.min(o.count, u.start + u.count);
        for (let p = g, m = _; p < m; p += 3) {
          const T = o.getX(p), E = o.getX(p + 1), x = o.getX(p + 2);
          r = ur(this, a, e, i, l, h, d, T, E, x), r && (r.faceIndex = Math.floor(p / 3), n.push(r));
        }
      }
    else if (c !== void 0)
      if (Array.isArray(a))
        for (let g = 0, _ = f.length; g < _; g++) {
          const p = f[g], m = a[p.materialIndex], T = Math.max(p.start, u.start), E = Math.min(c.count, Math.min(p.start + p.count, u.start + u.count));
          for (let x = T, P = E; x < P; x += 3) {
            const A = x, w = x + 1, C = x + 2;
            r = ur(this, m, e, i, l, h, d, A, w, C), r && (r.faceIndex = Math.floor(x / 3), r.face.materialIndex = p.materialIndex, n.push(r));
          }
        }
      else {
        const g = Math.max(0, u.start), _ = Math.min(c.count, u.start + u.count);
        for (let p = g, m = _; p < m; p += 3) {
          const T = p, E = p + 1, x = p + 2;
          r = ur(this, a, e, i, l, h, d, T, E, x), r && (r.faceIndex = Math.floor(p / 3), n.push(r));
        }
      }
  }
}
function Mf(t, e, n, i, r, s, a, o) {
  let c;
  if (e.side === Ct ? c = i.intersectTriangle(a, s, r, !0, o) : c = i.intersectTriangle(r, s, a, e.side === Pn, o), c === null) return null;
  fr.copy(o), fr.applyMatrix4(t.matrixWorld);
  const l = n.ray.origin.distanceTo(fr);
  return l < n.near || l > n.far ? null : {
    distance: l,
    point: fr.clone(),
    object: t
  };
}
function ur(t, e, n, i, r, s, a, o, c, l) {
  t.getVertexPosition(o, cr), t.getVertexPosition(c, lr), t.getVertexPosition(l, hr);
  const h = Mf(t, e, n, i, cr, lr, hr, Ro);
  if (h) {
    const d = new N();
    Xt.getBarycoord(Ro, cr, lr, hr, d), r && (h.uv = Xt.getInterpolatedAttribute(r, o, c, l, d, new we())), s && (h.uv1 = Xt.getInterpolatedAttribute(s, o, c, l, d, new we())), a && (h.normal = Xt.getInterpolatedAttribute(a, o, c, l, d, new N()), h.normal.dot(i.direction) > 0 && h.normal.multiplyScalar(-1));
    const f = {
      a: o,
      b: c,
      c: l,
      normal: new N(),
      materialIndex: 0
    };
    Xt.getNormal(cr, lr, hr, f.normal), h.face = f, h.barycoord = d;
  }
  return h;
}
class Ci extends _t {
  constructor(e = 1, n = 1, i = 1, r = 1, s = 1, a = 1) {
    super(), this.type = "BoxGeometry", this.parameters = {
      width: e,
      height: n,
      depth: i,
      widthSegments: r,
      heightSegments: s,
      depthSegments: a
    };
    const o = this;
    r = Math.floor(r), s = Math.floor(s), a = Math.floor(a);
    const c = [], l = [], h = [], d = [];
    let f = 0, u = 0;
    g("z", "y", "x", -1, -1, i, n, e, a, s, 0), g("z", "y", "x", 1, -1, i, n, -e, a, s, 1), g("x", "z", "y", 1, 1, e, i, n, r, a, 2), g("x", "z", "y", 1, -1, e, i, -n, r, a, 3), g("x", "y", "z", 1, -1, e, n, i, r, s, 4), g("x", "y", "z", -1, -1, e, n, -i, r, s, 5), this.setIndex(c), this.setAttribute("position", new Et(l, 3)), this.setAttribute("normal", new Et(h, 3)), this.setAttribute("uv", new Et(d, 2));
    function g(_, p, m, T, E, x, P, A, w, C, S) {
      const v = x / w, R = P / C, z = x / 2, F = P / 2, O = A / 2, q = w + 1, G = C + 1;
      let Z = 0, V = 0;
      const ne = new N();
      for (let le = 0; le < G; le++) {
        const Me = le * R - F;
        for (let Ne = 0; Ne < q; Ne++) {
          const Ze = Ne * v - z;
          ne[_] = Ze * T, ne[p] = Me * E, ne[m] = O, l.push(ne.x, ne.y, ne.z), ne[_] = 0, ne[p] = 0, ne[m] = A > 0 ? 1 : -1, h.push(ne.x, ne.y, ne.z), d.push(Ne / w), d.push(1 - le / C), Z += 1;
        }
      }
      for (let le = 0; le < C; le++)
        for (let Me = 0; Me < w; Me++) {
          const Ne = f + Me + q * le, Ze = f + Me + q * (le + 1), $ = f + (Me + 1) + q * (le + 1), ee = f + (Me + 1) + q * le;
          c.push(Ne, Ze, ee), c.push(Ze, $, ee), V += 6;
        }
      o.addGroup(u, V, S), u += V, f += Z;
    }
  }
  copy(e) {
    return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
  }
  static fromJSON(e) {
    return new Ci(e.width, e.height, e.depth, e.widthSegments, e.heightSegments, e.depthSegments);
  }
}
function Ai(t) {
  const e = {};
  for (const n in t) {
    e[n] = {};
    for (const i in t[n]) {
      const r = t[n][i];
      r && (r.isColor || r.isMatrix3 || r.isMatrix4 || r.isVector2 || r.isVector3 || r.isVector4 || r.isTexture || r.isQuaternion) ? r.isRenderTargetTexture ? (console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."), e[n][i] = null) : e[n][i] = r.clone() : Array.isArray(r) ? e[n][i] = r.slice() : e[n][i] = r;
    }
  }
  return e;
}
function Tt(t) {
  const e = {};
  for (let n = 0; n < t.length; n++) {
    const i = Ai(t[n]);
    for (const r in i)
      e[r] = i[r];
  }
  return e;
}
function yf(t) {
  const e = [];
  for (let n = 0; n < t.length; n++)
    e.push(t[n].clone());
  return e;
}
function jc(t) {
  const e = t.getRenderTarget();
  return e === null ? t.outputColorSpace : e.isXRRenderTarget === !0 ? e.texture.colorSpace : Ge.workingColorSpace;
}
const Sf = { clone: Ai, merge: Tt };
var Ef = `void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`, Tf = `void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;
class nn extends Ri {
  static get type() {
    return "ShaderMaterial";
  }
  constructor(e) {
    super(), this.isShaderMaterial = !0, this.defines = {}, this.uniforms = {}, this.uniformsGroups = [], this.vertexShader = Ef, this.fragmentShader = Tf, this.linewidth = 1, this.wireframe = !1, this.wireframeLinewidth = 1, this.fog = !1, this.lights = !1, this.clipping = !1, this.forceSinglePass = !0, this.extensions = {
      clipCullDistance: !1,
      // set to use vertex shader clipping
      multiDraw: !1
      // set to use vertex shader multi_draw / enable gl_DrawID
    }, this.defaultAttributeValues = {
      color: [1, 1, 1],
      uv: [0, 0],
      uv1: [0, 0]
    }, this.index0AttributeName = void 0, this.uniformsNeedUpdate = !1, this.glslVersion = null, e !== void 0 && this.setValues(e);
  }
  copy(e) {
    return super.copy(e), this.fragmentShader = e.fragmentShader, this.vertexShader = e.vertexShader, this.uniforms = Ai(e.uniforms), this.uniformsGroups = yf(e.uniformsGroups), this.defines = Object.assign({}, e.defines), this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this.fog = e.fog, this.lights = e.lights, this.clipping = e.clipping, this.extensions = Object.assign({}, e.extensions), this.glslVersion = e.glslVersion, this;
  }
  toJSON(e) {
    const n = super.toJSON(e);
    n.glslVersion = this.glslVersion, n.uniforms = {};
    for (const r in this.uniforms) {
      const a = this.uniforms[r].value;
      a && a.isTexture ? n.uniforms[r] = {
        type: "t",
        value: a.toJSON(e).uuid
      } : a && a.isColor ? n.uniforms[r] = {
        type: "c",
        value: a.getHex()
      } : a && a.isVector2 ? n.uniforms[r] = {
        type: "v2",
        value: a.toArray()
      } : a && a.isVector3 ? n.uniforms[r] = {
        type: "v3",
        value: a.toArray()
      } : a && a.isVector4 ? n.uniforms[r] = {
        type: "v4",
        value: a.toArray()
      } : a && a.isMatrix3 ? n.uniforms[r] = {
        type: "m3",
        value: a.toArray()
      } : a && a.isMatrix4 ? n.uniforms[r] = {
        type: "m4",
        value: a.toArray()
      } : n.uniforms[r] = {
        value: a
      };
    }
    Object.keys(this.defines).length > 0 && (n.defines = this.defines), n.vertexShader = this.vertexShader, n.fragmentShader = this.fragmentShader, n.lights = this.lights, n.clipping = this.clipping;
    const i = {};
    for (const r in this.extensions)
      this.extensions[r] === !0 && (i[r] = !0);
    return Object.keys(i).length > 0 && (n.extensions = i), n;
  }
}
class Kc extends pt {
  constructor() {
    super(), this.isCamera = !0, this.type = "Camera", this.matrixWorldInverse = new Ye(), this.projectionMatrix = new Ye(), this.projectionMatrixInverse = new Ye(), this.coordinateSystem = un;
  }
  copy(e, n) {
    return super.copy(e, n), this.matrixWorldInverse.copy(e.matrixWorldInverse), this.projectionMatrix.copy(e.projectionMatrix), this.projectionMatrixInverse.copy(e.projectionMatrixInverse), this.coordinateSystem = e.coordinateSystem, this;
  }
  getWorldDirection(e) {
    return super.getWorldDirection(e).negate();
  }
  updateMatrixWorld(e) {
    super.updateMatrixWorld(e), this.matrixWorldInverse.copy(this.matrixWorld).invert();
  }
  updateWorldMatrix(e, n) {
    super.updateWorldMatrix(e, n), this.matrixWorldInverse.copy(this.matrixWorld).invert();
  }
  clone() {
    return new this.constructor().copy(this);
  }
}
const bn = /* @__PURE__ */ new N(), Co = /* @__PURE__ */ new we(), Po = /* @__PURE__ */ new we();
class Bt extends Kc {
  constructor(e = 50, n = 1, i = 0.1, r = 2e3) {
    super(), this.isPerspectiveCamera = !0, this.type = "PerspectiveCamera", this.fov = e, this.zoom = 1, this.near = i, this.far = r, this.focus = 10, this.aspect = n, this.view = null, this.filmGauge = 35, this.filmOffset = 0, this.updateProjectionMatrix();
  }
  copy(e, n) {
    return super.copy(e, n), this.fov = e.fov, this.zoom = e.zoom, this.near = e.near, this.far = e.far, this.focus = e.focus, this.aspect = e.aspect, this.view = e.view === null ? null : Object.assign({}, e.view), this.filmGauge = e.filmGauge, this.filmOffset = e.filmOffset, this;
  }
  /**
   * Sets the FOV by focal length in respect to the current .filmGauge.
   *
   * The default film gauge is 35, so that the focal length can be specified for
   * a 35mm (full frame) camera.
   *
   * Values for focal length and film gauge must have the same unit.
   */
  setFocalLength(e) {
    const n = 0.5 * this.getFilmHeight() / e;
    this.fov = ua * 2 * Math.atan(n), this.updateProjectionMatrix();
  }
  /**
   * Calculates the focal length from the current .fov and .filmGauge.
   */
  getFocalLength() {
    const e = Math.tan(Cr * 0.5 * this.fov);
    return 0.5 * this.getFilmHeight() / e;
  }
  getEffectiveFOV() {
    return ua * 2 * Math.atan(
      Math.tan(Cr * 0.5 * this.fov) / this.zoom
    );
  }
  getFilmWidth() {
    return this.filmGauge * Math.min(this.aspect, 1);
  }
  getFilmHeight() {
    return this.filmGauge / Math.max(this.aspect, 1);
  }
  /**
   * Computes the 2D bounds of the camera's viewable rectangle at a given distance along the viewing direction.
   * Sets minTarget and maxTarget to the coordinates of the lower-left and upper-right corners of the view rectangle.
   */
  getViewBounds(e, n, i) {
    bn.set(-1, -1, 0.5).applyMatrix4(this.projectionMatrixInverse), n.set(bn.x, bn.y).multiplyScalar(-e / bn.z), bn.set(1, 1, 0.5).applyMatrix4(this.projectionMatrixInverse), i.set(bn.x, bn.y).multiplyScalar(-e / bn.z);
  }
  /**
   * Computes the width and height of the camera's viewable rectangle at a given distance along the viewing direction.
   * Copies the result into the target Vector2, where x is width and y is height.
   */
  getViewSize(e, n) {
    return this.getViewBounds(e, Co, Po), n.subVectors(Po, Co);
  }
  /**
   * Sets an offset in a larger frustum. This is useful for multi-window or
   * multi-monitor/multi-machine setups.
   *
   * For example, if you have 3x2 monitors and each monitor is 1920x1080 and
   * the monitors are in grid like this
   *
   *   +---+---+---+
   *   | A | B | C |
   *   +---+---+---+
   *   | D | E | F |
   *   +---+---+---+
   *
   * then for each monitor you would call it like this
   *
   *   const w = 1920;
   *   const h = 1080;
   *   const fullWidth = w * 3;
   *   const fullHeight = h * 2;
   *
   *   --A--
   *   camera.setViewOffset( fullWidth, fullHeight, w * 0, h * 0, w, h );
   *   --B--
   *   camera.setViewOffset( fullWidth, fullHeight, w * 1, h * 0, w, h );
   *   --C--
   *   camera.setViewOffset( fullWidth, fullHeight, w * 2, h * 0, w, h );
   *   --D--
   *   camera.setViewOffset( fullWidth, fullHeight, w * 0, h * 1, w, h );
   *   --E--
   *   camera.setViewOffset( fullWidth, fullHeight, w * 1, h * 1, w, h );
   *   --F--
   *   camera.setViewOffset( fullWidth, fullHeight, w * 2, h * 1, w, h );
   *
   *   Note there is no reason monitors have to be the same size or in a grid.
   */
  setViewOffset(e, n, i, r, s, a) {
    this.aspect = e / n, this.view === null && (this.view = {
      enabled: !0,
      fullWidth: 1,
      fullHeight: 1,
      offsetX: 0,
      offsetY: 0,
      width: 1,
      height: 1
    }), this.view.enabled = !0, this.view.fullWidth = e, this.view.fullHeight = n, this.view.offsetX = i, this.view.offsetY = r, this.view.width = s, this.view.height = a, this.updateProjectionMatrix();
  }
  clearViewOffset() {
    this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix();
  }
  updateProjectionMatrix() {
    const e = this.near;
    let n = e * Math.tan(Cr * 0.5 * this.fov) / this.zoom, i = 2 * n, r = this.aspect * i, s = -0.5 * r;
    const a = this.view;
    if (this.view !== null && this.view.enabled) {
      const c = a.fullWidth, l = a.fullHeight;
      s += a.offsetX * r / c, n -= a.offsetY * i / l, r *= a.width / c, i *= a.height / l;
    }
    const o = this.filmOffset;
    o !== 0 && (s += e * o / this.getFilmWidth()), this.projectionMatrix.makePerspective(s, s + r, n, n - i, e, this.far, this.coordinateSystem), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
  }
  toJSON(e) {
    const n = super.toJSON(e);
    return n.object.fov = this.fov, n.object.zoom = this.zoom, n.object.near = this.near, n.object.far = this.far, n.object.focus = this.focus, n.object.aspect = this.aspect, this.view !== null && (n.object.view = Object.assign({}, this.view)), n.object.filmGauge = this.filmGauge, n.object.filmOffset = this.filmOffset, n;
  }
}
const ci = -90, li = 1;
class bf extends pt {
  constructor(e, n, i) {
    super(), this.type = "CubeCamera", this.renderTarget = i, this.coordinateSystem = null, this.activeMipmapLevel = 0;
    const r = new Bt(ci, li, e, n);
    r.layers = this.layers, this.add(r);
    const s = new Bt(ci, li, e, n);
    s.layers = this.layers, this.add(s);
    const a = new Bt(ci, li, e, n);
    a.layers = this.layers, this.add(a);
    const o = new Bt(ci, li, e, n);
    o.layers = this.layers, this.add(o);
    const c = new Bt(ci, li, e, n);
    c.layers = this.layers, this.add(c);
    const l = new Bt(ci, li, e, n);
    l.layers = this.layers, this.add(l);
  }
  updateCoordinateSystem() {
    const e = this.coordinateSystem, n = this.children.concat(), [i, r, s, a, o, c] = n;
    for (const l of n) this.remove(l);
    if (e === un)
      i.up.set(0, 1, 0), i.lookAt(1, 0, 0), r.up.set(0, 1, 0), r.lookAt(-1, 0, 0), s.up.set(0, 0, -1), s.lookAt(0, 1, 0), a.up.set(0, 0, 1), a.lookAt(0, -1, 0), o.up.set(0, 1, 0), o.lookAt(0, 0, 1), c.up.set(0, 1, 0), c.lookAt(0, 0, -1);
    else if (e === Ur)
      i.up.set(0, -1, 0), i.lookAt(-1, 0, 0), r.up.set(0, -1, 0), r.lookAt(1, 0, 0), s.up.set(0, 0, 1), s.lookAt(0, 1, 0), a.up.set(0, 0, -1), a.lookAt(0, -1, 0), o.up.set(0, -1, 0), o.lookAt(0, 0, 1), c.up.set(0, -1, 0), c.lookAt(0, 0, -1);
    else
      throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: " + e);
    for (const l of n)
      this.add(l), l.updateMatrixWorld();
  }
  update(e, n) {
    this.parent === null && this.updateMatrixWorld();
    const { renderTarget: i, activeMipmapLevel: r } = this;
    this.coordinateSystem !== e.coordinateSystem && (this.coordinateSystem = e.coordinateSystem, this.updateCoordinateSystem());
    const [s, a, o, c, l, h] = this.children, d = e.getRenderTarget(), f = e.getActiveCubeFace(), u = e.getActiveMipmapLevel(), g = e.xr.enabled;
    e.xr.enabled = !1;
    const _ = i.texture.generateMipmaps;
    i.texture.generateMipmaps = !1, e.setRenderTarget(i, 0, r), e.render(n, s), e.setRenderTarget(i, 1, r), e.render(n, a), e.setRenderTarget(i, 2, r), e.render(n, o), e.setRenderTarget(i, 3, r), e.render(n, c), e.setRenderTarget(i, 4, r), e.render(n, l), i.texture.generateMipmaps = _, e.setRenderTarget(i, 5, r), e.render(n, h), e.setRenderTarget(d, f, u), e.xr.enabled = g, i.texture.needsPMREMUpdate = !0;
  }
}
class Zc extends St {
  constructor(e, n, i, r, s, a, o, c, l, h) {
    e = e !== void 0 ? e : [], n = n !== void 0 ? n : Si, super(e, n, i, r, s, a, o, c, l, h), this.isCubeTexture = !0, this.flipY = !1;
  }
  get images() {
    return this.image;
  }
  set images(e) {
    this.image = e;
  }
}
class Af extends qn {
  constructor(e = 1, n = {}) {
    super(e, e, n), this.isWebGLCubeRenderTarget = !0;
    const i = { width: e, height: e, depth: 1 }, r = [i, i, i, i, i, i];
    this.texture = new Zc(r, n.mapping, n.wrapS, n.wrapT, n.magFilter, n.minFilter, n.format, n.type, n.anisotropy, n.colorSpace), this.texture.isRenderTargetTexture = !0, this.texture.generateMipmaps = n.generateMipmaps !== void 0 ? n.generateMipmaps : !1, this.texture.minFilter = n.minFilter !== void 0 ? n.minFilter : Qt;
  }
  fromEquirectangularTexture(e, n) {
    this.texture.type = n.type, this.texture.colorSpace = n.colorSpace, this.texture.generateMipmaps = n.generateMipmaps, this.texture.minFilter = n.minFilter, this.texture.magFilter = n.magFilter;
    const i = {
      uniforms: {
        tEquirect: { value: null }
      },
      vertexShader: (
        /* glsl */
        `

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`
      ),
      fragmentShader: (
        /* glsl */
        `

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`
      )
    }, r = new Ci(5, 5, 5), s = new nn({
      name: "CubemapFromEquirect",
      uniforms: Ai(i.uniforms),
      vertexShader: i.vertexShader,
      fragmentShader: i.fragmentShader,
      side: Ct,
      blending: Rn
    });
    s.uniforms.tEquirect.value = n;
    const a = new It(r, s), o = n.minFilter;
    return n.minFilter === Wn && (n.minFilter = Qt), new bf(1, 10, this).update(e, a), n.minFilter = o, a.geometry.dispose(), a.material.dispose(), this;
  }
  clear(e, n, i, r) {
    const s = e.getRenderTarget();
    for (let a = 0; a < 6; a++)
      e.setRenderTarget(this, a), e.clear(n, i, r);
    e.setRenderTarget(s);
  }
}
const _s = /* @__PURE__ */ new N(), wf = /* @__PURE__ */ new N(), Rf = /* @__PURE__ */ new De();
class Kt {
  constructor(e = new N(1, 0, 0), n = 0) {
    this.isPlane = !0, this.normal = e, this.constant = n;
  }
  set(e, n) {
    return this.normal.copy(e), this.constant = n, this;
  }
  setComponents(e, n, i, r) {
    return this.normal.set(e, n, i), this.constant = r, this;
  }
  setFromNormalAndCoplanarPoint(e, n) {
    return this.normal.copy(e), this.constant = -n.dot(this.normal), this;
  }
  setFromCoplanarPoints(e, n, i) {
    const r = _s.subVectors(i, n).cross(wf.subVectors(e, n)).normalize();
    return this.setFromNormalAndCoplanarPoint(r, e), this;
  }
  copy(e) {
    return this.normal.copy(e.normal), this.constant = e.constant, this;
  }
  normalize() {
    const e = 1 / this.normal.length();
    return this.normal.multiplyScalar(e), this.constant *= e, this;
  }
  negate() {
    return this.constant *= -1, this.normal.negate(), this;
  }
  distanceToPoint(e) {
    return this.normal.dot(e) + this.constant;
  }
  distanceToSphere(e) {
    return this.distanceToPoint(e.center) - e.radius;
  }
  projectPoint(e, n) {
    return n.copy(e).addScaledVector(this.normal, -this.distanceToPoint(e));
  }
  intersectLine(e, n) {
    const i = e.delta(_s), r = this.normal.dot(i);
    if (r === 0)
      return this.distanceToPoint(e.start) === 0 ? n.copy(e.start) : null;
    const s = -(e.start.dot(this.normal) + this.constant) / r;
    return s < 0 || s > 1 ? null : n.copy(e.start).addScaledVector(i, s);
  }
  intersectsLine(e) {
    const n = this.distanceToPoint(e.start), i = this.distanceToPoint(e.end);
    return n < 0 && i > 0 || i < 0 && n > 0;
  }
  intersectsBox(e) {
    return e.intersectsPlane(this);
  }
  intersectsSphere(e) {
    return e.intersectsPlane(this);
  }
  coplanarPoint(e) {
    return e.copy(this.normal).multiplyScalar(-this.constant);
  }
  applyMatrix4(e, n) {
    const i = n || Rf.getNormalMatrix(e), r = this.coplanarPoint(_s).applyMatrix4(e), s = this.normal.applyMatrix3(i).normalize();
    return this.constant = -r.dot(s), this;
  }
  translate(e) {
    return this.constant -= e.dot(this.normal), this;
  }
  equals(e) {
    return e.normal.equals(this.normal) && e.constant === this.constant;
  }
  clone() {
    return new this.constructor().copy(this);
  }
}
const On = /* @__PURE__ */ new jn(), pr = /* @__PURE__ */ new N();
class La {
  constructor(e = new Kt(), n = new Kt(), i = new Kt(), r = new Kt(), s = new Kt(), a = new Kt()) {
    this.planes = [e, n, i, r, s, a];
  }
  set(e, n, i, r, s, a) {
    const o = this.planes;
    return o[0].copy(e), o[1].copy(n), o[2].copy(i), o[3].copy(r), o[4].copy(s), o[5].copy(a), this;
  }
  copy(e) {
    const n = this.planes;
    for (let i = 0; i < 6; i++)
      n[i].copy(e.planes[i]);
    return this;
  }
  setFromProjectionMatrix(e, n = un) {
    const i = this.planes, r = e.elements, s = r[0], a = r[1], o = r[2], c = r[3], l = r[4], h = r[5], d = r[6], f = r[7], u = r[8], g = r[9], _ = r[10], p = r[11], m = r[12], T = r[13], E = r[14], x = r[15];
    if (i[0].setComponents(c - s, f - l, p - u, x - m).normalize(), i[1].setComponents(c + s, f + l, p + u, x + m).normalize(), i[2].setComponents(c + a, f + h, p + g, x + T).normalize(), i[3].setComponents(c - a, f - h, p - g, x - T).normalize(), i[4].setComponents(c - o, f - d, p - _, x - E).normalize(), n === un)
      i[5].setComponents(c + o, f + d, p + _, x + E).normalize();
    else if (n === Ur)
      i[5].setComponents(o, d, _, E).normalize();
    else
      throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: " + n);
    return this;
  }
  intersectsObject(e) {
    if (e.boundingSphere !== void 0)
      e.boundingSphere === null && e.computeBoundingSphere(), On.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);
    else {
      const n = e.geometry;
      n.boundingSphere === null && n.computeBoundingSphere(), On.copy(n.boundingSphere).applyMatrix4(e.matrixWorld);
    }
    return this.intersectsSphere(On);
  }
  intersectsSprite(e) {
    return On.center.set(0, 0, 0), On.radius = 0.7071067811865476, On.applyMatrix4(e.matrixWorld), this.intersectsSphere(On);
  }
  intersectsSphere(e) {
    const n = this.planes, i = e.center, r = -e.radius;
    for (let s = 0; s < 6; s++)
      if (n[s].distanceToPoint(i) < r)
        return !1;
    return !0;
  }
  intersectsBox(e) {
    const n = this.planes;
    for (let i = 0; i < 6; i++) {
      const r = n[i];
      if (pr.x = r.normal.x > 0 ? e.max.x : e.min.x, pr.y = r.normal.y > 0 ? e.max.y : e.min.y, pr.z = r.normal.z > 0 ? e.max.z : e.min.z, r.distanceToPoint(pr) < 0)
        return !1;
    }
    return !0;
  }
  containsPoint(e) {
    const n = this.planes;
    for (let i = 0; i < 6; i++)
      if (n[i].distanceToPoint(e) < 0)
        return !1;
    return !0;
  }
  clone() {
    return new this.constructor().copy(this);
  }
}
function Jc() {
  let t = null, e = !1, n = null, i = null;
  function r(s, a) {
    n(s, a), i = t.requestAnimationFrame(r);
  }
  return {
    start: function() {
      e !== !0 && n !== null && (i = t.requestAnimationFrame(r), e = !0);
    },
    stop: function() {
      t.cancelAnimationFrame(i), e = !1;
    },
    setAnimationLoop: function(s) {
      n = s;
    },
    setContext: function(s) {
      t = s;
    }
  };
}
function Cf(t) {
  const e = /* @__PURE__ */ new WeakMap();
  function n(o, c) {
    const l = o.array, h = o.usage, d = l.byteLength, f = t.createBuffer();
    t.bindBuffer(c, f), t.bufferData(c, l, h), o.onUploadCallback();
    let u;
    if (l instanceof Float32Array)
      u = t.FLOAT;
    else if (l instanceof Uint16Array)
      o.isFloat16BufferAttribute ? u = t.HALF_FLOAT : u = t.UNSIGNED_SHORT;
    else if (l instanceof Int16Array)
      u = t.SHORT;
    else if (l instanceof Uint32Array)
      u = t.UNSIGNED_INT;
    else if (l instanceof Int32Array)
      u = t.INT;
    else if (l instanceof Int8Array)
      u = t.BYTE;
    else if (l instanceof Uint8Array)
      u = t.UNSIGNED_BYTE;
    else if (l instanceof Uint8ClampedArray)
      u = t.UNSIGNED_BYTE;
    else
      throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: " + l);
    return {
      buffer: f,
      type: u,
      bytesPerElement: l.BYTES_PER_ELEMENT,
      version: o.version,
      size: d
    };
  }
  function i(o, c, l) {
    const h = c.array, d = c.updateRanges;
    if (t.bindBuffer(l, o), d.length === 0)
      t.bufferSubData(l, 0, h);
    else {
      d.sort((u, g) => u.start - g.start);
      let f = 0;
      for (let u = 1; u < d.length; u++) {
        const g = d[f], _ = d[u];
        _.start <= g.start + g.count + 1 ? g.count = Math.max(
          g.count,
          _.start + _.count - g.start
        ) : (++f, d[f] = _);
      }
      d.length = f + 1;
      for (let u = 0, g = d.length; u < g; u++) {
        const _ = d[u];
        t.bufferSubData(
          l,
          _.start * h.BYTES_PER_ELEMENT,
          h,
          _.start,
          _.count
        );
      }
      c.clearUpdateRanges();
    }
    c.onUploadCallback();
  }
  function r(o) {
    return o.isInterleavedBufferAttribute && (o = o.data), e.get(o);
  }
  function s(o) {
    o.isInterleavedBufferAttribute && (o = o.data);
    const c = e.get(o);
    c && (t.deleteBuffer(c.buffer), e.delete(o));
  }
  function a(o, c) {
    if (o.isInterleavedBufferAttribute && (o = o.data), o.isGLBufferAttribute) {
      const h = e.get(o);
      (!h || h.version < o.version) && e.set(o, {
        buffer: o.buffer,
        type: o.type,
        bytesPerElement: o.elementSize,
        version: o.version
      });
      return;
    }
    const l = e.get(o);
    if (l === void 0)
      e.set(o, n(o, c));
    else if (l.version < o.version) {
      if (l.size !== o.array.byteLength)
        throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");
      i(l.buffer, o, c), l.version = o.version;
    }
  }
  return {
    get: r,
    remove: s,
    update: a
  };
}
class Gr extends _t {
  constructor(e = 1, n = 1, i = 1, r = 1) {
    super(), this.type = "PlaneGeometry", this.parameters = {
      width: e,
      height: n,
      widthSegments: i,
      heightSegments: r
    };
    const s = e / 2, a = n / 2, o = Math.floor(i), c = Math.floor(r), l = o + 1, h = c + 1, d = e / o, f = n / c, u = [], g = [], _ = [], p = [];
    for (let m = 0; m < h; m++) {
      const T = m * f - a;
      for (let E = 0; E < l; E++) {
        const x = E * d - s;
        g.push(x, -T, 0), _.push(0, 0, 1), p.push(E / o), p.push(1 - m / c);
      }
    }
    for (let m = 0; m < c; m++)
      for (let T = 0; T < o; T++) {
        const E = T + l * m, x = T + l * (m + 1), P = T + 1 + l * (m + 1), A = T + 1 + l * m;
        u.push(E, x, A), u.push(x, P, A);
      }
    this.setIndex(u), this.setAttribute("position", new Et(g, 3)), this.setAttribute("normal", new Et(_, 3)), this.setAttribute("uv", new Et(p, 2));
  }
  copy(e) {
    return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
  }
  static fromJSON(e) {
    return new Gr(e.width, e.height, e.widthSegments, e.heightSegments);
  }
}
var Pf = `#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`, Df = `#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`, Lf = `#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`, If = `#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`, Uf = `#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`, Nf = `#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`, Ff = `#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`, Of = `#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`, zf = `#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`, Bf = `#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`, Hf = `vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`, kf = `vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`, Vf = `float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`, Gf = `#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`, Wf = `#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`, Xf = `#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`, qf = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`, $f = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`, Yf = `#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`, jf = `#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`, Kf = `#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`, Zf = `#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`, Jf = `#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`, Qf = `#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`, eu = `#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`, tu = `vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`, nu = `#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`, iu = `#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`, ru = `#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`, su = `#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`, au = "gl_FragColor = linearToOutputTexel( gl_FragColor );", ou = `vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`, cu = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`, lu = `#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`, hu = `#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`, du = `#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`, fu = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`, uu = `#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`, pu = `#ifdef USE_FOG
	varying float vFogDepth;
#endif`, mu = `#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`, gu = `#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`, _u = `#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`, vu = `#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`, xu = `LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`, Mu = `varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`, yu = `uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`, Su = `#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`, Eu = `ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`, Tu = `varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`, bu = `BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`, Au = `varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`, wu = `PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`, Ru = `struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`, Cu = `
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`, Pu = `#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`, Du = `#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`, Lu = `#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`, Iu = `#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`, Uu = `#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`, Nu = `#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`, Fu = `#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`, Ou = `#ifdef USE_MAP
	uniform sampler2D map;
#endif`, zu = `#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`, Bu = `#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`, Hu = `float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`, ku = `#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`, Vu = `#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`, Gu = `#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`, Wu = `#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`, Xu = `#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`, qu = `#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`, $u = `float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`, Yu = `#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`, ju = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`, Ku = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`, Zu = `#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`, Ju = `#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`, Qu = `#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`, ep = `#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`, tp = `#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`, np = `#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`, ip = `#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`, rp = `vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`, sp = `#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`, ap = `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`, op = `#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`, cp = `#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`, lp = `float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`, hp = `#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`, dp = `#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`, fp = `#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`, up = `#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`, pp = `float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`, mp = `#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`, gp = `#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`, _p = `#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`, vp = `#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`, xp = `float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`, Mp = `#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`, yp = `#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`, Sp = `#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`, Ep = `#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`, Tp = `#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`, bp = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`, Ap = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`, wp = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`, Rp = `#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;
const Cp = `varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`, Pp = `uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, Dp = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`, Lp = `#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, Ip = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`, Up = `uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, Np = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`, Fp = `#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`, Op = `#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`, zp = `#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`, Bp = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`, Hp = `uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, kp = `uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`, Vp = `uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`, Gp = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`, Wp = `uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Xp = `#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, qp = `#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, $p = `#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`, Yp = `#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, jp = `#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`, Kp = `#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`, Zp = `#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, Jp = `#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Qp = `#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`, em = `#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, tm = `#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, nm = `#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, im = `uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`, rm = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`, sm = `#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, am = `uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`, om = `uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`, cm = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`, Ie = {
  alphahash_fragment: Pf,
  alphahash_pars_fragment: Df,
  alphamap_fragment: Lf,
  alphamap_pars_fragment: If,
  alphatest_fragment: Uf,
  alphatest_pars_fragment: Nf,
  aomap_fragment: Ff,
  aomap_pars_fragment: Of,
  batching_pars_vertex: zf,
  batching_vertex: Bf,
  begin_vertex: Hf,
  beginnormal_vertex: kf,
  bsdfs: Vf,
  iridescence_fragment: Gf,
  bumpmap_pars_fragment: Wf,
  clipping_planes_fragment: Xf,
  clipping_planes_pars_fragment: qf,
  clipping_planes_pars_vertex: $f,
  clipping_planes_vertex: Yf,
  color_fragment: jf,
  color_pars_fragment: Kf,
  color_pars_vertex: Zf,
  color_vertex: Jf,
  common: Qf,
  cube_uv_reflection_fragment: eu,
  defaultnormal_vertex: tu,
  displacementmap_pars_vertex: nu,
  displacementmap_vertex: iu,
  emissivemap_fragment: ru,
  emissivemap_pars_fragment: su,
  colorspace_fragment: au,
  colorspace_pars_fragment: ou,
  envmap_fragment: cu,
  envmap_common_pars_fragment: lu,
  envmap_pars_fragment: hu,
  envmap_pars_vertex: du,
  envmap_physical_pars_fragment: Su,
  envmap_vertex: fu,
  fog_vertex: uu,
  fog_pars_vertex: pu,
  fog_fragment: mu,
  fog_pars_fragment: gu,
  gradientmap_pars_fragment: _u,
  lightmap_pars_fragment: vu,
  lights_lambert_fragment: xu,
  lights_lambert_pars_fragment: Mu,
  lights_pars_begin: yu,
  lights_toon_fragment: Eu,
  lights_toon_pars_fragment: Tu,
  lights_phong_fragment: bu,
  lights_phong_pars_fragment: Au,
  lights_physical_fragment: wu,
  lights_physical_pars_fragment: Ru,
  lights_fragment_begin: Cu,
  lights_fragment_maps: Pu,
  lights_fragment_end: Du,
  logdepthbuf_fragment: Lu,
  logdepthbuf_pars_fragment: Iu,
  logdepthbuf_pars_vertex: Uu,
  logdepthbuf_vertex: Nu,
  map_fragment: Fu,
  map_pars_fragment: Ou,
  map_particle_fragment: zu,
  map_particle_pars_fragment: Bu,
  metalnessmap_fragment: Hu,
  metalnessmap_pars_fragment: ku,
  morphinstance_vertex: Vu,
  morphcolor_vertex: Gu,
  morphnormal_vertex: Wu,
  morphtarget_pars_vertex: Xu,
  morphtarget_vertex: qu,
  normal_fragment_begin: $u,
  normal_fragment_maps: Yu,
  normal_pars_fragment: ju,
  normal_pars_vertex: Ku,
  normal_vertex: Zu,
  normalmap_pars_fragment: Ju,
  clearcoat_normal_fragment_begin: Qu,
  clearcoat_normal_fragment_maps: ep,
  clearcoat_pars_fragment: tp,
  iridescence_pars_fragment: np,
  opaque_fragment: ip,
  packing: rp,
  premultiplied_alpha_fragment: sp,
  project_vertex: ap,
  dithering_fragment: op,
  dithering_pars_fragment: cp,
  roughnessmap_fragment: lp,
  roughnessmap_pars_fragment: hp,
  shadowmap_pars_fragment: dp,
  shadowmap_pars_vertex: fp,
  shadowmap_vertex: up,
  shadowmask_pars_fragment: pp,
  skinbase_vertex: mp,
  skinning_pars_vertex: gp,
  skinning_vertex: _p,
  skinnormal_vertex: vp,
  specularmap_fragment: xp,
  specularmap_pars_fragment: Mp,
  tonemapping_fragment: yp,
  tonemapping_pars_fragment: Sp,
  transmission_fragment: Ep,
  transmission_pars_fragment: Tp,
  uv_pars_fragment: bp,
  uv_pars_vertex: Ap,
  uv_vertex: wp,
  worldpos_vertex: Rp,
  background_vert: Cp,
  background_frag: Pp,
  backgroundCube_vert: Dp,
  backgroundCube_frag: Lp,
  cube_vert: Ip,
  cube_frag: Up,
  depth_vert: Np,
  depth_frag: Fp,
  distanceRGBA_vert: Op,
  distanceRGBA_frag: zp,
  equirect_vert: Bp,
  equirect_frag: Hp,
  linedashed_vert: kp,
  linedashed_frag: Vp,
  meshbasic_vert: Gp,
  meshbasic_frag: Wp,
  meshlambert_vert: Xp,
  meshlambert_frag: qp,
  meshmatcap_vert: $p,
  meshmatcap_frag: Yp,
  meshnormal_vert: jp,
  meshnormal_frag: Kp,
  meshphong_vert: Zp,
  meshphong_frag: Jp,
  meshphysical_vert: Qp,
  meshphysical_frag: em,
  meshtoon_vert: tm,
  meshtoon_frag: nm,
  points_vert: im,
  points_frag: rm,
  shadow_vert: sm,
  shadow_frag: am,
  sprite_vert: om,
  sprite_frag: cm
}, te = {
  common: {
    diffuse: { value: /* @__PURE__ */ new Oe(16777215) },
    opacity: { value: 1 },
    map: { value: null },
    mapTransform: { value: /* @__PURE__ */ new De() },
    alphaMap: { value: null },
    alphaMapTransform: { value: /* @__PURE__ */ new De() },
    alphaTest: { value: 0 }
  },
  specularmap: {
    specularMap: { value: null },
    specularMapTransform: { value: /* @__PURE__ */ new De() }
  },
  envmap: {
    envMap: { value: null },
    envMapRotation: { value: /* @__PURE__ */ new De() },
    flipEnvMap: { value: -1 },
    reflectivity: { value: 1 },
    // basic, lambert, phong
    ior: { value: 1.5 },
    // physical
    refractionRatio: { value: 0.98 }
    // basic, lambert, phong
  },
  aomap: {
    aoMap: { value: null },
    aoMapIntensity: { value: 1 },
    aoMapTransform: { value: /* @__PURE__ */ new De() }
  },
  lightmap: {
    lightMap: { value: null },
    lightMapIntensity: { value: 1 },
    lightMapTransform: { value: /* @__PURE__ */ new De() }
  },
  bumpmap: {
    bumpMap: { value: null },
    bumpMapTransform: { value: /* @__PURE__ */ new De() },
    bumpScale: { value: 1 }
  },
  normalmap: {
    normalMap: { value: null },
    normalMapTransform: { value: /* @__PURE__ */ new De() },
    normalScale: { value: /* @__PURE__ */ new we(1, 1) }
  },
  displacementmap: {
    displacementMap: { value: null },
    displacementMapTransform: { value: /* @__PURE__ */ new De() },
    displacementScale: { value: 1 },
    displacementBias: { value: 0 }
  },
  emissivemap: {
    emissiveMap: { value: null },
    emissiveMapTransform: { value: /* @__PURE__ */ new De() }
  },
  metalnessmap: {
    metalnessMap: { value: null },
    metalnessMapTransform: { value: /* @__PURE__ */ new De() }
  },
  roughnessmap: {
    roughnessMap: { value: null },
    roughnessMapTransform: { value: /* @__PURE__ */ new De() }
  },
  gradientmap: {
    gradientMap: { value: null }
  },
  fog: {
    fogDensity: { value: 25e-5 },
    fogNear: { value: 1 },
    fogFar: { value: 2e3 },
    fogColor: { value: /* @__PURE__ */ new Oe(16777215) }
  },
  lights: {
    ambientLightColor: { value: [] },
    lightProbe: { value: [] },
    directionalLights: { value: [], properties: {
      direction: {},
      color: {}
    } },
    directionalLightShadows: { value: [], properties: {
      shadowIntensity: 1,
      shadowBias: {},
      shadowNormalBias: {},
      shadowRadius: {},
      shadowMapSize: {}
    } },
    directionalShadowMap: { value: [] },
    directionalShadowMatrix: { value: [] },
    spotLights: { value: [], properties: {
      color: {},
      position: {},
      direction: {},
      distance: {},
      coneCos: {},
      penumbraCos: {},
      decay: {}
    } },
    spotLightShadows: { value: [], properties: {
      shadowIntensity: 1,
      shadowBias: {},
      shadowNormalBias: {},
      shadowRadius: {},
      shadowMapSize: {}
    } },
    spotLightMap: { value: [] },
    spotShadowMap: { value: [] },
    spotLightMatrix: { value: [] },
    pointLights: { value: [], properties: {
      color: {},
      position: {},
      decay: {},
      distance: {}
    } },
    pointLightShadows: { value: [], properties: {
      shadowIntensity: 1,
      shadowBias: {},
      shadowNormalBias: {},
      shadowRadius: {},
      shadowMapSize: {},
      shadowCameraNear: {},
      shadowCameraFar: {}
    } },
    pointShadowMap: { value: [] },
    pointShadowMatrix: { value: [] },
    hemisphereLights: { value: [], properties: {
      direction: {},
      skyColor: {},
      groundColor: {}
    } },
    // TODO (abelnation): RectAreaLight BRDF data needs to be moved from example to main src
    rectAreaLights: { value: [], properties: {
      color: {},
      position: {},
      width: {},
      height: {}
    } },
    ltc_1: { value: null },
    ltc_2: { value: null }
  },
  points: {
    diffuse: { value: /* @__PURE__ */ new Oe(16777215) },
    opacity: { value: 1 },
    size: { value: 1 },
    scale: { value: 1 },
    map: { value: null },
    alphaMap: { value: null },
    alphaMapTransform: { value: /* @__PURE__ */ new De() },
    alphaTest: { value: 0 },
    uvTransform: { value: /* @__PURE__ */ new De() }
  },
  sprite: {
    diffuse: { value: /* @__PURE__ */ new Oe(16777215) },
    opacity: { value: 1 },
    center: { value: /* @__PURE__ */ new we(0.5, 0.5) },
    rotation: { value: 0 },
    map: { value: null },
    mapTransform: { value: /* @__PURE__ */ new De() },
    alphaMap: { value: null },
    alphaMapTransform: { value: /* @__PURE__ */ new De() },
    alphaTest: { value: 0 }
  }
}, Zt = {
  basic: {
    uniforms: /* @__PURE__ */ Tt([
      te.common,
      te.specularmap,
      te.envmap,
      te.aomap,
      te.lightmap,
      te.fog
    ]),
    vertexShader: Ie.meshbasic_vert,
    fragmentShader: Ie.meshbasic_frag
  },
  lambert: {
    uniforms: /* @__PURE__ */ Tt([
      te.common,
      te.specularmap,
      te.envmap,
      te.aomap,
      te.lightmap,
      te.emissivemap,
      te.bumpmap,
      te.normalmap,
      te.displacementmap,
      te.fog,
      te.lights,
      {
        emissive: { value: /* @__PURE__ */ new Oe(0) }
      }
    ]),
    vertexShader: Ie.meshlambert_vert,
    fragmentShader: Ie.meshlambert_frag
  },
  phong: {
    uniforms: /* @__PURE__ */ Tt([
      te.common,
      te.specularmap,
      te.envmap,
      te.aomap,
      te.lightmap,
      te.emissivemap,
      te.bumpmap,
      te.normalmap,
      te.displacementmap,
      te.fog,
      te.lights,
      {
        emissive: { value: /* @__PURE__ */ new Oe(0) },
        specular: { value: /* @__PURE__ */ new Oe(1118481) },
        shininess: { value: 30 }
      }
    ]),
    vertexShader: Ie.meshphong_vert,
    fragmentShader: Ie.meshphong_frag
  },
  standard: {
    uniforms: /* @__PURE__ */ Tt([
      te.common,
      te.envmap,
      te.aomap,
      te.lightmap,
      te.emissivemap,
      te.bumpmap,
      te.normalmap,
      te.displacementmap,
      te.roughnessmap,
      te.metalnessmap,
      te.fog,
      te.lights,
      {
        emissive: { value: /* @__PURE__ */ new Oe(0) },
        roughness: { value: 1 },
        metalness: { value: 0 },
        envMapIntensity: { value: 1 }
      }
    ]),
    vertexShader: Ie.meshphysical_vert,
    fragmentShader: Ie.meshphysical_frag
  },
  toon: {
    uniforms: /* @__PURE__ */ Tt([
      te.common,
      te.aomap,
      te.lightmap,
      te.emissivemap,
      te.bumpmap,
      te.normalmap,
      te.displacementmap,
      te.gradientmap,
      te.fog,
      te.lights,
      {
        emissive: { value: /* @__PURE__ */ new Oe(0) }
      }
    ]),
    vertexShader: Ie.meshtoon_vert,
    fragmentShader: Ie.meshtoon_frag
  },
  matcap: {
    uniforms: /* @__PURE__ */ Tt([
      te.common,
      te.bumpmap,
      te.normalmap,
      te.displacementmap,
      te.fog,
      {
        matcap: { value: null }
      }
    ]),
    vertexShader: Ie.meshmatcap_vert,
    fragmentShader: Ie.meshmatcap_frag
  },
  points: {
    uniforms: /* @__PURE__ */ Tt([
      te.points,
      te.fog
    ]),
    vertexShader: Ie.points_vert,
    fragmentShader: Ie.points_frag
  },
  dashed: {
    uniforms: /* @__PURE__ */ Tt([
      te.common,
      te.fog,
      {
        scale: { value: 1 },
        dashSize: { value: 1 },
        totalSize: { value: 2 }
      }
    ]),
    vertexShader: Ie.linedashed_vert,
    fragmentShader: Ie.linedashed_frag
  },
  depth: {
    uniforms: /* @__PURE__ */ Tt([
      te.common,
      te.displacementmap
    ]),
    vertexShader: Ie.depth_vert,
    fragmentShader: Ie.depth_frag
  },
  normal: {
    uniforms: /* @__PURE__ */ Tt([
      te.common,
      te.bumpmap,
      te.normalmap,
      te.displacementmap,
      {
        opacity: { value: 1 }
      }
    ]),
    vertexShader: Ie.meshnormal_vert,
    fragmentShader: Ie.meshnormal_frag
  },
  sprite: {
    uniforms: /* @__PURE__ */ Tt([
      te.sprite,
      te.fog
    ]),
    vertexShader: Ie.sprite_vert,
    fragmentShader: Ie.sprite_frag
  },
  background: {
    uniforms: {
      uvTransform: { value: /* @__PURE__ */ new De() },
      t2D: { value: null },
      backgroundIntensity: { value: 1 }
    },
    vertexShader: Ie.background_vert,
    fragmentShader: Ie.background_frag
  },
  backgroundCube: {
    uniforms: {
      envMap: { value: null },
      flipEnvMap: { value: -1 },
      backgroundBlurriness: { value: 0 },
      backgroundIntensity: { value: 1 },
      backgroundRotation: { value: /* @__PURE__ */ new De() }
    },
    vertexShader: Ie.backgroundCube_vert,
    fragmentShader: Ie.backgroundCube_frag
  },
  cube: {
    uniforms: {
      tCube: { value: null },
      tFlip: { value: -1 },
      opacity: { value: 1 }
    },
    vertexShader: Ie.cube_vert,
    fragmentShader: Ie.cube_frag
  },
  equirect: {
    uniforms: {
      tEquirect: { value: null }
    },
    vertexShader: Ie.equirect_vert,
    fragmentShader: Ie.equirect_frag
  },
  distanceRGBA: {
    uniforms: /* @__PURE__ */ Tt([
      te.common,
      te.displacementmap,
      {
        referencePosition: { value: /* @__PURE__ */ new N() },
        nearDistance: { value: 1 },
        farDistance: { value: 1e3 }
      }
    ]),
    vertexShader: Ie.distanceRGBA_vert,
    fragmentShader: Ie.distanceRGBA_frag
  },
  shadow: {
    uniforms: /* @__PURE__ */ Tt([
      te.lights,
      te.fog,
      {
        color: { value: /* @__PURE__ */ new Oe(0) },
        opacity: { value: 1 }
      }
    ]),
    vertexShader: Ie.shadow_vert,
    fragmentShader: Ie.shadow_frag
  }
};
Zt.physical = {
  uniforms: /* @__PURE__ */ Tt([
    Zt.standard.uniforms,
    {
      clearcoat: { value: 0 },
      clearcoatMap: { value: null },
      clearcoatMapTransform: { value: /* @__PURE__ */ new De() },
      clearcoatNormalMap: { value: null },
      clearcoatNormalMapTransform: { value: /* @__PURE__ */ new De() },
      clearcoatNormalScale: { value: /* @__PURE__ */ new we(1, 1) },
      clearcoatRoughness: { value: 0 },
      clearcoatRoughnessMap: { value: null },
      clearcoatRoughnessMapTransform: { value: /* @__PURE__ */ new De() },
      dispersion: { value: 0 },
      iridescence: { value: 0 },
      iridescenceMap: { value: null },
      iridescenceMapTransform: { value: /* @__PURE__ */ new De() },
      iridescenceIOR: { value: 1.3 },
      iridescenceThicknessMinimum: { value: 100 },
      iridescenceThicknessMaximum: { value: 400 },
      iridescenceThicknessMap: { value: null },
      iridescenceThicknessMapTransform: { value: /* @__PURE__ */ new De() },
      sheen: { value: 0 },
      sheenColor: { value: /* @__PURE__ */ new Oe(0) },
      sheenColorMap: { value: null },
      sheenColorMapTransform: { value: /* @__PURE__ */ new De() },
      sheenRoughness: { value: 1 },
      sheenRoughnessMap: { value: null },
      sheenRoughnessMapTransform: { value: /* @__PURE__ */ new De() },
      transmission: { value: 0 },
      transmissionMap: { value: null },
      transmissionMapTransform: { value: /* @__PURE__ */ new De() },
      transmissionSamplerSize: { value: /* @__PURE__ */ new we() },
      transmissionSamplerMap: { value: null },
      thickness: { value: 0 },
      thicknessMap: { value: null },
      thicknessMapTransform: { value: /* @__PURE__ */ new De() },
      attenuationDistance: { value: 0 },
      attenuationColor: { value: /* @__PURE__ */ new Oe(0) },
      specularColor: { value: /* @__PURE__ */ new Oe(1, 1, 1) },
      specularColorMap: { value: null },
      specularColorMapTransform: { value: /* @__PURE__ */ new De() },
      specularIntensity: { value: 1 },
      specularIntensityMap: { value: null },
      specularIntensityMapTransform: { value: /* @__PURE__ */ new De() },
      anisotropyVector: { value: /* @__PURE__ */ new we() },
      anisotropyMap: { value: null },
      anisotropyMapTransform: { value: /* @__PURE__ */ new De() }
    }
  ]),
  vertexShader: Ie.meshphysical_vert,
  fragmentShader: Ie.meshphysical_frag
};
const mr = { r: 0, b: 0, g: 0 }, zn = /* @__PURE__ */ new gn(), lm = /* @__PURE__ */ new Ye();
function hm(t, e, n, i, r, s, a) {
  const o = new Oe(0);
  let c = s === !0 ? 0 : 1, l, h, d = null, f = 0, u = null;
  function g(T) {
    let E = T.isScene === !0 ? T.background : null;
    return E && E.isTexture && (E = (T.backgroundBlurriness > 0 ? n : e).get(E)), E;
  }
  function _(T) {
    let E = !1;
    const x = g(T);
    x === null ? m(o, c) : x && x.isColor && (m(x, 1), E = !0);
    const P = t.xr.getEnvironmentBlendMode();
    P === "additive" ? i.buffers.color.setClear(0, 0, 0, 1, a) : P === "alpha-blend" && i.buffers.color.setClear(0, 0, 0, 0, a), (t.autoClear || E) && (i.buffers.depth.setTest(!0), i.buffers.depth.setMask(!0), i.buffers.color.setMask(!0), t.clear(t.autoClearColor, t.autoClearDepth, t.autoClearStencil));
  }
  function p(T, E) {
    const x = g(E);
    x && (x.isCubeTexture || x.mapping === Hr) ? (h === void 0 && (h = new It(
      new Ci(1, 1, 1),
      new nn({
        name: "BackgroundCubeMaterial",
        uniforms: Ai(Zt.backgroundCube.uniforms),
        vertexShader: Zt.backgroundCube.vertexShader,
        fragmentShader: Zt.backgroundCube.fragmentShader,
        side: Ct,
        depthTest: !1,
        depthWrite: !1,
        fog: !1
      })
    ), h.geometry.deleteAttribute("normal"), h.geometry.deleteAttribute("uv"), h.onBeforeRender = function(P, A, w) {
      this.matrixWorld.copyPosition(w.matrixWorld);
    }, Object.defineProperty(h.material, "envMap", {
      get: function() {
        return this.uniforms.envMap.value;
      }
    }), r.update(h)), zn.copy(E.backgroundRotation), zn.x *= -1, zn.y *= -1, zn.z *= -1, x.isCubeTexture && x.isRenderTargetTexture === !1 && (zn.y *= -1, zn.z *= -1), h.material.uniforms.envMap.value = x, h.material.uniforms.flipEnvMap.value = x.isCubeTexture && x.isRenderTargetTexture === !1 ? -1 : 1, h.material.uniforms.backgroundBlurriness.value = E.backgroundBlurriness, h.material.uniforms.backgroundIntensity.value = E.backgroundIntensity, h.material.uniforms.backgroundRotation.value.setFromMatrix4(lm.makeRotationFromEuler(zn)), h.material.toneMapped = Ge.getTransfer(x.colorSpace) !== je, (d !== x || f !== x.version || u !== t.toneMapping) && (h.material.needsUpdate = !0, d = x, f = x.version, u = t.toneMapping), h.layers.enableAll(), T.unshift(h, h.geometry, h.material, 0, 0, null)) : x && x.isTexture && (l === void 0 && (l = new It(
      new Gr(2, 2),
      new nn({
        name: "BackgroundMaterial",
        uniforms: Ai(Zt.background.uniforms),
        vertexShader: Zt.background.vertexShader,
        fragmentShader: Zt.background.fragmentShader,
        side: Pn,
        depthTest: !1,
        depthWrite: !1,
        fog: !1
      })
    ), l.geometry.deleteAttribute("normal"), Object.defineProperty(l.material, "map", {
      get: function() {
        return this.uniforms.t2D.value;
      }
    }), r.update(l)), l.material.uniforms.t2D.value = x, l.material.uniforms.backgroundIntensity.value = E.backgroundIntensity, l.material.toneMapped = Ge.getTransfer(x.colorSpace) !== je, x.matrixAutoUpdate === !0 && x.updateMatrix(), l.material.uniforms.uvTransform.value.copy(x.matrix), (d !== x || f !== x.version || u !== t.toneMapping) && (l.material.needsUpdate = !0, d = x, f = x.version, u = t.toneMapping), l.layers.enableAll(), T.unshift(l, l.geometry, l.material, 0, 0, null));
  }
  function m(T, E) {
    T.getRGB(mr, jc(t)), i.buffers.color.setClear(mr.r, mr.g, mr.b, E, a);
  }
  return {
    getClearColor: function() {
      return o;
    },
    setClearColor: function(T, E = 1) {
      o.set(T), c = E, m(o, c);
    },
    getClearAlpha: function() {
      return c;
    },
    setClearAlpha: function(T) {
      c = T, m(o, c);
    },
    render: _,
    addToRenderList: p
  };
}
function dm(t, e) {
  const n = t.getParameter(t.MAX_VERTEX_ATTRIBS), i = {}, r = f(null);
  let s = r, a = !1;
  function o(v, R, z, F, O) {
    let q = !1;
    const G = d(F, z, R);
    s !== G && (s = G, l(s.object)), q = u(v, F, z, O), q && g(v, F, z, O), O !== null && e.update(O, t.ELEMENT_ARRAY_BUFFER), (q || a) && (a = !1, x(v, R, z, F), O !== null && t.bindBuffer(t.ELEMENT_ARRAY_BUFFER, e.get(O).buffer));
  }
  function c() {
    return t.createVertexArray();
  }
  function l(v) {
    return t.bindVertexArray(v);
  }
  function h(v) {
    return t.deleteVertexArray(v);
  }
  function d(v, R, z) {
    const F = z.wireframe === !0;
    let O = i[v.id];
    O === void 0 && (O = {}, i[v.id] = O);
    let q = O[R.id];
    q === void 0 && (q = {}, O[R.id] = q);
    let G = q[F];
    return G === void 0 && (G = f(c()), q[F] = G), G;
  }
  function f(v) {
    const R = [], z = [], F = [];
    for (let O = 0; O < n; O++)
      R[O] = 0, z[O] = 0, F[O] = 0;
    return {
      // for backward compatibility on non-VAO support browser
      geometry: null,
      program: null,
      wireframe: !1,
      newAttributes: R,
      enabledAttributes: z,
      attributeDivisors: F,
      object: v,
      attributes: {},
      index: null
    };
  }
  function u(v, R, z, F) {
    const O = s.attributes, q = R.attributes;
    let G = 0;
    const Z = z.getAttributes();
    for (const V in Z)
      if (Z[V].location >= 0) {
        const le = O[V];
        let Me = q[V];
        if (Me === void 0 && (V === "instanceMatrix" && v.instanceMatrix && (Me = v.instanceMatrix), V === "instanceColor" && v.instanceColor && (Me = v.instanceColor)), le === void 0 || le.attribute !== Me || Me && le.data !== Me.data) return !0;
        G++;
      }
    return s.attributesNum !== G || s.index !== F;
  }
  function g(v, R, z, F) {
    const O = {}, q = R.attributes;
    let G = 0;
    const Z = z.getAttributes();
    for (const V in Z)
      if (Z[V].location >= 0) {
        let le = q[V];
        le === void 0 && (V === "instanceMatrix" && v.instanceMatrix && (le = v.instanceMatrix), V === "instanceColor" && v.instanceColor && (le = v.instanceColor));
        const Me = {};
        Me.attribute = le, le && le.data && (Me.data = le.data), O[V] = Me, G++;
      }
    s.attributes = O, s.attributesNum = G, s.index = F;
  }
  function _() {
    const v = s.newAttributes;
    for (let R = 0, z = v.length; R < z; R++)
      v[R] = 0;
  }
  function p(v) {
    m(v, 0);
  }
  function m(v, R) {
    const z = s.newAttributes, F = s.enabledAttributes, O = s.attributeDivisors;
    z[v] = 1, F[v] === 0 && (t.enableVertexAttribArray(v), F[v] = 1), O[v] !== R && (t.vertexAttribDivisor(v, R), O[v] = R);
  }
  function T() {
    const v = s.newAttributes, R = s.enabledAttributes;
    for (let z = 0, F = R.length; z < F; z++)
      R[z] !== v[z] && (t.disableVertexAttribArray(z), R[z] = 0);
  }
  function E(v, R, z, F, O, q, G) {
    G === !0 ? t.vertexAttribIPointer(v, R, z, O, q) : t.vertexAttribPointer(v, R, z, F, O, q);
  }
  function x(v, R, z, F) {
    _();
    const O = F.attributes, q = z.getAttributes(), G = R.defaultAttributeValues;
    for (const Z in q) {
      const V = q[Z];
      if (V.location >= 0) {
        let ne = O[Z];
        if (ne === void 0 && (Z === "instanceMatrix" && v.instanceMatrix && (ne = v.instanceMatrix), Z === "instanceColor" && v.instanceColor && (ne = v.instanceColor)), ne !== void 0) {
          const le = ne.normalized, Me = ne.itemSize, Ne = e.get(ne);
          if (Ne === void 0) continue;
          const Ze = Ne.buffer, $ = Ne.type, ee = Ne.bytesPerElement, _e = $ === t.INT || $ === t.UNSIGNED_INT || ne.gpuType === Ta;
          if (ne.isInterleavedBufferAttribute) {
            const re = ne.data, Te = re.stride, Re = ne.offset;
            if (re.isInstancedInterleavedBuffer) {
              for (let Fe = 0; Fe < V.locationSize; Fe++)
                m(V.location + Fe, re.meshPerAttribute);
              v.isInstancedMesh !== !0 && F._maxInstanceCount === void 0 && (F._maxInstanceCount = re.meshPerAttribute * re.count);
            } else
              for (let Fe = 0; Fe < V.locationSize; Fe++)
                p(V.location + Fe);
            t.bindBuffer(t.ARRAY_BUFFER, Ze);
            for (let Fe = 0; Fe < V.locationSize; Fe++)
              E(
                V.location + Fe,
                Me / V.locationSize,
                $,
                le,
                Te * ee,
                (Re + Me / V.locationSize * Fe) * ee,
                _e
              );
          } else {
            if (ne.isInstancedBufferAttribute) {
              for (let re = 0; re < V.locationSize; re++)
                m(V.location + re, ne.meshPerAttribute);
              v.isInstancedMesh !== !0 && F._maxInstanceCount === void 0 && (F._maxInstanceCount = ne.meshPerAttribute * ne.count);
            } else
              for (let re = 0; re < V.locationSize; re++)
                p(V.location + re);
            t.bindBuffer(t.ARRAY_BUFFER, Ze);
            for (let re = 0; re < V.locationSize; re++)
              E(
                V.location + re,
                Me / V.locationSize,
                $,
                le,
                Me * ee,
                Me / V.locationSize * re * ee,
                _e
              );
          }
        } else if (G !== void 0) {
          const le = G[Z];
          if (le !== void 0)
            switch (le.length) {
              case 2:
                t.vertexAttrib2fv(V.location, le);
                break;
              case 3:
                t.vertexAttrib3fv(V.location, le);
                break;
              case 4:
                t.vertexAttrib4fv(V.location, le);
                break;
              default:
                t.vertexAttrib1fv(V.location, le);
            }
        }
      }
    }
    T();
  }
  function P() {
    C();
    for (const v in i) {
      const R = i[v];
      for (const z in R) {
        const F = R[z];
        for (const O in F)
          h(F[O].object), delete F[O];
        delete R[z];
      }
      delete i[v];
    }
  }
  function A(v) {
    if (i[v.id] === void 0) return;
    const R = i[v.id];
    for (const z in R) {
      const F = R[z];
      for (const O in F)
        h(F[O].object), delete F[O];
      delete R[z];
    }
    delete i[v.id];
  }
  function w(v) {
    for (const R in i) {
      const z = i[R];
      if (z[v.id] === void 0) continue;
      const F = z[v.id];
      for (const O in F)
        h(F[O].object), delete F[O];
      delete z[v.id];
    }
  }
  function C() {
    S(), a = !0, s !== r && (s = r, l(s.object));
  }
  function S() {
    r.geometry = null, r.program = null, r.wireframe = !1;
  }
  return {
    setup: o,
    reset: C,
    resetDefaultState: S,
    dispose: P,
    releaseStatesOfGeometry: A,
    releaseStatesOfProgram: w,
    initAttributes: _,
    enableAttribute: p,
    disableUnusedAttributes: T
  };
}
function fm(t, e, n) {
  let i;
  function r(l) {
    i = l;
  }
  function s(l, h) {
    t.drawArrays(i, l, h), n.update(h, i, 1);
  }
  function a(l, h, d) {
    d !== 0 && (t.drawArraysInstanced(i, l, h, d), n.update(h, i, d));
  }
  function o(l, h, d) {
    if (d === 0) return;
    e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i, l, 0, h, 0, d);
    let u = 0;
    for (let g = 0; g < d; g++)
      u += h[g];
    n.update(u, i, 1);
  }
  function c(l, h, d, f) {
    if (d === 0) return;
    const u = e.get("WEBGL_multi_draw");
    if (u === null)
      for (let g = 0; g < l.length; g++)
        a(l[g], h[g], f[g]);
    else {
      u.multiDrawArraysInstancedWEBGL(i, l, 0, h, 0, f, 0, d);
      let g = 0;
      for (let _ = 0; _ < d; _++)
        g += h[_] * f[_];
      n.update(g, i, 1);
    }
  }
  this.setMode = r, this.render = s, this.renderInstances = a, this.renderMultiDraw = o, this.renderMultiDrawInstances = c;
}
function um(t, e, n, i) {
  let r;
  function s() {
    if (r !== void 0) return r;
    if (e.has("EXT_texture_filter_anisotropic") === !0) {
      const w = e.get("EXT_texture_filter_anisotropic");
      r = t.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
    } else
      r = 0;
    return r;
  }
  function a(w) {
    return !(w !== $t && i.convert(w) !== t.getParameter(t.IMPLEMENTATION_COLOR_READ_FORMAT));
  }
  function o(w) {
    const C = w === qi && (e.has("EXT_color_buffer_half_float") || e.has("EXT_color_buffer_float"));
    return !(w !== mn && i.convert(w) !== t.getParameter(t.IMPLEMENTATION_COLOR_READ_TYPE) && // Edge and Chrome Mac < 52 (#9513)
    w !== en && !C);
  }
  function c(w) {
    if (w === "highp") {
      if (t.getShaderPrecisionFormat(t.VERTEX_SHADER, t.HIGH_FLOAT).precision > 0 && t.getShaderPrecisionFormat(t.FRAGMENT_SHADER, t.HIGH_FLOAT).precision > 0)
        return "highp";
      w = "mediump";
    }
    return w === "mediump" && t.getShaderPrecisionFormat(t.VERTEX_SHADER, t.MEDIUM_FLOAT).precision > 0 && t.getShaderPrecisionFormat(t.FRAGMENT_SHADER, t.MEDIUM_FLOAT).precision > 0 ? "mediump" : "lowp";
  }
  let l = n.precision !== void 0 ? n.precision : "highp";
  const h = c(l);
  h !== l && (console.warn("THREE.WebGLRenderer:", l, "not supported, using", h, "instead."), l = h);
  const d = n.logarithmicDepthBuffer === !0, f = n.reverseDepthBuffer === !0 && e.has("EXT_clip_control"), u = t.getParameter(t.MAX_TEXTURE_IMAGE_UNITS), g = t.getParameter(t.MAX_VERTEX_TEXTURE_IMAGE_UNITS), _ = t.getParameter(t.MAX_TEXTURE_SIZE), p = t.getParameter(t.MAX_CUBE_MAP_TEXTURE_SIZE), m = t.getParameter(t.MAX_VERTEX_ATTRIBS), T = t.getParameter(t.MAX_VERTEX_UNIFORM_VECTORS), E = t.getParameter(t.MAX_VARYING_VECTORS), x = t.getParameter(t.MAX_FRAGMENT_UNIFORM_VECTORS), P = g > 0, A = t.getParameter(t.MAX_SAMPLES);
  return {
    isWebGL2: !0,
    // keeping this for backwards compatibility
    getMaxAnisotropy: s,
    getMaxPrecision: c,
    textureFormatReadable: a,
    textureTypeReadable: o,
    precision: l,
    logarithmicDepthBuffer: d,
    reverseDepthBuffer: f,
    maxTextures: u,
    maxVertexTextures: g,
    maxTextureSize: _,
    maxCubemapSize: p,
    maxAttributes: m,
    maxVertexUniforms: T,
    maxVaryings: E,
    maxFragmentUniforms: x,
    vertexTextures: P,
    maxSamples: A
  };
}
function pm(t) {
  const e = this;
  let n = null, i = 0, r = !1, s = !1;
  const a = new Kt(), o = new De(), c = { value: null, needsUpdate: !1 };
  this.uniform = c, this.numPlanes = 0, this.numIntersection = 0, this.init = function(d, f) {
    const u = d.length !== 0 || f || // enable state of previous frame - the clipping code has to
    // run another frame in order to reset the state:
    i !== 0 || r;
    return r = f, i = d.length, u;
  }, this.beginShadows = function() {
    s = !0, h(null);
  }, this.endShadows = function() {
    s = !1;
  }, this.setGlobalState = function(d, f) {
    n = h(d, f, 0);
  }, this.setState = function(d, f, u) {
    const g = d.clippingPlanes, _ = d.clipIntersection, p = d.clipShadows, m = t.get(d);
    if (!r || g === null || g.length === 0 || s && !p)
      s ? h(null) : l();
    else {
      const T = s ? 0 : i, E = T * 4;
      let x = m.clippingState || null;
      c.value = x, x = h(g, f, E, u);
      for (let P = 0; P !== E; ++P)
        x[P] = n[P];
      m.clippingState = x, this.numIntersection = _ ? this.numPlanes : 0, this.numPlanes += T;
    }
  };
  function l() {
    c.value !== n && (c.value = n, c.needsUpdate = i > 0), e.numPlanes = i, e.numIntersection = 0;
  }
  function h(d, f, u, g) {
    const _ = d !== null ? d.length : 0;
    let p = null;
    if (_ !== 0) {
      if (p = c.value, g !== !0 || p === null) {
        const m = u + _ * 4, T = f.matrixWorldInverse;
        o.getNormalMatrix(T), (p === null || p.length < m) && (p = new Float32Array(m));
        for (let E = 0, x = u; E !== _; ++E, x += 4)
          a.copy(d[E]).applyMatrix4(T, o), a.normal.toArray(p, x), p[x + 3] = a.constant;
      }
      c.value = p, c.needsUpdate = !0;
    }
    return e.numPlanes = _, e.numIntersection = 0, p;
  }
}
function mm(t) {
  let e = /* @__PURE__ */ new WeakMap();
  function n(a, o) {
    return o === Os ? a.mapping = Si : o === zs && (a.mapping = Ei), a;
  }
  function i(a) {
    if (a && a.isTexture) {
      const o = a.mapping;
      if (o === Os || o === zs)
        if (e.has(a)) {
          const c = e.get(a).texture;
          return n(c, a.mapping);
        } else {
          const c = a.image;
          if (c && c.height > 0) {
            const l = new Af(c.height);
            return l.fromEquirectangularTexture(t, a), e.set(a, l), a.addEventListener("dispose", r), n(l.texture, a.mapping);
          } else
            return null;
        }
    }
    return a;
  }
  function r(a) {
    const o = a.target;
    o.removeEventListener("dispose", r);
    const c = e.get(o);
    c !== void 0 && (e.delete(o), c.dispose());
  }
  function s() {
    e = /* @__PURE__ */ new WeakMap();
  }
  return {
    get: i,
    dispose: s
  };
}
class Qc extends Kc {
  constructor(e = -1, n = 1, i = 1, r = -1, s = 0.1, a = 2e3) {
    super(), this.isOrthographicCamera = !0, this.type = "OrthographicCamera", this.zoom = 1, this.view = null, this.left = e, this.right = n, this.top = i, this.bottom = r, this.near = s, this.far = a, this.updateProjectionMatrix();
  }
  copy(e, n) {
    return super.copy(e, n), this.left = e.left, this.right = e.right, this.top = e.top, this.bottom = e.bottom, this.near = e.near, this.far = e.far, this.zoom = e.zoom, this.view = e.view === null ? null : Object.assign({}, e.view), this;
  }
  setViewOffset(e, n, i, r, s, a) {
    this.view === null && (this.view = {
      enabled: !0,
      fullWidth: 1,
      fullHeight: 1,
      offsetX: 0,
      offsetY: 0,
      width: 1,
      height: 1
    }), this.view.enabled = !0, this.view.fullWidth = e, this.view.fullHeight = n, this.view.offsetX = i, this.view.offsetY = r, this.view.width = s, this.view.height = a, this.updateProjectionMatrix();
  }
  clearViewOffset() {
    this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix();
  }
  updateProjectionMatrix() {
    const e = (this.right - this.left) / (2 * this.zoom), n = (this.top - this.bottom) / (2 * this.zoom), i = (this.right + this.left) / 2, r = (this.top + this.bottom) / 2;
    let s = i - e, a = i + e, o = r + n, c = r - n;
    if (this.view !== null && this.view.enabled) {
      const l = (this.right - this.left) / this.view.fullWidth / this.zoom, h = (this.top - this.bottom) / this.view.fullHeight / this.zoom;
      s += l * this.view.offsetX, a = s + l * this.view.width, o -= h * this.view.offsetY, c = o - h * this.view.height;
    }
    this.projectionMatrix.makeOrthographic(s, a, o, c, this.near, this.far, this.coordinateSystem), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
  }
  toJSON(e) {
    const n = super.toJSON(e);
    return n.object.zoom = this.zoom, n.object.left = this.left, n.object.right = this.right, n.object.top = this.top, n.object.bottom = this.bottom, n.object.near = this.near, n.object.far = this.far, this.view !== null && (n.object.view = Object.assign({}, this.view)), n;
  }
}
const ui = 4, Do = [0.125, 0.215, 0.35, 0.446, 0.526, 0.582], Vn = 20, vs = /* @__PURE__ */ new Qc(), Lo = /* @__PURE__ */ new Oe();
let xs = null, Ms = 0, ys = 0, Ss = !1;
const Hn = (1 + Math.sqrt(5)) / 2, hi = 1 / Hn, Io = [
  /* @__PURE__ */ new N(-Hn, hi, 0),
  /* @__PURE__ */ new N(Hn, hi, 0),
  /* @__PURE__ */ new N(-hi, 0, Hn),
  /* @__PURE__ */ new N(hi, 0, Hn),
  /* @__PURE__ */ new N(0, Hn, -hi),
  /* @__PURE__ */ new N(0, Hn, hi),
  /* @__PURE__ */ new N(-1, 1, -1),
  /* @__PURE__ */ new N(1, 1, -1),
  /* @__PURE__ */ new N(-1, 1, 1),
  /* @__PURE__ */ new N(1, 1, 1)
];
class Uo {
  constructor(e) {
    this._renderer = e, this._pingPongRenderTarget = null, this._lodMax = 0, this._cubeSize = 0, this._lodPlanes = [], this._sizeLods = [], this._sigmas = [], this._blurMaterial = null, this._cubemapMaterial = null, this._equirectMaterial = null, this._compileMaterial(this._blurMaterial);
  }
  /**
   * Generates a PMREM from a supplied Scene, which can be faster than using an
   * image if networking bandwidth is low. Optional sigma specifies a blur radius
   * in radians to be applied to the scene before PMREM generation. Optional near
   * and far planes ensure the scene is rendered in its entirety (the cubeCamera
   * is placed at the origin).
   */
  fromScene(e, n = 0, i = 0.1, r = 100) {
    xs = this._renderer.getRenderTarget(), Ms = this._renderer.getActiveCubeFace(), ys = this._renderer.getActiveMipmapLevel(), Ss = this._renderer.xr.enabled, this._renderer.xr.enabled = !1, this._setSize(256);
    const s = this._allocateTargets();
    return s.depthBuffer = !0, this._sceneToCubeUV(e, i, r, s), n > 0 && this._blur(s, 0, 0, n), this._applyPMREM(s), this._cleanup(s), s;
  }
  /**
   * Generates a PMREM from an equirectangular texture, which can be either LDR
   * or HDR. The ideal input image size is 1k (1024 x 512),
   * as this matches best with the 256 x 256 cubemap output.
   * The smallest supported equirectangular image size is 64 x 32.
   */
  fromEquirectangular(e, n = null) {
    return this._fromTexture(e, n);
  }
  /**
   * Generates a PMREM from an cubemap texture, which can be either LDR
   * or HDR. The ideal input cube size is 256 x 256,
   * as this matches best with the 256 x 256 cubemap output.
   * The smallest supported cube size is 16 x 16.
   */
  fromCubemap(e, n = null) {
    return this._fromTexture(e, n);
  }
  /**
   * Pre-compiles the cubemap shader. You can get faster start-up by invoking this method during
   * your texture's network fetch for increased concurrency.
   */
  compileCubemapShader() {
    this._cubemapMaterial === null && (this._cubemapMaterial = Oo(), this._compileMaterial(this._cubemapMaterial));
  }
  /**
   * Pre-compiles the equirectangular shader. You can get faster start-up by invoking this method during
   * your texture's network fetch for increased concurrency.
   */
  compileEquirectangularShader() {
    this._equirectMaterial === null && (this._equirectMaterial = Fo(), this._compileMaterial(this._equirectMaterial));
  }
  /**
   * Disposes of the PMREMGenerator's internal memory. Note that PMREMGenerator is a static class,
   * so you should not need more than one PMREMGenerator object. If you do, calling dispose() on
   * one of them will cause any others to also become unusable.
   */
  dispose() {
    this._dispose(), this._cubemapMaterial !== null && this._cubemapMaterial.dispose(), this._equirectMaterial !== null && this._equirectMaterial.dispose();
  }
  // private interface
  _setSize(e) {
    this._lodMax = Math.floor(Math.log2(e)), this._cubeSize = Math.pow(2, this._lodMax);
  }
  _dispose() {
    this._blurMaterial !== null && this._blurMaterial.dispose(), this._pingPongRenderTarget !== null && this._pingPongRenderTarget.dispose();
    for (let e = 0; e < this._lodPlanes.length; e++)
      this._lodPlanes[e].dispose();
  }
  _cleanup(e) {
    this._renderer.setRenderTarget(xs, Ms, ys), this._renderer.xr.enabled = Ss, e.scissorTest = !1, gr(e, 0, 0, e.width, e.height);
  }
  _fromTexture(e, n) {
    e.mapping === Si || e.mapping === Ei ? this._setSize(e.image.length === 0 ? 16 : e.image[0].width || e.image[0].image.width) : this._setSize(e.image.width / 4), xs = this._renderer.getRenderTarget(), Ms = this._renderer.getActiveCubeFace(), ys = this._renderer.getActiveMipmapLevel(), Ss = this._renderer.xr.enabled, this._renderer.xr.enabled = !1;
    const i = n || this._allocateTargets();
    return this._textureToCubeUV(e, i), this._applyPMREM(i), this._cleanup(i), i;
  }
  _allocateTargets() {
    const e = 3 * Math.max(this._cubeSize, 112), n = 4 * this._cubeSize, i = {
      magFilter: Qt,
      minFilter: Qt,
      generateMipmaps: !1,
      type: qi,
      format: $t,
      colorSpace: wi,
      depthBuffer: !1
    }, r = No(e, n, i);
    if (this._pingPongRenderTarget === null || this._pingPongRenderTarget.width !== e || this._pingPongRenderTarget.height !== n) {
      this._pingPongRenderTarget !== null && this._dispose(), this._pingPongRenderTarget = No(e, n, i);
      const { _lodMax: s } = this;
      ({ sizeLods: this._sizeLods, lodPlanes: this._lodPlanes, sigmas: this._sigmas } = gm(s)), this._blurMaterial = _m(s, e, n);
    }
    return r;
  }
  _compileMaterial(e) {
    const n = new It(this._lodPlanes[0], e);
    this._renderer.compile(n, vs);
  }
  _sceneToCubeUV(e, n, i, r) {
    const o = new Bt(90, 1, n, i), c = [1, -1, 1, 1, 1, 1], l = [1, 1, 1, -1, -1, -1], h = this._renderer, d = h.autoClear, f = h.toneMapping;
    h.getClearColor(Lo), h.toneMapping = Cn, h.autoClear = !1;
    const u = new Vr({
      name: "PMREM.Background",
      side: Ct,
      depthWrite: !1,
      depthTest: !1
    }), g = new It(new Ci(), u);
    let _ = !1;
    const p = e.background;
    p ? p.isColor && (u.color.copy(p), e.background = null, _ = !0) : (u.color.copy(Lo), _ = !0);
    for (let m = 0; m < 6; m++) {
      const T = m % 3;
      T === 0 ? (o.up.set(0, c[m], 0), o.lookAt(l[m], 0, 0)) : T === 1 ? (o.up.set(0, 0, c[m]), o.lookAt(0, l[m], 0)) : (o.up.set(0, c[m], 0), o.lookAt(0, 0, l[m]));
      const E = this._cubeSize;
      gr(r, T * E, m > 2 ? E : 0, E, E), h.setRenderTarget(r), _ && h.render(g, o), h.render(e, o);
    }
    g.geometry.dispose(), g.material.dispose(), h.toneMapping = f, h.autoClear = d, e.background = p;
  }
  _textureToCubeUV(e, n) {
    const i = this._renderer, r = e.mapping === Si || e.mapping === Ei;
    r ? (this._cubemapMaterial === null && (this._cubemapMaterial = Oo()), this._cubemapMaterial.uniforms.flipEnvMap.value = e.isRenderTargetTexture === !1 ? -1 : 1) : this._equirectMaterial === null && (this._equirectMaterial = Fo());
    const s = r ? this._cubemapMaterial : this._equirectMaterial, a = new It(this._lodPlanes[0], s), o = s.uniforms;
    o.envMap.value = e;
    const c = this._cubeSize;
    gr(n, 0, 0, 3 * c, 2 * c), i.setRenderTarget(n), i.render(a, vs);
  }
  _applyPMREM(e) {
    const n = this._renderer, i = n.autoClear;
    n.autoClear = !1;
    const r = this._lodPlanes.length;
    for (let s = 1; s < r; s++) {
      const a = Math.sqrt(this._sigmas[s] * this._sigmas[s] - this._sigmas[s - 1] * this._sigmas[s - 1]), o = Io[(r - s - 1) % Io.length];
      this._blur(e, s - 1, s, a, o);
    }
    n.autoClear = i;
  }
  /**
   * This is a two-pass Gaussian blur for a cubemap. Normally this is done
   * vertically and horizontally, but this breaks down on a cube. Here we apply
   * the blur latitudinally (around the poles), and then longitudinally (towards
   * the poles) to approximate the orthogonally-separable blur. It is least
   * accurate at the poles, but still does a decent job.
   */
  _blur(e, n, i, r, s) {
    const a = this._pingPongRenderTarget;
    this._halfBlur(
      e,
      a,
      n,
      i,
      r,
      "latitudinal",
      s
    ), this._halfBlur(
      a,
      e,
      i,
      i,
      r,
      "longitudinal",
      s
    );
  }
  _halfBlur(e, n, i, r, s, a, o) {
    const c = this._renderer, l = this._blurMaterial;
    a !== "latitudinal" && a !== "longitudinal" && console.error(
      "blur direction must be either latitudinal or longitudinal!"
    );
    const h = 3, d = new It(this._lodPlanes[r], l), f = l.uniforms, u = this._sizeLods[i] - 1, g = isFinite(s) ? Math.PI / (2 * u) : 2 * Math.PI / (2 * Vn - 1), _ = s / g, p = isFinite(s) ? 1 + Math.floor(h * _) : Vn;
    p > Vn && console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Vn}`);
    const m = [];
    let T = 0;
    for (let w = 0; w < Vn; ++w) {
      const C = w / _, S = Math.exp(-C * C / 2);
      m.push(S), w === 0 ? T += S : w < p && (T += 2 * S);
    }
    for (let w = 0; w < m.length; w++)
      m[w] = m[w] / T;
    f.envMap.value = e.texture, f.samples.value = p, f.weights.value = m, f.latitudinal.value = a === "latitudinal", o && (f.poleAxis.value = o);
    const { _lodMax: E } = this;
    f.dTheta.value = g, f.mipInt.value = E - i;
    const x = this._sizeLods[r], P = 3 * x * (r > E - ui ? r - E + ui : 0), A = 4 * (this._cubeSize - x);
    gr(n, P, A, 3 * x, 2 * x), c.setRenderTarget(n), c.render(d, vs);
  }
}
function gm(t) {
  const e = [], n = [], i = [];
  let r = t;
  const s = t - ui + 1 + Do.length;
  for (let a = 0; a < s; a++) {
    const o = Math.pow(2, r);
    n.push(o);
    let c = 1 / o;
    a > t - ui ? c = Do[a - t + ui - 1] : a === 0 && (c = 0), i.push(c);
    const l = 1 / (o - 2), h = -l, d = 1 + l, f = [h, h, d, h, d, d, h, h, d, d, h, d], u = 6, g = 6, _ = 3, p = 2, m = 1, T = new Float32Array(_ * g * u), E = new Float32Array(p * g * u), x = new Float32Array(m * g * u);
    for (let A = 0; A < u; A++) {
      const w = A % 3 * 2 / 3 - 1, C = A > 2 ? 0 : -1, S = [
        w,
        C,
        0,
        w + 2 / 3,
        C,
        0,
        w + 2 / 3,
        C + 1,
        0,
        w,
        C,
        0,
        w + 2 / 3,
        C + 1,
        0,
        w,
        C + 1,
        0
      ];
      T.set(S, _ * g * A), E.set(f, p * g * A);
      const v = [A, A, A, A, A, A];
      x.set(v, m * g * A);
    }
    const P = new _t();
    P.setAttribute("position", new ht(T, _)), P.setAttribute("uv", new ht(E, p)), P.setAttribute("faceIndex", new ht(x, m)), e.push(P), r > ui && r--;
  }
  return { lodPlanes: e, sizeLods: n, sigmas: i };
}
function No(t, e, n) {
  const i = new qn(t, e, n);
  return i.texture.mapping = Hr, i.texture.name = "PMREM.cubeUv", i.scissorTest = !0, i;
}
function gr(t, e, n, i, r) {
  t.viewport.set(e, n, i, r), t.scissor.set(e, n, i, r);
}
function _m(t, e, n) {
  const i = new Float32Array(Vn), r = new N(0, 1, 0);
  return new nn({
    name: "SphericalGaussianBlur",
    defines: {
      n: Vn,
      CUBEUV_TEXEL_WIDTH: 1 / e,
      CUBEUV_TEXEL_HEIGHT: 1 / n,
      CUBEUV_MAX_MIP: `${t}.0`
    },
    uniforms: {
      envMap: { value: null },
      samples: { value: 1 },
      weights: { value: i },
      latitudinal: { value: !1 },
      dTheta: { value: 0 },
      mipInt: { value: 0 },
      poleAxis: { value: r }
    },
    vertexShader: Ia(),
    fragmentShader: (
      /* glsl */
      `

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`
    ),
    blending: Rn,
    depthTest: !1,
    depthWrite: !1
  });
}
function Fo() {
  return new nn({
    name: "EquirectangularToCubeUV",
    uniforms: {
      envMap: { value: null }
    },
    vertexShader: Ia(),
    fragmentShader: (
      /* glsl */
      `

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`
    ),
    blending: Rn,
    depthTest: !1,
    depthWrite: !1
  });
}
function Oo() {
  return new nn({
    name: "CubemapToCubeUV",
    uniforms: {
      envMap: { value: null },
      flipEnvMap: { value: -1 }
    },
    vertexShader: Ia(),
    fragmentShader: (
      /* glsl */
      `

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`
    ),
    blending: Rn,
    depthTest: !1,
    depthWrite: !1
  });
}
function Ia() {
  return (
    /* glsl */
    `

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`
  );
}
function vm(t) {
  let e = /* @__PURE__ */ new WeakMap(), n = null;
  function i(o) {
    if (o && o.isTexture) {
      const c = o.mapping, l = c === Os || c === zs, h = c === Si || c === Ei;
      if (l || h) {
        let d = e.get(o);
        const f = d !== void 0 ? d.texture.pmremVersion : 0;
        if (o.isRenderTargetTexture && o.pmremVersion !== f)
          return n === null && (n = new Uo(t)), d = l ? n.fromEquirectangular(o, d) : n.fromCubemap(o, d), d.texture.pmremVersion = o.pmremVersion, e.set(o, d), d.texture;
        if (d !== void 0)
          return d.texture;
        {
          const u = o.image;
          return l && u && u.height > 0 || h && u && r(u) ? (n === null && (n = new Uo(t)), d = l ? n.fromEquirectangular(o) : n.fromCubemap(o), d.texture.pmremVersion = o.pmremVersion, e.set(o, d), o.addEventListener("dispose", s), d.texture) : null;
        }
      }
    }
    return o;
  }
  function r(o) {
    let c = 0;
    const l = 6;
    for (let h = 0; h < l; h++)
      o[h] !== void 0 && c++;
    return c === l;
  }
  function s(o) {
    const c = o.target;
    c.removeEventListener("dispose", s);
    const l = e.get(c);
    l !== void 0 && (e.delete(c), l.dispose());
  }
  function a() {
    e = /* @__PURE__ */ new WeakMap(), n !== null && (n.dispose(), n = null);
  }
  return {
    get: i,
    dispose: a
  };
}
function xm(t) {
  const e = {};
  function n(i) {
    if (e[i] !== void 0)
      return e[i];
    let r;
    switch (i) {
      case "WEBGL_depth_texture":
        r = t.getExtension("WEBGL_depth_texture") || t.getExtension("MOZ_WEBGL_depth_texture") || t.getExtension("WEBKIT_WEBGL_depth_texture");
        break;
      case "EXT_texture_filter_anisotropic":
        r = t.getExtension("EXT_texture_filter_anisotropic") || t.getExtension("MOZ_EXT_texture_filter_anisotropic") || t.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
        break;
      case "WEBGL_compressed_texture_s3tc":
        r = t.getExtension("WEBGL_compressed_texture_s3tc") || t.getExtension("MOZ_WEBGL_compressed_texture_s3tc") || t.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");
        break;
      case "WEBGL_compressed_texture_pvrtc":
        r = t.getExtension("WEBGL_compressed_texture_pvrtc") || t.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");
        break;
      default:
        r = t.getExtension(i);
    }
    return e[i] = r, r;
  }
  return {
    has: function(i) {
      return n(i) !== null;
    },
    init: function() {
      n("EXT_color_buffer_float"), n("WEBGL_clip_cull_distance"), n("OES_texture_float_linear"), n("EXT_color_buffer_half_float"), n("WEBGL_multisampled_render_to_texture"), n("WEBGL_render_shared_exponent");
    },
    get: function(i) {
      const r = n(i);
      return r === null && ki("THREE.WebGLRenderer: " + i + " extension not supported."), r;
    }
  };
}
function Mm(t, e, n, i) {
  const r = {}, s = /* @__PURE__ */ new WeakMap();
  function a(d) {
    const f = d.target;
    f.index !== null && e.remove(f.index);
    for (const g in f.attributes)
      e.remove(f.attributes[g]);
    for (const g in f.morphAttributes) {
      const _ = f.morphAttributes[g];
      for (let p = 0, m = _.length; p < m; p++)
        e.remove(_[p]);
    }
    f.removeEventListener("dispose", a), delete r[f.id];
    const u = s.get(f);
    u && (e.remove(u), s.delete(f)), i.releaseStatesOfGeometry(f), f.isInstancedBufferGeometry === !0 && delete f._maxInstanceCount, n.memory.geometries--;
  }
  function o(d, f) {
    return r[f.id] === !0 || (f.addEventListener("dispose", a), r[f.id] = !0, n.memory.geometries++), f;
  }
  function c(d) {
    const f = d.attributes;
    for (const g in f)
      e.update(f[g], t.ARRAY_BUFFER);
    const u = d.morphAttributes;
    for (const g in u) {
      const _ = u[g];
      for (let p = 0, m = _.length; p < m; p++)
        e.update(_[p], t.ARRAY_BUFFER);
    }
  }
  function l(d) {
    const f = [], u = d.index, g = d.attributes.position;
    let _ = 0;
    if (u !== null) {
      const T = u.array;
      _ = u.version;
      for (let E = 0, x = T.length; E < x; E += 3) {
        const P = T[E + 0], A = T[E + 1], w = T[E + 2];
        f.push(P, A, A, w, w, P);
      }
    } else if (g !== void 0) {
      const T = g.array;
      _ = g.version;
      for (let E = 0, x = T.length / 3 - 1; E < x; E += 3) {
        const P = E + 0, A = E + 1, w = E + 2;
        f.push(P, A, A, w, w, P);
      }
    } else
      return;
    const p = new (Gc(f) ? Yc : $c)(f, 1);
    p.version = _;
    const m = s.get(d);
    m && e.remove(m), s.set(d, p);
  }
  function h(d) {
    const f = s.get(d);
    if (f) {
      const u = d.index;
      u !== null && f.version < u.version && l(d);
    } else
      l(d);
    return s.get(d);
  }
  return {
    get: o,
    update: c,
    getWireframeAttribute: h
  };
}
function ym(t, e, n) {
  let i;
  function r(f) {
    i = f;
  }
  let s, a;
  function o(f) {
    s = f.type, a = f.bytesPerElement;
  }
  function c(f, u) {
    t.drawElements(i, u, s, f * a), n.update(u, i, 1);
  }
  function l(f, u, g) {
    g !== 0 && (t.drawElementsInstanced(i, u, s, f * a, g), n.update(u, i, g));
  }
  function h(f, u, g) {
    if (g === 0) return;
    e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i, u, 0, s, f, 0, g);
    let p = 0;
    for (let m = 0; m < g; m++)
      p += u[m];
    n.update(p, i, 1);
  }
  function d(f, u, g, _) {
    if (g === 0) return;
    const p = e.get("WEBGL_multi_draw");
    if (p === null)
      for (let m = 0; m < f.length; m++)
        l(f[m] / a, u[m], _[m]);
    else {
      p.multiDrawElementsInstancedWEBGL(i, u, 0, s, f, 0, _, 0, g);
      let m = 0;
      for (let T = 0; T < g; T++)
        m += u[T] * _[T];
      n.update(m, i, 1);
    }
  }
  this.setMode = r, this.setIndex = o, this.render = c, this.renderInstances = l, this.renderMultiDraw = h, this.renderMultiDrawInstances = d;
}
function Sm(t) {
  const e = {
    geometries: 0,
    textures: 0
  }, n = {
    frame: 0,
    calls: 0,
    triangles: 0,
    points: 0,
    lines: 0
  };
  function i(s, a, o) {
    switch (n.calls++, a) {
      case t.TRIANGLES:
        n.triangles += o * (s / 3);
        break;
      case t.LINES:
        n.lines += o * (s / 2);
        break;
      case t.LINE_STRIP:
        n.lines += o * (s - 1);
        break;
      case t.LINE_LOOP:
        n.lines += o * s;
        break;
      case t.POINTS:
        n.points += o * s;
        break;
      default:
        console.error("THREE.WebGLInfo: Unknown draw mode:", a);
        break;
    }
  }
  function r() {
    n.calls = 0, n.triangles = 0, n.points = 0, n.lines = 0;
  }
  return {
    memory: e,
    render: n,
    programs: null,
    autoReset: !0,
    reset: r,
    update: i
  };
}
function Em(t, e, n) {
  const i = /* @__PURE__ */ new WeakMap(), r = new st();
  function s(a, o, c) {
    const l = a.morphTargetInfluences, h = o.morphAttributes.position || o.morphAttributes.normal || o.morphAttributes.color, d = h !== void 0 ? h.length : 0;
    let f = i.get(o);
    if (f === void 0 || f.count !== d) {
      let S = function() {
        w.dispose(), i.delete(o), o.removeEventListener("dispose", S);
      };
      f !== void 0 && f.texture.dispose();
      const u = o.morphAttributes.position !== void 0, g = o.morphAttributes.normal !== void 0, _ = o.morphAttributes.color !== void 0, p = o.morphAttributes.position || [], m = o.morphAttributes.normal || [], T = o.morphAttributes.color || [];
      let E = 0;
      u === !0 && (E = 1), g === !0 && (E = 2), _ === !0 && (E = 3);
      let x = o.attributes.position.count * E, P = 1;
      x > e.maxTextureSize && (P = Math.ceil(x / e.maxTextureSize), x = e.maxTextureSize);
      const A = new Float32Array(x * P * 4 * d), w = new Xc(A, x, P, d);
      w.type = en, w.needsUpdate = !0;
      const C = E * 4;
      for (let v = 0; v < d; v++) {
        const R = p[v], z = m[v], F = T[v], O = x * P * 4 * v;
        for (let q = 0; q < R.count; q++) {
          const G = q * C;
          u === !0 && (r.fromBufferAttribute(R, q), A[O + G + 0] = r.x, A[O + G + 1] = r.y, A[O + G + 2] = r.z, A[O + G + 3] = 0), g === !0 && (r.fromBufferAttribute(z, q), A[O + G + 4] = r.x, A[O + G + 5] = r.y, A[O + G + 6] = r.z, A[O + G + 7] = 0), _ === !0 && (r.fromBufferAttribute(F, q), A[O + G + 8] = r.x, A[O + G + 9] = r.y, A[O + G + 10] = r.z, A[O + G + 11] = F.itemSize === 4 ? r.w : 1);
        }
      }
      f = {
        count: d,
        texture: w,
        size: new we(x, P)
      }, i.set(o, f), o.addEventListener("dispose", S);
    }
    if (a.isInstancedMesh === !0 && a.morphTexture !== null)
      c.getUniforms().setValue(t, "morphTexture", a.morphTexture, n);
    else {
      let u = 0;
      for (let _ = 0; _ < l.length; _++)
        u += l[_];
      const g = o.morphTargetsRelative ? 1 : 1 - u;
      c.getUniforms().setValue(t, "morphTargetBaseInfluence", g), c.getUniforms().setValue(t, "morphTargetInfluences", l);
    }
    c.getUniforms().setValue(t, "morphTargetsTexture", f.texture, n), c.getUniforms().setValue(t, "morphTargetsTextureSize", f.size);
  }
  return {
    update: s
  };
}
function Tm(t, e, n, i) {
  let r = /* @__PURE__ */ new WeakMap();
  function s(c) {
    const l = i.render.frame, h = c.geometry, d = e.get(c, h);
    if (r.get(d) !== l && (e.update(d), r.set(d, l)), c.isInstancedMesh && (c.hasEventListener("dispose", o) === !1 && c.addEventListener("dispose", o), r.get(c) !== l && (n.update(c.instanceMatrix, t.ARRAY_BUFFER), c.instanceColor !== null && n.update(c.instanceColor, t.ARRAY_BUFFER), r.set(c, l))), c.isSkinnedMesh) {
      const f = c.skeleton;
      r.get(f) !== l && (f.update(), r.set(f, l));
    }
    return d;
  }
  function a() {
    r = /* @__PURE__ */ new WeakMap();
  }
  function o(c) {
    const l = c.target;
    l.removeEventListener("dispose", o), n.remove(l.instanceMatrix), l.instanceColor !== null && n.remove(l.instanceColor);
  }
  return {
    update: s,
    dispose: a
  };
}
class el extends St {
  constructor(e, n, i, r, s, a, o, c, l, h = xi) {
    if (h !== xi && h !== bi)
      throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");
    i === void 0 && h === xi && (i = Xn), i === void 0 && h === bi && (i = Ti), super(null, r, s, a, o, c, h, i, l), this.isDepthTexture = !0, this.image = { width: e, height: n }, this.magFilter = o !== void 0 ? o : Ut, this.minFilter = c !== void 0 ? c : Ut, this.flipY = !1, this.generateMipmaps = !1, this.compareFunction = null;
  }
  copy(e) {
    return super.copy(e), this.compareFunction = e.compareFunction, this;
  }
  toJSON(e) {
    const n = super.toJSON(e);
    return this.compareFunction !== null && (n.compareFunction = this.compareFunction), n;
  }
}
const tl = /* @__PURE__ */ new St(), zo = /* @__PURE__ */ new el(1, 1), nl = /* @__PURE__ */ new Xc(), il = /* @__PURE__ */ new lf(), rl = /* @__PURE__ */ new Zc(), Bo = [], Ho = [], ko = new Float32Array(16), Vo = new Float32Array(9), Go = new Float32Array(4);
function Pi(t, e, n) {
  const i = t[0];
  if (i <= 0 || i > 0) return t;
  const r = e * n;
  let s = Bo[r];
  if (s === void 0 && (s = new Float32Array(r), Bo[r] = s), e !== 0) {
    i.toArray(s, 0);
    for (let a = 1, o = 0; a !== e; ++a)
      o += n, t[a].toArray(s, o);
  }
  return s;
}
function dt(t, e) {
  if (t.length !== e.length) return !1;
  for (let n = 0, i = t.length; n < i; n++)
    if (t[n] !== e[n]) return !1;
  return !0;
}
function ft(t, e) {
  for (let n = 0, i = e.length; n < i; n++)
    t[n] = e[n];
}
function Wr(t, e) {
  let n = Ho[e];
  n === void 0 && (n = new Int32Array(e), Ho[e] = n);
  for (let i = 0; i !== e; ++i)
    n[i] = t.allocateTextureUnit();
  return n;
}
function bm(t, e) {
  const n = this.cache;
  n[0] !== e && (t.uniform1f(this.addr, e), n[0] = e);
}
function Am(t, e) {
  const n = this.cache;
  if (e.x !== void 0)
    (n[0] !== e.x || n[1] !== e.y) && (t.uniform2f(this.addr, e.x, e.y), n[0] = e.x, n[1] = e.y);
  else {
    if (dt(n, e)) return;
    t.uniform2fv(this.addr, e), ft(n, e);
  }
}
function wm(t, e) {
  const n = this.cache;
  if (e.x !== void 0)
    (n[0] !== e.x || n[1] !== e.y || n[2] !== e.z) && (t.uniform3f(this.addr, e.x, e.y, e.z), n[0] = e.x, n[1] = e.y, n[2] = e.z);
  else if (e.r !== void 0)
    (n[0] !== e.r || n[1] !== e.g || n[2] !== e.b) && (t.uniform3f(this.addr, e.r, e.g, e.b), n[0] = e.r, n[1] = e.g, n[2] = e.b);
  else {
    if (dt(n, e)) return;
    t.uniform3fv(this.addr, e), ft(n, e);
  }
}
function Rm(t, e) {
  const n = this.cache;
  if (e.x !== void 0)
    (n[0] !== e.x || n[1] !== e.y || n[2] !== e.z || n[3] !== e.w) && (t.uniform4f(this.addr, e.x, e.y, e.z, e.w), n[0] = e.x, n[1] = e.y, n[2] = e.z, n[3] = e.w);
  else {
    if (dt(n, e)) return;
    t.uniform4fv(this.addr, e), ft(n, e);
  }
}
function Cm(t, e) {
  const n = this.cache, i = e.elements;
  if (i === void 0) {
    if (dt(n, e)) return;
    t.uniformMatrix2fv(this.addr, !1, e), ft(n, e);
  } else {
    if (dt(n, i)) return;
    Go.set(i), t.uniformMatrix2fv(this.addr, !1, Go), ft(n, i);
  }
}
function Pm(t, e) {
  const n = this.cache, i = e.elements;
  if (i === void 0) {
    if (dt(n, e)) return;
    t.uniformMatrix3fv(this.addr, !1, e), ft(n, e);
  } else {
    if (dt(n, i)) return;
    Vo.set(i), t.uniformMatrix3fv(this.addr, !1, Vo), ft(n, i);
  }
}
function Dm(t, e) {
  const n = this.cache, i = e.elements;
  if (i === void 0) {
    if (dt(n, e)) return;
    t.uniformMatrix4fv(this.addr, !1, e), ft(n, e);
  } else {
    if (dt(n, i)) return;
    ko.set(i), t.uniformMatrix4fv(this.addr, !1, ko), ft(n, i);
  }
}
function Lm(t, e) {
  const n = this.cache;
  n[0] !== e && (t.uniform1i(this.addr, e), n[0] = e);
}
function Im(t, e) {
  const n = this.cache;
  if (e.x !== void 0)
    (n[0] !== e.x || n[1] !== e.y) && (t.uniform2i(this.addr, e.x, e.y), n[0] = e.x, n[1] = e.y);
  else {
    if (dt(n, e)) return;
    t.uniform2iv(this.addr, e), ft(n, e);
  }
}
function Um(t, e) {
  const n = this.cache;
  if (e.x !== void 0)
    (n[0] !== e.x || n[1] !== e.y || n[2] !== e.z) && (t.uniform3i(this.addr, e.x, e.y, e.z), n[0] = e.x, n[1] = e.y, n[2] = e.z);
  else {
    if (dt(n, e)) return;
    t.uniform3iv(this.addr, e), ft(n, e);
  }
}
function Nm(t, e) {
  const n = this.cache;
  if (e.x !== void 0)
    (n[0] !== e.x || n[1] !== e.y || n[2] !== e.z || n[3] !== e.w) && (t.uniform4i(this.addr, e.x, e.y, e.z, e.w), n[0] = e.x, n[1] = e.y, n[2] = e.z, n[3] = e.w);
  else {
    if (dt(n, e)) return;
    t.uniform4iv(this.addr, e), ft(n, e);
  }
}
function Fm(t, e) {
  const n = this.cache;
  n[0] !== e && (t.uniform1ui(this.addr, e), n[0] = e);
}
function Om(t, e) {
  const n = this.cache;
  if (e.x !== void 0)
    (n[0] !== e.x || n[1] !== e.y) && (t.uniform2ui(this.addr, e.x, e.y), n[0] = e.x, n[1] = e.y);
  else {
    if (dt(n, e)) return;
    t.uniform2uiv(this.addr, e), ft(n, e);
  }
}
function zm(t, e) {
  const n = this.cache;
  if (e.x !== void 0)
    (n[0] !== e.x || n[1] !== e.y || n[2] !== e.z) && (t.uniform3ui(this.addr, e.x, e.y, e.z), n[0] = e.x, n[1] = e.y, n[2] = e.z);
  else {
    if (dt(n, e)) return;
    t.uniform3uiv(this.addr, e), ft(n, e);
  }
}
function Bm(t, e) {
  const n = this.cache;
  if (e.x !== void 0)
    (n[0] !== e.x || n[1] !== e.y || n[2] !== e.z || n[3] !== e.w) && (t.uniform4ui(this.addr, e.x, e.y, e.z, e.w), n[0] = e.x, n[1] = e.y, n[2] = e.z, n[3] = e.w);
  else {
    if (dt(n, e)) return;
    t.uniform4uiv(this.addr, e), ft(n, e);
  }
}
function Hm(t, e, n) {
  const i = this.cache, r = n.allocateTextureUnit();
  i[0] !== r && (t.uniform1i(this.addr, r), i[0] = r);
  let s;
  this.type === t.SAMPLER_2D_SHADOW ? (zo.compareFunction = Vc, s = zo) : s = tl, n.setTexture2D(e || s, r);
}
function km(t, e, n) {
  const i = this.cache, r = n.allocateTextureUnit();
  i[0] !== r && (t.uniform1i(this.addr, r), i[0] = r), n.setTexture3D(e || il, r);
}
function Vm(t, e, n) {
  const i = this.cache, r = n.allocateTextureUnit();
  i[0] !== r && (t.uniform1i(this.addr, r), i[0] = r), n.setTextureCube(e || rl, r);
}
function Gm(t, e, n) {
  const i = this.cache, r = n.allocateTextureUnit();
  i[0] !== r && (t.uniform1i(this.addr, r), i[0] = r), n.setTexture2DArray(e || nl, r);
}
function Wm(t) {
  switch (t) {
    case 5126:
      return bm;
    // FLOAT
    case 35664:
      return Am;
    // _VEC2
    case 35665:
      return wm;
    // _VEC3
    case 35666:
      return Rm;
    // _VEC4
    case 35674:
      return Cm;
    // _MAT2
    case 35675:
      return Pm;
    // _MAT3
    case 35676:
      return Dm;
    // _MAT4
    case 5124:
    case 35670:
      return Lm;
    // INT, BOOL
    case 35667:
    case 35671:
      return Im;
    // _VEC2
    case 35668:
    case 35672:
      return Um;
    // _VEC3
    case 35669:
    case 35673:
      return Nm;
    // _VEC4
    case 5125:
      return Fm;
    // UINT
    case 36294:
      return Om;
    // _VEC2
    case 36295:
      return zm;
    // _VEC3
    case 36296:
      return Bm;
    // _VEC4
    case 35678:
    // SAMPLER_2D
    case 36198:
    // SAMPLER_EXTERNAL_OES
    case 36298:
    // INT_SAMPLER_2D
    case 36306:
    // UNSIGNED_INT_SAMPLER_2D
    case 35682:
      return Hm;
    case 35679:
    // SAMPLER_3D
    case 36299:
    // INT_SAMPLER_3D
    case 36307:
      return km;
    case 35680:
    // SAMPLER_CUBE
    case 36300:
    // INT_SAMPLER_CUBE
    case 36308:
    // UNSIGNED_INT_SAMPLER_CUBE
    case 36293:
      return Vm;
    case 36289:
    // SAMPLER_2D_ARRAY
    case 36303:
    // INT_SAMPLER_2D_ARRAY
    case 36311:
    // UNSIGNED_INT_SAMPLER_2D_ARRAY
    case 36292:
      return Gm;
  }
}
function Xm(t, e) {
  t.uniform1fv(this.addr, e);
}
function qm(t, e) {
  const n = Pi(e, this.size, 2);
  t.uniform2fv(this.addr, n);
}
function $m(t, e) {
  const n = Pi(e, this.size, 3);
  t.uniform3fv(this.addr, n);
}
function Ym(t, e) {
  const n = Pi(e, this.size, 4);
  t.uniform4fv(this.addr, n);
}
function jm(t, e) {
  const n = Pi(e, this.size, 4);
  t.uniformMatrix2fv(this.addr, !1, n);
}
function Km(t, e) {
  const n = Pi(e, this.size, 9);
  t.uniformMatrix3fv(this.addr, !1, n);
}
function Zm(t, e) {
  const n = Pi(e, this.size, 16);
  t.uniformMatrix4fv(this.addr, !1, n);
}
function Jm(t, e) {
  t.uniform1iv(this.addr, e);
}
function Qm(t, e) {
  t.uniform2iv(this.addr, e);
}
function e0(t, e) {
  t.uniform3iv(this.addr, e);
}
function t0(t, e) {
  t.uniform4iv(this.addr, e);
}
function n0(t, e) {
  t.uniform1uiv(this.addr, e);
}
function i0(t, e) {
  t.uniform2uiv(this.addr, e);
}
function r0(t, e) {
  t.uniform3uiv(this.addr, e);
}
function s0(t, e) {
  t.uniform4uiv(this.addr, e);
}
function a0(t, e, n) {
  const i = this.cache, r = e.length, s = Wr(n, r);
  dt(i, s) || (t.uniform1iv(this.addr, s), ft(i, s));
  for (let a = 0; a !== r; ++a)
    n.setTexture2D(e[a] || tl, s[a]);
}
function o0(t, e, n) {
  const i = this.cache, r = e.length, s = Wr(n, r);
  dt(i, s) || (t.uniform1iv(this.addr, s), ft(i, s));
  for (let a = 0; a !== r; ++a)
    n.setTexture3D(e[a] || il, s[a]);
}
function c0(t, e, n) {
  const i = this.cache, r = e.length, s = Wr(n, r);
  dt(i, s) || (t.uniform1iv(this.addr, s), ft(i, s));
  for (let a = 0; a !== r; ++a)
    n.setTextureCube(e[a] || rl, s[a]);
}
function l0(t, e, n) {
  const i = this.cache, r = e.length, s = Wr(n, r);
  dt(i, s) || (t.uniform1iv(this.addr, s), ft(i, s));
  for (let a = 0; a !== r; ++a)
    n.setTexture2DArray(e[a] || nl, s[a]);
}
function h0(t) {
  switch (t) {
    case 5126:
      return Xm;
    // FLOAT
    case 35664:
      return qm;
    // _VEC2
    case 35665:
      return $m;
    // _VEC3
    case 35666:
      return Ym;
    // _VEC4
    case 35674:
      return jm;
    // _MAT2
    case 35675:
      return Km;
    // _MAT3
    case 35676:
      return Zm;
    // _MAT4
    case 5124:
    case 35670:
      return Jm;
    // INT, BOOL
    case 35667:
    case 35671:
      return Qm;
    // _VEC2
    case 35668:
    case 35672:
      return e0;
    // _VEC3
    case 35669:
    case 35673:
      return t0;
    // _VEC4
    case 5125:
      return n0;
    // UINT
    case 36294:
      return i0;
    // _VEC2
    case 36295:
      return r0;
    // _VEC3
    case 36296:
      return s0;
    // _VEC4
    case 35678:
    // SAMPLER_2D
    case 36198:
    // SAMPLER_EXTERNAL_OES
    case 36298:
    // INT_SAMPLER_2D
    case 36306:
    // UNSIGNED_INT_SAMPLER_2D
    case 35682:
      return a0;
    case 35679:
    // SAMPLER_3D
    case 36299:
    // INT_SAMPLER_3D
    case 36307:
      return o0;
    case 35680:
    // SAMPLER_CUBE
    case 36300:
    // INT_SAMPLER_CUBE
    case 36308:
    // UNSIGNED_INT_SAMPLER_CUBE
    case 36293:
      return c0;
    case 36289:
    // SAMPLER_2D_ARRAY
    case 36303:
    // INT_SAMPLER_2D_ARRAY
    case 36311:
    // UNSIGNED_INT_SAMPLER_2D_ARRAY
    case 36292:
      return l0;
  }
}
class d0 {
  constructor(e, n, i) {
    this.id = e, this.addr = i, this.cache = [], this.type = n.type, this.setValue = Wm(n.type);
  }
}
class f0 {
  constructor(e, n, i) {
    this.id = e, this.addr = i, this.cache = [], this.type = n.type, this.size = n.size, this.setValue = h0(n.type);
  }
}
class u0 {
  constructor(e) {
    this.id = e, this.seq = [], this.map = {};
  }
  setValue(e, n, i) {
    const r = this.seq;
    for (let s = 0, a = r.length; s !== a; ++s) {
      const o = r[s];
      o.setValue(e, n[o.id], i);
    }
  }
}
const Es = /(\w+)(\])?(\[|\.)?/g;
function Wo(t, e) {
  t.seq.push(e), t.map[e.id] = e;
}
function p0(t, e, n) {
  const i = t.name, r = i.length;
  for (Es.lastIndex = 0; ; ) {
    const s = Es.exec(i), a = Es.lastIndex;
    let o = s[1];
    const c = s[2] === "]", l = s[3];
    if (c && (o = o | 0), l === void 0 || l === "[" && a + 2 === r) {
      Wo(n, l === void 0 ? new d0(o, t, e) : new f0(o, t, e));
      break;
    } else {
      let d = n.map[o];
      d === void 0 && (d = new u0(o), Wo(n, d)), n = d;
    }
  }
}
class Pr {
  constructor(e, n) {
    this.seq = [], this.map = {};
    const i = e.getProgramParameter(n, e.ACTIVE_UNIFORMS);
    for (let r = 0; r < i; ++r) {
      const s = e.getActiveUniform(n, r), a = e.getUniformLocation(n, s.name);
      p0(s, a, this);
    }
  }
  setValue(e, n, i, r) {
    const s = this.map[n];
    s !== void 0 && s.setValue(e, i, r);
  }
  setOptional(e, n, i) {
    const r = n[i];
    r !== void 0 && this.setValue(e, i, r);
  }
  static upload(e, n, i, r) {
    for (let s = 0, a = n.length; s !== a; ++s) {
      const o = n[s], c = i[o.id];
      c.needsUpdate !== !1 && o.setValue(e, c.value, r);
    }
  }
  static seqWithValue(e, n) {
    const i = [];
    for (let r = 0, s = e.length; r !== s; ++r) {
      const a = e[r];
      a.id in n && i.push(a);
    }
    return i;
  }
}
function Xo(t, e, n) {
  const i = t.createShader(e);
  return t.shaderSource(i, n), t.compileShader(i), i;
}
const m0 = 37297;
let g0 = 0;
function _0(t, e) {
  const n = t.split(`
`), i = [], r = Math.max(e - 6, 0), s = Math.min(e + 6, n.length);
  for (let a = r; a < s; a++) {
    const o = a + 1;
    i.push(`${o === e ? ">" : " "} ${o}: ${n[a]}`);
  }
  return i.join(`
`);
}
const qo = /* @__PURE__ */ new De();
function v0(t) {
  Ge._getMatrix(qo, Ge.workingColorSpace, t);
  const e = `mat3( ${qo.elements.map((n) => n.toFixed(4))} )`;
  switch (Ge.getTransfer(t)) {
    case kr:
      return [e, "LinearTransferOETF"];
    case je:
      return [e, "sRGBTransferOETF"];
    default:
      return console.warn("THREE.WebGLProgram: Unsupported color space: ", t), [e, "LinearTransferOETF"];
  }
}
function $o(t, e, n) {
  const i = t.getShaderParameter(e, t.COMPILE_STATUS), r = t.getShaderInfoLog(e).trim();
  if (i && r === "") return "";
  const s = /ERROR: 0:(\d+)/.exec(r);
  if (s) {
    const a = parseInt(s[1]);
    return n.toUpperCase() + `

` + r + `

` + _0(t.getShaderSource(e), a);
  } else
    return r;
}
function x0(t, e) {
  const n = v0(e);
  return [
    `vec4 ${t}( vec4 value ) {`,
    `	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,
    "}"
  ].join(`
`);
}
function M0(t, e) {
  let n;
  switch (e) {
    case Id:
      n = "Linear";
      break;
    case Ud:
      n = "Reinhard";
      break;
    case Nd:
      n = "Cineon";
      break;
    case Fd:
      n = "ACESFilmic";
      break;
    case zd:
      n = "AgX";
      break;
    case Bd:
      n = "Neutral";
      break;
    case Od:
      n = "Custom";
      break;
    default:
      console.warn("THREE.WebGLProgram: Unsupported toneMapping:", e), n = "Linear";
  }
  return "vec3 " + t + "( vec3 color ) { return " + n + "ToneMapping( color ); }";
}
const _r = /* @__PURE__ */ new N();
function y0() {
  Ge.getLuminanceCoefficients(_r);
  const t = _r.x.toFixed(4), e = _r.y.toFixed(4), n = _r.z.toFixed(4);
  return [
    "float luminance( const in vec3 rgb ) {",
    `	const vec3 weights = vec3( ${t}, ${e}, ${n} );`,
    "	return dot( weights, rgb );",
    "}"
  ].join(`
`);
}
function S0(t) {
  return [
    t.extensionClipCullDistance ? "#extension GL_ANGLE_clip_cull_distance : require" : "",
    t.extensionMultiDraw ? "#extension GL_ANGLE_multi_draw : require" : ""
  ].filter(Vi).join(`
`);
}
function E0(t) {
  const e = [];
  for (const n in t) {
    const i = t[n];
    i !== !1 && e.push("#define " + n + " " + i);
  }
  return e.join(`
`);
}
function T0(t, e) {
  const n = {}, i = t.getProgramParameter(e, t.ACTIVE_ATTRIBUTES);
  for (let r = 0; r < i; r++) {
    const s = t.getActiveAttrib(e, r), a = s.name;
    let o = 1;
    s.type === t.FLOAT_MAT2 && (o = 2), s.type === t.FLOAT_MAT3 && (o = 3), s.type === t.FLOAT_MAT4 && (o = 4), n[a] = {
      type: s.type,
      location: t.getAttribLocation(e, a),
      locationSize: o
    };
  }
  return n;
}
function Vi(t) {
  return t !== "";
}
function Yo(t, e) {
  const n = e.numSpotLightShadows + e.numSpotLightMaps - e.numSpotLightShadowsWithMaps;
  return t.replace(/NUM_DIR_LIGHTS/g, e.numDirLights).replace(/NUM_SPOT_LIGHTS/g, e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g, e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g, n).replace(/NUM_RECT_AREA_LIGHTS/g, e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g, e.numPointLights).replace(/NUM_HEMI_LIGHTS/g, e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g, e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g, e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g, e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g, e.numPointLightShadows);
}
function jo(t, e) {
  return t.replace(/NUM_CLIPPING_PLANES/g, e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g, e.numClippingPlanes - e.numClipIntersection);
}
const b0 = /^[ \t]*#include +<([\w\d./]+)>/gm;
function pa(t) {
  return t.replace(b0, w0);
}
const A0 = /* @__PURE__ */ new Map();
function w0(t, e) {
  let n = Ie[e];
  if (n === void 0) {
    const i = A0.get(e);
    if (i !== void 0)
      n = Ie[i], console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.', e, i);
    else
      throw new Error("Can not resolve #include <" + e + ">");
  }
  return pa(n);
}
const R0 = /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;
function Ko(t) {
  return t.replace(R0, C0);
}
function C0(t, e, n, i) {
  let r = "";
  for (let s = parseInt(e); s < parseInt(n); s++)
    r += i.replace(/\[\s*i\s*\]/g, "[ " + s + " ]").replace(/UNROLLED_LOOP_INDEX/g, s);
  return r;
}
function Zo(t) {
  let e = `precision ${t.precision} float;
	precision ${t.precision} int;
	precision ${t.precision} sampler2D;
	precision ${t.precision} samplerCube;
	precision ${t.precision} sampler3D;
	precision ${t.precision} sampler2DArray;
	precision ${t.precision} sampler2DShadow;
	precision ${t.precision} samplerCubeShadow;
	precision ${t.precision} sampler2DArrayShadow;
	precision ${t.precision} isampler2D;
	precision ${t.precision} isampler3D;
	precision ${t.precision} isamplerCube;
	precision ${t.precision} isampler2DArray;
	precision ${t.precision} usampler2D;
	precision ${t.precision} usampler3D;
	precision ${t.precision} usamplerCube;
	precision ${t.precision} usampler2DArray;
	`;
  return t.precision === "highp" ? e += `
#define HIGH_PRECISION` : t.precision === "mediump" ? e += `
#define MEDIUM_PRECISION` : t.precision === "lowp" && (e += `
#define LOW_PRECISION`), e;
}
function P0(t) {
  let e = "SHADOWMAP_TYPE_BASIC";
  return t.shadowMapType === Pc ? e = "SHADOWMAP_TYPE_PCF" : t.shadowMapType === fd ? e = "SHADOWMAP_TYPE_PCF_SOFT" : t.shadowMapType === fn && (e = "SHADOWMAP_TYPE_VSM"), e;
}
function D0(t) {
  let e = "ENVMAP_TYPE_CUBE";
  if (t.envMap)
    switch (t.envMapMode) {
      case Si:
      case Ei:
        e = "ENVMAP_TYPE_CUBE";
        break;
      case Hr:
        e = "ENVMAP_TYPE_CUBE_UV";
        break;
    }
  return e;
}
function L0(t) {
  let e = "ENVMAP_MODE_REFLECTION";
  if (t.envMap)
    switch (t.envMapMode) {
      case Ei:
        e = "ENVMAP_MODE_REFRACTION";
        break;
    }
  return e;
}
function I0(t) {
  let e = "ENVMAP_BLENDING_NONE";
  if (t.envMap)
    switch (t.combine) {
      case Dc:
        e = "ENVMAP_BLENDING_MULTIPLY";
        break;
      case Dd:
        e = "ENVMAP_BLENDING_MIX";
        break;
      case Ld:
        e = "ENVMAP_BLENDING_ADD";
        break;
    }
  return e;
}
function U0(t) {
  const e = t.envMapCubeUVHeight;
  if (e === null) return null;
  const n = Math.log2(e) - 2, i = 1 / e;
  return { texelWidth: 1 / (3 * Math.max(Math.pow(2, n), 112)), texelHeight: i, maxMip: n };
}
function N0(t, e, n, i) {
  const r = t.getContext(), s = n.defines;
  let a = n.vertexShader, o = n.fragmentShader;
  const c = P0(n), l = D0(n), h = L0(n), d = I0(n), f = U0(n), u = S0(n), g = E0(s), _ = r.createProgram();
  let p, m, T = n.glslVersion ? "#version " + n.glslVersion + `
` : "";
  n.isRawShaderMaterial ? (p = [
    "#define SHADER_TYPE " + n.shaderType,
    "#define SHADER_NAME " + n.shaderName,
    g
  ].filter(Vi).join(`
`), p.length > 0 && (p += `
`), m = [
    "#define SHADER_TYPE " + n.shaderType,
    "#define SHADER_NAME " + n.shaderName,
    g
  ].filter(Vi).join(`
`), m.length > 0 && (m += `
`)) : (p = [
    Zo(n),
    "#define SHADER_TYPE " + n.shaderType,
    "#define SHADER_NAME " + n.shaderName,
    g,
    n.extensionClipCullDistance ? "#define USE_CLIP_DISTANCE" : "",
    n.batching ? "#define USE_BATCHING" : "",
    n.batchingColor ? "#define USE_BATCHING_COLOR" : "",
    n.instancing ? "#define USE_INSTANCING" : "",
    n.instancingColor ? "#define USE_INSTANCING_COLOR" : "",
    n.instancingMorph ? "#define USE_INSTANCING_MORPH" : "",
    n.useFog && n.fog ? "#define USE_FOG" : "",
    n.useFog && n.fogExp2 ? "#define FOG_EXP2" : "",
    n.map ? "#define USE_MAP" : "",
    n.envMap ? "#define USE_ENVMAP" : "",
    n.envMap ? "#define " + h : "",
    n.lightMap ? "#define USE_LIGHTMAP" : "",
    n.aoMap ? "#define USE_AOMAP" : "",
    n.bumpMap ? "#define USE_BUMPMAP" : "",
    n.normalMap ? "#define USE_NORMALMAP" : "",
    n.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "",
    n.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "",
    n.displacementMap ? "#define USE_DISPLACEMENTMAP" : "",
    n.emissiveMap ? "#define USE_EMISSIVEMAP" : "",
    n.anisotropy ? "#define USE_ANISOTROPY" : "",
    n.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "",
    n.clearcoatMap ? "#define USE_CLEARCOATMAP" : "",
    n.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "",
    n.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "",
    n.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "",
    n.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "",
    n.specularMap ? "#define USE_SPECULARMAP" : "",
    n.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "",
    n.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "",
    n.roughnessMap ? "#define USE_ROUGHNESSMAP" : "",
    n.metalnessMap ? "#define USE_METALNESSMAP" : "",
    n.alphaMap ? "#define USE_ALPHAMAP" : "",
    n.alphaHash ? "#define USE_ALPHAHASH" : "",
    n.transmission ? "#define USE_TRANSMISSION" : "",
    n.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "",
    n.thicknessMap ? "#define USE_THICKNESSMAP" : "",
    n.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "",
    n.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "",
    //
    n.mapUv ? "#define MAP_UV " + n.mapUv : "",
    n.alphaMapUv ? "#define ALPHAMAP_UV " + n.alphaMapUv : "",
    n.lightMapUv ? "#define LIGHTMAP_UV " + n.lightMapUv : "",
    n.aoMapUv ? "#define AOMAP_UV " + n.aoMapUv : "",
    n.emissiveMapUv ? "#define EMISSIVEMAP_UV " + n.emissiveMapUv : "",
    n.bumpMapUv ? "#define BUMPMAP_UV " + n.bumpMapUv : "",
    n.normalMapUv ? "#define NORMALMAP_UV " + n.normalMapUv : "",
    n.displacementMapUv ? "#define DISPLACEMENTMAP_UV " + n.displacementMapUv : "",
    n.metalnessMapUv ? "#define METALNESSMAP_UV " + n.metalnessMapUv : "",
    n.roughnessMapUv ? "#define ROUGHNESSMAP_UV " + n.roughnessMapUv : "",
    n.anisotropyMapUv ? "#define ANISOTROPYMAP_UV " + n.anisotropyMapUv : "",
    n.clearcoatMapUv ? "#define CLEARCOATMAP_UV " + n.clearcoatMapUv : "",
    n.clearcoatNormalMapUv ? "#define CLEARCOAT_NORMALMAP_UV " + n.clearcoatNormalMapUv : "",
    n.clearcoatRoughnessMapUv ? "#define CLEARCOAT_ROUGHNESSMAP_UV " + n.clearcoatRoughnessMapUv : "",
    n.iridescenceMapUv ? "#define IRIDESCENCEMAP_UV " + n.iridescenceMapUv : "",
    n.iridescenceThicknessMapUv ? "#define IRIDESCENCE_THICKNESSMAP_UV " + n.iridescenceThicknessMapUv : "",
    n.sheenColorMapUv ? "#define SHEEN_COLORMAP_UV " + n.sheenColorMapUv : "",
    n.sheenRoughnessMapUv ? "#define SHEEN_ROUGHNESSMAP_UV " + n.sheenRoughnessMapUv : "",
    n.specularMapUv ? "#define SPECULARMAP_UV " + n.specularMapUv : "",
    n.specularColorMapUv ? "#define SPECULAR_COLORMAP_UV " + n.specularColorMapUv : "",
    n.specularIntensityMapUv ? "#define SPECULAR_INTENSITYMAP_UV " + n.specularIntensityMapUv : "",
    n.transmissionMapUv ? "#define TRANSMISSIONMAP_UV " + n.transmissionMapUv : "",
    n.thicknessMapUv ? "#define THICKNESSMAP_UV " + n.thicknessMapUv : "",
    //
    n.vertexTangents && n.flatShading === !1 ? "#define USE_TANGENT" : "",
    n.vertexColors ? "#define USE_COLOR" : "",
    n.vertexAlphas ? "#define USE_COLOR_ALPHA" : "",
    n.vertexUv1s ? "#define USE_UV1" : "",
    n.vertexUv2s ? "#define USE_UV2" : "",
    n.vertexUv3s ? "#define USE_UV3" : "",
    n.pointsUvs ? "#define USE_POINTS_UV" : "",
    n.flatShading ? "#define FLAT_SHADED" : "",
    n.skinning ? "#define USE_SKINNING" : "",
    n.morphTargets ? "#define USE_MORPHTARGETS" : "",
    n.morphNormals && n.flatShading === !1 ? "#define USE_MORPHNORMALS" : "",
    n.morphColors ? "#define USE_MORPHCOLORS" : "",
    n.morphTargetsCount > 0 ? "#define MORPHTARGETS_TEXTURE_STRIDE " + n.morphTextureStride : "",
    n.morphTargetsCount > 0 ? "#define MORPHTARGETS_COUNT " + n.morphTargetsCount : "",
    n.doubleSided ? "#define DOUBLE_SIDED" : "",
    n.flipSided ? "#define FLIP_SIDED" : "",
    n.shadowMapEnabled ? "#define USE_SHADOWMAP" : "",
    n.shadowMapEnabled ? "#define " + c : "",
    n.sizeAttenuation ? "#define USE_SIZEATTENUATION" : "",
    n.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "",
    n.logarithmicDepthBuffer ? "#define USE_LOGDEPTHBUF" : "",
    n.reverseDepthBuffer ? "#define USE_REVERSEDEPTHBUF" : "",
    "uniform mat4 modelMatrix;",
    "uniform mat4 modelViewMatrix;",
    "uniform mat4 projectionMatrix;",
    "uniform mat4 viewMatrix;",
    "uniform mat3 normalMatrix;",
    "uniform vec3 cameraPosition;",
    "uniform bool isOrthographic;",
    "#ifdef USE_INSTANCING",
    "	attribute mat4 instanceMatrix;",
    "#endif",
    "#ifdef USE_INSTANCING_COLOR",
    "	attribute vec3 instanceColor;",
    "#endif",
    "#ifdef USE_INSTANCING_MORPH",
    "	uniform sampler2D morphTexture;",
    "#endif",
    "attribute vec3 position;",
    "attribute vec3 normal;",
    "attribute vec2 uv;",
    "#ifdef USE_UV1",
    "	attribute vec2 uv1;",
    "#endif",
    "#ifdef USE_UV2",
    "	attribute vec2 uv2;",
    "#endif",
    "#ifdef USE_UV3",
    "	attribute vec2 uv3;",
    "#endif",
    "#ifdef USE_TANGENT",
    "	attribute vec4 tangent;",
    "#endif",
    "#if defined( USE_COLOR_ALPHA )",
    "	attribute vec4 color;",
    "#elif defined( USE_COLOR )",
    "	attribute vec3 color;",
    "#endif",
    "#ifdef USE_SKINNING",
    "	attribute vec4 skinIndex;",
    "	attribute vec4 skinWeight;",
    "#endif",
    `
`
  ].filter(Vi).join(`
`), m = [
    Zo(n),
    "#define SHADER_TYPE " + n.shaderType,
    "#define SHADER_NAME " + n.shaderName,
    g,
    n.useFog && n.fog ? "#define USE_FOG" : "",
    n.useFog && n.fogExp2 ? "#define FOG_EXP2" : "",
    n.alphaToCoverage ? "#define ALPHA_TO_COVERAGE" : "",
    n.map ? "#define USE_MAP" : "",
    n.matcap ? "#define USE_MATCAP" : "",
    n.envMap ? "#define USE_ENVMAP" : "",
    n.envMap ? "#define " + l : "",
    n.envMap ? "#define " + h : "",
    n.envMap ? "#define " + d : "",
    f ? "#define CUBEUV_TEXEL_WIDTH " + f.texelWidth : "",
    f ? "#define CUBEUV_TEXEL_HEIGHT " + f.texelHeight : "",
    f ? "#define CUBEUV_MAX_MIP " + f.maxMip + ".0" : "",
    n.lightMap ? "#define USE_LIGHTMAP" : "",
    n.aoMap ? "#define USE_AOMAP" : "",
    n.bumpMap ? "#define USE_BUMPMAP" : "",
    n.normalMap ? "#define USE_NORMALMAP" : "",
    n.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "",
    n.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "",
    n.emissiveMap ? "#define USE_EMISSIVEMAP" : "",
    n.anisotropy ? "#define USE_ANISOTROPY" : "",
    n.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "",
    n.clearcoat ? "#define USE_CLEARCOAT" : "",
    n.clearcoatMap ? "#define USE_CLEARCOATMAP" : "",
    n.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "",
    n.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "",
    n.dispersion ? "#define USE_DISPERSION" : "",
    n.iridescence ? "#define USE_IRIDESCENCE" : "",
    n.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "",
    n.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "",
    n.specularMap ? "#define USE_SPECULARMAP" : "",
    n.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "",
    n.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "",
    n.roughnessMap ? "#define USE_ROUGHNESSMAP" : "",
    n.metalnessMap ? "#define USE_METALNESSMAP" : "",
    n.alphaMap ? "#define USE_ALPHAMAP" : "",
    n.alphaTest ? "#define USE_ALPHATEST" : "",
    n.alphaHash ? "#define USE_ALPHAHASH" : "",
    n.sheen ? "#define USE_SHEEN" : "",
    n.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "",
    n.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "",
    n.transmission ? "#define USE_TRANSMISSION" : "",
    n.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "",
    n.thicknessMap ? "#define USE_THICKNESSMAP" : "",
    n.vertexTangents && n.flatShading === !1 ? "#define USE_TANGENT" : "",
    n.vertexColors || n.instancingColor || n.batchingColor ? "#define USE_COLOR" : "",
    n.vertexAlphas ? "#define USE_COLOR_ALPHA" : "",
    n.vertexUv1s ? "#define USE_UV1" : "",
    n.vertexUv2s ? "#define USE_UV2" : "",
    n.vertexUv3s ? "#define USE_UV3" : "",
    n.pointsUvs ? "#define USE_POINTS_UV" : "",
    n.gradientMap ? "#define USE_GRADIENTMAP" : "",
    n.flatShading ? "#define FLAT_SHADED" : "",
    n.doubleSided ? "#define DOUBLE_SIDED" : "",
    n.flipSided ? "#define FLIP_SIDED" : "",
    n.shadowMapEnabled ? "#define USE_SHADOWMAP" : "",
    n.shadowMapEnabled ? "#define " + c : "",
    n.premultipliedAlpha ? "#define PREMULTIPLIED_ALPHA" : "",
    n.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "",
    n.decodeVideoTexture ? "#define DECODE_VIDEO_TEXTURE" : "",
    n.decodeVideoTextureEmissive ? "#define DECODE_VIDEO_TEXTURE_EMISSIVE" : "",
    n.logarithmicDepthBuffer ? "#define USE_LOGDEPTHBUF" : "",
    n.reverseDepthBuffer ? "#define USE_REVERSEDEPTHBUF" : "",
    "uniform mat4 viewMatrix;",
    "uniform vec3 cameraPosition;",
    "uniform bool isOrthographic;",
    n.toneMapping !== Cn ? "#define TONE_MAPPING" : "",
    n.toneMapping !== Cn ? Ie.tonemapping_pars_fragment : "",
    // this code is required here because it is used by the toneMapping() function defined below
    n.toneMapping !== Cn ? M0("toneMapping", n.toneMapping) : "",
    n.dithering ? "#define DITHERING" : "",
    n.opaque ? "#define OPAQUE" : "",
    Ie.colorspace_pars_fragment,
    // this code is required here because it is used by the various encoding/decoding function defined below
    x0("linearToOutputTexel", n.outputColorSpace),
    y0(),
    n.useDepthPacking ? "#define DEPTH_PACKING " + n.depthPacking : "",
    `
`
  ].filter(Vi).join(`
`)), a = pa(a), a = Yo(a, n), a = jo(a, n), o = pa(o), o = Yo(o, n), o = jo(o, n), a = Ko(a), o = Ko(o), n.isRawShaderMaterial !== !0 && (T = `#version 300 es
`, p = [
    u,
    "#define attribute in",
    "#define varying out",
    "#define texture2D texture"
  ].join(`
`) + `
` + p, m = [
    "#define varying in",
    n.glslVersion === lo ? "" : "layout(location = 0) out highp vec4 pc_fragColor;",
    n.glslVersion === lo ? "" : "#define gl_FragColor pc_fragColor",
    "#define gl_FragDepthEXT gl_FragDepth",
    "#define texture2D texture",
    "#define textureCube texture",
    "#define texture2DProj textureProj",
    "#define texture2DLodEXT textureLod",
    "#define texture2DProjLodEXT textureProjLod",
    "#define textureCubeLodEXT textureLod",
    "#define texture2DGradEXT textureGrad",
    "#define texture2DProjGradEXT textureProjGrad",
    "#define textureCubeGradEXT textureGrad"
  ].join(`
`) + `
` + m);
  const E = T + p + a, x = T + m + o, P = Xo(r, r.VERTEX_SHADER, E), A = Xo(r, r.FRAGMENT_SHADER, x);
  r.attachShader(_, P), r.attachShader(_, A), n.index0AttributeName !== void 0 ? r.bindAttribLocation(_, 0, n.index0AttributeName) : n.morphTargets === !0 && r.bindAttribLocation(_, 0, "position"), r.linkProgram(_);
  function w(R) {
    if (t.debug.checkShaderErrors) {
      const z = r.getProgramInfoLog(_).trim(), F = r.getShaderInfoLog(P).trim(), O = r.getShaderInfoLog(A).trim();
      let q = !0, G = !0;
      if (r.getProgramParameter(_, r.LINK_STATUS) === !1)
        if (q = !1, typeof t.debug.onShaderError == "function")
          t.debug.onShaderError(r, _, P, A);
        else {
          const Z = $o(r, P, "vertex"), V = $o(r, A, "fragment");
          console.error(
            "THREE.WebGLProgram: Shader Error " + r.getError() + " - VALIDATE_STATUS " + r.getProgramParameter(_, r.VALIDATE_STATUS) + `

Material Name: ` + R.name + `
Material Type: ` + R.type + `

Program Info Log: ` + z + `
` + Z + `
` + V
          );
        }
      else z !== "" ? console.warn("THREE.WebGLProgram: Program Info Log:", z) : (F === "" || O === "") && (G = !1);
      G && (R.diagnostics = {
        runnable: q,
        programLog: z,
        vertexShader: {
          log: F,
          prefix: p
        },
        fragmentShader: {
          log: O,
          prefix: m
        }
      });
    }
    r.deleteShader(P), r.deleteShader(A), C = new Pr(r, _), S = T0(r, _);
  }
  let C;
  this.getUniforms = function() {
    return C === void 0 && w(this), C;
  };
  let S;
  this.getAttributes = function() {
    return S === void 0 && w(this), S;
  };
  let v = n.rendererExtensionParallelShaderCompile === !1;
  return this.isReady = function() {
    return v === !1 && (v = r.getProgramParameter(_, m0)), v;
  }, this.destroy = function() {
    i.releaseStatesOfProgram(this), r.deleteProgram(_), this.program = void 0;
  }, this.type = n.shaderType, this.name = n.shaderName, this.id = g0++, this.cacheKey = e, this.usedTimes = 1, this.program = _, this.vertexShader = P, this.fragmentShader = A, this;
}
let F0 = 0;
class O0 {
  constructor() {
    this.shaderCache = /* @__PURE__ */ new Map(), this.materialCache = /* @__PURE__ */ new Map();
  }
  update(e) {
    const n = e.vertexShader, i = e.fragmentShader, r = this._getShaderStage(n), s = this._getShaderStage(i), a = this._getShaderCacheForMaterial(e);
    return a.has(r) === !1 && (a.add(r), r.usedTimes++), a.has(s) === !1 && (a.add(s), s.usedTimes++), this;
  }
  remove(e) {
    const n = this.materialCache.get(e);
    for (const i of n)
      i.usedTimes--, i.usedTimes === 0 && this.shaderCache.delete(i.code);
    return this.materialCache.delete(e), this;
  }
  getVertexShaderID(e) {
    return this._getShaderStage(e.vertexShader).id;
  }
  getFragmentShaderID(e) {
    return this._getShaderStage(e.fragmentShader).id;
  }
  dispose() {
    this.shaderCache.clear(), this.materialCache.clear();
  }
  _getShaderCacheForMaterial(e) {
    const n = this.materialCache;
    let i = n.get(e);
    return i === void 0 && (i = /* @__PURE__ */ new Set(), n.set(e, i)), i;
  }
  _getShaderStage(e) {
    const n = this.shaderCache;
    let i = n.get(e);
    return i === void 0 && (i = new z0(e), n.set(e, i)), i;
  }
}
class z0 {
  constructor(e) {
    this.id = F0++, this.code = e, this.usedTimes = 0;
  }
}
function B0(t, e, n, i, r, s, a) {
  const o = new Da(), c = new O0(), l = /* @__PURE__ */ new Set(), h = [], d = r.logarithmicDepthBuffer, f = r.vertexTextures;
  let u = r.precision;
  const g = {
    MeshDepthMaterial: "depth",
    MeshDistanceMaterial: "distanceRGBA",
    MeshNormalMaterial: "normal",
    MeshBasicMaterial: "basic",
    MeshLambertMaterial: "lambert",
    MeshPhongMaterial: "phong",
    MeshToonMaterial: "toon",
    MeshStandardMaterial: "physical",
    MeshPhysicalMaterial: "physical",
    MeshMatcapMaterial: "matcap",
    LineBasicMaterial: "basic",
    LineDashedMaterial: "dashed",
    PointsMaterial: "points",
    ShadowMaterial: "shadow",
    SpriteMaterial: "sprite"
  };
  function _(S) {
    return l.add(S), S === 0 ? "uv" : `uv${S}`;
  }
  function p(S, v, R, z, F) {
    const O = z.fog, q = F.geometry, G = S.isMeshStandardMaterial ? z.environment : null, Z = (S.isMeshStandardMaterial ? n : e).get(S.envMap || G), V = Z && Z.mapping === Hr ? Z.image.height : null, ne = g[S.type];
    S.precision !== null && (u = r.getMaxPrecision(S.precision), u !== S.precision && console.warn("THREE.WebGLProgram.getParameters:", S.precision, "not supported, using", u, "instead."));
    const le = q.morphAttributes.position || q.morphAttributes.normal || q.morphAttributes.color, Me = le !== void 0 ? le.length : 0;
    let Ne = 0;
    q.morphAttributes.position !== void 0 && (Ne = 1), q.morphAttributes.normal !== void 0 && (Ne = 2), q.morphAttributes.color !== void 0 && (Ne = 3);
    let Ze, $, ee, _e;
    if (ne) {
      const $e = Zt[ne];
      Ze = $e.vertexShader, $ = $e.fragmentShader;
    } else
      Ze = S.vertexShader, $ = S.fragmentShader, c.update(S), ee = c.getVertexShaderID(S), _e = c.getFragmentShaderID(S);
    const re = t.getRenderTarget(), Te = t.state.buffers.depth.getReversed(), Re = F.isInstancedMesh === !0, Fe = F.isBatchedMesh === !0, it = !!S.map, ke = !!S.matcap, at = !!Z, U = !!S.aoMap, Nt = !!S.lightMap, ze = !!S.bumpMap, Be = !!S.normalMap, Se = !!S.displacementMap, et = !!S.emissiveMap, ye = !!S.metalnessMap, b = !!S.roughnessMap, M = S.anisotropy > 0, B = S.clearcoat > 0, Y = S.dispersion > 0, K = S.iridescence > 0, X = S.sheen > 0, ve = S.transmission > 0, se = M && !!S.anisotropyMap, he = B && !!S.clearcoatMap, Ve = B && !!S.clearcoatNormalMap, J = B && !!S.clearcoatRoughnessMap, de = K && !!S.iridescenceMap, Ee = K && !!S.iridescenceThicknessMap, be = X && !!S.sheenColorMap, fe = X && !!S.sheenRoughnessMap, He = !!S.specularMap, Le = !!S.specularColorMap, Je = !!S.specularIntensityMap, D = ve && !!S.transmissionMap, ie = ve && !!S.thicknessMap, W = !!S.gradientMap, j = !!S.alphaMap, ce = S.alphaTest > 0, ae = !!S.alphaHash, Ce = !!S.extensions;
    let rt = Cn;
    S.toneMapped && (re === null || re.isXRRenderTarget === !0) && (rt = t.toneMapping);
    const xt = {
      shaderID: ne,
      shaderType: S.type,
      shaderName: S.name,
      vertexShader: Ze,
      fragmentShader: $,
      defines: S.defines,
      customVertexShaderID: ee,
      customFragmentShaderID: _e,
      isRawShaderMaterial: S.isRawShaderMaterial === !0,
      glslVersion: S.glslVersion,
      precision: u,
      batching: Fe,
      batchingColor: Fe && F._colorsTexture !== null,
      instancing: Re,
      instancingColor: Re && F.instanceColor !== null,
      instancingMorph: Re && F.morphTexture !== null,
      supportsVertexTextures: f,
      outputColorSpace: re === null ? t.outputColorSpace : re.isXRRenderTarget === !0 ? re.texture.colorSpace : wi,
      alphaToCoverage: !!S.alphaToCoverage,
      map: it,
      matcap: ke,
      envMap: at,
      envMapMode: at && Z.mapping,
      envMapCubeUVHeight: V,
      aoMap: U,
      lightMap: Nt,
      bumpMap: ze,
      normalMap: Be,
      displacementMap: f && Se,
      emissiveMap: et,
      normalMapObjectSpace: Be && S.normalMapType === Wd,
      normalMapTangentSpace: Be && S.normalMapType === Gd,
      metalnessMap: ye,
      roughnessMap: b,
      anisotropy: M,
      anisotropyMap: se,
      clearcoat: B,
      clearcoatMap: he,
      clearcoatNormalMap: Ve,
      clearcoatRoughnessMap: J,
      dispersion: Y,
      iridescence: K,
      iridescenceMap: de,
      iridescenceThicknessMap: Ee,
      sheen: X,
      sheenColorMap: be,
      sheenRoughnessMap: fe,
      specularMap: He,
      specularColorMap: Le,
      specularIntensityMap: Je,
      transmission: ve,
      transmissionMap: D,
      thicknessMap: ie,
      gradientMap: W,
      opaque: S.transparent === !1 && S.blending === vi && S.alphaToCoverage === !1,
      alphaMap: j,
      alphaTest: ce,
      alphaHash: ae,
      combine: S.combine,
      //
      mapUv: it && _(S.map.channel),
      aoMapUv: U && _(S.aoMap.channel),
      lightMapUv: Nt && _(S.lightMap.channel),
      bumpMapUv: ze && _(S.bumpMap.channel),
      normalMapUv: Be && _(S.normalMap.channel),
      displacementMapUv: Se && _(S.displacementMap.channel),
      emissiveMapUv: et && _(S.emissiveMap.channel),
      metalnessMapUv: ye && _(S.metalnessMap.channel),
      roughnessMapUv: b && _(S.roughnessMap.channel),
      anisotropyMapUv: se && _(S.anisotropyMap.channel),
      clearcoatMapUv: he && _(S.clearcoatMap.channel),
      clearcoatNormalMapUv: Ve && _(S.clearcoatNormalMap.channel),
      clearcoatRoughnessMapUv: J && _(S.clearcoatRoughnessMap.channel),
      iridescenceMapUv: de && _(S.iridescenceMap.channel),
      iridescenceThicknessMapUv: Ee && _(S.iridescenceThicknessMap.channel),
      sheenColorMapUv: be && _(S.sheenColorMap.channel),
      sheenRoughnessMapUv: fe && _(S.sheenRoughnessMap.channel),
      specularMapUv: He && _(S.specularMap.channel),
      specularColorMapUv: Le && _(S.specularColorMap.channel),
      specularIntensityMapUv: Je && _(S.specularIntensityMap.channel),
      transmissionMapUv: D && _(S.transmissionMap.channel),
      thicknessMapUv: ie && _(S.thicknessMap.channel),
      alphaMapUv: j && _(S.alphaMap.channel),
      //
      vertexTangents: !!q.attributes.tangent && (Be || M),
      vertexColors: S.vertexColors,
      vertexAlphas: S.vertexColors === !0 && !!q.attributes.color && q.attributes.color.itemSize === 4,
      pointsUvs: F.isPoints === !0 && !!q.attributes.uv && (it || j),
      fog: !!O,
      useFog: S.fog === !0,
      fogExp2: !!O && O.isFogExp2,
      flatShading: S.flatShading === !0,
      sizeAttenuation: S.sizeAttenuation === !0,
      logarithmicDepthBuffer: d,
      reverseDepthBuffer: Te,
      skinning: F.isSkinnedMesh === !0,
      morphTargets: q.morphAttributes.position !== void 0,
      morphNormals: q.morphAttributes.normal !== void 0,
      morphColors: q.morphAttributes.color !== void 0,
      morphTargetsCount: Me,
      morphTextureStride: Ne,
      numDirLights: v.directional.length,
      numPointLights: v.point.length,
      numSpotLights: v.spot.length,
      numSpotLightMaps: v.spotLightMap.length,
      numRectAreaLights: v.rectArea.length,
      numHemiLights: v.hemi.length,
      numDirLightShadows: v.directionalShadowMap.length,
      numPointLightShadows: v.pointShadowMap.length,
      numSpotLightShadows: v.spotShadowMap.length,
      numSpotLightShadowsWithMaps: v.numSpotLightShadowsWithMaps,
      numLightProbes: v.numLightProbes,
      numClippingPlanes: a.numPlanes,
      numClipIntersection: a.numIntersection,
      dithering: S.dithering,
      shadowMapEnabled: t.shadowMap.enabled && R.length > 0,
      shadowMapType: t.shadowMap.type,
      toneMapping: rt,
      decodeVideoTexture: it && S.map.isVideoTexture === !0 && Ge.getTransfer(S.map.colorSpace) === je,
      decodeVideoTextureEmissive: et && S.emissiveMap.isVideoTexture === !0 && Ge.getTransfer(S.emissiveMap.colorSpace) === je,
      premultipliedAlpha: S.premultipliedAlpha,
      doubleSided: S.side === Jt,
      flipSided: S.side === Ct,
      useDepthPacking: S.depthPacking >= 0,
      depthPacking: S.depthPacking || 0,
      index0AttributeName: S.index0AttributeName,
      extensionClipCullDistance: Ce && S.extensions.clipCullDistance === !0 && i.has("WEBGL_clip_cull_distance"),
      extensionMultiDraw: (Ce && S.extensions.multiDraw === !0 || Fe) && i.has("WEBGL_multi_draw"),
      rendererExtensionParallelShaderCompile: i.has("KHR_parallel_shader_compile"),
      customProgramCacheKey: S.customProgramCacheKey()
    };
    return xt.vertexUv1s = l.has(1), xt.vertexUv2s = l.has(2), xt.vertexUv3s = l.has(3), l.clear(), xt;
  }
  function m(S) {
    const v = [];
    if (S.shaderID ? v.push(S.shaderID) : (v.push(S.customVertexShaderID), v.push(S.customFragmentShaderID)), S.defines !== void 0)
      for (const R in S.defines)
        v.push(R), v.push(S.defines[R]);
    return S.isRawShaderMaterial === !1 && (T(v, S), E(v, S), v.push(t.outputColorSpace)), v.push(S.customProgramCacheKey), v.join();
  }
  function T(S, v) {
    S.push(v.precision), S.push(v.outputColorSpace), S.push(v.envMapMode), S.push(v.envMapCubeUVHeight), S.push(v.mapUv), S.push(v.alphaMapUv), S.push(v.lightMapUv), S.push(v.aoMapUv), S.push(v.bumpMapUv), S.push(v.normalMapUv), S.push(v.displacementMapUv), S.push(v.emissiveMapUv), S.push(v.metalnessMapUv), S.push(v.roughnessMapUv), S.push(v.anisotropyMapUv), S.push(v.clearcoatMapUv), S.push(v.clearcoatNormalMapUv), S.push(v.clearcoatRoughnessMapUv), S.push(v.iridescenceMapUv), S.push(v.iridescenceThicknessMapUv), S.push(v.sheenColorMapUv), S.push(v.sheenRoughnessMapUv), S.push(v.specularMapUv), S.push(v.specularColorMapUv), S.push(v.specularIntensityMapUv), S.push(v.transmissionMapUv), S.push(v.thicknessMapUv), S.push(v.combine), S.push(v.fogExp2), S.push(v.sizeAttenuation), S.push(v.morphTargetsCount), S.push(v.morphAttributeCount), S.push(v.numDirLights), S.push(v.numPointLights), S.push(v.numSpotLights), S.push(v.numSpotLightMaps), S.push(v.numHemiLights), S.push(v.numRectAreaLights), S.push(v.numDirLightShadows), S.push(v.numPointLightShadows), S.push(v.numSpotLightShadows), S.push(v.numSpotLightShadowsWithMaps), S.push(v.numLightProbes), S.push(v.shadowMapType), S.push(v.toneMapping), S.push(v.numClippingPlanes), S.push(v.numClipIntersection), S.push(v.depthPacking);
  }
  function E(S, v) {
    o.disableAll(), v.supportsVertexTextures && o.enable(0), v.instancing && o.enable(1), v.instancingColor && o.enable(2), v.instancingMorph && o.enable(3), v.matcap && o.enable(4), v.envMap && o.enable(5), v.normalMapObjectSpace && o.enable(6), v.normalMapTangentSpace && o.enable(7), v.clearcoat && o.enable(8), v.iridescence && o.enable(9), v.alphaTest && o.enable(10), v.vertexColors && o.enable(11), v.vertexAlphas && o.enable(12), v.vertexUv1s && o.enable(13), v.vertexUv2s && o.enable(14), v.vertexUv3s && o.enable(15), v.vertexTangents && o.enable(16), v.anisotropy && o.enable(17), v.alphaHash && o.enable(18), v.batching && o.enable(19), v.dispersion && o.enable(20), v.batchingColor && o.enable(21), S.push(o.mask), o.disableAll(), v.fog && o.enable(0), v.useFog && o.enable(1), v.flatShading && o.enable(2), v.logarithmicDepthBuffer && o.enable(3), v.reverseDepthBuffer && o.enable(4), v.skinning && o.enable(5), v.morphTargets && o.enable(6), v.morphNormals && o.enable(7), v.morphColors && o.enable(8), v.premultipliedAlpha && o.enable(9), v.shadowMapEnabled && o.enable(10), v.doubleSided && o.enable(11), v.flipSided && o.enable(12), v.useDepthPacking && o.enable(13), v.dithering && o.enable(14), v.transmission && o.enable(15), v.sheen && o.enable(16), v.opaque && o.enable(17), v.pointsUvs && o.enable(18), v.decodeVideoTexture && o.enable(19), v.decodeVideoTextureEmissive && o.enable(20), v.alphaToCoverage && o.enable(21), S.push(o.mask);
  }
  function x(S) {
    const v = g[S.type];
    let R;
    if (v) {
      const z = Zt[v];
      R = Sf.clone(z.uniforms);
    } else
      R = S.uniforms;
    return R;
  }
  function P(S, v) {
    let R;
    for (let z = 0, F = h.length; z < F; z++) {
      const O = h[z];
      if (O.cacheKey === v) {
        R = O, ++R.usedTimes;
        break;
      }
    }
    return R === void 0 && (R = new N0(t, v, S, s), h.push(R)), R;
  }
  function A(S) {
    if (--S.usedTimes === 0) {
      const v = h.indexOf(S);
      h[v] = h[h.length - 1], h.pop(), S.destroy();
    }
  }
  function w(S) {
    c.remove(S);
  }
  function C() {
    c.dispose();
  }
  return {
    getParameters: p,
    getProgramCacheKey: m,
    getUniforms: x,
    acquireProgram: P,
    releaseProgram: A,
    releaseShaderCache: w,
    // Exposed for resource monitoring & error feedback via renderer.info:
    programs: h,
    dispose: C
  };
}
function H0() {
  let t = /* @__PURE__ */ new WeakMap();
  function e(a) {
    return t.has(a);
  }
  function n(a) {
    let o = t.get(a);
    return o === void 0 && (o = {}, t.set(a, o)), o;
  }
  function i(a) {
    t.delete(a);
  }
  function r(a, o, c) {
    t.get(a)[o] = c;
  }
  function s() {
    t = /* @__PURE__ */ new WeakMap();
  }
  return {
    has: e,
    get: n,
    remove: i,
    update: r,
    dispose: s
  };
}
function k0(t, e) {
  return t.groupOrder !== e.groupOrder ? t.groupOrder - e.groupOrder : t.renderOrder !== e.renderOrder ? t.renderOrder - e.renderOrder : t.material.id !== e.material.id ? t.material.id - e.material.id : t.z !== e.z ? t.z - e.z : t.id - e.id;
}
function Jo(t, e) {
  return t.groupOrder !== e.groupOrder ? t.groupOrder - e.groupOrder : t.renderOrder !== e.renderOrder ? t.renderOrder - e.renderOrder : t.z !== e.z ? e.z - t.z : t.id - e.id;
}
function Qo() {
  const t = [];
  let e = 0;
  const n = [], i = [], r = [];
  function s() {
    e = 0, n.length = 0, i.length = 0, r.length = 0;
  }
  function a(d, f, u, g, _, p) {
    let m = t[e];
    return m === void 0 ? (m = {
      id: d.id,
      object: d,
      geometry: f,
      material: u,
      groupOrder: g,
      renderOrder: d.renderOrder,
      z: _,
      group: p
    }, t[e] = m) : (m.id = d.id, m.object = d, m.geometry = f, m.material = u, m.groupOrder = g, m.renderOrder = d.renderOrder, m.z = _, m.group = p), e++, m;
  }
  function o(d, f, u, g, _, p) {
    const m = a(d, f, u, g, _, p);
    u.transmission > 0 ? i.push(m) : u.transparent === !0 ? r.push(m) : n.push(m);
  }
  function c(d, f, u, g, _, p) {
    const m = a(d, f, u, g, _, p);
    u.transmission > 0 ? i.unshift(m) : u.transparent === !0 ? r.unshift(m) : n.unshift(m);
  }
  function l(d, f) {
    n.length > 1 && n.sort(d || k0), i.length > 1 && i.sort(f || Jo), r.length > 1 && r.sort(f || Jo);
  }
  function h() {
    for (let d = e, f = t.length; d < f; d++) {
      const u = t[d];
      if (u.id === null) break;
      u.id = null, u.object = null, u.geometry = null, u.material = null, u.group = null;
    }
  }
  return {
    opaque: n,
    transmissive: i,
    transparent: r,
    init: s,
    push: o,
    unshift: c,
    finish: h,
    sort: l
  };
}
function V0() {
  let t = /* @__PURE__ */ new WeakMap();
  function e(i, r) {
    const s = t.get(i);
    let a;
    return s === void 0 ? (a = new Qo(), t.set(i, [a])) : r >= s.length ? (a = new Qo(), s.push(a)) : a = s[r], a;
  }
  function n() {
    t = /* @__PURE__ */ new WeakMap();
  }
  return {
    get: e,
    dispose: n
  };
}
function G0() {
  const t = {};
  return {
    get: function(e) {
      if (t[e.id] !== void 0)
        return t[e.id];
      let n;
      switch (e.type) {
        case "DirectionalLight":
          n = {
            direction: new N(),
            color: new Oe()
          };
          break;
        case "SpotLight":
          n = {
            position: new N(),
            direction: new N(),
            color: new Oe(),
            distance: 0,
            coneCos: 0,
            penumbraCos: 0,
            decay: 0
          };
          break;
        case "PointLight":
          n = {
            position: new N(),
            color: new Oe(),
            distance: 0,
            decay: 0
          };
          break;
        case "HemisphereLight":
          n = {
            direction: new N(),
            skyColor: new Oe(),
            groundColor: new Oe()
          };
          break;
        case "RectAreaLight":
          n = {
            color: new Oe(),
            position: new N(),
            halfWidth: new N(),
            halfHeight: new N()
          };
          break;
      }
      return t[e.id] = n, n;
    }
  };
}
function W0() {
  const t = {};
  return {
    get: function(e) {
      if (t[e.id] !== void 0)
        return t[e.id];
      let n;
      switch (e.type) {
        case "DirectionalLight":
          n = {
            shadowIntensity: 1,
            shadowBias: 0,
            shadowNormalBias: 0,
            shadowRadius: 1,
            shadowMapSize: new we()
          };
          break;
        case "SpotLight":
          n = {
            shadowIntensity: 1,
            shadowBias: 0,
            shadowNormalBias: 0,
            shadowRadius: 1,
            shadowMapSize: new we()
          };
          break;
        case "PointLight":
          n = {
            shadowIntensity: 1,
            shadowBias: 0,
            shadowNormalBias: 0,
            shadowRadius: 1,
            shadowMapSize: new we(),
            shadowCameraNear: 1,
            shadowCameraFar: 1e3
          };
          break;
      }
      return t[e.id] = n, n;
    }
  };
}
let X0 = 0;
function q0(t, e) {
  return (e.castShadow ? 2 : 0) - (t.castShadow ? 2 : 0) + (e.map ? 1 : 0) - (t.map ? 1 : 0);
}
function $0(t) {
  const e = new G0(), n = W0(), i = {
    version: 0,
    hash: {
      directionalLength: -1,
      pointLength: -1,
      spotLength: -1,
      rectAreaLength: -1,
      hemiLength: -1,
      numDirectionalShadows: -1,
      numPointShadows: -1,
      numSpotShadows: -1,
      numSpotMaps: -1,
      numLightProbes: -1
    },
    ambient: [0, 0, 0],
    probe: [],
    directional: [],
    directionalShadow: [],
    directionalShadowMap: [],
    directionalShadowMatrix: [],
    spot: [],
    spotLightMap: [],
    spotShadow: [],
    spotShadowMap: [],
    spotLightMatrix: [],
    rectArea: [],
    rectAreaLTC1: null,
    rectAreaLTC2: null,
    point: [],
    pointShadow: [],
    pointShadowMap: [],
    pointShadowMatrix: [],
    hemi: [],
    numSpotLightShadowsWithMaps: 0,
    numLightProbes: 0
  };
  for (let l = 0; l < 9; l++) i.probe.push(new N());
  const r = new N(), s = new Ye(), a = new Ye();
  function o(l) {
    let h = 0, d = 0, f = 0;
    for (let S = 0; S < 9; S++) i.probe[S].set(0, 0, 0);
    let u = 0, g = 0, _ = 0, p = 0, m = 0, T = 0, E = 0, x = 0, P = 0, A = 0, w = 0;
    l.sort(q0);
    for (let S = 0, v = l.length; S < v; S++) {
      const R = l[S], z = R.color, F = R.intensity, O = R.distance, q = R.shadow && R.shadow.map ? R.shadow.map.texture : null;
      if (R.isAmbientLight)
        h += z.r * F, d += z.g * F, f += z.b * F;
      else if (R.isLightProbe) {
        for (let G = 0; G < 9; G++)
          i.probe[G].addScaledVector(R.sh.coefficients[G], F);
        w++;
      } else if (R.isDirectionalLight) {
        const G = e.get(R);
        if (G.color.copy(R.color).multiplyScalar(R.intensity), R.castShadow) {
          const Z = R.shadow, V = n.get(R);
          V.shadowIntensity = Z.intensity, V.shadowBias = Z.bias, V.shadowNormalBias = Z.normalBias, V.shadowRadius = Z.radius, V.shadowMapSize = Z.mapSize, i.directionalShadow[u] = V, i.directionalShadowMap[u] = q, i.directionalShadowMatrix[u] = R.shadow.matrix, T++;
        }
        i.directional[u] = G, u++;
      } else if (R.isSpotLight) {
        const G = e.get(R);
        G.position.setFromMatrixPosition(R.matrixWorld), G.color.copy(z).multiplyScalar(F), G.distance = O, G.coneCos = Math.cos(R.angle), G.penumbraCos = Math.cos(R.angle * (1 - R.penumbra)), G.decay = R.decay, i.spot[_] = G;
        const Z = R.shadow;
        if (R.map && (i.spotLightMap[P] = R.map, P++, Z.updateMatrices(R), R.castShadow && A++), i.spotLightMatrix[_] = Z.matrix, R.castShadow) {
          const V = n.get(R);
          V.shadowIntensity = Z.intensity, V.shadowBias = Z.bias, V.shadowNormalBias = Z.normalBias, V.shadowRadius = Z.radius, V.shadowMapSize = Z.mapSize, i.spotShadow[_] = V, i.spotShadowMap[_] = q, x++;
        }
        _++;
      } else if (R.isRectAreaLight) {
        const G = e.get(R);
        G.color.copy(z).multiplyScalar(F), G.halfWidth.set(R.width * 0.5, 0, 0), G.halfHeight.set(0, R.height * 0.5, 0), i.rectArea[p] = G, p++;
      } else if (R.isPointLight) {
        const G = e.get(R);
        if (G.color.copy(R.color).multiplyScalar(R.intensity), G.distance = R.distance, G.decay = R.decay, R.castShadow) {
          const Z = R.shadow, V = n.get(R);
          V.shadowIntensity = Z.intensity, V.shadowBias = Z.bias, V.shadowNormalBias = Z.normalBias, V.shadowRadius = Z.radius, V.shadowMapSize = Z.mapSize, V.shadowCameraNear = Z.camera.near, V.shadowCameraFar = Z.camera.far, i.pointShadow[g] = V, i.pointShadowMap[g] = q, i.pointShadowMatrix[g] = R.shadow.matrix, E++;
        }
        i.point[g] = G, g++;
      } else if (R.isHemisphereLight) {
        const G = e.get(R);
        G.skyColor.copy(R.color).multiplyScalar(F), G.groundColor.copy(R.groundColor).multiplyScalar(F), i.hemi[m] = G, m++;
      }
    }
    p > 0 && (t.has("OES_texture_float_linear") === !0 ? (i.rectAreaLTC1 = te.LTC_FLOAT_1, i.rectAreaLTC2 = te.LTC_FLOAT_2) : (i.rectAreaLTC1 = te.LTC_HALF_1, i.rectAreaLTC2 = te.LTC_HALF_2)), i.ambient[0] = h, i.ambient[1] = d, i.ambient[2] = f;
    const C = i.hash;
    (C.directionalLength !== u || C.pointLength !== g || C.spotLength !== _ || C.rectAreaLength !== p || C.hemiLength !== m || C.numDirectionalShadows !== T || C.numPointShadows !== E || C.numSpotShadows !== x || C.numSpotMaps !== P || C.numLightProbes !== w) && (i.directional.length = u, i.spot.length = _, i.rectArea.length = p, i.point.length = g, i.hemi.length = m, i.directionalShadow.length = T, i.directionalShadowMap.length = T, i.pointShadow.length = E, i.pointShadowMap.length = E, i.spotShadow.length = x, i.spotShadowMap.length = x, i.directionalShadowMatrix.length = T, i.pointShadowMatrix.length = E, i.spotLightMatrix.length = x + P - A, i.spotLightMap.length = P, i.numSpotLightShadowsWithMaps = A, i.numLightProbes = w, C.directionalLength = u, C.pointLength = g, C.spotLength = _, C.rectAreaLength = p, C.hemiLength = m, C.numDirectionalShadows = T, C.numPointShadows = E, C.numSpotShadows = x, C.numSpotMaps = P, C.numLightProbes = w, i.version = X0++);
  }
  function c(l, h) {
    let d = 0, f = 0, u = 0, g = 0, _ = 0;
    const p = h.matrixWorldInverse;
    for (let m = 0, T = l.length; m < T; m++) {
      const E = l[m];
      if (E.isDirectionalLight) {
        const x = i.directional[d];
        x.direction.setFromMatrixPosition(E.matrixWorld), r.setFromMatrixPosition(E.target.matrixWorld), x.direction.sub(r), x.direction.transformDirection(p), d++;
      } else if (E.isSpotLight) {
        const x = i.spot[u];
        x.position.setFromMatrixPosition(E.matrixWorld), x.position.applyMatrix4(p), x.direction.setFromMatrixPosition(E.matrixWorld), r.setFromMatrixPosition(E.target.matrixWorld), x.direction.sub(r), x.direction.transformDirection(p), u++;
      } else if (E.isRectAreaLight) {
        const x = i.rectArea[g];
        x.position.setFromMatrixPosition(E.matrixWorld), x.position.applyMatrix4(p), a.identity(), s.copy(E.matrixWorld), s.premultiply(p), a.extractRotation(s), x.halfWidth.set(E.width * 0.5, 0, 0), x.halfHeight.set(0, E.height * 0.5, 0), x.halfWidth.applyMatrix4(a), x.halfHeight.applyMatrix4(a), g++;
      } else if (E.isPointLight) {
        const x = i.point[f];
        x.position.setFromMatrixPosition(E.matrixWorld), x.position.applyMatrix4(p), f++;
      } else if (E.isHemisphereLight) {
        const x = i.hemi[_];
        x.direction.setFromMatrixPosition(E.matrixWorld), x.direction.transformDirection(p), _++;
      }
    }
  }
  return {
    setup: o,
    setupView: c,
    state: i
  };
}
function ec(t) {
  const e = new $0(t), n = [], i = [];
  function r(h) {
    l.camera = h, n.length = 0, i.length = 0;
  }
  function s(h) {
    n.push(h);
  }
  function a(h) {
    i.push(h);
  }
  function o() {
    e.setup(n);
  }
  function c(h) {
    e.setupView(n, h);
  }
  const l = {
    lightsArray: n,
    shadowsArray: i,
    camera: null,
    lights: e,
    transmissionRenderTarget: {}
  };
  return {
    init: r,
    state: l,
    setupLights: o,
    setupLightsView: c,
    pushLight: s,
    pushShadow: a
  };
}
function Y0(t) {
  let e = /* @__PURE__ */ new WeakMap();
  function n(r, s = 0) {
    const a = e.get(r);
    let o;
    return a === void 0 ? (o = new ec(t), e.set(r, [o])) : s >= a.length ? (o = new ec(t), a.push(o)) : o = a[s], o;
  }
  function i() {
    e = /* @__PURE__ */ new WeakMap();
  }
  return {
    get: n,
    dispose: i
  };
}
class j0 extends Ri {
  static get type() {
    return "MeshDepthMaterial";
  }
  constructor(e) {
    super(), this.isMeshDepthMaterial = !0, this.depthPacking = kd, this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.wireframe = !1, this.wireframeLinewidth = 1, this.setValues(e);
  }
  copy(e) {
    return super.copy(e), this.depthPacking = e.depthPacking, this.map = e.map, this.alphaMap = e.alphaMap, this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this.wireframe = e.wireframe, this.wireframeLinewidth = e.wireframeLinewidth, this;
  }
}
class K0 extends Ri {
  static get type() {
    return "MeshDistanceMaterial";
  }
  constructor(e) {
    super(), this.isMeshDistanceMaterial = !0, this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.setValues(e);
  }
  copy(e) {
    return super.copy(e), this.map = e.map, this.alphaMap = e.alphaMap, this.displacementMap = e.displacementMap, this.displacementScale = e.displacementScale, this.displacementBias = e.displacementBias, this;
  }
}
const Z0 = `void main() {
	gl_Position = vec4( position, 1.0 );
}`, J0 = `uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;
function Q0(t, e, n) {
  let i = new La();
  const r = new we(), s = new we(), a = new st(), o = new j0({ depthPacking: Vd }), c = new K0(), l = {}, h = n.maxTextureSize, d = { [Pn]: Ct, [Ct]: Pn, [Jt]: Jt }, f = new nn({
    defines: {
      VSM_SAMPLES: 8
    },
    uniforms: {
      shadow_pass: { value: null },
      resolution: { value: new we() },
      radius: { value: 4 }
    },
    vertexShader: Z0,
    fragmentShader: J0
  }), u = f.clone();
  u.defines.HORIZONTAL_PASS = 1;
  const g = new _t();
  g.setAttribute(
    "position",
    new ht(
      new Float32Array([-1, -1, 0.5, 3, -1, 0.5, -1, 3, 0.5]),
      3
    )
  );
  const _ = new It(g, f), p = this;
  this.enabled = !1, this.autoUpdate = !0, this.needsUpdate = !1, this.type = Pc;
  let m = this.type;
  this.render = function(A, w, C) {
    if (p.enabled === !1 || p.autoUpdate === !1 && p.needsUpdate === !1 || A.length === 0) return;
    const S = t.getRenderTarget(), v = t.getActiveCubeFace(), R = t.getActiveMipmapLevel(), z = t.state;
    z.setBlending(Rn), z.buffers.color.setClear(1, 1, 1, 1), z.buffers.depth.setTest(!0), z.setScissorTest(!1);
    const F = m !== fn && this.type === fn, O = m === fn && this.type !== fn;
    for (let q = 0, G = A.length; q < G; q++) {
      const Z = A[q], V = Z.shadow;
      if (V === void 0) {
        console.warn("THREE.WebGLShadowMap:", Z, "has no shadow.");
        continue;
      }
      if (V.autoUpdate === !1 && V.needsUpdate === !1) continue;
      r.copy(V.mapSize);
      const ne = V.getFrameExtents();
      if (r.multiply(ne), s.copy(V.mapSize), (r.x > h || r.y > h) && (r.x > h && (s.x = Math.floor(h / ne.x), r.x = s.x * ne.x, V.mapSize.x = s.x), r.y > h && (s.y = Math.floor(h / ne.y), r.y = s.y * ne.y, V.mapSize.y = s.y)), V.map === null || F === !0 || O === !0) {
        const Me = this.type !== fn ? { minFilter: Ut, magFilter: Ut } : {};
        V.map !== null && V.map.dispose(), V.map = new qn(r.x, r.y, Me), V.map.texture.name = Z.name + ".shadowMap", V.camera.updateProjectionMatrix();
      }
      t.setRenderTarget(V.map), t.clear();
      const le = V.getViewportCount();
      for (let Me = 0; Me < le; Me++) {
        const Ne = V.getViewport(Me);
        a.set(
          s.x * Ne.x,
          s.y * Ne.y,
          s.x * Ne.z,
          s.y * Ne.w
        ), z.viewport(a), V.updateMatrices(Z, Me), i = V.getFrustum(), x(w, C, V.camera, Z, this.type);
      }
      V.isPointLightShadow !== !0 && this.type === fn && T(V, C), V.needsUpdate = !1;
    }
    m = this.type, p.needsUpdate = !1, t.setRenderTarget(S, v, R);
  };
  function T(A, w) {
    const C = e.update(_);
    f.defines.VSM_SAMPLES !== A.blurSamples && (f.defines.VSM_SAMPLES = A.blurSamples, u.defines.VSM_SAMPLES = A.blurSamples, f.needsUpdate = !0, u.needsUpdate = !0), A.mapPass === null && (A.mapPass = new qn(r.x, r.y)), f.uniforms.shadow_pass.value = A.map.texture, f.uniforms.resolution.value = A.mapSize, f.uniforms.radius.value = A.radius, t.setRenderTarget(A.mapPass), t.clear(), t.renderBufferDirect(w, null, C, f, _, null), u.uniforms.shadow_pass.value = A.mapPass.texture, u.uniforms.resolution.value = A.mapSize, u.uniforms.radius.value = A.radius, t.setRenderTarget(A.map), t.clear(), t.renderBufferDirect(w, null, C, u, _, null);
  }
  function E(A, w, C, S) {
    let v = null;
    const R = C.isPointLight === !0 ? A.customDistanceMaterial : A.customDepthMaterial;
    if (R !== void 0)
      v = R;
    else if (v = C.isPointLight === !0 ? c : o, t.localClippingEnabled && w.clipShadows === !0 && Array.isArray(w.clippingPlanes) && w.clippingPlanes.length !== 0 || w.displacementMap && w.displacementScale !== 0 || w.alphaMap && w.alphaTest > 0 || w.map && w.alphaTest > 0) {
      const z = v.uuid, F = w.uuid;
      let O = l[z];
      O === void 0 && (O = {}, l[z] = O);
      let q = O[F];
      q === void 0 && (q = v.clone(), O[F] = q, w.addEventListener("dispose", P)), v = q;
    }
    if (v.visible = w.visible, v.wireframe = w.wireframe, S === fn ? v.side = w.shadowSide !== null ? w.shadowSide : w.side : v.side = w.shadowSide !== null ? w.shadowSide : d[w.side], v.alphaMap = w.alphaMap, v.alphaTest = w.alphaTest, v.map = w.map, v.clipShadows = w.clipShadows, v.clippingPlanes = w.clippingPlanes, v.clipIntersection = w.clipIntersection, v.displacementMap = w.displacementMap, v.displacementScale = w.displacementScale, v.displacementBias = w.displacementBias, v.wireframeLinewidth = w.wireframeLinewidth, v.linewidth = w.linewidth, C.isPointLight === !0 && v.isMeshDistanceMaterial === !0) {
      const z = t.properties.get(v);
      z.light = C;
    }
    return v;
  }
  function x(A, w, C, S, v) {
    if (A.visible === !1) return;
    if (A.layers.test(w.layers) && (A.isMesh || A.isLine || A.isPoints) && (A.castShadow || A.receiveShadow && v === fn) && (!A.frustumCulled || i.intersectsObject(A))) {
      A.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse, A.matrixWorld);
      const F = e.update(A), O = A.material;
      if (Array.isArray(O)) {
        const q = F.groups;
        for (let G = 0, Z = q.length; G < Z; G++) {
          const V = q[G], ne = O[V.materialIndex];
          if (ne && ne.visible) {
            const le = E(A, ne, S, v);
            A.onBeforeShadow(t, A, w, C, F, le, V), t.renderBufferDirect(C, null, F, le, A, V), A.onAfterShadow(t, A, w, C, F, le, V);
          }
        }
      } else if (O.visible) {
        const q = E(A, O, S, v);
        A.onBeforeShadow(t, A, w, C, F, q, null), t.renderBufferDirect(C, null, F, q, A, null), A.onAfterShadow(t, A, w, C, F, q, null);
      }
    }
    const z = A.children;
    for (let F = 0, O = z.length; F < O; F++)
      x(z[F], w, C, S, v);
  }
  function P(A) {
    A.target.removeEventListener("dispose", P);
    for (const C in l) {
      const S = l[C], v = A.target.uuid;
      v in S && (S[v].dispose(), delete S[v]);
    }
  }
}
const eg = {
  [Ps]: Ds,
  [Ls]: Ns,
  [Is]: Fs,
  [yi]: Us,
  [Ds]: Ps,
  [Ns]: Ls,
  [Fs]: Is,
  [Us]: yi
};
function tg(t, e) {
  function n() {
    let D = !1;
    const ie = new st();
    let W = null;
    const j = new st(0, 0, 0, 0);
    return {
      setMask: function(ce) {
        W !== ce && !D && (t.colorMask(ce, ce, ce, ce), W = ce);
      },
      setLocked: function(ce) {
        D = ce;
      },
      setClear: function(ce, ae, Ce, rt, xt) {
        xt === !0 && (ce *= rt, ae *= rt, Ce *= rt), ie.set(ce, ae, Ce, rt), j.equals(ie) === !1 && (t.clearColor(ce, ae, Ce, rt), j.copy(ie));
      },
      reset: function() {
        D = !1, W = null, j.set(-1, 0, 0, 0);
      }
    };
  }
  function i() {
    let D = !1, ie = !1, W = null, j = null, ce = null;
    return {
      setReversed: function(ae) {
        if (ie !== ae) {
          const Ce = e.get("EXT_clip_control");
          ie ? Ce.clipControlEXT(Ce.LOWER_LEFT_EXT, Ce.ZERO_TO_ONE_EXT) : Ce.clipControlEXT(Ce.LOWER_LEFT_EXT, Ce.NEGATIVE_ONE_TO_ONE_EXT);
          const rt = ce;
          ce = null, this.setClear(rt);
        }
        ie = ae;
      },
      getReversed: function() {
        return ie;
      },
      setTest: function(ae) {
        ae ? re(t.DEPTH_TEST) : Te(t.DEPTH_TEST);
      },
      setMask: function(ae) {
        W !== ae && !D && (t.depthMask(ae), W = ae);
      },
      setFunc: function(ae) {
        if (ie && (ae = eg[ae]), j !== ae) {
          switch (ae) {
            case Ps:
              t.depthFunc(t.NEVER);
              break;
            case Ds:
              t.depthFunc(t.ALWAYS);
              break;
            case Ls:
              t.depthFunc(t.LESS);
              break;
            case yi:
              t.depthFunc(t.LEQUAL);
              break;
            case Is:
              t.depthFunc(t.EQUAL);
              break;
            case Us:
              t.depthFunc(t.GEQUAL);
              break;
            case Ns:
              t.depthFunc(t.GREATER);
              break;
            case Fs:
              t.depthFunc(t.NOTEQUAL);
              break;
            default:
              t.depthFunc(t.LEQUAL);
          }
          j = ae;
        }
      },
      setLocked: function(ae) {
        D = ae;
      },
      setClear: function(ae) {
        ce !== ae && (ie && (ae = 1 - ae), t.clearDepth(ae), ce = ae);
      },
      reset: function() {
        D = !1, W = null, j = null, ce = null, ie = !1;
      }
    };
  }
  function r() {
    let D = !1, ie = null, W = null, j = null, ce = null, ae = null, Ce = null, rt = null, xt = null;
    return {
      setTest: function($e) {
        D || ($e ? re(t.STENCIL_TEST) : Te(t.STENCIL_TEST));
      },
      setMask: function($e) {
        ie !== $e && !D && (t.stencilMask($e), ie = $e);
      },
      setFunc: function($e, Ht, sn) {
        (W !== $e || j !== Ht || ce !== sn) && (t.stencilFunc($e, Ht, sn), W = $e, j = Ht, ce = sn);
      },
      setOp: function($e, Ht, sn) {
        (ae !== $e || Ce !== Ht || rt !== sn) && (t.stencilOp($e, Ht, sn), ae = $e, Ce = Ht, rt = sn);
      },
      setLocked: function($e) {
        D = $e;
      },
      setClear: function($e) {
        xt !== $e && (t.clearStencil($e), xt = $e);
      },
      reset: function() {
        D = !1, ie = null, W = null, j = null, ce = null, ae = null, Ce = null, rt = null, xt = null;
      }
    };
  }
  const s = new n(), a = new i(), o = new r(), c = /* @__PURE__ */ new WeakMap(), l = /* @__PURE__ */ new WeakMap();
  let h = {}, d = {}, f = /* @__PURE__ */ new WeakMap(), u = [], g = null, _ = !1, p = null, m = null, T = null, E = null, x = null, P = null, A = null, w = new Oe(0, 0, 0), C = 0, S = !1, v = null, R = null, z = null, F = null, O = null;
  const q = t.getParameter(t.MAX_COMBINED_TEXTURE_IMAGE_UNITS);
  let G = !1, Z = 0;
  const V = t.getParameter(t.VERSION);
  V.indexOf("WebGL") !== -1 ? (Z = parseFloat(/^WebGL (\d)/.exec(V)[1]), G = Z >= 1) : V.indexOf("OpenGL ES") !== -1 && (Z = parseFloat(/^OpenGL ES (\d)/.exec(V)[1]), G = Z >= 2);
  let ne = null, le = {};
  const Me = t.getParameter(t.SCISSOR_BOX), Ne = t.getParameter(t.VIEWPORT), Ze = new st().fromArray(Me), $ = new st().fromArray(Ne);
  function ee(D, ie, W, j) {
    const ce = new Uint8Array(4), ae = t.createTexture();
    t.bindTexture(D, ae), t.texParameteri(D, t.TEXTURE_MIN_FILTER, t.NEAREST), t.texParameteri(D, t.TEXTURE_MAG_FILTER, t.NEAREST);
    for (let Ce = 0; Ce < W; Ce++)
      D === t.TEXTURE_3D || D === t.TEXTURE_2D_ARRAY ? t.texImage3D(ie, 0, t.RGBA, 1, 1, j, 0, t.RGBA, t.UNSIGNED_BYTE, ce) : t.texImage2D(ie + Ce, 0, t.RGBA, 1, 1, 0, t.RGBA, t.UNSIGNED_BYTE, ce);
    return ae;
  }
  const _e = {};
  _e[t.TEXTURE_2D] = ee(t.TEXTURE_2D, t.TEXTURE_2D, 1), _e[t.TEXTURE_CUBE_MAP] = ee(t.TEXTURE_CUBE_MAP, t.TEXTURE_CUBE_MAP_POSITIVE_X, 6), _e[t.TEXTURE_2D_ARRAY] = ee(t.TEXTURE_2D_ARRAY, t.TEXTURE_2D_ARRAY, 1, 1), _e[t.TEXTURE_3D] = ee(t.TEXTURE_3D, t.TEXTURE_3D, 1, 1), s.setClear(0, 0, 0, 1), a.setClear(1), o.setClear(0), re(t.DEPTH_TEST), a.setFunc(yi), ze(!1), Be(io), re(t.CULL_FACE), U(Rn);
  function re(D) {
    h[D] !== !0 && (t.enable(D), h[D] = !0);
  }
  function Te(D) {
    h[D] !== !1 && (t.disable(D), h[D] = !1);
  }
  function Re(D, ie) {
    return d[D] !== ie ? (t.bindFramebuffer(D, ie), d[D] = ie, D === t.DRAW_FRAMEBUFFER && (d[t.FRAMEBUFFER] = ie), D === t.FRAMEBUFFER && (d[t.DRAW_FRAMEBUFFER] = ie), !0) : !1;
  }
  function Fe(D, ie) {
    let W = u, j = !1;
    if (D) {
      W = f.get(ie), W === void 0 && (W = [], f.set(ie, W));
      const ce = D.textures;
      if (W.length !== ce.length || W[0] !== t.COLOR_ATTACHMENT0) {
        for (let ae = 0, Ce = ce.length; ae < Ce; ae++)
          W[ae] = t.COLOR_ATTACHMENT0 + ae;
        W.length = ce.length, j = !0;
      }
    } else
      W[0] !== t.BACK && (W[0] = t.BACK, j = !0);
    j && t.drawBuffers(W);
  }
  function it(D) {
    return g !== D ? (t.useProgram(D), g = D, !0) : !1;
  }
  const ke = {
    [kn]: t.FUNC_ADD,
    [pd]: t.FUNC_SUBTRACT,
    [md]: t.FUNC_REVERSE_SUBTRACT
  };
  ke[gd] = t.MIN, ke[_d] = t.MAX;
  const at = {
    [vd]: t.ZERO,
    [xd]: t.ONE,
    [Md]: t.SRC_COLOR,
    [Rs]: t.SRC_ALPHA,
    [Ad]: t.SRC_ALPHA_SATURATE,
    [Td]: t.DST_COLOR,
    [Sd]: t.DST_ALPHA,
    [yd]: t.ONE_MINUS_SRC_COLOR,
    [Cs]: t.ONE_MINUS_SRC_ALPHA,
    [bd]: t.ONE_MINUS_DST_COLOR,
    [Ed]: t.ONE_MINUS_DST_ALPHA,
    [wd]: t.CONSTANT_COLOR,
    [Rd]: t.ONE_MINUS_CONSTANT_COLOR,
    [Cd]: t.CONSTANT_ALPHA,
    [Pd]: t.ONE_MINUS_CONSTANT_ALPHA
  };
  function U(D, ie, W, j, ce, ae, Ce, rt, xt, $e) {
    if (D === Rn) {
      _ === !0 && (Te(t.BLEND), _ = !1);
      return;
    }
    if (_ === !1 && (re(t.BLEND), _ = !0), D !== ud) {
      if (D !== p || $e !== S) {
        if ((m !== kn || x !== kn) && (t.blendEquation(t.FUNC_ADD), m = kn, x = kn), $e)
          switch (D) {
            case vi:
              t.blendFuncSeparate(t.ONE, t.ONE_MINUS_SRC_ALPHA, t.ONE, t.ONE_MINUS_SRC_ALPHA);
              break;
            case ro:
              t.blendFunc(t.ONE, t.ONE);
              break;
            case so:
              t.blendFuncSeparate(t.ZERO, t.ONE_MINUS_SRC_COLOR, t.ZERO, t.ONE);
              break;
            case ao:
              t.blendFuncSeparate(t.ZERO, t.SRC_COLOR, t.ZERO, t.SRC_ALPHA);
              break;
            default:
              console.error("THREE.WebGLState: Invalid blending: ", D);
              break;
          }
        else
          switch (D) {
            case vi:
              t.blendFuncSeparate(t.SRC_ALPHA, t.ONE_MINUS_SRC_ALPHA, t.ONE, t.ONE_MINUS_SRC_ALPHA);
              break;
            case ro:
              t.blendFunc(t.SRC_ALPHA, t.ONE);
              break;
            case so:
              t.blendFuncSeparate(t.ZERO, t.ONE_MINUS_SRC_COLOR, t.ZERO, t.ONE);
              break;
            case ao:
              t.blendFunc(t.ZERO, t.SRC_COLOR);
              break;
            default:
              console.error("THREE.WebGLState: Invalid blending: ", D);
              break;
          }
        T = null, E = null, P = null, A = null, w.set(0, 0, 0), C = 0, p = D, S = $e;
      }
      return;
    }
    ce = ce || ie, ae = ae || W, Ce = Ce || j, (ie !== m || ce !== x) && (t.blendEquationSeparate(ke[ie], ke[ce]), m = ie, x = ce), (W !== T || j !== E || ae !== P || Ce !== A) && (t.blendFuncSeparate(at[W], at[j], at[ae], at[Ce]), T = W, E = j, P = ae, A = Ce), (rt.equals(w) === !1 || xt !== C) && (t.blendColor(rt.r, rt.g, rt.b, xt), w.copy(rt), C = xt), p = D, S = !1;
  }
  function Nt(D, ie) {
    D.side === Jt ? Te(t.CULL_FACE) : re(t.CULL_FACE);
    let W = D.side === Ct;
    ie && (W = !W), ze(W), D.blending === vi && D.transparent === !1 ? U(Rn) : U(D.blending, D.blendEquation, D.blendSrc, D.blendDst, D.blendEquationAlpha, D.blendSrcAlpha, D.blendDstAlpha, D.blendColor, D.blendAlpha, D.premultipliedAlpha), a.setFunc(D.depthFunc), a.setTest(D.depthTest), a.setMask(D.depthWrite), s.setMask(D.colorWrite);
    const j = D.stencilWrite;
    o.setTest(j), j && (o.setMask(D.stencilWriteMask), o.setFunc(D.stencilFunc, D.stencilRef, D.stencilFuncMask), o.setOp(D.stencilFail, D.stencilZFail, D.stencilZPass)), et(D.polygonOffset, D.polygonOffsetFactor, D.polygonOffsetUnits), D.alphaToCoverage === !0 ? re(t.SAMPLE_ALPHA_TO_COVERAGE) : Te(t.SAMPLE_ALPHA_TO_COVERAGE);
  }
  function ze(D) {
    v !== D && (D ? t.frontFace(t.CW) : t.frontFace(t.CCW), v = D);
  }
  function Be(D) {
    D !== hd ? (re(t.CULL_FACE), D !== R && (D === io ? t.cullFace(t.BACK) : D === dd ? t.cullFace(t.FRONT) : t.cullFace(t.FRONT_AND_BACK))) : Te(t.CULL_FACE), R = D;
  }
  function Se(D) {
    D !== z && (G && t.lineWidth(D), z = D);
  }
  function et(D, ie, W) {
    D ? (re(t.POLYGON_OFFSET_FILL), (F !== ie || O !== W) && (t.polygonOffset(ie, W), F = ie, O = W)) : Te(t.POLYGON_OFFSET_FILL);
  }
  function ye(D) {
    D ? re(t.SCISSOR_TEST) : Te(t.SCISSOR_TEST);
  }
  function b(D) {
    D === void 0 && (D = t.TEXTURE0 + q - 1), ne !== D && (t.activeTexture(D), ne = D);
  }
  function M(D, ie, W) {
    W === void 0 && (ne === null ? W = t.TEXTURE0 + q - 1 : W = ne);
    let j = le[W];
    j === void 0 && (j = { type: void 0, texture: void 0 }, le[W] = j), (j.type !== D || j.texture !== ie) && (ne !== W && (t.activeTexture(W), ne = W), t.bindTexture(D, ie || _e[D]), j.type = D, j.texture = ie);
  }
  function B() {
    const D = le[ne];
    D !== void 0 && D.type !== void 0 && (t.bindTexture(D.type, null), D.type = void 0, D.texture = void 0);
  }
  function Y() {
    try {
      t.compressedTexImage2D.apply(t, arguments);
    } catch (D) {
      console.error("THREE.WebGLState:", D);
    }
  }
  function K() {
    try {
      t.compressedTexImage3D.apply(t, arguments);
    } catch (D) {
      console.error("THREE.WebGLState:", D);
    }
  }
  function X() {
    try {
      t.texSubImage2D.apply(t, arguments);
    } catch (D) {
      console.error("THREE.WebGLState:", D);
    }
  }
  function ve() {
    try {
      t.texSubImage3D.apply(t, arguments);
    } catch (D) {
      console.error("THREE.WebGLState:", D);
    }
  }
  function se() {
    try {
      t.compressedTexSubImage2D.apply(t, arguments);
    } catch (D) {
      console.error("THREE.WebGLState:", D);
    }
  }
  function he() {
    try {
      t.compressedTexSubImage3D.apply(t, arguments);
    } catch (D) {
      console.error("THREE.WebGLState:", D);
    }
  }
  function Ve() {
    try {
      t.texStorage2D.apply(t, arguments);
    } catch (D) {
      console.error("THREE.WebGLState:", D);
    }
  }
  function J() {
    try {
      t.texStorage3D.apply(t, arguments);
    } catch (D) {
      console.error("THREE.WebGLState:", D);
    }
  }
  function de() {
    try {
      t.texImage2D.apply(t, arguments);
    } catch (D) {
      console.error("THREE.WebGLState:", D);
    }
  }
  function Ee() {
    try {
      t.texImage3D.apply(t, arguments);
    } catch (D) {
      console.error("THREE.WebGLState:", D);
    }
  }
  function be(D) {
    Ze.equals(D) === !1 && (t.scissor(D.x, D.y, D.z, D.w), Ze.copy(D));
  }
  function fe(D) {
    $.equals(D) === !1 && (t.viewport(D.x, D.y, D.z, D.w), $.copy(D));
  }
  function He(D, ie) {
    let W = l.get(ie);
    W === void 0 && (W = /* @__PURE__ */ new WeakMap(), l.set(ie, W));
    let j = W.get(D);
    j === void 0 && (j = t.getUniformBlockIndex(ie, D.name), W.set(D, j));
  }
  function Le(D, ie) {
    const j = l.get(ie).get(D);
    c.get(ie) !== j && (t.uniformBlockBinding(ie, j, D.__bindingPointIndex), c.set(ie, j));
  }
  function Je() {
    t.disable(t.BLEND), t.disable(t.CULL_FACE), t.disable(t.DEPTH_TEST), t.disable(t.POLYGON_OFFSET_FILL), t.disable(t.SCISSOR_TEST), t.disable(t.STENCIL_TEST), t.disable(t.SAMPLE_ALPHA_TO_COVERAGE), t.blendEquation(t.FUNC_ADD), t.blendFunc(t.ONE, t.ZERO), t.blendFuncSeparate(t.ONE, t.ZERO, t.ONE, t.ZERO), t.blendColor(0, 0, 0, 0), t.colorMask(!0, !0, !0, !0), t.clearColor(0, 0, 0, 0), t.depthMask(!0), t.depthFunc(t.LESS), a.setReversed(!1), t.clearDepth(1), t.stencilMask(4294967295), t.stencilFunc(t.ALWAYS, 0, 4294967295), t.stencilOp(t.KEEP, t.KEEP, t.KEEP), t.clearStencil(0), t.cullFace(t.BACK), t.frontFace(t.CCW), t.polygonOffset(0, 0), t.activeTexture(t.TEXTURE0), t.bindFramebuffer(t.FRAMEBUFFER, null), t.bindFramebuffer(t.DRAW_FRAMEBUFFER, null), t.bindFramebuffer(t.READ_FRAMEBUFFER, null), t.useProgram(null), t.lineWidth(1), t.scissor(0, 0, t.canvas.width, t.canvas.height), t.viewport(0, 0, t.canvas.width, t.canvas.height), h = {}, ne = null, le = {}, d = {}, f = /* @__PURE__ */ new WeakMap(), u = [], g = null, _ = !1, p = null, m = null, T = null, E = null, x = null, P = null, A = null, w = new Oe(0, 0, 0), C = 0, S = !1, v = null, R = null, z = null, F = null, O = null, Ze.set(0, 0, t.canvas.width, t.canvas.height), $.set(0, 0, t.canvas.width, t.canvas.height), s.reset(), a.reset(), o.reset();
  }
  return {
    buffers: {
      color: s,
      depth: a,
      stencil: o
    },
    enable: re,
    disable: Te,
    bindFramebuffer: Re,
    drawBuffers: Fe,
    useProgram: it,
    setBlending: U,
    setMaterial: Nt,
    setFlipSided: ze,
    setCullFace: Be,
    setLineWidth: Se,
    setPolygonOffset: et,
    setScissorTest: ye,
    activeTexture: b,
    bindTexture: M,
    unbindTexture: B,
    compressedTexImage2D: Y,
    compressedTexImage3D: K,
    texImage2D: de,
    texImage3D: Ee,
    updateUBOMapping: He,
    uniformBlockBinding: Le,
    texStorage2D: Ve,
    texStorage3D: J,
    texSubImage2D: X,
    texSubImage3D: ve,
    compressedTexSubImage2D: se,
    compressedTexSubImage3D: he,
    scissor: be,
    viewport: fe,
    reset: Je
  };
}
function tc(t, e, n, i) {
  const r = ng(i);
  switch (n) {
    // https://registry.khronos.org/OpenGL-Refpages/es3.0/html/glTexImage2D.xhtml
    case Fc:
      return t * e;
    case zc:
      return t * e;
    case Bc:
      return t * e * 2;
    case wa:
      return t * e / r.components * r.byteLength;
    case Ra:
      return t * e / r.components * r.byteLength;
    case Hc:
      return t * e * 2 / r.components * r.byteLength;
    case Ca:
      return t * e * 2 / r.components * r.byteLength;
    case Oc:
      return t * e * 3 / r.components * r.byteLength;
    case $t:
      return t * e * 4 / r.components * r.byteLength;
    case Pa:
      return t * e * 4 / r.components * r.byteLength;
    // https://registry.khronos.org/webgl/extensions/WEBGL_compressed_texture_s3tc_srgb/
    case Tr:
    case br:
      return Math.floor((t + 3) / 4) * Math.floor((e + 3) / 4) * 8;
    case Ar:
    case wr:
      return Math.floor((t + 3) / 4) * Math.floor((e + 3) / 4) * 16;
    // https://registry.khronos.org/webgl/extensions/WEBGL_compressed_texture_pvrtc/
    case Vs:
    case Ws:
      return Math.max(t, 16) * Math.max(e, 8) / 4;
    case ks:
    case Gs:
      return Math.max(t, 8) * Math.max(e, 8) / 2;
    // https://registry.khronos.org/webgl/extensions/WEBGL_compressed_texture_etc/
    case Xs:
    case qs:
      return Math.floor((t + 3) / 4) * Math.floor((e + 3) / 4) * 8;
    case $s:
      return Math.floor((t + 3) / 4) * Math.floor((e + 3) / 4) * 16;
    // https://registry.khronos.org/webgl/extensions/WEBGL_compressed_texture_astc/
    case Ys:
      return Math.floor((t + 3) / 4) * Math.floor((e + 3) / 4) * 16;
    case js:
      return Math.floor((t + 4) / 5) * Math.floor((e + 3) / 4) * 16;
    case Ks:
      return Math.floor((t + 4) / 5) * Math.floor((e + 4) / 5) * 16;
    case Zs:
      return Math.floor((t + 5) / 6) * Math.floor((e + 4) / 5) * 16;
    case Js:
      return Math.floor((t + 5) / 6) * Math.floor((e + 5) / 6) * 16;
    case Qs:
      return Math.floor((t + 7) / 8) * Math.floor((e + 4) / 5) * 16;
    case ea:
      return Math.floor((t + 7) / 8) * Math.floor((e + 5) / 6) * 16;
    case ta:
      return Math.floor((t + 7) / 8) * Math.floor((e + 7) / 8) * 16;
    case na:
      return Math.floor((t + 9) / 10) * Math.floor((e + 4) / 5) * 16;
    case ia:
      return Math.floor((t + 9) / 10) * Math.floor((e + 5) / 6) * 16;
    case ra:
      return Math.floor((t + 9) / 10) * Math.floor((e + 7) / 8) * 16;
    case sa:
      return Math.floor((t + 9) / 10) * Math.floor((e + 9) / 10) * 16;
    case aa:
      return Math.floor((t + 11) / 12) * Math.floor((e + 9) / 10) * 16;
    case oa:
      return Math.floor((t + 11) / 12) * Math.floor((e + 11) / 12) * 16;
    // https://registry.khronos.org/webgl/extensions/EXT_texture_compression_bptc/
    case Rr:
    case ca:
    case la:
      return Math.ceil(t / 4) * Math.ceil(e / 4) * 16;
    // https://registry.khronos.org/webgl/extensions/EXT_texture_compression_rgtc/
    case kc:
    case ha:
      return Math.ceil(t / 4) * Math.ceil(e / 4) * 8;
    case da:
    case fa:
      return Math.ceil(t / 4) * Math.ceil(e / 4) * 16;
  }
  throw new Error(
    `Unable to determine texture byte length for ${n} format.`
  );
}
function ng(t) {
  switch (t) {
    case mn:
    case Ic:
      return { byteLength: 1, components: 1 };
    case Gi:
    case Uc:
    case qi:
      return { byteLength: 2, components: 1 };
    case ba:
    case Aa:
      return { byteLength: 2, components: 4 };
    case Xn:
    case Ta:
    case en:
      return { byteLength: 4, components: 1 };
    case Nc:
      return { byteLength: 4, components: 3 };
  }
  throw new Error(`Unknown texture type ${t}.`);
}
function ig(t, e, n, i, r, s, a) {
  const o = e.has("WEBGL_multisampled_render_to_texture") ? e.get("WEBGL_multisampled_render_to_texture") : null, c = typeof navigator > "u" ? !1 : /OculusBrowser/g.test(navigator.userAgent), l = new we(), h = /* @__PURE__ */ new WeakMap();
  let d;
  const f = /* @__PURE__ */ new WeakMap();
  let u = !1;
  try {
    u = typeof OffscreenCanvas < "u" && new OffscreenCanvas(1, 1).getContext("2d") !== null;
  } catch {
  }
  function g(b, M) {
    return u ? (
      // eslint-disable-next-line compat/compat
      new OffscreenCanvas(b, M)
    ) : Wi("canvas");
  }
  function _(b, M, B) {
    let Y = 1;
    const K = ye(b);
    if ((K.width > B || K.height > B) && (Y = B / Math.max(K.width, K.height)), Y < 1)
      if (typeof HTMLImageElement < "u" && b instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && b instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && b instanceof ImageBitmap || typeof VideoFrame < "u" && b instanceof VideoFrame) {
        const X = Math.floor(Y * K.width), ve = Math.floor(Y * K.height);
        d === void 0 && (d = g(X, ve));
        const se = M ? g(X, ve) : d;
        return se.width = X, se.height = ve, se.getContext("2d").drawImage(b, 0, 0, X, ve), console.warn("THREE.WebGLRenderer: Texture has been resized from (" + K.width + "x" + K.height + ") to (" + X + "x" + ve + ")."), se;
      } else
        return "data" in b && console.warn("THREE.WebGLRenderer: Image in DataTexture is too big (" + K.width + "x" + K.height + ")."), b;
    return b;
  }
  function p(b) {
    return b.generateMipmaps;
  }
  function m(b) {
    t.generateMipmap(b);
  }
  function T(b) {
    return b.isWebGLCubeRenderTarget ? t.TEXTURE_CUBE_MAP : b.isWebGL3DRenderTarget ? t.TEXTURE_3D : b.isWebGLArrayRenderTarget || b.isCompressedArrayTexture ? t.TEXTURE_2D_ARRAY : t.TEXTURE_2D;
  }
  function E(b, M, B, Y, K = !1) {
    if (b !== null) {
      if (t[b] !== void 0) return t[b];
      console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '" + b + "'");
    }
    let X = M;
    if (M === t.RED && (B === t.FLOAT && (X = t.R32F), B === t.HALF_FLOAT && (X = t.R16F), B === t.UNSIGNED_BYTE && (X = t.R8)), M === t.RED_INTEGER && (B === t.UNSIGNED_BYTE && (X = t.R8UI), B === t.UNSIGNED_SHORT && (X = t.R16UI), B === t.UNSIGNED_INT && (X = t.R32UI), B === t.BYTE && (X = t.R8I), B === t.SHORT && (X = t.R16I), B === t.INT && (X = t.R32I)), M === t.RG && (B === t.FLOAT && (X = t.RG32F), B === t.HALF_FLOAT && (X = t.RG16F), B === t.UNSIGNED_BYTE && (X = t.RG8)), M === t.RG_INTEGER && (B === t.UNSIGNED_BYTE && (X = t.RG8UI), B === t.UNSIGNED_SHORT && (X = t.RG16UI), B === t.UNSIGNED_INT && (X = t.RG32UI), B === t.BYTE && (X = t.RG8I), B === t.SHORT && (X = t.RG16I), B === t.INT && (X = t.RG32I)), M === t.RGB_INTEGER && (B === t.UNSIGNED_BYTE && (X = t.RGB8UI), B === t.UNSIGNED_SHORT && (X = t.RGB16UI), B === t.UNSIGNED_INT && (X = t.RGB32UI), B === t.BYTE && (X = t.RGB8I), B === t.SHORT && (X = t.RGB16I), B === t.INT && (X = t.RGB32I)), M === t.RGBA_INTEGER && (B === t.UNSIGNED_BYTE && (X = t.RGBA8UI), B === t.UNSIGNED_SHORT && (X = t.RGBA16UI), B === t.UNSIGNED_INT && (X = t.RGBA32UI), B === t.BYTE && (X = t.RGBA8I), B === t.SHORT && (X = t.RGBA16I), B === t.INT && (X = t.RGBA32I)), M === t.RGB && B === t.UNSIGNED_INT_5_9_9_9_REV && (X = t.RGB9_E5), M === t.RGBA) {
      const ve = K ? kr : Ge.getTransfer(Y);
      B === t.FLOAT && (X = t.RGBA32F), B === t.HALF_FLOAT && (X = t.RGBA16F), B === t.UNSIGNED_BYTE && (X = ve === je ? t.SRGB8_ALPHA8 : t.RGBA8), B === t.UNSIGNED_SHORT_4_4_4_4 && (X = t.RGBA4), B === t.UNSIGNED_SHORT_5_5_5_1 && (X = t.RGB5_A1);
    }
    return (X === t.R16F || X === t.R32F || X === t.RG16F || X === t.RG32F || X === t.RGBA16F || X === t.RGBA32F) && e.get("EXT_color_buffer_float"), X;
  }
  function x(b, M) {
    let B;
    return b ? M === null || M === Xn || M === Ti ? B = t.DEPTH24_STENCIL8 : M === en ? B = t.DEPTH32F_STENCIL8 : M === Gi && (B = t.DEPTH24_STENCIL8, console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")) : M === null || M === Xn || M === Ti ? B = t.DEPTH_COMPONENT24 : M === en ? B = t.DEPTH_COMPONENT32F : M === Gi && (B = t.DEPTH_COMPONENT16), B;
  }
  function P(b, M) {
    return p(b) === !0 || b.isFramebufferTexture && b.minFilter !== Ut && b.minFilter !== Qt ? Math.log2(Math.max(M.width, M.height)) + 1 : b.mipmaps !== void 0 && b.mipmaps.length > 0 ? b.mipmaps.length : b.isCompressedTexture && Array.isArray(b.image) ? M.mipmaps.length : 1;
  }
  function A(b) {
    const M = b.target;
    M.removeEventListener("dispose", A), C(M), M.isVideoTexture && h.delete(M);
  }
  function w(b) {
    const M = b.target;
    M.removeEventListener("dispose", w), v(M);
  }
  function C(b) {
    const M = i.get(b);
    if (M.__webglInit === void 0) return;
    const B = b.source, Y = f.get(B);
    if (Y) {
      const K = Y[M.__cacheKey];
      K.usedTimes--, K.usedTimes === 0 && S(b), Object.keys(Y).length === 0 && f.delete(B);
    }
    i.remove(b);
  }
  function S(b) {
    const M = i.get(b);
    t.deleteTexture(M.__webglTexture);
    const B = b.source, Y = f.get(B);
    delete Y[M.__cacheKey], a.memory.textures--;
  }
  function v(b) {
    const M = i.get(b);
    if (b.depthTexture && (b.depthTexture.dispose(), i.remove(b.depthTexture)), b.isWebGLCubeRenderTarget)
      for (let Y = 0; Y < 6; Y++) {
        if (Array.isArray(M.__webglFramebuffer[Y]))
          for (let K = 0; K < M.__webglFramebuffer[Y].length; K++) t.deleteFramebuffer(M.__webglFramebuffer[Y][K]);
        else
          t.deleteFramebuffer(M.__webglFramebuffer[Y]);
        M.__webglDepthbuffer && t.deleteRenderbuffer(M.__webglDepthbuffer[Y]);
      }
    else {
      if (Array.isArray(M.__webglFramebuffer))
        for (let Y = 0; Y < M.__webglFramebuffer.length; Y++) t.deleteFramebuffer(M.__webglFramebuffer[Y]);
      else
        t.deleteFramebuffer(M.__webglFramebuffer);
      if (M.__webglDepthbuffer && t.deleteRenderbuffer(M.__webglDepthbuffer), M.__webglMultisampledFramebuffer && t.deleteFramebuffer(M.__webglMultisampledFramebuffer), M.__webglColorRenderbuffer)
        for (let Y = 0; Y < M.__webglColorRenderbuffer.length; Y++)
          M.__webglColorRenderbuffer[Y] && t.deleteRenderbuffer(M.__webglColorRenderbuffer[Y]);
      M.__webglDepthRenderbuffer && t.deleteRenderbuffer(M.__webglDepthRenderbuffer);
    }
    const B = b.textures;
    for (let Y = 0, K = B.length; Y < K; Y++) {
      const X = i.get(B[Y]);
      X.__webglTexture && (t.deleteTexture(X.__webglTexture), a.memory.textures--), i.remove(B[Y]);
    }
    i.remove(b);
  }
  let R = 0;
  function z() {
    R = 0;
  }
  function F() {
    const b = R;
    return b >= r.maxTextures && console.warn("THREE.WebGLTextures: Trying to use " + b + " texture units while this GPU supports only " + r.maxTextures), R += 1, b;
  }
  function O(b) {
    const M = [];
    return M.push(b.wrapS), M.push(b.wrapT), M.push(b.wrapR || 0), M.push(b.magFilter), M.push(b.minFilter), M.push(b.anisotropy), M.push(b.internalFormat), M.push(b.format), M.push(b.type), M.push(b.generateMipmaps), M.push(b.premultiplyAlpha), M.push(b.flipY), M.push(b.unpackAlignment), M.push(b.colorSpace), M.join();
  }
  function q(b, M) {
    const B = i.get(b);
    if (b.isVideoTexture && Se(b), b.isRenderTargetTexture === !1 && b.version > 0 && B.__version !== b.version) {
      const Y = b.image;
      if (Y === null)
        console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");
      else if (Y.complete === !1)
        console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");
      else {
        $(B, b, M);
        return;
      }
    }
    n.bindTexture(t.TEXTURE_2D, B.__webglTexture, t.TEXTURE0 + M);
  }
  function G(b, M) {
    const B = i.get(b);
    if (b.version > 0 && B.__version !== b.version) {
      $(B, b, M);
      return;
    }
    n.bindTexture(t.TEXTURE_2D_ARRAY, B.__webglTexture, t.TEXTURE0 + M);
  }
  function Z(b, M) {
    const B = i.get(b);
    if (b.version > 0 && B.__version !== b.version) {
      $(B, b, M);
      return;
    }
    n.bindTexture(t.TEXTURE_3D, B.__webglTexture, t.TEXTURE0 + M);
  }
  function V(b, M) {
    const B = i.get(b);
    if (b.version > 0 && B.__version !== b.version) {
      ee(B, b, M);
      return;
    }
    n.bindTexture(t.TEXTURE_CUBE_MAP, B.__webglTexture, t.TEXTURE0 + M);
  }
  const ne = {
    [Bs]: t.REPEAT,
    [Gn]: t.CLAMP_TO_EDGE,
    [Hs]: t.MIRRORED_REPEAT
  }, le = {
    [Ut]: t.NEAREST,
    [Hd]: t.NEAREST_MIPMAP_NEAREST,
    [Zi]: t.NEAREST_MIPMAP_LINEAR,
    [Qt]: t.LINEAR,
    [Kr]: t.LINEAR_MIPMAP_NEAREST,
    [Wn]: t.LINEAR_MIPMAP_LINEAR
  }, Me = {
    [Xd]: t.NEVER,
    [Zd]: t.ALWAYS,
    [qd]: t.LESS,
    [Vc]: t.LEQUAL,
    [$d]: t.EQUAL,
    [Kd]: t.GEQUAL,
    [Yd]: t.GREATER,
    [jd]: t.NOTEQUAL
  };
  function Ne(b, M) {
    if (M.type === en && e.has("OES_texture_float_linear") === !1 && (M.magFilter === Qt || M.magFilter === Kr || M.magFilter === Zi || M.magFilter === Wn || M.minFilter === Qt || M.minFilter === Kr || M.minFilter === Zi || M.minFilter === Wn) && console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."), t.texParameteri(b, t.TEXTURE_WRAP_S, ne[M.wrapS]), t.texParameteri(b, t.TEXTURE_WRAP_T, ne[M.wrapT]), (b === t.TEXTURE_3D || b === t.TEXTURE_2D_ARRAY) && t.texParameteri(b, t.TEXTURE_WRAP_R, ne[M.wrapR]), t.texParameteri(b, t.TEXTURE_MAG_FILTER, le[M.magFilter]), t.texParameteri(b, t.TEXTURE_MIN_FILTER, le[M.minFilter]), M.compareFunction && (t.texParameteri(b, t.TEXTURE_COMPARE_MODE, t.COMPARE_REF_TO_TEXTURE), t.texParameteri(b, t.TEXTURE_COMPARE_FUNC, Me[M.compareFunction])), e.has("EXT_texture_filter_anisotropic") === !0) {
      if (M.magFilter === Ut || M.minFilter !== Zi && M.minFilter !== Wn || M.type === en && e.has("OES_texture_float_linear") === !1) return;
      if (M.anisotropy > 1 || i.get(M).__currentAnisotropy) {
        const B = e.get("EXT_texture_filter_anisotropic");
        t.texParameterf(b, B.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(M.anisotropy, r.getMaxAnisotropy())), i.get(M).__currentAnisotropy = M.anisotropy;
      }
    }
  }
  function Ze(b, M) {
    let B = !1;
    b.__webglInit === void 0 && (b.__webglInit = !0, M.addEventListener("dispose", A));
    const Y = M.source;
    let K = f.get(Y);
    K === void 0 && (K = {}, f.set(Y, K));
    const X = O(M);
    if (X !== b.__cacheKey) {
      K[X] === void 0 && (K[X] = {
        texture: t.createTexture(),
        usedTimes: 0
      }, a.memory.textures++, B = !0), K[X].usedTimes++;
      const ve = K[b.__cacheKey];
      ve !== void 0 && (K[b.__cacheKey].usedTimes--, ve.usedTimes === 0 && S(M)), b.__cacheKey = X, b.__webglTexture = K[X].texture;
    }
    return B;
  }
  function $(b, M, B) {
    let Y = t.TEXTURE_2D;
    (M.isDataArrayTexture || M.isCompressedArrayTexture) && (Y = t.TEXTURE_2D_ARRAY), M.isData3DTexture && (Y = t.TEXTURE_3D);
    const K = Ze(b, M), X = M.source;
    n.bindTexture(Y, b.__webglTexture, t.TEXTURE0 + B);
    const ve = i.get(X);
    if (X.version !== ve.__version || K === !0) {
      n.activeTexture(t.TEXTURE0 + B);
      const se = Ge.getPrimaries(Ge.workingColorSpace), he = M.colorSpace === An ? null : Ge.getPrimaries(M.colorSpace), Ve = M.colorSpace === An || se === he ? t.NONE : t.BROWSER_DEFAULT_WEBGL;
      t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL, M.flipY), t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL, M.premultiplyAlpha), t.pixelStorei(t.UNPACK_ALIGNMENT, M.unpackAlignment), t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL, Ve);
      let J = _(M.image, !1, r.maxTextureSize);
      J = et(M, J);
      const de = s.convert(M.format, M.colorSpace), Ee = s.convert(M.type);
      let be = E(M.internalFormat, de, Ee, M.colorSpace, M.isVideoTexture);
      Ne(Y, M);
      let fe;
      const He = M.mipmaps, Le = M.isVideoTexture !== !0, Je = ve.__version === void 0 || K === !0, D = X.dataReady, ie = P(M, J);
      if (M.isDepthTexture)
        be = x(M.format === bi, M.type), Je && (Le ? n.texStorage2D(t.TEXTURE_2D, 1, be, J.width, J.height) : n.texImage2D(t.TEXTURE_2D, 0, be, J.width, J.height, 0, de, Ee, null));
      else if (M.isDataTexture)
        if (He.length > 0) {
          Le && Je && n.texStorage2D(t.TEXTURE_2D, ie, be, He[0].width, He[0].height);
          for (let W = 0, j = He.length; W < j; W++)
            fe = He[W], Le ? D && n.texSubImage2D(t.TEXTURE_2D, W, 0, 0, fe.width, fe.height, de, Ee, fe.data) : n.texImage2D(t.TEXTURE_2D, W, be, fe.width, fe.height, 0, de, Ee, fe.data);
          M.generateMipmaps = !1;
        } else
          Le ? (Je && n.texStorage2D(t.TEXTURE_2D, ie, be, J.width, J.height), D && n.texSubImage2D(t.TEXTURE_2D, 0, 0, 0, J.width, J.height, de, Ee, J.data)) : n.texImage2D(t.TEXTURE_2D, 0, be, J.width, J.height, 0, de, Ee, J.data);
      else if (M.isCompressedTexture)
        if (M.isCompressedArrayTexture) {
          Le && Je && n.texStorage3D(t.TEXTURE_2D_ARRAY, ie, be, He[0].width, He[0].height, J.depth);
          for (let W = 0, j = He.length; W < j; W++)
            if (fe = He[W], M.format !== $t)
              if (de !== null)
                if (Le) {
                  if (D)
                    if (M.layerUpdates.size > 0) {
                      const ce = tc(fe.width, fe.height, M.format, M.type);
                      for (const ae of M.layerUpdates) {
                        const Ce = fe.data.subarray(
                          ae * ce / fe.data.BYTES_PER_ELEMENT,
                          (ae + 1) * ce / fe.data.BYTES_PER_ELEMENT
                        );
                        n.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY, W, 0, 0, ae, fe.width, fe.height, 1, de, Ce);
                      }
                      M.clearLayerUpdates();
                    } else
                      n.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY, W, 0, 0, 0, fe.width, fe.height, J.depth, de, fe.data);
                } else
                  n.compressedTexImage3D(t.TEXTURE_2D_ARRAY, W, be, fe.width, fe.height, J.depth, 0, fe.data, 0, 0);
              else
                console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");
            else
              Le ? D && n.texSubImage3D(t.TEXTURE_2D_ARRAY, W, 0, 0, 0, fe.width, fe.height, J.depth, de, Ee, fe.data) : n.texImage3D(t.TEXTURE_2D_ARRAY, W, be, fe.width, fe.height, J.depth, 0, de, Ee, fe.data);
        } else {
          Le && Je && n.texStorage2D(t.TEXTURE_2D, ie, be, He[0].width, He[0].height);
          for (let W = 0, j = He.length; W < j; W++)
            fe = He[W], M.format !== $t ? de !== null ? Le ? D && n.compressedTexSubImage2D(t.TEXTURE_2D, W, 0, 0, fe.width, fe.height, de, fe.data) : n.compressedTexImage2D(t.TEXTURE_2D, W, be, fe.width, fe.height, 0, fe.data) : console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()") : Le ? D && n.texSubImage2D(t.TEXTURE_2D, W, 0, 0, fe.width, fe.height, de, Ee, fe.data) : n.texImage2D(t.TEXTURE_2D, W, be, fe.width, fe.height, 0, de, Ee, fe.data);
        }
      else if (M.isDataArrayTexture)
        if (Le) {
          if (Je && n.texStorage3D(t.TEXTURE_2D_ARRAY, ie, be, J.width, J.height, J.depth), D)
            if (M.layerUpdates.size > 0) {
              const W = tc(J.width, J.height, M.format, M.type);
              for (const j of M.layerUpdates) {
                const ce = J.data.subarray(
                  j * W / J.data.BYTES_PER_ELEMENT,
                  (j + 1) * W / J.data.BYTES_PER_ELEMENT
                );
                n.texSubImage3D(t.TEXTURE_2D_ARRAY, 0, 0, 0, j, J.width, J.height, 1, de, Ee, ce);
              }
              M.clearLayerUpdates();
            } else
              n.texSubImage3D(t.TEXTURE_2D_ARRAY, 0, 0, 0, 0, J.width, J.height, J.depth, de, Ee, J.data);
        } else
          n.texImage3D(t.TEXTURE_2D_ARRAY, 0, be, J.width, J.height, J.depth, 0, de, Ee, J.data);
      else if (M.isData3DTexture)
        Le ? (Je && n.texStorage3D(t.TEXTURE_3D, ie, be, J.width, J.height, J.depth), D && n.texSubImage3D(t.TEXTURE_3D, 0, 0, 0, 0, J.width, J.height, J.depth, de, Ee, J.data)) : n.texImage3D(t.TEXTURE_3D, 0, be, J.width, J.height, J.depth, 0, de, Ee, J.data);
      else if (M.isFramebufferTexture) {
        if (Je)
          if (Le)
            n.texStorage2D(t.TEXTURE_2D, ie, be, J.width, J.height);
          else {
            let W = J.width, j = J.height;
            for (let ce = 0; ce < ie; ce++)
              n.texImage2D(t.TEXTURE_2D, ce, be, W, j, 0, de, Ee, null), W >>= 1, j >>= 1;
          }
      } else if (He.length > 0) {
        if (Le && Je) {
          const W = ye(He[0]);
          n.texStorage2D(t.TEXTURE_2D, ie, be, W.width, W.height);
        }
        for (let W = 0, j = He.length; W < j; W++)
          fe = He[W], Le ? D && n.texSubImage2D(t.TEXTURE_2D, W, 0, 0, de, Ee, fe) : n.texImage2D(t.TEXTURE_2D, W, be, de, Ee, fe);
        M.generateMipmaps = !1;
      } else if (Le) {
        if (Je) {
          const W = ye(J);
          n.texStorage2D(t.TEXTURE_2D, ie, be, W.width, W.height);
        }
        D && n.texSubImage2D(t.TEXTURE_2D, 0, 0, 0, de, Ee, J);
      } else
        n.texImage2D(t.TEXTURE_2D, 0, be, de, Ee, J);
      p(M) && m(Y), ve.__version = X.version, M.onUpdate && M.onUpdate(M);
    }
    b.__version = M.version;
  }
  function ee(b, M, B) {
    if (M.image.length !== 6) return;
    const Y = Ze(b, M), K = M.source;
    n.bindTexture(t.TEXTURE_CUBE_MAP, b.__webglTexture, t.TEXTURE0 + B);
    const X = i.get(K);
    if (K.version !== X.__version || Y === !0) {
      n.activeTexture(t.TEXTURE0 + B);
      const ve = Ge.getPrimaries(Ge.workingColorSpace), se = M.colorSpace === An ? null : Ge.getPrimaries(M.colorSpace), he = M.colorSpace === An || ve === se ? t.NONE : t.BROWSER_DEFAULT_WEBGL;
      t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL, M.flipY), t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL, M.premultiplyAlpha), t.pixelStorei(t.UNPACK_ALIGNMENT, M.unpackAlignment), t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL, he);
      const Ve = M.isCompressedTexture || M.image[0].isCompressedTexture, J = M.image[0] && M.image[0].isDataTexture, de = [];
      for (let j = 0; j < 6; j++)
        !Ve && !J ? de[j] = _(M.image[j], !0, r.maxCubemapSize) : de[j] = J ? M.image[j].image : M.image[j], de[j] = et(M, de[j]);
      const Ee = de[0], be = s.convert(M.format, M.colorSpace), fe = s.convert(M.type), He = E(M.internalFormat, be, fe, M.colorSpace), Le = M.isVideoTexture !== !0, Je = X.__version === void 0 || Y === !0, D = K.dataReady;
      let ie = P(M, Ee);
      Ne(t.TEXTURE_CUBE_MAP, M);
      let W;
      if (Ve) {
        Le && Je && n.texStorage2D(t.TEXTURE_CUBE_MAP, ie, He, Ee.width, Ee.height);
        for (let j = 0; j < 6; j++) {
          W = de[j].mipmaps;
          for (let ce = 0; ce < W.length; ce++) {
            const ae = W[ce];
            M.format !== $t ? be !== null ? Le ? D && n.compressedTexSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X + j, ce, 0, 0, ae.width, ae.height, be, ae.data) : n.compressedTexImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X + j, ce, He, ae.width, ae.height, 0, ae.data) : console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()") : Le ? D && n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X + j, ce, 0, 0, ae.width, ae.height, be, fe, ae.data) : n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X + j, ce, He, ae.width, ae.height, 0, be, fe, ae.data);
          }
        }
      } else {
        if (W = M.mipmaps, Le && Je) {
          W.length > 0 && ie++;
          const j = ye(de[0]);
          n.texStorage2D(t.TEXTURE_CUBE_MAP, ie, He, j.width, j.height);
        }
        for (let j = 0; j < 6; j++)
          if (J) {
            Le ? D && n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X + j, 0, 0, 0, de[j].width, de[j].height, be, fe, de[j].data) : n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X + j, 0, He, de[j].width, de[j].height, 0, be, fe, de[j].data);
            for (let ce = 0; ce < W.length; ce++) {
              const Ce = W[ce].image[j].image;
              Le ? D && n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X + j, ce + 1, 0, 0, Ce.width, Ce.height, be, fe, Ce.data) : n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X + j, ce + 1, He, Ce.width, Ce.height, 0, be, fe, Ce.data);
            }
          } else {
            Le ? D && n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X + j, 0, 0, 0, be, fe, de[j]) : n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X + j, 0, He, be, fe, de[j]);
            for (let ce = 0; ce < W.length; ce++) {
              const ae = W[ce];
              Le ? D && n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X + j, ce + 1, 0, 0, be, fe, ae.image[j]) : n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X + j, ce + 1, He, be, fe, ae.image[j]);
            }
          }
      }
      p(M) && m(t.TEXTURE_CUBE_MAP), X.__version = K.version, M.onUpdate && M.onUpdate(M);
    }
    b.__version = M.version;
  }
  function _e(b, M, B, Y, K, X) {
    const ve = s.convert(B.format, B.colorSpace), se = s.convert(B.type), he = E(B.internalFormat, ve, se, B.colorSpace), Ve = i.get(M), J = i.get(B);
    if (J.__renderTarget = M, !Ve.__hasExternalTextures) {
      const de = Math.max(1, M.width >> X), Ee = Math.max(1, M.height >> X);
      K === t.TEXTURE_3D || K === t.TEXTURE_2D_ARRAY ? n.texImage3D(K, X, he, de, Ee, M.depth, 0, ve, se, null) : n.texImage2D(K, X, he, de, Ee, 0, ve, se, null);
    }
    n.bindFramebuffer(t.FRAMEBUFFER, b), Be(M) ? o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER, Y, K, J.__webglTexture, 0, ze(M)) : (K === t.TEXTURE_2D || K >= t.TEXTURE_CUBE_MAP_POSITIVE_X && K <= t.TEXTURE_CUBE_MAP_NEGATIVE_Z) && t.framebufferTexture2D(t.FRAMEBUFFER, Y, K, J.__webglTexture, X), n.bindFramebuffer(t.FRAMEBUFFER, null);
  }
  function re(b, M, B) {
    if (t.bindRenderbuffer(t.RENDERBUFFER, b), M.depthBuffer) {
      const Y = M.depthTexture, K = Y && Y.isDepthTexture ? Y.type : null, X = x(M.stencilBuffer, K), ve = M.stencilBuffer ? t.DEPTH_STENCIL_ATTACHMENT : t.DEPTH_ATTACHMENT, se = ze(M);
      Be(M) ? o.renderbufferStorageMultisampleEXT(t.RENDERBUFFER, se, X, M.width, M.height) : B ? t.renderbufferStorageMultisample(t.RENDERBUFFER, se, X, M.width, M.height) : t.renderbufferStorage(t.RENDERBUFFER, X, M.width, M.height), t.framebufferRenderbuffer(t.FRAMEBUFFER, ve, t.RENDERBUFFER, b);
    } else {
      const Y = M.textures;
      for (let K = 0; K < Y.length; K++) {
        const X = Y[K], ve = s.convert(X.format, X.colorSpace), se = s.convert(X.type), he = E(X.internalFormat, ve, se, X.colorSpace), Ve = ze(M);
        B && Be(M) === !1 ? t.renderbufferStorageMultisample(t.RENDERBUFFER, Ve, he, M.width, M.height) : Be(M) ? o.renderbufferStorageMultisampleEXT(t.RENDERBUFFER, Ve, he, M.width, M.height) : t.renderbufferStorage(t.RENDERBUFFER, he, M.width, M.height);
      }
    }
    t.bindRenderbuffer(t.RENDERBUFFER, null);
  }
  function Te(b, M) {
    if (M && M.isWebGLCubeRenderTarget) throw new Error("Depth Texture with cube render targets is not supported");
    if (n.bindFramebuffer(t.FRAMEBUFFER, b), !(M.depthTexture && M.depthTexture.isDepthTexture))
      throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");
    const Y = i.get(M.depthTexture);
    Y.__renderTarget = M, (!Y.__webglTexture || M.depthTexture.image.width !== M.width || M.depthTexture.image.height !== M.height) && (M.depthTexture.image.width = M.width, M.depthTexture.image.height = M.height, M.depthTexture.needsUpdate = !0), q(M.depthTexture, 0);
    const K = Y.__webglTexture, X = ze(M);
    if (M.depthTexture.format === xi)
      Be(M) ? o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER, t.DEPTH_ATTACHMENT, t.TEXTURE_2D, K, 0, X) : t.framebufferTexture2D(t.FRAMEBUFFER, t.DEPTH_ATTACHMENT, t.TEXTURE_2D, K, 0);
    else if (M.depthTexture.format === bi)
      Be(M) ? o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER, t.DEPTH_STENCIL_ATTACHMENT, t.TEXTURE_2D, K, 0, X) : t.framebufferTexture2D(t.FRAMEBUFFER, t.DEPTH_STENCIL_ATTACHMENT, t.TEXTURE_2D, K, 0);
    else
      throw new Error("Unknown depthTexture format");
  }
  function Re(b) {
    const M = i.get(b), B = b.isWebGLCubeRenderTarget === !0;
    if (M.__boundDepthTexture !== b.depthTexture) {
      const Y = b.depthTexture;
      if (M.__depthDisposeCallback && M.__depthDisposeCallback(), Y) {
        const K = () => {
          delete M.__boundDepthTexture, delete M.__depthDisposeCallback, Y.removeEventListener("dispose", K);
        };
        Y.addEventListener("dispose", K), M.__depthDisposeCallback = K;
      }
      M.__boundDepthTexture = Y;
    }
    if (b.depthTexture && !M.__autoAllocateDepthBuffer) {
      if (B) throw new Error("target.depthTexture not supported in Cube render targets");
      Te(M.__webglFramebuffer, b);
    } else if (B) {
      M.__webglDepthbuffer = [];
      for (let Y = 0; Y < 6; Y++)
        if (n.bindFramebuffer(t.FRAMEBUFFER, M.__webglFramebuffer[Y]), M.__webglDepthbuffer[Y] === void 0)
          M.__webglDepthbuffer[Y] = t.createRenderbuffer(), re(M.__webglDepthbuffer[Y], b, !1);
        else {
          const K = b.stencilBuffer ? t.DEPTH_STENCIL_ATTACHMENT : t.DEPTH_ATTACHMENT, X = M.__webglDepthbuffer[Y];
          t.bindRenderbuffer(t.RENDERBUFFER, X), t.framebufferRenderbuffer(t.FRAMEBUFFER, K, t.RENDERBUFFER, X);
        }
    } else if (n.bindFramebuffer(t.FRAMEBUFFER, M.__webglFramebuffer), M.__webglDepthbuffer === void 0)
      M.__webglDepthbuffer = t.createRenderbuffer(), re(M.__webglDepthbuffer, b, !1);
    else {
      const Y = b.stencilBuffer ? t.DEPTH_STENCIL_ATTACHMENT : t.DEPTH_ATTACHMENT, K = M.__webglDepthbuffer;
      t.bindRenderbuffer(t.RENDERBUFFER, K), t.framebufferRenderbuffer(t.FRAMEBUFFER, Y, t.RENDERBUFFER, K);
    }
    n.bindFramebuffer(t.FRAMEBUFFER, null);
  }
  function Fe(b, M, B) {
    const Y = i.get(b);
    M !== void 0 && _e(Y.__webglFramebuffer, b, b.texture, t.COLOR_ATTACHMENT0, t.TEXTURE_2D, 0), B !== void 0 && Re(b);
  }
  function it(b) {
    const M = b.texture, B = i.get(b), Y = i.get(M);
    b.addEventListener("dispose", w);
    const K = b.textures, X = b.isWebGLCubeRenderTarget === !0, ve = K.length > 1;
    if (ve || (Y.__webglTexture === void 0 && (Y.__webglTexture = t.createTexture()), Y.__version = M.version, a.memory.textures++), X) {
      B.__webglFramebuffer = [];
      for (let se = 0; se < 6; se++)
        if (M.mipmaps && M.mipmaps.length > 0) {
          B.__webglFramebuffer[se] = [];
          for (let he = 0; he < M.mipmaps.length; he++)
            B.__webglFramebuffer[se][he] = t.createFramebuffer();
        } else
          B.__webglFramebuffer[se] = t.createFramebuffer();
    } else {
      if (M.mipmaps && M.mipmaps.length > 0) {
        B.__webglFramebuffer = [];
        for (let se = 0; se < M.mipmaps.length; se++)
          B.__webglFramebuffer[se] = t.createFramebuffer();
      } else
        B.__webglFramebuffer = t.createFramebuffer();
      if (ve)
        for (let se = 0, he = K.length; se < he; se++) {
          const Ve = i.get(K[se]);
          Ve.__webglTexture === void 0 && (Ve.__webglTexture = t.createTexture(), a.memory.textures++);
        }
      if (b.samples > 0 && Be(b) === !1) {
        B.__webglMultisampledFramebuffer = t.createFramebuffer(), B.__webglColorRenderbuffer = [], n.bindFramebuffer(t.FRAMEBUFFER, B.__webglMultisampledFramebuffer);
        for (let se = 0; se < K.length; se++) {
          const he = K[se];
          B.__webglColorRenderbuffer[se] = t.createRenderbuffer(), t.bindRenderbuffer(t.RENDERBUFFER, B.__webglColorRenderbuffer[se]);
          const Ve = s.convert(he.format, he.colorSpace), J = s.convert(he.type), de = E(he.internalFormat, Ve, J, he.colorSpace, b.isXRRenderTarget === !0), Ee = ze(b);
          t.renderbufferStorageMultisample(t.RENDERBUFFER, Ee, de, b.width, b.height), t.framebufferRenderbuffer(t.FRAMEBUFFER, t.COLOR_ATTACHMENT0 + se, t.RENDERBUFFER, B.__webglColorRenderbuffer[se]);
        }
        t.bindRenderbuffer(t.RENDERBUFFER, null), b.depthBuffer && (B.__webglDepthRenderbuffer = t.createRenderbuffer(), re(B.__webglDepthRenderbuffer, b, !0)), n.bindFramebuffer(t.FRAMEBUFFER, null);
      }
    }
    if (X) {
      n.bindTexture(t.TEXTURE_CUBE_MAP, Y.__webglTexture), Ne(t.TEXTURE_CUBE_MAP, M);
      for (let se = 0; se < 6; se++)
        if (M.mipmaps && M.mipmaps.length > 0)
          for (let he = 0; he < M.mipmaps.length; he++)
            _e(B.__webglFramebuffer[se][he], b, M, t.COLOR_ATTACHMENT0, t.TEXTURE_CUBE_MAP_POSITIVE_X + se, he);
        else
          _e(B.__webglFramebuffer[se], b, M, t.COLOR_ATTACHMENT0, t.TEXTURE_CUBE_MAP_POSITIVE_X + se, 0);
      p(M) && m(t.TEXTURE_CUBE_MAP), n.unbindTexture();
    } else if (ve) {
      for (let se = 0, he = K.length; se < he; se++) {
        const Ve = K[se], J = i.get(Ve);
        n.bindTexture(t.TEXTURE_2D, J.__webglTexture), Ne(t.TEXTURE_2D, Ve), _e(B.__webglFramebuffer, b, Ve, t.COLOR_ATTACHMENT0 + se, t.TEXTURE_2D, 0), p(Ve) && m(t.TEXTURE_2D);
      }
      n.unbindTexture();
    } else {
      let se = t.TEXTURE_2D;
      if ((b.isWebGL3DRenderTarget || b.isWebGLArrayRenderTarget) && (se = b.isWebGL3DRenderTarget ? t.TEXTURE_3D : t.TEXTURE_2D_ARRAY), n.bindTexture(se, Y.__webglTexture), Ne(se, M), M.mipmaps && M.mipmaps.length > 0)
        for (let he = 0; he < M.mipmaps.length; he++)
          _e(B.__webglFramebuffer[he], b, M, t.COLOR_ATTACHMENT0, se, he);
      else
        _e(B.__webglFramebuffer, b, M, t.COLOR_ATTACHMENT0, se, 0);
      p(M) && m(se), n.unbindTexture();
    }
    b.depthBuffer && Re(b);
  }
  function ke(b) {
    const M = b.textures;
    for (let B = 0, Y = M.length; B < Y; B++) {
      const K = M[B];
      if (p(K)) {
        const X = T(b), ve = i.get(K).__webglTexture;
        n.bindTexture(X, ve), m(X), n.unbindTexture();
      }
    }
  }
  const at = [], U = [];
  function Nt(b) {
    if (b.samples > 0) {
      if (Be(b) === !1) {
        const M = b.textures, B = b.width, Y = b.height;
        let K = t.COLOR_BUFFER_BIT;
        const X = b.stencilBuffer ? t.DEPTH_STENCIL_ATTACHMENT : t.DEPTH_ATTACHMENT, ve = i.get(b), se = M.length > 1;
        if (se)
          for (let he = 0; he < M.length; he++)
            n.bindFramebuffer(t.FRAMEBUFFER, ve.__webglMultisampledFramebuffer), t.framebufferRenderbuffer(t.FRAMEBUFFER, t.COLOR_ATTACHMENT0 + he, t.RENDERBUFFER, null), n.bindFramebuffer(t.FRAMEBUFFER, ve.__webglFramebuffer), t.framebufferTexture2D(t.DRAW_FRAMEBUFFER, t.COLOR_ATTACHMENT0 + he, t.TEXTURE_2D, null, 0);
        n.bindFramebuffer(t.READ_FRAMEBUFFER, ve.__webglMultisampledFramebuffer), n.bindFramebuffer(t.DRAW_FRAMEBUFFER, ve.__webglFramebuffer);
        for (let he = 0; he < M.length; he++) {
          if (b.resolveDepthBuffer && (b.depthBuffer && (K |= t.DEPTH_BUFFER_BIT), b.stencilBuffer && b.resolveStencilBuffer && (K |= t.STENCIL_BUFFER_BIT)), se) {
            t.framebufferRenderbuffer(t.READ_FRAMEBUFFER, t.COLOR_ATTACHMENT0, t.RENDERBUFFER, ve.__webglColorRenderbuffer[he]);
            const Ve = i.get(M[he]).__webglTexture;
            t.framebufferTexture2D(t.DRAW_FRAMEBUFFER, t.COLOR_ATTACHMENT0, t.TEXTURE_2D, Ve, 0);
          }
          t.blitFramebuffer(0, 0, B, Y, 0, 0, B, Y, K, t.NEAREST), c === !0 && (at.length = 0, U.length = 0, at.push(t.COLOR_ATTACHMENT0 + he), b.depthBuffer && b.resolveDepthBuffer === !1 && (at.push(X), U.push(X), t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER, U)), t.invalidateFramebuffer(t.READ_FRAMEBUFFER, at));
        }
        if (n.bindFramebuffer(t.READ_FRAMEBUFFER, null), n.bindFramebuffer(t.DRAW_FRAMEBUFFER, null), se)
          for (let he = 0; he < M.length; he++) {
            n.bindFramebuffer(t.FRAMEBUFFER, ve.__webglMultisampledFramebuffer), t.framebufferRenderbuffer(t.FRAMEBUFFER, t.COLOR_ATTACHMENT0 + he, t.RENDERBUFFER, ve.__webglColorRenderbuffer[he]);
            const Ve = i.get(M[he]).__webglTexture;
            n.bindFramebuffer(t.FRAMEBUFFER, ve.__webglFramebuffer), t.framebufferTexture2D(t.DRAW_FRAMEBUFFER, t.COLOR_ATTACHMENT0 + he, t.TEXTURE_2D, Ve, 0);
          }
        n.bindFramebuffer(t.DRAW_FRAMEBUFFER, ve.__webglMultisampledFramebuffer);
      } else if (b.depthBuffer && b.resolveDepthBuffer === !1 && c) {
        const M = b.stencilBuffer ? t.DEPTH_STENCIL_ATTACHMENT : t.DEPTH_ATTACHMENT;
        t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER, [M]);
      }
    }
  }
  function ze(b) {
    return Math.min(r.maxSamples, b.samples);
  }
  function Be(b) {
    const M = i.get(b);
    return b.samples > 0 && e.has("WEBGL_multisampled_render_to_texture") === !0 && M.__useRenderToTexture !== !1;
  }
  function Se(b) {
    const M = a.render.frame;
    h.get(b) !== M && (h.set(b, M), b.update());
  }
  function et(b, M) {
    const B = b.colorSpace, Y = b.format, K = b.type;
    return b.isCompressedTexture === !0 || b.isVideoTexture === !0 || B !== wi && B !== An && (Ge.getTransfer(B) === je ? (Y !== $t || K !== mn) && console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.") : console.error("THREE.WebGLTextures: Unsupported texture color space:", B)), M;
  }
  function ye(b) {
    return typeof HTMLImageElement < "u" && b instanceof HTMLImageElement ? (l.width = b.naturalWidth || b.width, l.height = b.naturalHeight || b.height) : typeof VideoFrame < "u" && b instanceof VideoFrame ? (l.width = b.displayWidth, l.height = b.displayHeight) : (l.width = b.width, l.height = b.height), l;
  }
  this.allocateTextureUnit = F, this.resetTextureUnits = z, this.setTexture2D = q, this.setTexture2DArray = G, this.setTexture3D = Z, this.setTextureCube = V, this.rebindTextures = Fe, this.setupRenderTarget = it, this.updateRenderTargetMipmap = ke, this.updateMultisampleRenderTarget = Nt, this.setupDepthRenderbuffer = Re, this.setupFrameBufferTexture = _e, this.useMultisampledRTT = Be;
}
function rg(t, e) {
  function n(i, r = An) {
    let s;
    const a = Ge.getTransfer(r);
    if (i === mn) return t.UNSIGNED_BYTE;
    if (i === ba) return t.UNSIGNED_SHORT_4_4_4_4;
    if (i === Aa) return t.UNSIGNED_SHORT_5_5_5_1;
    if (i === Nc) return t.UNSIGNED_INT_5_9_9_9_REV;
    if (i === Ic) return t.BYTE;
    if (i === Uc) return t.SHORT;
    if (i === Gi) return t.UNSIGNED_SHORT;
    if (i === Ta) return t.INT;
    if (i === Xn) return t.UNSIGNED_INT;
    if (i === en) return t.FLOAT;
    if (i === qi) return t.HALF_FLOAT;
    if (i === Fc) return t.ALPHA;
    if (i === Oc) return t.RGB;
    if (i === $t) return t.RGBA;
    if (i === zc) return t.LUMINANCE;
    if (i === Bc) return t.LUMINANCE_ALPHA;
    if (i === xi) return t.DEPTH_COMPONENT;
    if (i === bi) return t.DEPTH_STENCIL;
    if (i === wa) return t.RED;
    if (i === Ra) return t.RED_INTEGER;
    if (i === Hc) return t.RG;
    if (i === Ca) return t.RG_INTEGER;
    if (i === Pa) return t.RGBA_INTEGER;
    if (i === Tr || i === br || i === Ar || i === wr)
      if (a === je)
        if (s = e.get("WEBGL_compressed_texture_s3tc_srgb"), s !== null) {
          if (i === Tr) return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;
          if (i === br) return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;
          if (i === Ar) return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;
          if (i === wr) return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT;
        } else
          return null;
      else if (s = e.get("WEBGL_compressed_texture_s3tc"), s !== null) {
        if (i === Tr) return s.COMPRESSED_RGB_S3TC_DXT1_EXT;
        if (i === br) return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;
        if (i === Ar) return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;
        if (i === wr) return s.COMPRESSED_RGBA_S3TC_DXT5_EXT;
      } else
        return null;
    if (i === ks || i === Vs || i === Gs || i === Ws)
      if (s = e.get("WEBGL_compressed_texture_pvrtc"), s !== null) {
        if (i === ks) return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;
        if (i === Vs) return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;
        if (i === Gs) return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;
        if (i === Ws) return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG;
      } else
        return null;
    if (i === Xs || i === qs || i === $s)
      if (s = e.get("WEBGL_compressed_texture_etc"), s !== null) {
        if (i === Xs || i === qs) return a === je ? s.COMPRESSED_SRGB8_ETC2 : s.COMPRESSED_RGB8_ETC2;
        if (i === $s) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC : s.COMPRESSED_RGBA8_ETC2_EAC;
      } else
        return null;
    if (i === Ys || i === js || i === Ks || i === Zs || i === Js || i === Qs || i === ea || i === ta || i === na || i === ia || i === ra || i === sa || i === aa || i === oa)
      if (s = e.get("WEBGL_compressed_texture_astc"), s !== null) {
        if (i === Ys) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR : s.COMPRESSED_RGBA_ASTC_4x4_KHR;
        if (i === js) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR : s.COMPRESSED_RGBA_ASTC_5x4_KHR;
        if (i === Ks) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR : s.COMPRESSED_RGBA_ASTC_5x5_KHR;
        if (i === Zs) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR : s.COMPRESSED_RGBA_ASTC_6x5_KHR;
        if (i === Js) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR : s.COMPRESSED_RGBA_ASTC_6x6_KHR;
        if (i === Qs) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR : s.COMPRESSED_RGBA_ASTC_8x5_KHR;
        if (i === ea) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR : s.COMPRESSED_RGBA_ASTC_8x6_KHR;
        if (i === ta) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR : s.COMPRESSED_RGBA_ASTC_8x8_KHR;
        if (i === na) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR : s.COMPRESSED_RGBA_ASTC_10x5_KHR;
        if (i === ia) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR : s.COMPRESSED_RGBA_ASTC_10x6_KHR;
        if (i === ra) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR : s.COMPRESSED_RGBA_ASTC_10x8_KHR;
        if (i === sa) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR : s.COMPRESSED_RGBA_ASTC_10x10_KHR;
        if (i === aa) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR : s.COMPRESSED_RGBA_ASTC_12x10_KHR;
        if (i === oa) return a === je ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR : s.COMPRESSED_RGBA_ASTC_12x12_KHR;
      } else
        return null;
    if (i === Rr || i === ca || i === la)
      if (s = e.get("EXT_texture_compression_bptc"), s !== null) {
        if (i === Rr) return a === je ? s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : s.COMPRESSED_RGBA_BPTC_UNORM_EXT;
        if (i === ca) return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;
        if (i === la) return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT;
      } else
        return null;
    if (i === kc || i === ha || i === da || i === fa)
      if (s = e.get("EXT_texture_compression_rgtc"), s !== null) {
        if (i === Rr) return s.COMPRESSED_RED_RGTC1_EXT;
        if (i === ha) return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;
        if (i === da) return s.COMPRESSED_RED_GREEN_RGTC2_EXT;
        if (i === fa) return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT;
      } else
        return null;
    return i === Ti ? t.UNSIGNED_INT_24_8 : t[i] !== void 0 ? t[i] : null;
  }
  return { convert: n };
}
class sg extends Bt {
  constructor(e = []) {
    super(), this.isArrayCamera = !0, this.cameras = e;
  }
}
class gt extends pt {
  constructor() {
    super(), this.isGroup = !0, this.type = "Group";
  }
}
const ag = { type: "move" };
class Ts {
  constructor() {
    this._targetRay = null, this._grip = null, this._hand = null;
  }
  getHandSpace() {
    return this._hand === null && (this._hand = new gt(), this._hand.matrixAutoUpdate = !1, this._hand.visible = !1, this._hand.joints = {}, this._hand.inputState = { pinching: !1 }), this._hand;
  }
  getTargetRaySpace() {
    return this._targetRay === null && (this._targetRay = new gt(), this._targetRay.matrixAutoUpdate = !1, this._targetRay.visible = !1, this._targetRay.hasLinearVelocity = !1, this._targetRay.linearVelocity = new N(), this._targetRay.hasAngularVelocity = !1, this._targetRay.angularVelocity = new N()), this._targetRay;
  }
  getGripSpace() {
    return this._grip === null && (this._grip = new gt(), this._grip.matrixAutoUpdate = !1, this._grip.visible = !1, this._grip.hasLinearVelocity = !1, this._grip.linearVelocity = new N(), this._grip.hasAngularVelocity = !1, this._grip.angularVelocity = new N()), this._grip;
  }
  dispatchEvent(e) {
    return this._targetRay !== null && this._targetRay.dispatchEvent(e), this._grip !== null && this._grip.dispatchEvent(e), this._hand !== null && this._hand.dispatchEvent(e), this;
  }
  connect(e) {
    if (e && e.hand) {
      const n = this._hand;
      if (n)
        for (const i of e.hand.values())
          this._getHandJoint(n, i);
    }
    return this.dispatchEvent({ type: "connected", data: e }), this;
  }
  disconnect(e) {
    return this.dispatchEvent({ type: "disconnected", data: e }), this._targetRay !== null && (this._targetRay.visible = !1), this._grip !== null && (this._grip.visible = !1), this._hand !== null && (this._hand.visible = !1), this;
  }
  update(e, n, i) {
    let r = null, s = null, a = null;
    const o = this._targetRay, c = this._grip, l = this._hand;
    if (e && n.session.visibilityState !== "visible-blurred") {
      if (l && e.hand) {
        a = !0;
        for (const _ of e.hand.values()) {
          const p = n.getJointPose(_, i), m = this._getHandJoint(l, _);
          p !== null && (m.matrix.fromArray(p.transform.matrix), m.matrix.decompose(m.position, m.rotation, m.scale), m.matrixWorldNeedsUpdate = !0, m.jointRadius = p.radius), m.visible = p !== null;
        }
        const h = l.joints["index-finger-tip"], d = l.joints["thumb-tip"], f = h.position.distanceTo(d.position), u = 0.02, g = 5e-3;
        l.inputState.pinching && f > u + g ? (l.inputState.pinching = !1, this.dispatchEvent({
          type: "pinchend",
          handedness: e.handedness,
          target: this
        })) : !l.inputState.pinching && f <= u - g && (l.inputState.pinching = !0, this.dispatchEvent({
          type: "pinchstart",
          handedness: e.handedness,
          target: this
        }));
      } else
        c !== null && e.gripSpace && (s = n.getPose(e.gripSpace, i), s !== null && (c.matrix.fromArray(s.transform.matrix), c.matrix.decompose(c.position, c.rotation, c.scale), c.matrixWorldNeedsUpdate = !0, s.linearVelocity ? (c.hasLinearVelocity = !0, c.linearVelocity.copy(s.linearVelocity)) : c.hasLinearVelocity = !1, s.angularVelocity ? (c.hasAngularVelocity = !0, c.angularVelocity.copy(s.angularVelocity)) : c.hasAngularVelocity = !1));
      o !== null && (r = n.getPose(e.targetRaySpace, i), r === null && s !== null && (r = s), r !== null && (o.matrix.fromArray(r.transform.matrix), o.matrix.decompose(o.position, o.rotation, o.scale), o.matrixWorldNeedsUpdate = !0, r.linearVelocity ? (o.hasLinearVelocity = !0, o.linearVelocity.copy(r.linearVelocity)) : o.hasLinearVelocity = !1, r.angularVelocity ? (o.hasAngularVelocity = !0, o.angularVelocity.copy(r.angularVelocity)) : o.hasAngularVelocity = !1, this.dispatchEvent(ag)));
    }
    return o !== null && (o.visible = r !== null), c !== null && (c.visible = s !== null), l !== null && (l.visible = a !== null), this;
  }
  // private method
  _getHandJoint(e, n) {
    if (e.joints[n.jointName] === void 0) {
      const i = new gt();
      i.matrixAutoUpdate = !1, i.visible = !1, e.joints[n.jointName] = i, e.add(i);
    }
    return e.joints[n.jointName];
  }
}
const og = `
void main() {

	gl_Position = vec4( position, 1.0 );

}`, cg = `
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;
class lg {
  constructor() {
    this.texture = null, this.mesh = null, this.depthNear = 0, this.depthFar = 0;
  }
  init(e, n, i) {
    if (this.texture === null) {
      const r = new St(), s = e.properties.get(r);
      s.__webglTexture = n.texture, (n.depthNear != i.depthNear || n.depthFar != i.depthFar) && (this.depthNear = n.depthNear, this.depthFar = n.depthFar), this.texture = r;
    }
  }
  getMesh(e) {
    if (this.texture !== null && this.mesh === null) {
      const n = e.cameras[0].viewport, i = new nn({
        vertexShader: og,
        fragmentShader: cg,
        uniforms: {
          depthColor: { value: this.texture },
          depthWidth: { value: n.z },
          depthHeight: { value: n.w }
        }
      });
      this.mesh = new It(new Gr(20, 20), i);
    }
    return this.mesh;
  }
  reset() {
    this.texture = null, this.mesh = null;
  }
  getDepthTexture() {
    return this.texture;
  }
}
class hg extends $n {
  constructor(e, n) {
    super();
    const i = this;
    let r = null, s = 1, a = null, o = "local-floor", c = 1, l = null, h = null, d = null, f = null, u = null, g = null;
    const _ = new lg(), p = n.getContextAttributes();
    let m = null, T = null;
    const E = [], x = [], P = new we();
    let A = null;
    const w = new Bt();
    w.viewport = new st();
    const C = new Bt();
    C.viewport = new st();
    const S = [w, C], v = new sg();
    let R = null, z = null;
    this.cameraAutoUpdate = !0, this.enabled = !1, this.isPresenting = !1, this.getController = function($) {
      let ee = E[$];
      return ee === void 0 && (ee = new Ts(), E[$] = ee), ee.getTargetRaySpace();
    }, this.getControllerGrip = function($) {
      let ee = E[$];
      return ee === void 0 && (ee = new Ts(), E[$] = ee), ee.getGripSpace();
    }, this.getHand = function($) {
      let ee = E[$];
      return ee === void 0 && (ee = new Ts(), E[$] = ee), ee.getHandSpace();
    };
    function F($) {
      const ee = x.indexOf($.inputSource);
      if (ee === -1)
        return;
      const _e = E[ee];
      _e !== void 0 && (_e.update($.inputSource, $.frame, l || a), _e.dispatchEvent({ type: $.type, data: $.inputSource }));
    }
    function O() {
      r.removeEventListener("select", F), r.removeEventListener("selectstart", F), r.removeEventListener("selectend", F), r.removeEventListener("squeeze", F), r.removeEventListener("squeezestart", F), r.removeEventListener("squeezeend", F), r.removeEventListener("end", O), r.removeEventListener("inputsourceschange", q);
      for (let $ = 0; $ < E.length; $++) {
        const ee = x[$];
        ee !== null && (x[$] = null, E[$].disconnect(ee));
      }
      R = null, z = null, _.reset(), e.setRenderTarget(m), u = null, f = null, d = null, r = null, T = null, Ze.stop(), i.isPresenting = !1, e.setPixelRatio(A), e.setSize(P.width, P.height, !1), i.dispatchEvent({ type: "sessionend" });
    }
    this.setFramebufferScaleFactor = function($) {
      s = $, i.isPresenting === !0 && console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.");
    }, this.setReferenceSpaceType = function($) {
      o = $, i.isPresenting === !0 && console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.");
    }, this.getReferenceSpace = function() {
      return l || a;
    }, this.setReferenceSpace = function($) {
      l = $;
    }, this.getBaseLayer = function() {
      return f !== null ? f : u;
    }, this.getBinding = function() {
      return d;
    }, this.getFrame = function() {
      return g;
    }, this.getSession = function() {
      return r;
    }, this.setSession = async function($) {
      if (r = $, r !== null) {
        if (m = e.getRenderTarget(), r.addEventListener("select", F), r.addEventListener("selectstart", F), r.addEventListener("selectend", F), r.addEventListener("squeeze", F), r.addEventListener("squeezestart", F), r.addEventListener("squeezeend", F), r.addEventListener("end", O), r.addEventListener("inputsourceschange", q), p.xrCompatible !== !0 && await n.makeXRCompatible(), A = e.getPixelRatio(), e.getSize(P), r.renderState.layers === void 0) {
          const ee = {
            antialias: p.antialias,
            alpha: !0,
            depth: p.depth,
            stencil: p.stencil,
            framebufferScaleFactor: s
          };
          u = new XRWebGLLayer(r, n, ee), r.updateRenderState({ baseLayer: u }), e.setPixelRatio(1), e.setSize(u.framebufferWidth, u.framebufferHeight, !1), T = new qn(
            u.framebufferWidth,
            u.framebufferHeight,
            {
              format: $t,
              type: mn,
              colorSpace: e.outputColorSpace,
              stencilBuffer: p.stencil
            }
          );
        } else {
          let ee = null, _e = null, re = null;
          p.depth && (re = p.stencil ? n.DEPTH24_STENCIL8 : n.DEPTH_COMPONENT24, ee = p.stencil ? bi : xi, _e = p.stencil ? Ti : Xn);
          const Te = {
            colorFormat: n.RGBA8,
            depthFormat: re,
            scaleFactor: s
          };
          d = new XRWebGLBinding(r, n), f = d.createProjectionLayer(Te), r.updateRenderState({ layers: [f] }), e.setPixelRatio(1), e.setSize(f.textureWidth, f.textureHeight, !1), T = new qn(
            f.textureWidth,
            f.textureHeight,
            {
              format: $t,
              type: mn,
              depthTexture: new el(f.textureWidth, f.textureHeight, _e, void 0, void 0, void 0, void 0, void 0, void 0, ee),
              stencilBuffer: p.stencil,
              colorSpace: e.outputColorSpace,
              samples: p.antialias ? 4 : 0,
              resolveDepthBuffer: f.ignoreDepthValues === !1
            }
          );
        }
        T.isXRRenderTarget = !0, this.setFoveation(c), l = null, a = await r.requestReferenceSpace(o), Ze.setContext(r), Ze.start(), i.isPresenting = !0, i.dispatchEvent({ type: "sessionstart" });
      }
    }, this.getEnvironmentBlendMode = function() {
      if (r !== null)
        return r.environmentBlendMode;
    }, this.getDepthTexture = function() {
      return _.getDepthTexture();
    };
    function q($) {
      for (let ee = 0; ee < $.removed.length; ee++) {
        const _e = $.removed[ee], re = x.indexOf(_e);
        re >= 0 && (x[re] = null, E[re].disconnect(_e));
      }
      for (let ee = 0; ee < $.added.length; ee++) {
        const _e = $.added[ee];
        let re = x.indexOf(_e);
        if (re === -1) {
          for (let Re = 0; Re < E.length; Re++)
            if (Re >= x.length) {
              x.push(_e), re = Re;
              break;
            } else if (x[Re] === null) {
              x[Re] = _e, re = Re;
              break;
            }
          if (re === -1) break;
        }
        const Te = E[re];
        Te && Te.connect(_e);
      }
    }
    const G = new N(), Z = new N();
    function V($, ee, _e) {
      G.setFromMatrixPosition(ee.matrixWorld), Z.setFromMatrixPosition(_e.matrixWorld);
      const re = G.distanceTo(Z), Te = ee.projectionMatrix.elements, Re = _e.projectionMatrix.elements, Fe = Te[14] / (Te[10] - 1), it = Te[14] / (Te[10] + 1), ke = (Te[9] + 1) / Te[5], at = (Te[9] - 1) / Te[5], U = (Te[8] - 1) / Te[0], Nt = (Re[8] + 1) / Re[0], ze = Fe * U, Be = Fe * Nt, Se = re / (-U + Nt), et = Se * -U;
      if (ee.matrixWorld.decompose($.position, $.quaternion, $.scale), $.translateX(et), $.translateZ(Se), $.matrixWorld.compose($.position, $.quaternion, $.scale), $.matrixWorldInverse.copy($.matrixWorld).invert(), Te[10] === -1)
        $.projectionMatrix.copy(ee.projectionMatrix), $.projectionMatrixInverse.copy(ee.projectionMatrixInverse);
      else {
        const ye = Fe + Se, b = it + Se, M = ze - et, B = Be + (re - et), Y = ke * it / b * ye, K = at * it / b * ye;
        $.projectionMatrix.makePerspective(M, B, Y, K, ye, b), $.projectionMatrixInverse.copy($.projectionMatrix).invert();
      }
    }
    function ne($, ee) {
      ee === null ? $.matrixWorld.copy($.matrix) : $.matrixWorld.multiplyMatrices(ee.matrixWorld, $.matrix), $.matrixWorldInverse.copy($.matrixWorld).invert();
    }
    this.updateCamera = function($) {
      if (r === null) return;
      let ee = $.near, _e = $.far;
      _.texture !== null && (_.depthNear > 0 && (ee = _.depthNear), _.depthFar > 0 && (_e = _.depthFar)), v.near = C.near = w.near = ee, v.far = C.far = w.far = _e, (R !== v.near || z !== v.far) && (r.updateRenderState({
        depthNear: v.near,
        depthFar: v.far
      }), R = v.near, z = v.far), w.layers.mask = $.layers.mask | 2, C.layers.mask = $.layers.mask | 4, v.layers.mask = w.layers.mask | C.layers.mask;
      const re = $.parent, Te = v.cameras;
      ne(v, re);
      for (let Re = 0; Re < Te.length; Re++)
        ne(Te[Re], re);
      Te.length === 2 ? V(v, w, C) : v.projectionMatrix.copy(w.projectionMatrix), le($, v, re);
    };
    function le($, ee, _e) {
      _e === null ? $.matrix.copy(ee.matrixWorld) : ($.matrix.copy(_e.matrixWorld), $.matrix.invert(), $.matrix.multiply(ee.matrixWorld)), $.matrix.decompose($.position, $.quaternion, $.scale), $.updateMatrixWorld(!0), $.projectionMatrix.copy(ee.projectionMatrix), $.projectionMatrixInverse.copy(ee.projectionMatrixInverse), $.isPerspectiveCamera && ($.fov = ua * 2 * Math.atan(1 / $.projectionMatrix.elements[5]), $.zoom = 1);
    }
    this.getCamera = function() {
      return v;
    }, this.getFoveation = function() {
      if (!(f === null && u === null))
        return c;
    }, this.setFoveation = function($) {
      c = $, f !== null && (f.fixedFoveation = $), u !== null && u.fixedFoveation !== void 0 && (u.fixedFoveation = $);
    }, this.hasDepthSensing = function() {
      return _.texture !== null;
    }, this.getDepthSensingMesh = function() {
      return _.getMesh(v);
    };
    let Me = null;
    function Ne($, ee) {
      if (h = ee.getViewerPose(l || a), g = ee, h !== null) {
        const _e = h.views;
        u !== null && (e.setRenderTargetFramebuffer(T, u.framebuffer), e.setRenderTarget(T));
        let re = !1;
        _e.length !== v.cameras.length && (v.cameras.length = 0, re = !0);
        for (let Re = 0; Re < _e.length; Re++) {
          const Fe = _e[Re];
          let it = null;
          if (u !== null)
            it = u.getViewport(Fe);
          else {
            const at = d.getViewSubImage(f, Fe);
            it = at.viewport, Re === 0 && (e.setRenderTargetTextures(
              T,
              at.colorTexture,
              f.ignoreDepthValues ? void 0 : at.depthStencilTexture
            ), e.setRenderTarget(T));
          }
          let ke = S[Re];
          ke === void 0 && (ke = new Bt(), ke.layers.enable(Re), ke.viewport = new st(), S[Re] = ke), ke.matrix.fromArray(Fe.transform.matrix), ke.matrix.decompose(ke.position, ke.quaternion, ke.scale), ke.projectionMatrix.fromArray(Fe.projectionMatrix), ke.projectionMatrixInverse.copy(ke.projectionMatrix).invert(), ke.viewport.set(it.x, it.y, it.width, it.height), Re === 0 && (v.matrix.copy(ke.matrix), v.matrix.decompose(v.position, v.quaternion, v.scale)), re === !0 && v.cameras.push(ke);
        }
        const Te = r.enabledFeatures;
        if (Te && Te.includes("depth-sensing")) {
          const Re = d.getDepthInformation(_e[0]);
          Re && Re.isValid && Re.texture && _.init(e, Re, r.renderState);
        }
      }
      for (let _e = 0; _e < E.length; _e++) {
        const re = x[_e], Te = E[_e];
        re !== null && Te !== void 0 && Te.update(re, ee, l || a);
      }
      Me && Me($, ee), ee.detectedPlanes && i.dispatchEvent({ type: "planesdetected", data: ee }), g = null;
    }
    const Ze = new Jc();
    Ze.setAnimationLoop(Ne), this.setAnimationLoop = function($) {
      Me = $;
    }, this.dispose = function() {
    };
  }
}
const Bn = /* @__PURE__ */ new gn(), dg = /* @__PURE__ */ new Ye();
function fg(t, e) {
  function n(p, m) {
    p.matrixAutoUpdate === !0 && p.updateMatrix(), m.value.copy(p.matrix);
  }
  function i(p, m) {
    m.color.getRGB(p.fogColor.value, jc(t)), m.isFog ? (p.fogNear.value = m.near, p.fogFar.value = m.far) : m.isFogExp2 && (p.fogDensity.value = m.density);
  }
  function r(p, m, T, E, x) {
    m.isMeshBasicMaterial || m.isMeshLambertMaterial ? s(p, m) : m.isMeshToonMaterial ? (s(p, m), d(p, m)) : m.isMeshPhongMaterial ? (s(p, m), h(p, m)) : m.isMeshStandardMaterial ? (s(p, m), f(p, m), m.isMeshPhysicalMaterial && u(p, m, x)) : m.isMeshMatcapMaterial ? (s(p, m), g(p, m)) : m.isMeshDepthMaterial ? s(p, m) : m.isMeshDistanceMaterial ? (s(p, m), _(p, m)) : m.isMeshNormalMaterial ? s(p, m) : m.isLineBasicMaterial ? (a(p, m), m.isLineDashedMaterial && o(p, m)) : m.isPointsMaterial ? c(p, m, T, E) : m.isSpriteMaterial ? l(p, m) : m.isShadowMaterial ? (p.color.value.copy(m.color), p.opacity.value = m.opacity) : m.isShaderMaterial && (m.uniformsNeedUpdate = !1);
  }
  function s(p, m) {
    p.opacity.value = m.opacity, m.color && p.diffuse.value.copy(m.color), m.emissive && p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity), m.map && (p.map.value = m.map, n(m.map, p.mapTransform)), m.alphaMap && (p.alphaMap.value = m.alphaMap, n(m.alphaMap, p.alphaMapTransform)), m.bumpMap && (p.bumpMap.value = m.bumpMap, n(m.bumpMap, p.bumpMapTransform), p.bumpScale.value = m.bumpScale, m.side === Ct && (p.bumpScale.value *= -1)), m.normalMap && (p.normalMap.value = m.normalMap, n(m.normalMap, p.normalMapTransform), p.normalScale.value.copy(m.normalScale), m.side === Ct && p.normalScale.value.negate()), m.displacementMap && (p.displacementMap.value = m.displacementMap, n(m.displacementMap, p.displacementMapTransform), p.displacementScale.value = m.displacementScale, p.displacementBias.value = m.displacementBias), m.emissiveMap && (p.emissiveMap.value = m.emissiveMap, n(m.emissiveMap, p.emissiveMapTransform)), m.specularMap && (p.specularMap.value = m.specularMap, n(m.specularMap, p.specularMapTransform)), m.alphaTest > 0 && (p.alphaTest.value = m.alphaTest);
    const T = e.get(m), E = T.envMap, x = T.envMapRotation;
    E && (p.envMap.value = E, Bn.copy(x), Bn.x *= -1, Bn.y *= -1, Bn.z *= -1, E.isCubeTexture && E.isRenderTargetTexture === !1 && (Bn.y *= -1, Bn.z *= -1), p.envMapRotation.value.setFromMatrix4(dg.makeRotationFromEuler(Bn)), p.flipEnvMap.value = E.isCubeTexture && E.isRenderTargetTexture === !1 ? -1 : 1, p.reflectivity.value = m.reflectivity, p.ior.value = m.ior, p.refractionRatio.value = m.refractionRatio), m.lightMap && (p.lightMap.value = m.lightMap, p.lightMapIntensity.value = m.lightMapIntensity, n(m.lightMap, p.lightMapTransform)), m.aoMap && (p.aoMap.value = m.aoMap, p.aoMapIntensity.value = m.aoMapIntensity, n(m.aoMap, p.aoMapTransform));
  }
  function a(p, m) {
    p.diffuse.value.copy(m.color), p.opacity.value = m.opacity, m.map && (p.map.value = m.map, n(m.map, p.mapTransform));
  }
  function o(p, m) {
    p.dashSize.value = m.dashSize, p.totalSize.value = m.dashSize + m.gapSize, p.scale.value = m.scale;
  }
  function c(p, m, T, E) {
    p.diffuse.value.copy(m.color), p.opacity.value = m.opacity, p.size.value = m.size * T, p.scale.value = E * 0.5, m.map && (p.map.value = m.map, n(m.map, p.uvTransform)), m.alphaMap && (p.alphaMap.value = m.alphaMap, n(m.alphaMap, p.alphaMapTransform)), m.alphaTest > 0 && (p.alphaTest.value = m.alphaTest);
  }
  function l(p, m) {
    p.diffuse.value.copy(m.color), p.opacity.value = m.opacity, p.rotation.value = m.rotation, m.map && (p.map.value = m.map, n(m.map, p.mapTransform)), m.alphaMap && (p.alphaMap.value = m.alphaMap, n(m.alphaMap, p.alphaMapTransform)), m.alphaTest > 0 && (p.alphaTest.value = m.alphaTest);
  }
  function h(p, m) {
    p.specular.value.copy(m.specular), p.shininess.value = Math.max(m.shininess, 1e-4);
  }
  function d(p, m) {
    m.gradientMap && (p.gradientMap.value = m.gradientMap);
  }
  function f(p, m) {
    p.metalness.value = m.metalness, m.metalnessMap && (p.metalnessMap.value = m.metalnessMap, n(m.metalnessMap, p.metalnessMapTransform)), p.roughness.value = m.roughness, m.roughnessMap && (p.roughnessMap.value = m.roughnessMap, n(m.roughnessMap, p.roughnessMapTransform)), m.envMap && (p.envMapIntensity.value = m.envMapIntensity);
  }
  function u(p, m, T) {
    p.ior.value = m.ior, m.sheen > 0 && (p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen), p.sheenRoughness.value = m.sheenRoughness, m.sheenColorMap && (p.sheenColorMap.value = m.sheenColorMap, n(m.sheenColorMap, p.sheenColorMapTransform)), m.sheenRoughnessMap && (p.sheenRoughnessMap.value = m.sheenRoughnessMap, n(m.sheenRoughnessMap, p.sheenRoughnessMapTransform))), m.clearcoat > 0 && (p.clearcoat.value = m.clearcoat, p.clearcoatRoughness.value = m.clearcoatRoughness, m.clearcoatMap && (p.clearcoatMap.value = m.clearcoatMap, n(m.clearcoatMap, p.clearcoatMapTransform)), m.clearcoatRoughnessMap && (p.clearcoatRoughnessMap.value = m.clearcoatRoughnessMap, n(m.clearcoatRoughnessMap, p.clearcoatRoughnessMapTransform)), m.clearcoatNormalMap && (p.clearcoatNormalMap.value = m.clearcoatNormalMap, n(m.clearcoatNormalMap, p.clearcoatNormalMapTransform), p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale), m.side === Ct && p.clearcoatNormalScale.value.negate())), m.dispersion > 0 && (p.dispersion.value = m.dispersion), m.iridescence > 0 && (p.iridescence.value = m.iridescence, p.iridescenceIOR.value = m.iridescenceIOR, p.iridescenceThicknessMinimum.value = m.iridescenceThicknessRange[0], p.iridescenceThicknessMaximum.value = m.iridescenceThicknessRange[1], m.iridescenceMap && (p.iridescenceMap.value = m.iridescenceMap, n(m.iridescenceMap, p.iridescenceMapTransform)), m.iridescenceThicknessMap && (p.iridescenceThicknessMap.value = m.iridescenceThicknessMap, n(m.iridescenceThicknessMap, p.iridescenceThicknessMapTransform))), m.transmission > 0 && (p.transmission.value = m.transmission, p.transmissionSamplerMap.value = T.texture, p.transmissionSamplerSize.value.set(T.width, T.height), m.transmissionMap && (p.transmissionMap.value = m.transmissionMap, n(m.transmissionMap, p.transmissionMapTransform)), p.thickness.value = m.thickness, m.thicknessMap && (p.thicknessMap.value = m.thicknessMap, n(m.thicknessMap, p.thicknessMapTransform)), p.attenuationDistance.value = m.attenuationDistance, p.attenuationColor.value.copy(m.attenuationColor)), m.anisotropy > 0 && (p.anisotropyVector.value.set(m.anisotropy * Math.cos(m.anisotropyRotation), m.anisotropy * Math.sin(m.anisotropyRotation)), m.anisotropyMap && (p.anisotropyMap.value = m.anisotropyMap, n(m.anisotropyMap, p.anisotropyMapTransform))), p.specularIntensity.value = m.specularIntensity, p.specularColor.value.copy(m.specularColor), m.specularColorMap && (p.specularColorMap.value = m.specularColorMap, n(m.specularColorMap, p.specularColorMapTransform)), m.specularIntensityMap && (p.specularIntensityMap.value = m.specularIntensityMap, n(m.specularIntensityMap, p.specularIntensityMapTransform));
  }
  function g(p, m) {
    m.matcap && (p.matcap.value = m.matcap);
  }
  function _(p, m) {
    const T = e.get(m).light;
    p.referencePosition.value.setFromMatrixPosition(T.matrixWorld), p.nearDistance.value = T.shadow.camera.near, p.farDistance.value = T.shadow.camera.far;
  }
  return {
    refreshFogUniforms: i,
    refreshMaterialUniforms: r
  };
}
function ug(t, e, n, i) {
  let r = {}, s = {}, a = [];
  const o = t.getParameter(t.MAX_UNIFORM_BUFFER_BINDINGS);
  function c(T, E) {
    const x = E.program;
    i.uniformBlockBinding(T, x);
  }
  function l(T, E) {
    let x = r[T.id];
    x === void 0 && (g(T), x = h(T), r[T.id] = x, T.addEventListener("dispose", p));
    const P = E.program;
    i.updateUBOMapping(T, P);
    const A = e.render.frame;
    s[T.id] !== A && (f(T), s[T.id] = A);
  }
  function h(T) {
    const E = d();
    T.__bindingPointIndex = E;
    const x = t.createBuffer(), P = T.__size, A = T.usage;
    return t.bindBuffer(t.UNIFORM_BUFFER, x), t.bufferData(t.UNIFORM_BUFFER, P, A), t.bindBuffer(t.UNIFORM_BUFFER, null), t.bindBufferBase(t.UNIFORM_BUFFER, E, x), x;
  }
  function d() {
    for (let T = 0; T < o; T++)
      if (a.indexOf(T) === -1)
        return a.push(T), T;
    return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."), 0;
  }
  function f(T) {
    const E = r[T.id], x = T.uniforms, P = T.__cache;
    t.bindBuffer(t.UNIFORM_BUFFER, E);
    for (let A = 0, w = x.length; A < w; A++) {
      const C = Array.isArray(x[A]) ? x[A] : [x[A]];
      for (let S = 0, v = C.length; S < v; S++) {
        const R = C[S];
        if (u(R, A, S, P) === !0) {
          const z = R.__offset, F = Array.isArray(R.value) ? R.value : [R.value];
          let O = 0;
          for (let q = 0; q < F.length; q++) {
            const G = F[q], Z = _(G);
            typeof G == "number" || typeof G == "boolean" ? (R.__data[0] = G, t.bufferSubData(t.UNIFORM_BUFFER, z + O, R.__data)) : G.isMatrix3 ? (R.__data[0] = G.elements[0], R.__data[1] = G.elements[1], R.__data[2] = G.elements[2], R.__data[3] = 0, R.__data[4] = G.elements[3], R.__data[5] = G.elements[4], R.__data[6] = G.elements[5], R.__data[7] = 0, R.__data[8] = G.elements[6], R.__data[9] = G.elements[7], R.__data[10] = G.elements[8], R.__data[11] = 0) : (G.toArray(R.__data, O), O += Z.storage / Float32Array.BYTES_PER_ELEMENT);
          }
          t.bufferSubData(t.UNIFORM_BUFFER, z, R.__data);
        }
      }
    }
    t.bindBuffer(t.UNIFORM_BUFFER, null);
  }
  function u(T, E, x, P) {
    const A = T.value, w = E + "_" + x;
    if (P[w] === void 0)
      return typeof A == "number" || typeof A == "boolean" ? P[w] = A : P[w] = A.clone(), !0;
    {
      const C = P[w];
      if (typeof A == "number" || typeof A == "boolean") {
        if (C !== A)
          return P[w] = A, !0;
      } else if (C.equals(A) === !1)
        return C.copy(A), !0;
    }
    return !1;
  }
  function g(T) {
    const E = T.uniforms;
    let x = 0;
    const P = 16;
    for (let w = 0, C = E.length; w < C; w++) {
      const S = Array.isArray(E[w]) ? E[w] : [E[w]];
      for (let v = 0, R = S.length; v < R; v++) {
        const z = S[v], F = Array.isArray(z.value) ? z.value : [z.value];
        for (let O = 0, q = F.length; O < q; O++) {
          const G = F[O], Z = _(G), V = x % P, ne = V % Z.boundary, le = V + ne;
          x += ne, le !== 0 && P - le < Z.storage && (x += P - le), z.__data = new Float32Array(Z.storage / Float32Array.BYTES_PER_ELEMENT), z.__offset = x, x += Z.storage;
        }
      }
    }
    const A = x % P;
    return A > 0 && (x += P - A), T.__size = x, T.__cache = {}, this;
  }
  function _(T) {
    const E = {
      boundary: 0,
      // bytes
      storage: 0
      // bytes
    };
    return typeof T == "number" || typeof T == "boolean" ? (E.boundary = 4, E.storage = 4) : T.isVector2 ? (E.boundary = 8, E.storage = 8) : T.isVector3 || T.isColor ? (E.boundary = 16, E.storage = 12) : T.isVector4 ? (E.boundary = 16, E.storage = 16) : T.isMatrix3 ? (E.boundary = 48, E.storage = 48) : T.isMatrix4 ? (E.boundary = 64, E.storage = 64) : T.isTexture ? console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.") : console.warn("THREE.WebGLRenderer: Unsupported uniform value type.", T), E;
  }
  function p(T) {
    const E = T.target;
    E.removeEventListener("dispose", p);
    const x = a.indexOf(E.__bindingPointIndex);
    a.splice(x, 1), t.deleteBuffer(r[E.id]), delete r[E.id], delete s[E.id];
  }
  function m() {
    for (const T in r)
      t.deleteBuffer(r[T]);
    a = [], r = {}, s = {};
  }
  return {
    bind: c,
    update: l,
    dispose: m
  };
}
class pg {
  constructor(e = {}) {
    const {
      canvas: n = ef(),
      context: i = null,
      depth: r = !0,
      stencil: s = !1,
      alpha: a = !1,
      antialias: o = !1,
      premultipliedAlpha: c = !0,
      preserveDrawingBuffer: l = !1,
      powerPreference: h = "default",
      failIfMajorPerformanceCaveat: d = !1,
      reverseDepthBuffer: f = !1
    } = e;
    this.isWebGLRenderer = !0;
    let u;
    if (i !== null) {
      if (typeof WebGLRenderingContext < "u" && i instanceof WebGLRenderingContext)
        throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");
      u = i.getContextAttributes().alpha;
    } else
      u = a;
    const g = new Uint32Array(4), _ = new Int32Array(4);
    let p = null, m = null;
    const T = [], E = [];
    this.domElement = n, this.debug = {
      /**
       * Enables error checking and reporting when shader programs are being compiled
       * @type {boolean}
       */
      checkShaderErrors: !0,
      /**
       * Callback for custom error reporting.
       * @type {?Function}
       */
      onShaderError: null
    }, this.autoClear = !0, this.autoClearColor = !0, this.autoClearDepth = !0, this.autoClearStencil = !0, this.sortObjects = !0, this.clippingPlanes = [], this.localClippingEnabled = !1, this._outputColorSpace = zt, this.toneMapping = Cn, this.toneMappingExposure = 1;
    const x = this;
    let P = !1, A = 0, w = 0, C = null, S = -1, v = null;
    const R = new st(), z = new st();
    let F = null;
    const O = new Oe(0);
    let q = 0, G = n.width, Z = n.height, V = 1, ne = null, le = null;
    const Me = new st(0, 0, G, Z), Ne = new st(0, 0, G, Z);
    let Ze = !1;
    const $ = new La();
    let ee = !1, _e = !1;
    const re = new Ye(), Te = new Ye(), Re = new N(), Fe = new st(), it = { background: null, fog: null, environment: null, overrideMaterial: null, isScene: !0 };
    let ke = !1;
    function at() {
      return C === null ? V : 1;
    }
    let U = i;
    function Nt(y, L) {
      return n.getContext(y, L);
    }
    try {
      const y = {
        alpha: !0,
        depth: r,
        stencil: s,
        antialias: o,
        premultipliedAlpha: c,
        preserveDrawingBuffer: l,
        powerPreference: h,
        failIfMajorPerformanceCaveat: d
      };
      if ("setAttribute" in n && n.setAttribute("data-engine", `three.js r${Ea}`), n.addEventListener("webglcontextlost", j, !1), n.addEventListener("webglcontextrestored", ce, !1), n.addEventListener("webglcontextcreationerror", ae, !1), U === null) {
        const L = "webgl2";
        if (U = Nt(L, y), U === null)
          throw Nt(L) ? new Error("Error creating WebGL context with your selected attributes.") : new Error("Error creating WebGL context.");
      }
    } catch (y) {
      throw console.error("THREE.WebGLRenderer: " + y.message), y;
    }
    let ze, Be, Se, et, ye, b, M, B, Y, K, X, ve, se, he, Ve, J, de, Ee, be, fe, He, Le, Je, D;
    function ie() {
      ze = new xm(U), ze.init(), Le = new rg(U, ze), Be = new um(U, ze, e, Le), Se = new tg(U, ze), Be.reverseDepthBuffer && f && Se.buffers.depth.setReversed(!0), et = new Sm(U), ye = new H0(), b = new ig(U, ze, Se, ye, Be, Le, et), M = new mm(x), B = new vm(x), Y = new Cf(U), Je = new dm(U, Y), K = new Mm(U, Y, et, Je), X = new Tm(U, K, Y, et), be = new Em(U, Be, b), J = new pm(ye), ve = new B0(x, M, B, ze, Be, Je, J), se = new fg(x, ye), he = new V0(), Ve = new Y0(ze), Ee = new hm(x, M, B, Se, X, u, c), de = new Q0(x, X, Be), D = new ug(U, et, Be, Se), fe = new fm(U, ze, et), He = new ym(U, ze, et), et.programs = ve.programs, x.capabilities = Be, x.extensions = ze, x.properties = ye, x.renderLists = he, x.shadowMap = de, x.state = Se, x.info = et;
    }
    ie();
    const W = new hg(x, U);
    this.xr = W, this.getContext = function() {
      return U;
    }, this.getContextAttributes = function() {
      return U.getContextAttributes();
    }, this.forceContextLoss = function() {
      const y = ze.get("WEBGL_lose_context");
      y && y.loseContext();
    }, this.forceContextRestore = function() {
      const y = ze.get("WEBGL_lose_context");
      y && y.restoreContext();
    }, this.getPixelRatio = function() {
      return V;
    }, this.setPixelRatio = function(y) {
      y !== void 0 && (V = y, this.setSize(G, Z, !1));
    }, this.getSize = function(y) {
      return y.set(G, Z);
    }, this.setSize = function(y, L, H = !0) {
      if (W.isPresenting) {
        console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");
        return;
      }
      G = y, Z = L, n.width = Math.floor(y * V), n.height = Math.floor(L * V), H === !0 && (n.style.width = y + "px", n.style.height = L + "px"), this.setViewport(0, 0, y, L);
    }, this.getDrawingBufferSize = function(y) {
      return y.set(G * V, Z * V).floor();
    }, this.setDrawingBufferSize = function(y, L, H) {
      G = y, Z = L, V = H, n.width = Math.floor(y * H), n.height = Math.floor(L * H), this.setViewport(0, 0, y, L);
    }, this.getCurrentViewport = function(y) {
      return y.copy(R);
    }, this.getViewport = function(y) {
      return y.copy(Me);
    }, this.setViewport = function(y, L, H, k) {
      y.isVector4 ? Me.set(y.x, y.y, y.z, y.w) : Me.set(y, L, H, k), Se.viewport(R.copy(Me).multiplyScalar(V).round());
    }, this.getScissor = function(y) {
      return y.copy(Ne);
    }, this.setScissor = function(y, L, H, k) {
      y.isVector4 ? Ne.set(y.x, y.y, y.z, y.w) : Ne.set(y, L, H, k), Se.scissor(z.copy(Ne).multiplyScalar(V).round());
    }, this.getScissorTest = function() {
      return Ze;
    }, this.setScissorTest = function(y) {
      Se.setScissorTest(Ze = y);
    }, this.setOpaqueSort = function(y) {
      ne = y;
    }, this.setTransparentSort = function(y) {
      le = y;
    }, this.getClearColor = function(y) {
      return y.copy(Ee.getClearColor());
    }, this.setClearColor = function() {
      Ee.setClearColor.apply(Ee, arguments);
    }, this.getClearAlpha = function() {
      return Ee.getClearAlpha();
    }, this.setClearAlpha = function() {
      Ee.setClearAlpha.apply(Ee, arguments);
    }, this.clear = function(y = !0, L = !0, H = !0) {
      let k = 0;
      if (y) {
        let I = !1;
        if (C !== null) {
          const Q = C.texture.format;
          I = Q === Pa || Q === Ca || Q === Ra;
        }
        if (I) {
          const Q = C.texture.type, oe = Q === mn || Q === Xn || Q === Gi || Q === Ti || Q === ba || Q === Aa, pe = Ee.getClearColor(), me = Ee.getClearAlpha(), Ae = pe.r, Pe = pe.g, ge = pe.b;
          oe ? (g[0] = Ae, g[1] = Pe, g[2] = ge, g[3] = me, U.clearBufferuiv(U.COLOR, 0, g)) : (_[0] = Ae, _[1] = Pe, _[2] = ge, _[3] = me, U.clearBufferiv(U.COLOR, 0, _));
        } else
          k |= U.COLOR_BUFFER_BIT;
      }
      L && (k |= U.DEPTH_BUFFER_BIT), H && (k |= U.STENCIL_BUFFER_BIT, this.state.buffers.stencil.setMask(4294967295)), U.clear(k);
    }, this.clearColor = function() {
      this.clear(!0, !1, !1);
    }, this.clearDepth = function() {
      this.clear(!1, !0, !1);
    }, this.clearStencil = function() {
      this.clear(!1, !1, !0);
    }, this.dispose = function() {
      n.removeEventListener("webglcontextlost", j, !1), n.removeEventListener("webglcontextrestored", ce, !1), n.removeEventListener("webglcontextcreationerror", ae, !1), he.dispose(), Ve.dispose(), ye.dispose(), M.dispose(), B.dispose(), X.dispose(), Je.dispose(), D.dispose(), ve.dispose(), W.dispose(), W.removeEventListener("sessionstart", Ya), W.removeEventListener("sessionend", ja), In.stop();
    };
    function j(y) {
      y.preventDefault(), console.log("THREE.WebGLRenderer: Context Lost."), P = !0;
    }
    function ce() {
      console.log("THREE.WebGLRenderer: Context Restored."), P = !1;
      const y = et.autoReset, L = de.enabled, H = de.autoUpdate, k = de.needsUpdate, I = de.type;
      ie(), et.autoReset = y, de.enabled = L, de.autoUpdate = H, de.needsUpdate = k, de.type = I;
    }
    function ae(y) {
      console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ", y.statusMessage);
    }
    function Ce(y) {
      const L = y.target;
      L.removeEventListener("dispose", Ce), rt(L);
    }
    function rt(y) {
      xt(y), ye.remove(y);
    }
    function xt(y) {
      const L = ye.get(y).programs;
      L !== void 0 && (L.forEach(function(H) {
        ve.releaseProgram(H);
      }), y.isShaderMaterial && ve.releaseShaderCache(y));
    }
    this.renderBufferDirect = function(y, L, H, k, I, Q) {
      L === null && (L = it);
      const oe = I.isMesh && I.matrixWorld.determinant() < 0, pe = Dh(y, L, H, k, I);
      Se.setMaterial(k, oe);
      let me = H.index, Ae = 1;
      if (k.wireframe === !0) {
        if (me = K.getWireframeAttribute(H), me === void 0) return;
        Ae = 2;
      }
      const Pe = H.drawRange, ge = H.attributes.position;
      let We = Pe.start * Ae, Qe = (Pe.start + Pe.count) * Ae;
      Q !== null && (We = Math.max(We, Q.start * Ae), Qe = Math.min(Qe, (Q.start + Q.count) * Ae)), me !== null ? (We = Math.max(We, 0), Qe = Math.min(Qe, me.count)) : ge != null && (We = Math.max(We, 0), Qe = Math.min(Qe, ge.count));
      const tt = Qe - We;
      if (tt < 0 || tt === 1 / 0) return;
      Je.setup(I, k, pe, H, me);
      let At, Xe = fe;
      if (me !== null && (At = Y.get(me), Xe = He, Xe.setIndex(At)), I.isMesh)
        k.wireframe === !0 ? (Se.setLineWidth(k.wireframeLinewidth * at()), Xe.setMode(U.LINES)) : Xe.setMode(U.TRIANGLES);
      else if (I.isLine) {
        let xe = k.linewidth;
        xe === void 0 && (xe = 1), Se.setLineWidth(xe * at()), I.isLineSegments ? Xe.setMode(U.LINES) : I.isLineLoop ? Xe.setMode(U.LINE_LOOP) : Xe.setMode(U.LINE_STRIP);
      } else I.isPoints ? Xe.setMode(U.POINTS) : I.isSprite && Xe.setMode(U.TRIANGLES);
      if (I.isBatchedMesh)
        if (I._multiDrawInstances !== null)
          Xe.renderMultiDrawInstances(I._multiDrawStarts, I._multiDrawCounts, I._multiDrawCount, I._multiDrawInstances);
        else if (ze.get("WEBGL_multi_draw"))
          Xe.renderMultiDraw(I._multiDrawStarts, I._multiDrawCounts, I._multiDrawCount);
        else {
          const xe = I._multiDrawStarts, an = I._multiDrawCounts, qe = I._multiDrawCount, kt = me ? Y.get(me).bytesPerElement : 1, Kn = ye.get(k).currentProgram.getUniforms();
          for (let Pt = 0; Pt < qe; Pt++)
            Kn.setValue(U, "_gl_DrawID", Pt), Xe.render(xe[Pt] / kt, an[Pt]);
        }
      else if (I.isInstancedMesh)
        Xe.renderInstances(We, tt, I.count);
      else if (H.isInstancedBufferGeometry) {
        const xe = H._maxInstanceCount !== void 0 ? H._maxInstanceCount : 1 / 0, an = Math.min(H.instanceCount, xe);
        Xe.renderInstances(We, tt, an);
      } else
        Xe.render(We, tt);
    };
    function $e(y, L, H) {
      y.transparent === !0 && y.side === Jt && y.forceSinglePass === !1 ? (y.side = Ct, y.needsUpdate = !0, Ki(y, L, H), y.side = Pn, y.needsUpdate = !0, Ki(y, L, H), y.side = Jt) : Ki(y, L, H);
    }
    this.compile = function(y, L, H = null) {
      H === null && (H = y), m = Ve.get(H), m.init(L), E.push(m), H.traverseVisible(function(I) {
        I.isLight && I.layers.test(L.layers) && (m.pushLight(I), I.castShadow && m.pushShadow(I));
      }), y !== H && y.traverseVisible(function(I) {
        I.isLight && I.layers.test(L.layers) && (m.pushLight(I), I.castShadow && m.pushShadow(I));
      }), m.setupLights();
      const k = /* @__PURE__ */ new Set();
      return y.traverse(function(I) {
        if (!(I.isMesh || I.isPoints || I.isLine || I.isSprite))
          return;
        const Q = I.material;
        if (Q)
          if (Array.isArray(Q))
            for (let oe = 0; oe < Q.length; oe++) {
              const pe = Q[oe];
              $e(pe, H, I), k.add(pe);
            }
          else
            $e(Q, H, I), k.add(Q);
      }), E.pop(), m = null, k;
    }, this.compileAsync = function(y, L, H = null) {
      const k = this.compile(y, L, H);
      return new Promise((I) => {
        function Q() {
          if (k.forEach(function(oe) {
            ye.get(oe).currentProgram.isReady() && k.delete(oe);
          }), k.size === 0) {
            I(y);
            return;
          }
          setTimeout(Q, 10);
        }
        ze.get("KHR_parallel_shader_compile") !== null ? Q() : setTimeout(Q, 10);
      });
    };
    let Ht = null;
    function sn(y) {
      Ht && Ht(y);
    }
    function Ya() {
      In.stop();
    }
    function ja() {
      In.start();
    }
    const In = new Jc();
    In.setAnimationLoop(sn), typeof self < "u" && In.setContext(self), this.setAnimationLoop = function(y) {
      Ht = y, W.setAnimationLoop(y), y === null ? In.stop() : In.start();
    }, W.addEventListener("sessionstart", Ya), W.addEventListener("sessionend", ja), this.render = function(y, L) {
      if (L !== void 0 && L.isCamera !== !0) {
        console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");
        return;
      }
      if (P === !0) return;
      if (y.matrixWorldAutoUpdate === !0 && y.updateMatrixWorld(), L.parent === null && L.matrixWorldAutoUpdate === !0 && L.updateMatrixWorld(), W.enabled === !0 && W.isPresenting === !0 && (W.cameraAutoUpdate === !0 && W.updateCamera(L), L = W.getCamera()), y.isScene === !0 && y.onBeforeRender(x, y, L, C), m = Ve.get(y, E.length), m.init(L), E.push(m), Te.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse), $.setFromProjectionMatrix(Te), _e = this.localClippingEnabled, ee = J.init(this.clippingPlanes, _e), p = he.get(y, T.length), p.init(), T.push(p), W.enabled === !0 && W.isPresenting === !0) {
        const Q = x.xr.getDepthSensingMesh();
        Q !== null && Yr(Q, L, -1 / 0, x.sortObjects);
      }
      Yr(y, L, 0, x.sortObjects), p.finish(), x.sortObjects === !0 && p.sort(ne, le), ke = W.enabled === !1 || W.isPresenting === !1 || W.hasDepthSensing() === !1, ke && Ee.addToRenderList(p, y), this.info.render.frame++, ee === !0 && J.beginShadows();
      const H = m.state.shadowsArray;
      de.render(H, y, L), ee === !0 && J.endShadows(), this.info.autoReset === !0 && this.info.reset();
      const k = p.opaque, I = p.transmissive;
      if (m.setupLights(), L.isArrayCamera) {
        const Q = L.cameras;
        if (I.length > 0)
          for (let oe = 0, pe = Q.length; oe < pe; oe++) {
            const me = Q[oe];
            Za(k, I, y, me);
          }
        ke && Ee.render(y);
        for (let oe = 0, pe = Q.length; oe < pe; oe++) {
          const me = Q[oe];
          Ka(p, y, me, me.viewport);
        }
      } else
        I.length > 0 && Za(k, I, y, L), ke && Ee.render(y), Ka(p, y, L);
      C !== null && (b.updateMultisampleRenderTarget(C), b.updateRenderTargetMipmap(C)), y.isScene === !0 && y.onAfterRender(x, y, L), Je.resetDefaultState(), S = -1, v = null, E.pop(), E.length > 0 ? (m = E[E.length - 1], ee === !0 && J.setGlobalState(x.clippingPlanes, m.state.camera)) : m = null, T.pop(), T.length > 0 ? p = T[T.length - 1] : p = null;
    };
    function Yr(y, L, H, k) {
      if (y.visible === !1) return;
      if (y.layers.test(L.layers)) {
        if (y.isGroup)
          H = y.renderOrder;
        else if (y.isLOD)
          y.autoUpdate === !0 && y.update(L);
        else if (y.isLight)
          m.pushLight(y), y.castShadow && m.pushShadow(y);
        else if (y.isSprite) {
          if (!y.frustumCulled || $.intersectsSprite(y)) {
            k && Fe.setFromMatrixPosition(y.matrixWorld).applyMatrix4(Te);
            const oe = X.update(y), pe = y.material;
            pe.visible && p.push(y, oe, pe, H, Fe.z, null);
          }
        } else if ((y.isMesh || y.isLine || y.isPoints) && (!y.frustumCulled || $.intersectsObject(y))) {
          const oe = X.update(y), pe = y.material;
          if (k && (y.boundingSphere !== void 0 ? (y.boundingSphere === null && y.computeBoundingSphere(), Fe.copy(y.boundingSphere.center)) : (oe.boundingSphere === null && oe.computeBoundingSphere(), Fe.copy(oe.boundingSphere.center)), Fe.applyMatrix4(y.matrixWorld).applyMatrix4(Te)), Array.isArray(pe)) {
            const me = oe.groups;
            for (let Ae = 0, Pe = me.length; Ae < Pe; Ae++) {
              const ge = me[Ae], We = pe[ge.materialIndex];
              We && We.visible && p.push(y, oe, We, H, Fe.z, ge);
            }
          } else pe.visible && p.push(y, oe, pe, H, Fe.z, null);
        }
      }
      const Q = y.children;
      for (let oe = 0, pe = Q.length; oe < pe; oe++)
        Yr(Q[oe], L, H, k);
    }
    function Ka(y, L, H, k) {
      const I = y.opaque, Q = y.transmissive, oe = y.transparent;
      m.setupLightsView(H), ee === !0 && J.setGlobalState(x.clippingPlanes, H), k && Se.viewport(R.copy(k)), I.length > 0 && ji(I, L, H), Q.length > 0 && ji(Q, L, H), oe.length > 0 && ji(oe, L, H), Se.buffers.depth.setTest(!0), Se.buffers.depth.setMask(!0), Se.buffers.color.setMask(!0), Se.setPolygonOffset(!1);
    }
    function Za(y, L, H, k) {
      if ((H.isScene === !0 ? H.overrideMaterial : null) !== null)
        return;
      m.state.transmissionRenderTarget[k.id] === void 0 && (m.state.transmissionRenderTarget[k.id] = new qn(1, 1, {
        generateMipmaps: !0,
        type: ze.has("EXT_color_buffer_half_float") || ze.has("EXT_color_buffer_float") ? qi : mn,
        minFilter: Wn,
        samples: 4,
        stencilBuffer: s,
        resolveDepthBuffer: !1,
        resolveStencilBuffer: !1,
        colorSpace: Ge.workingColorSpace
      }));
      const Q = m.state.transmissionRenderTarget[k.id], oe = k.viewport || R;
      Q.setSize(oe.z, oe.w);
      const pe = x.getRenderTarget();
      x.setRenderTarget(Q), x.getClearColor(O), q = x.getClearAlpha(), q < 1 && x.setClearColor(16777215, 0.5), x.clear(), ke && Ee.render(H);
      const me = x.toneMapping;
      x.toneMapping = Cn;
      const Ae = k.viewport;
      if (k.viewport !== void 0 && (k.viewport = void 0), m.setupLightsView(k), ee === !0 && J.setGlobalState(x.clippingPlanes, k), ji(y, H, k), b.updateMultisampleRenderTarget(Q), b.updateRenderTargetMipmap(Q), ze.has("WEBGL_multisampled_render_to_texture") === !1) {
        let Pe = !1;
        for (let ge = 0, We = L.length; ge < We; ge++) {
          const Qe = L[ge], tt = Qe.object, At = Qe.geometry, Xe = Qe.material, xe = Qe.group;
          if (Xe.side === Jt && tt.layers.test(k.layers)) {
            const an = Xe.side;
            Xe.side = Ct, Xe.needsUpdate = !0, Ja(tt, H, k, At, Xe, xe), Xe.side = an, Xe.needsUpdate = !0, Pe = !0;
          }
        }
        Pe === !0 && (b.updateMultisampleRenderTarget(Q), b.updateRenderTargetMipmap(Q));
      }
      x.setRenderTarget(pe), x.setClearColor(O, q), Ae !== void 0 && (k.viewport = Ae), x.toneMapping = me;
    }
    function ji(y, L, H) {
      const k = L.isScene === !0 ? L.overrideMaterial : null;
      for (let I = 0, Q = y.length; I < Q; I++) {
        const oe = y[I], pe = oe.object, me = oe.geometry, Ae = k === null ? oe.material : k, Pe = oe.group;
        pe.layers.test(H.layers) && Ja(pe, L, H, me, Ae, Pe);
      }
    }
    function Ja(y, L, H, k, I, Q) {
      y.onBeforeRender(x, L, H, k, I, Q), y.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse, y.matrixWorld), y.normalMatrix.getNormalMatrix(y.modelViewMatrix), I.onBeforeRender(x, L, H, k, y, Q), I.transparent === !0 && I.side === Jt && I.forceSinglePass === !1 ? (I.side = Ct, I.needsUpdate = !0, x.renderBufferDirect(H, L, k, I, y, Q), I.side = Pn, I.needsUpdate = !0, x.renderBufferDirect(H, L, k, I, y, Q), I.side = Jt) : x.renderBufferDirect(H, L, k, I, y, Q), y.onAfterRender(x, L, H, k, I, Q);
    }
    function Ki(y, L, H) {
      L.isScene !== !0 && (L = it);
      const k = ye.get(y), I = m.state.lights, Q = m.state.shadowsArray, oe = I.state.version, pe = ve.getParameters(y, I.state, Q, L, H), me = ve.getProgramCacheKey(pe);
      let Ae = k.programs;
      k.environment = y.isMeshStandardMaterial ? L.environment : null, k.fog = L.fog, k.envMap = (y.isMeshStandardMaterial ? B : M).get(y.envMap || k.environment), k.envMapRotation = k.environment !== null && y.envMap === null ? L.environmentRotation : y.envMapRotation, Ae === void 0 && (y.addEventListener("dispose", Ce), Ae = /* @__PURE__ */ new Map(), k.programs = Ae);
      let Pe = Ae.get(me);
      if (Pe !== void 0) {
        if (k.currentProgram === Pe && k.lightsStateVersion === oe)
          return eo(y, pe), Pe;
      } else
        pe.uniforms = ve.getUniforms(y), y.onBeforeCompile(pe, x), Pe = ve.acquireProgram(pe, me), Ae.set(me, Pe), k.uniforms = pe.uniforms;
      const ge = k.uniforms;
      return (!y.isShaderMaterial && !y.isRawShaderMaterial || y.clipping === !0) && (ge.clippingPlanes = J.uniform), eo(y, pe), k.needsLights = Ih(y), k.lightsStateVersion = oe, k.needsLights && (ge.ambientLightColor.value = I.state.ambient, ge.lightProbe.value = I.state.probe, ge.directionalLights.value = I.state.directional, ge.directionalLightShadows.value = I.state.directionalShadow, ge.spotLights.value = I.state.spot, ge.spotLightShadows.value = I.state.spotShadow, ge.rectAreaLights.value = I.state.rectArea, ge.ltc_1.value = I.state.rectAreaLTC1, ge.ltc_2.value = I.state.rectAreaLTC2, ge.pointLights.value = I.state.point, ge.pointLightShadows.value = I.state.pointShadow, ge.hemisphereLights.value = I.state.hemi, ge.directionalShadowMap.value = I.state.directionalShadowMap, ge.directionalShadowMatrix.value = I.state.directionalShadowMatrix, ge.spotShadowMap.value = I.state.spotShadowMap, ge.spotLightMatrix.value = I.state.spotLightMatrix, ge.spotLightMap.value = I.state.spotLightMap, ge.pointShadowMap.value = I.state.pointShadowMap, ge.pointShadowMatrix.value = I.state.pointShadowMatrix), k.currentProgram = Pe, k.uniformsList = null, Pe;
    }
    function Qa(y) {
      if (y.uniformsList === null) {
        const L = y.currentProgram.getUniforms();
        y.uniformsList = Pr.seqWithValue(L.seq, y.uniforms);
      }
      return y.uniformsList;
    }
    function eo(y, L) {
      const H = ye.get(y);
      H.outputColorSpace = L.outputColorSpace, H.batching = L.batching, H.batchingColor = L.batchingColor, H.instancing = L.instancing, H.instancingColor = L.instancingColor, H.instancingMorph = L.instancingMorph, H.skinning = L.skinning, H.morphTargets = L.morphTargets, H.morphNormals = L.morphNormals, H.morphColors = L.morphColors, H.morphTargetsCount = L.morphTargetsCount, H.numClippingPlanes = L.numClippingPlanes, H.numIntersection = L.numClipIntersection, H.vertexAlphas = L.vertexAlphas, H.vertexTangents = L.vertexTangents, H.toneMapping = L.toneMapping;
    }
    function Dh(y, L, H, k, I) {
      L.isScene !== !0 && (L = it), b.resetTextureUnits();
      const Q = L.fog, oe = k.isMeshStandardMaterial ? L.environment : null, pe = C === null ? x.outputColorSpace : C.isXRRenderTarget === !0 ? C.texture.colorSpace : wi, me = (k.isMeshStandardMaterial ? B : M).get(k.envMap || oe), Ae = k.vertexColors === !0 && !!H.attributes.color && H.attributes.color.itemSize === 4, Pe = !!H.attributes.tangent && (!!k.normalMap || k.anisotropy > 0), ge = !!H.morphAttributes.position, We = !!H.morphAttributes.normal, Qe = !!H.morphAttributes.color;
      let tt = Cn;
      k.toneMapped && (C === null || C.isXRRenderTarget === !0) && (tt = x.toneMapping);
      const At = H.morphAttributes.position || H.morphAttributes.normal || H.morphAttributes.color, Xe = At !== void 0 ? At.length : 0, xe = ye.get(k), an = m.state.lights;
      if (ee === !0 && (_e === !0 || y !== v)) {
        const Ft = y === v && k.id === S;
        J.setState(k, y, Ft);
      }
      let qe = !1;
      k.version === xe.__version ? (xe.needsLights && xe.lightsStateVersion !== an.state.version || xe.outputColorSpace !== pe || I.isBatchedMesh && xe.batching === !1 || !I.isBatchedMesh && xe.batching === !0 || I.isBatchedMesh && xe.batchingColor === !0 && I.colorTexture === null || I.isBatchedMesh && xe.batchingColor === !1 && I.colorTexture !== null || I.isInstancedMesh && xe.instancing === !1 || !I.isInstancedMesh && xe.instancing === !0 || I.isSkinnedMesh && xe.skinning === !1 || !I.isSkinnedMesh && xe.skinning === !0 || I.isInstancedMesh && xe.instancingColor === !0 && I.instanceColor === null || I.isInstancedMesh && xe.instancingColor === !1 && I.instanceColor !== null || I.isInstancedMesh && xe.instancingMorph === !0 && I.morphTexture === null || I.isInstancedMesh && xe.instancingMorph === !1 && I.morphTexture !== null || xe.envMap !== me || k.fog === !0 && xe.fog !== Q || xe.numClippingPlanes !== void 0 && (xe.numClippingPlanes !== J.numPlanes || xe.numIntersection !== J.numIntersection) || xe.vertexAlphas !== Ae || xe.vertexTangents !== Pe || xe.morphTargets !== ge || xe.morphNormals !== We || xe.morphColors !== Qe || xe.toneMapping !== tt || xe.morphTargetsCount !== Xe) && (qe = !0) : (qe = !0, xe.__version = k.version);
      let kt = xe.currentProgram;
      qe === !0 && (kt = Ki(k, L, I));
      let Kn = !1, Pt = !1, Di = !1;
      const nt = kt.getUniforms(), jt = xe.uniforms;
      if (Se.useProgram(kt.program) && (Kn = !0, Pt = !0, Di = !0), k.id !== S && (S = k.id, Pt = !0), Kn || v !== y) {
        Se.buffers.depth.getReversed() ? (re.copy(y.projectionMatrix), nf(re), rf(re), nt.setValue(U, "projectionMatrix", re)) : nt.setValue(U, "projectionMatrix", y.projectionMatrix), nt.setValue(U, "viewMatrix", y.matrixWorldInverse);
        const vn = nt.map.cameraPosition;
        vn !== void 0 && vn.setValue(U, Re.setFromMatrixPosition(y.matrixWorld)), Be.logarithmicDepthBuffer && nt.setValue(
          U,
          "logDepthBufFC",
          2 / (Math.log(y.far + 1) / Math.LN2)
        ), (k.isMeshPhongMaterial || k.isMeshToonMaterial || k.isMeshLambertMaterial || k.isMeshBasicMaterial || k.isMeshStandardMaterial || k.isShaderMaterial) && nt.setValue(U, "isOrthographic", y.isOrthographicCamera === !0), v !== y && (v = y, Pt = !0, Di = !0);
      }
      if (I.isSkinnedMesh) {
        nt.setOptional(U, I, "bindMatrix"), nt.setOptional(U, I, "bindMatrixInverse");
        const Ft = I.skeleton;
        Ft && (Ft.boneTexture === null && Ft.computeBoneTexture(), nt.setValue(U, "boneTexture", Ft.boneTexture, b));
      }
      I.isBatchedMesh && (nt.setOptional(U, I, "batchingTexture"), nt.setValue(U, "batchingTexture", I._matricesTexture, b), nt.setOptional(U, I, "batchingIdTexture"), nt.setValue(U, "batchingIdTexture", I._indirectTexture, b), nt.setOptional(U, I, "batchingColorTexture"), I._colorsTexture !== null && nt.setValue(U, "batchingColorTexture", I._colorsTexture, b));
      const Li = H.morphAttributes;
      if ((Li.position !== void 0 || Li.normal !== void 0 || Li.color !== void 0) && be.update(I, H, kt), (Pt || xe.receiveShadow !== I.receiveShadow) && (xe.receiveShadow = I.receiveShadow, nt.setValue(U, "receiveShadow", I.receiveShadow)), k.isMeshGouraudMaterial && k.envMap !== null && (jt.envMap.value = me, jt.flipEnvMap.value = me.isCubeTexture && me.isRenderTargetTexture === !1 ? -1 : 1), k.isMeshStandardMaterial && k.envMap === null && L.environment !== null && (jt.envMapIntensity.value = L.environmentIntensity), Pt && (nt.setValue(U, "toneMappingExposure", x.toneMappingExposure), xe.needsLights && Lh(jt, Di), Q && k.fog === !0 && se.refreshFogUniforms(jt, Q), se.refreshMaterialUniforms(jt, k, V, Z, m.state.transmissionRenderTarget[y.id]), Pr.upload(U, Qa(xe), jt, b)), k.isShaderMaterial && k.uniformsNeedUpdate === !0 && (Pr.upload(U, Qa(xe), jt, b), k.uniformsNeedUpdate = !1), k.isSpriteMaterial && nt.setValue(U, "center", I.center), nt.setValue(U, "modelViewMatrix", I.modelViewMatrix), nt.setValue(U, "normalMatrix", I.normalMatrix), nt.setValue(U, "modelMatrix", I.matrixWorld), k.isShaderMaterial || k.isRawShaderMaterial) {
        const Ft = k.uniformsGroups;
        for (let vn = 0, xn = Ft.length; vn < xn; vn++) {
          const to = Ft[vn];
          D.update(to, kt), D.bind(to, kt);
        }
      }
      return kt;
    }
    function Lh(y, L) {
      y.ambientLightColor.needsUpdate = L, y.lightProbe.needsUpdate = L, y.directionalLights.needsUpdate = L, y.directionalLightShadows.needsUpdate = L, y.pointLights.needsUpdate = L, y.pointLightShadows.needsUpdate = L, y.spotLights.needsUpdate = L, y.spotLightShadows.needsUpdate = L, y.rectAreaLights.needsUpdate = L, y.hemisphereLights.needsUpdate = L;
    }
    function Ih(y) {
      return y.isMeshLambertMaterial || y.isMeshToonMaterial || y.isMeshPhongMaterial || y.isMeshStandardMaterial || y.isShadowMaterial || y.isShaderMaterial && y.lights === !0;
    }
    this.getActiveCubeFace = function() {
      return A;
    }, this.getActiveMipmapLevel = function() {
      return w;
    }, this.getRenderTarget = function() {
      return C;
    }, this.setRenderTargetTextures = function(y, L, H) {
      ye.get(y.texture).__webglTexture = L, ye.get(y.depthTexture).__webglTexture = H;
      const k = ye.get(y);
      k.__hasExternalTextures = !0, k.__autoAllocateDepthBuffer = H === void 0, k.__autoAllocateDepthBuffer || ze.has("WEBGL_multisampled_render_to_texture") === !0 && (console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"), k.__useRenderToTexture = !1);
    }, this.setRenderTargetFramebuffer = function(y, L) {
      const H = ye.get(y);
      H.__webglFramebuffer = L, H.__useDefaultFramebuffer = L === void 0;
    }, this.setRenderTarget = function(y, L = 0, H = 0) {
      C = y, A = L, w = H;
      let k = !0, I = null, Q = !1, oe = !1;
      if (y) {
        const me = ye.get(y);
        if (me.__useDefaultFramebuffer !== void 0)
          Se.bindFramebuffer(U.FRAMEBUFFER, null), k = !1;
        else if (me.__webglFramebuffer === void 0)
          b.setupRenderTarget(y);
        else if (me.__hasExternalTextures)
          b.rebindTextures(y, ye.get(y.texture).__webglTexture, ye.get(y.depthTexture).__webglTexture);
        else if (y.depthBuffer) {
          const ge = y.depthTexture;
          if (me.__boundDepthTexture !== ge) {
            if (ge !== null && ye.has(ge) && (y.width !== ge.image.width || y.height !== ge.image.height))
              throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");
            b.setupDepthRenderbuffer(y);
          }
        }
        const Ae = y.texture;
        (Ae.isData3DTexture || Ae.isDataArrayTexture || Ae.isCompressedArrayTexture) && (oe = !0);
        const Pe = ye.get(y).__webglFramebuffer;
        y.isWebGLCubeRenderTarget ? (Array.isArray(Pe[L]) ? I = Pe[L][H] : I = Pe[L], Q = !0) : y.samples > 0 && b.useMultisampledRTT(y) === !1 ? I = ye.get(y).__webglMultisampledFramebuffer : Array.isArray(Pe) ? I = Pe[H] : I = Pe, R.copy(y.viewport), z.copy(y.scissor), F = y.scissorTest;
      } else
        R.copy(Me).multiplyScalar(V).floor(), z.copy(Ne).multiplyScalar(V).floor(), F = Ze;
      if (Se.bindFramebuffer(U.FRAMEBUFFER, I) && k && Se.drawBuffers(y, I), Se.viewport(R), Se.scissor(z), Se.setScissorTest(F), Q) {
        const me = ye.get(y.texture);
        U.framebufferTexture2D(U.FRAMEBUFFER, U.COLOR_ATTACHMENT0, U.TEXTURE_CUBE_MAP_POSITIVE_X + L, me.__webglTexture, H);
      } else if (oe) {
        const me = ye.get(y.texture), Ae = L || 0;
        U.framebufferTextureLayer(U.FRAMEBUFFER, U.COLOR_ATTACHMENT0, me.__webglTexture, H || 0, Ae);
      }
      S = -1;
    }, this.readRenderTargetPixels = function(y, L, H, k, I, Q, oe) {
      if (!(y && y.isWebGLRenderTarget)) {
        console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
        return;
      }
      let pe = ye.get(y).__webglFramebuffer;
      if (y.isWebGLCubeRenderTarget && oe !== void 0 && (pe = pe[oe]), pe) {
        Se.bindFramebuffer(U.FRAMEBUFFER, pe);
        try {
          const me = y.texture, Ae = me.format, Pe = me.type;
          if (!Be.textureFormatReadable(Ae)) {
            console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");
            return;
          }
          if (!Be.textureTypeReadable(Pe)) {
            console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");
            return;
          }
          L >= 0 && L <= y.width - k && H >= 0 && H <= y.height - I && U.readPixels(L, H, k, I, Le.convert(Ae), Le.convert(Pe), Q);
        } finally {
          const me = C !== null ? ye.get(C).__webglFramebuffer : null;
          Se.bindFramebuffer(U.FRAMEBUFFER, me);
        }
      }
    }, this.readRenderTargetPixelsAsync = async function(y, L, H, k, I, Q, oe) {
      if (!(y && y.isWebGLRenderTarget))
        throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
      let pe = ye.get(y).__webglFramebuffer;
      if (y.isWebGLCubeRenderTarget && oe !== void 0 && (pe = pe[oe]), pe) {
        const me = y.texture, Ae = me.format, Pe = me.type;
        if (!Be.textureFormatReadable(Ae))
          throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");
        if (!Be.textureTypeReadable(Pe))
          throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");
        if (L >= 0 && L <= y.width - k && H >= 0 && H <= y.height - I) {
          Se.bindFramebuffer(U.FRAMEBUFFER, pe);
          const ge = U.createBuffer();
          U.bindBuffer(U.PIXEL_PACK_BUFFER, ge), U.bufferData(U.PIXEL_PACK_BUFFER, Q.byteLength, U.STREAM_READ), U.readPixels(L, H, k, I, Le.convert(Ae), Le.convert(Pe), 0);
          const We = C !== null ? ye.get(C).__webglFramebuffer : null;
          Se.bindFramebuffer(U.FRAMEBUFFER, We);
          const Qe = U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE, 0);
          return U.flush(), await tf(U, Qe, 4), U.bindBuffer(U.PIXEL_PACK_BUFFER, ge), U.getBufferSubData(U.PIXEL_PACK_BUFFER, 0, Q), U.deleteBuffer(ge), U.deleteSync(Qe), Q;
        } else
          throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.");
      }
    }, this.copyFramebufferToTexture = function(y, L = null, H = 0) {
      y.isTexture !== !0 && (ki("WebGLRenderer: copyFramebufferToTexture function signature has changed."), L = arguments[0] || null, y = arguments[1]);
      const k = Math.pow(2, -H), I = Math.floor(y.image.width * k), Q = Math.floor(y.image.height * k), oe = L !== null ? L.x : 0, pe = L !== null ? L.y : 0;
      b.setTexture2D(y, 0), U.copyTexSubImage2D(U.TEXTURE_2D, H, 0, 0, oe, pe, I, Q), Se.unbindTexture();
    }, this.copyTextureToTexture = function(y, L, H = null, k = null, I = 0) {
      y.isTexture !== !0 && (ki("WebGLRenderer: copyTextureToTexture function signature has changed."), k = arguments[0] || null, y = arguments[1], L = arguments[2], I = arguments[3] || 0, H = null);
      let Q, oe, pe, me, Ae, Pe, ge, We, Qe;
      const tt = y.isCompressedTexture ? y.mipmaps[I] : y.image;
      H !== null ? (Q = H.max.x - H.min.x, oe = H.max.y - H.min.y, pe = H.isBox3 ? H.max.z - H.min.z : 1, me = H.min.x, Ae = H.min.y, Pe = H.isBox3 ? H.min.z : 0) : (Q = tt.width, oe = tt.height, pe = tt.depth || 1, me = 0, Ae = 0, Pe = 0), k !== null ? (ge = k.x, We = k.y, Qe = k.z) : (ge = 0, We = 0, Qe = 0);
      const At = Le.convert(L.format), Xe = Le.convert(L.type);
      let xe;
      L.isData3DTexture ? (b.setTexture3D(L, 0), xe = U.TEXTURE_3D) : L.isDataArrayTexture || L.isCompressedArrayTexture ? (b.setTexture2DArray(L, 0), xe = U.TEXTURE_2D_ARRAY) : (b.setTexture2D(L, 0), xe = U.TEXTURE_2D), U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL, L.flipY), U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL, L.premultiplyAlpha), U.pixelStorei(U.UNPACK_ALIGNMENT, L.unpackAlignment);
      const an = U.getParameter(U.UNPACK_ROW_LENGTH), qe = U.getParameter(U.UNPACK_IMAGE_HEIGHT), kt = U.getParameter(U.UNPACK_SKIP_PIXELS), Kn = U.getParameter(U.UNPACK_SKIP_ROWS), Pt = U.getParameter(U.UNPACK_SKIP_IMAGES);
      U.pixelStorei(U.UNPACK_ROW_LENGTH, tt.width), U.pixelStorei(U.UNPACK_IMAGE_HEIGHT, tt.height), U.pixelStorei(U.UNPACK_SKIP_PIXELS, me), U.pixelStorei(U.UNPACK_SKIP_ROWS, Ae), U.pixelStorei(U.UNPACK_SKIP_IMAGES, Pe);
      const Di = y.isDataArrayTexture || y.isData3DTexture, nt = L.isDataArrayTexture || L.isData3DTexture;
      if (y.isRenderTargetTexture || y.isDepthTexture) {
        const jt = ye.get(y), Li = ye.get(L), Ft = ye.get(jt.__renderTarget), vn = ye.get(Li.__renderTarget);
        Se.bindFramebuffer(U.READ_FRAMEBUFFER, Ft.__webglFramebuffer), Se.bindFramebuffer(U.DRAW_FRAMEBUFFER, vn.__webglFramebuffer);
        for (let xn = 0; xn < pe; xn++)
          Di && U.framebufferTextureLayer(U.READ_FRAMEBUFFER, U.COLOR_ATTACHMENT0, ye.get(y).__webglTexture, I, Pe + xn), y.isDepthTexture ? (nt && U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER, U.COLOR_ATTACHMENT0, ye.get(L).__webglTexture, I, Qe + xn), U.blitFramebuffer(me, Ae, Q, oe, ge, We, Q, oe, U.DEPTH_BUFFER_BIT, U.NEAREST)) : nt ? U.copyTexSubImage3D(xe, I, ge, We, Qe + xn, me, Ae, Q, oe) : U.copyTexSubImage2D(xe, I, ge, We, Qe + xn, me, Ae, Q, oe);
        Se.bindFramebuffer(U.READ_FRAMEBUFFER, null), Se.bindFramebuffer(U.DRAW_FRAMEBUFFER, null);
      } else
        nt ? y.isDataTexture || y.isData3DTexture ? U.texSubImage3D(xe, I, ge, We, Qe, Q, oe, pe, At, Xe, tt.data) : L.isCompressedArrayTexture ? U.compressedTexSubImage3D(xe, I, ge, We, Qe, Q, oe, pe, At, tt.data) : U.texSubImage3D(xe, I, ge, We, Qe, Q, oe, pe, At, Xe, tt) : y.isDataTexture ? U.texSubImage2D(U.TEXTURE_2D, I, ge, We, Q, oe, At, Xe, tt.data) : y.isCompressedTexture ? U.compressedTexSubImage2D(U.TEXTURE_2D, I, ge, We, tt.width, tt.height, At, tt.data) : U.texSubImage2D(U.TEXTURE_2D, I, ge, We, Q, oe, At, Xe, tt);
      U.pixelStorei(U.UNPACK_ROW_LENGTH, an), U.pixelStorei(U.UNPACK_IMAGE_HEIGHT, qe), U.pixelStorei(U.UNPACK_SKIP_PIXELS, kt), U.pixelStorei(U.UNPACK_SKIP_ROWS, Kn), U.pixelStorei(U.UNPACK_SKIP_IMAGES, Pt), I === 0 && L.generateMipmaps && U.generateMipmap(xe), Se.unbindTexture();
    }, this.copyTextureToTexture3D = function(y, L, H = null, k = null, I = 0) {
      return y.isTexture !== !0 && (ki("WebGLRenderer: copyTextureToTexture3D function signature has changed."), H = arguments[0] || null, k = arguments[1] || null, y = arguments[2], L = arguments[3], I = arguments[4] || 0), ki('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'), this.copyTextureToTexture(y, L, H, k, I);
    }, this.initRenderTarget = function(y) {
      ye.get(y).__webglFramebuffer === void 0 && b.setupRenderTarget(y);
    }, this.initTexture = function(y) {
      y.isCubeTexture ? b.setTextureCube(y, 0) : y.isData3DTexture ? b.setTexture3D(y, 0) : y.isDataArrayTexture || y.isCompressedArrayTexture ? b.setTexture2DArray(y, 0) : b.setTexture2D(y, 0), Se.unbindTexture();
    }, this.resetState = function() {
      A = 0, w = 0, C = null, Se.reset(), Je.reset();
    }, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
  }
  get coordinateSystem() {
    return un;
  }
  get outputColorSpace() {
    return this._outputColorSpace;
  }
  set outputColorSpace(e) {
    this._outputColorSpace = e;
    const n = this.getContext();
    n.drawingBufferColorspace = Ge._getDrawingBufferColorSpace(e), n.unpackColorSpace = Ge._getUnpackColorSpace();
  }
}
class mg extends pt {
  constructor() {
    super(), this.isScene = !0, this.type = "Scene", this.background = null, this.environment = null, this.fog = null, this.backgroundBlurriness = 0, this.backgroundIntensity = 1, this.backgroundRotation = new gn(), this.environmentIntensity = 1, this.environmentRotation = new gn(), this.overrideMaterial = null, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
  }
  copy(e, n) {
    return super.copy(e, n), e.background !== null && (this.background = e.background.clone()), e.environment !== null && (this.environment = e.environment.clone()), e.fog !== null && (this.fog = e.fog.clone()), this.backgroundBlurriness = e.backgroundBlurriness, this.backgroundIntensity = e.backgroundIntensity, this.backgroundRotation.copy(e.backgroundRotation), this.environmentIntensity = e.environmentIntensity, this.environmentRotation.copy(e.environmentRotation), e.overrideMaterial !== null && (this.overrideMaterial = e.overrideMaterial.clone()), this.matrixAutoUpdate = e.matrixAutoUpdate, this;
  }
  toJSON(e) {
    const n = super.toJSON(e);
    return this.fog !== null && (n.object.fog = this.fog.toJSON()), this.backgroundBlurriness > 0 && (n.object.backgroundBlurriness = this.backgroundBlurriness), this.backgroundIntensity !== 1 && (n.object.backgroundIntensity = this.backgroundIntensity), n.object.backgroundRotation = this.backgroundRotation.toArray(), this.environmentIntensity !== 1 && (n.object.environmentIntensity = this.environmentIntensity), n.object.environmentRotation = this.environmentRotation.toArray(), n;
  }
}
class gg extends St {
  constructor(e = null, n = 1, i = 1, r, s, a, o, c, l = Ut, h = Ut, d, f) {
    super(null, a, o, c, l, h, r, s, d, f), this.isDataTexture = !0, this.image = { data: e, width: n, height: i }, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1;
  }
}
class nc extends ht {
  constructor(e, n, i, r = 1) {
    super(e, n, i), this.isInstancedBufferAttribute = !0, this.meshPerAttribute = r;
  }
  copy(e) {
    return super.copy(e), this.meshPerAttribute = e.meshPerAttribute, this;
  }
  toJSON() {
    const e = super.toJSON();
    return e.meshPerAttribute = this.meshPerAttribute, e.isInstancedBufferAttribute = !0, e;
  }
}
const di = /* @__PURE__ */ new Ye(), ic = /* @__PURE__ */ new Ye(), vr = [], rc = /* @__PURE__ */ new Yn(), _g = /* @__PURE__ */ new Ye(), zi = /* @__PURE__ */ new It(), Bi = /* @__PURE__ */ new jn();
class sl extends It {
  constructor(e, n, i) {
    super(e, n), this.isInstancedMesh = !0, this.instanceMatrix = new nc(new Float32Array(i * 16), 16), this.instanceColor = null, this.morphTexture = null, this.count = i, this.boundingBox = null, this.boundingSphere = null;
    for (let r = 0; r < i; r++)
      this.setMatrixAt(r, _g);
  }
  computeBoundingBox() {
    const e = this.geometry, n = this.count;
    this.boundingBox === null && (this.boundingBox = new Yn()), e.boundingBox === null && e.computeBoundingBox(), this.boundingBox.makeEmpty();
    for (let i = 0; i < n; i++)
      this.getMatrixAt(i, di), rc.copy(e.boundingBox).applyMatrix4(di), this.boundingBox.union(rc);
  }
  computeBoundingSphere() {
    const e = this.geometry, n = this.count;
    this.boundingSphere === null && (this.boundingSphere = new jn()), e.boundingSphere === null && e.computeBoundingSphere(), this.boundingSphere.makeEmpty();
    for (let i = 0; i < n; i++)
      this.getMatrixAt(i, di), Bi.copy(e.boundingSphere).applyMatrix4(di), this.boundingSphere.union(Bi);
  }
  copy(e, n) {
    return super.copy(e, n), this.instanceMatrix.copy(e.instanceMatrix), e.morphTexture !== null && (this.morphTexture = e.morphTexture.clone()), e.instanceColor !== null && (this.instanceColor = e.instanceColor.clone()), this.count = e.count, e.boundingBox !== null && (this.boundingBox = e.boundingBox.clone()), e.boundingSphere !== null && (this.boundingSphere = e.boundingSphere.clone()), this;
  }
  getColorAt(e, n) {
    n.fromArray(this.instanceColor.array, e * 3);
  }
  getMatrixAt(e, n) {
    n.fromArray(this.instanceMatrix.array, e * 16);
  }
  getMorphAt(e, n) {
    const i = n.morphTargetInfluences, r = this.morphTexture.source.data.data, s = i.length + 1, a = e * s + 1;
    for (let o = 0; o < i.length; o++)
      i[o] = r[a + o];
  }
  raycast(e, n) {
    const i = this.matrixWorld, r = this.count;
    if (zi.geometry = this.geometry, zi.material = this.material, zi.material !== void 0 && (this.boundingSphere === null && this.computeBoundingSphere(), Bi.copy(this.boundingSphere), Bi.applyMatrix4(i), e.ray.intersectsSphere(Bi) !== !1))
      for (let s = 0; s < r; s++) {
        this.getMatrixAt(s, di), ic.multiplyMatrices(i, di), zi.matrixWorld = ic, zi.raycast(e, vr);
        for (let a = 0, o = vr.length; a < o; a++) {
          const c = vr[a];
          c.instanceId = s, c.object = this, n.push(c);
        }
        vr.length = 0;
      }
  }
  setColorAt(e, n) {
    this.instanceColor === null && (this.instanceColor = new nc(new Float32Array(this.instanceMatrix.count * 3).fill(1), 3)), n.toArray(this.instanceColor.array, e * 3);
  }
  setMatrixAt(e, n) {
    n.toArray(this.instanceMatrix.array, e * 16);
  }
  setMorphAt(e, n) {
    const i = n.morphTargetInfluences, r = i.length + 1;
    this.morphTexture === null && (this.morphTexture = new gg(new Float32Array(r * this.count), r, this.count, wa, en));
    const s = this.morphTexture.source.data.data;
    let a = 0;
    for (let l = 0; l < i.length; l++)
      a += i[l];
    const o = this.geometry.morphTargetsRelative ? 1 : 1 - a, c = r * e;
    s[c] = o, s.set(i, c + 1);
  }
  updateMorphTargets() {
  }
  dispose() {
    return this.dispatchEvent({ type: "dispose" }), this.morphTexture !== null && (this.morphTexture.dispose(), this.morphTexture = null), this;
  }
}
class Xr extends Ri {
  static get type() {
    return "LineBasicMaterial";
  }
  constructor(e) {
    super(), this.isLineBasicMaterial = !0, this.color = new Oe(16777215), this.map = null, this.linewidth = 1, this.linecap = "round", this.linejoin = "round", this.fog = !0, this.setValues(e);
  }
  copy(e) {
    return super.copy(e), this.color.copy(e.color), this.map = e.map, this.linewidth = e.linewidth, this.linecap = e.linecap, this.linejoin = e.linejoin, this.fog = e.fog, this;
  }
}
const Nr = /* @__PURE__ */ new N(), Fr = /* @__PURE__ */ new N(), sc = /* @__PURE__ */ new Ye(), Hi = /* @__PURE__ */ new Yi(), xr = /* @__PURE__ */ new jn(), bs = /* @__PURE__ */ new N(), ac = /* @__PURE__ */ new N();
class al extends pt {
  constructor(e = new _t(), n = new Xr()) {
    super(), this.isLine = !0, this.type = "Line", this.geometry = e, this.material = n, this.updateMorphTargets();
  }
  copy(e, n) {
    return super.copy(e, n), this.material = Array.isArray(e.material) ? e.material.slice() : e.material, this.geometry = e.geometry, this;
  }
  computeLineDistances() {
    const e = this.geometry;
    if (e.index === null) {
      const n = e.attributes.position, i = [0];
      for (let r = 1, s = n.count; r < s; r++)
        Nr.fromBufferAttribute(n, r - 1), Fr.fromBufferAttribute(n, r), i[r] = i[r - 1], i[r] += Nr.distanceTo(Fr);
      e.setAttribute("lineDistance", new Et(i, 1));
    } else
      console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
    return this;
  }
  raycast(e, n) {
    const i = this.geometry, r = this.matrixWorld, s = e.params.Line.threshold, a = i.drawRange;
    if (i.boundingSphere === null && i.computeBoundingSphere(), xr.copy(i.boundingSphere), xr.applyMatrix4(r), xr.radius += s, e.ray.intersectsSphere(xr) === !1) return;
    sc.copy(r).invert(), Hi.copy(e.ray).applyMatrix4(sc);
    const o = s / ((this.scale.x + this.scale.y + this.scale.z) / 3), c = o * o, l = this.isLineSegments ? 2 : 1, h = i.index, f = i.attributes.position;
    if (h !== null) {
      const u = Math.max(0, a.start), g = Math.min(h.count, a.start + a.count);
      for (let _ = u, p = g - 1; _ < p; _ += l) {
        const m = h.getX(_), T = h.getX(_ + 1), E = Mr(this, e, Hi, c, m, T);
        E && n.push(E);
      }
      if (this.isLineLoop) {
        const _ = h.getX(g - 1), p = h.getX(u), m = Mr(this, e, Hi, c, _, p);
        m && n.push(m);
      }
    } else {
      const u = Math.max(0, a.start), g = Math.min(f.count, a.start + a.count);
      for (let _ = u, p = g - 1; _ < p; _ += l) {
        const m = Mr(this, e, Hi, c, _, _ + 1);
        m && n.push(m);
      }
      if (this.isLineLoop) {
        const _ = Mr(this, e, Hi, c, g - 1, u);
        _ && n.push(_);
      }
    }
  }
  updateMorphTargets() {
    const n = this.geometry.morphAttributes, i = Object.keys(n);
    if (i.length > 0) {
      const r = n[i[0]];
      if (r !== void 0) {
        this.morphTargetInfluences = [], this.morphTargetDictionary = {};
        for (let s = 0, a = r.length; s < a; s++) {
          const o = r[s].name || String(s);
          this.morphTargetInfluences.push(0), this.morphTargetDictionary[o] = s;
        }
      }
    }
  }
}
function Mr(t, e, n, i, r, s) {
  const a = t.geometry.attributes.position;
  if (Nr.fromBufferAttribute(a, r), Fr.fromBufferAttribute(a, s), n.distanceSqToSegment(Nr, Fr, bs, ac) > i) return;
  bs.applyMatrix4(t.matrixWorld);
  const c = e.ray.origin.distanceTo(bs);
  if (!(c < e.near || c > e.far))
    return {
      distance: c,
      // What do we want? intersection point on the ray or on the segment??
      // point: raycaster.ray.at( distance ),
      point: ac.clone().applyMatrix4(t.matrixWorld),
      index: r,
      face: null,
      faceIndex: null,
      barycoord: null,
      object: t
    };
}
const oc = /* @__PURE__ */ new N(), cc = /* @__PURE__ */ new N();
class Ua extends al {
  constructor(e, n) {
    super(e, n), this.isLineSegments = !0, this.type = "LineSegments";
  }
  computeLineDistances() {
    const e = this.geometry;
    if (e.index === null) {
      const n = e.attributes.position, i = [];
      for (let r = 0, s = n.count; r < s; r += 2)
        oc.fromBufferAttribute(n, r), cc.fromBufferAttribute(n, r + 1), i[r] = r === 0 ? 0 : i[r - 1], i[r + 1] = i[r] + oc.distanceTo(cc);
      e.setAttribute("lineDistance", new Et(i, 1));
    } else
      console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
    return this;
  }
}
class vg extends Ri {
  static get type() {
    return "PointsMaterial";
  }
  constructor(e) {
    super(), this.isPointsMaterial = !0, this.color = new Oe(16777215), this.map = null, this.alphaMap = null, this.size = 1, this.sizeAttenuation = !0, this.fog = !0, this.setValues(e);
  }
  copy(e) {
    return super.copy(e), this.color.copy(e.color), this.map = e.map, this.alphaMap = e.alphaMap, this.size = e.size, this.sizeAttenuation = e.sizeAttenuation, this.fog = e.fog, this;
  }
}
const lc = /* @__PURE__ */ new Ye(), ma = /* @__PURE__ */ new Yi(), yr = /* @__PURE__ */ new jn(), Sr = /* @__PURE__ */ new N();
class Na extends pt {
  constructor(e = new _t(), n = new vg()) {
    super(), this.isPoints = !0, this.type = "Points", this.geometry = e, this.material = n, this.updateMorphTargets();
  }
  copy(e, n) {
    return super.copy(e, n), this.material = Array.isArray(e.material) ? e.material.slice() : e.material, this.geometry = e.geometry, this;
  }
  raycast(e, n) {
    const i = this.geometry, r = this.matrixWorld, s = e.params.Points.threshold, a = i.drawRange;
    if (i.boundingSphere === null && i.computeBoundingSphere(), yr.copy(i.boundingSphere), yr.applyMatrix4(r), yr.radius += s, e.ray.intersectsSphere(yr) === !1) return;
    lc.copy(r).invert(), ma.copy(e.ray).applyMatrix4(lc);
    const o = s / ((this.scale.x + this.scale.y + this.scale.z) / 3), c = o * o, l = i.index, d = i.attributes.position;
    if (l !== null) {
      const f = Math.max(0, a.start), u = Math.min(l.count, a.start + a.count);
      for (let g = f, _ = u; g < _; g++) {
        const p = l.getX(g);
        Sr.fromBufferAttribute(d, p), hc(Sr, p, c, r, e, n, this);
      }
    } else {
      const f = Math.max(0, a.start), u = Math.min(d.count, a.start + a.count);
      for (let g = f, _ = u; g < _; g++)
        Sr.fromBufferAttribute(d, g), hc(Sr, g, c, r, e, n, this);
    }
  }
  updateMorphTargets() {
    const n = this.geometry.morphAttributes, i = Object.keys(n);
    if (i.length > 0) {
      const r = n[i[0]];
      if (r !== void 0) {
        this.morphTargetInfluences = [], this.morphTargetDictionary = {};
        for (let s = 0, a = r.length; s < a; s++) {
          const o = r[s].name || String(s);
          this.morphTargetInfluences.push(0), this.morphTargetDictionary[o] = s;
        }
      }
    }
  }
}
function hc(t, e, n, i, r, s, a) {
  const o = ma.distanceSqToPoint(t);
  if (o < n) {
    const c = new N();
    ma.closestPointToPoint(t, c), c.applyMatrix4(i);
    const l = r.ray.origin.distanceTo(c);
    if (l < r.near || l > r.far) return;
    s.push({
      distance: l,
      distanceToRay: Math.sqrt(o),
      point: c,
      index: e,
      face: null,
      faceIndex: null,
      barycoord: null,
      object: a
    });
  }
}
class Fa extends _t {
  constructor(e = 1, n = 1, i = 1, r = 32, s = 1, a = !1, o = 0, c = Math.PI * 2) {
    super(), this.type = "CylinderGeometry", this.parameters = {
      radiusTop: e,
      radiusBottom: n,
      height: i,
      radialSegments: r,
      heightSegments: s,
      openEnded: a,
      thetaStart: o,
      thetaLength: c
    };
    const l = this;
    r = Math.floor(r), s = Math.floor(s);
    const h = [], d = [], f = [], u = [];
    let g = 0;
    const _ = [], p = i / 2;
    let m = 0;
    T(), a === !1 && (e > 0 && E(!0), n > 0 && E(!1)), this.setIndex(h), this.setAttribute("position", new Et(d, 3)), this.setAttribute("normal", new Et(f, 3)), this.setAttribute("uv", new Et(u, 2));
    function T() {
      const x = new N(), P = new N();
      let A = 0;
      const w = (n - e) / i;
      for (let C = 0; C <= s; C++) {
        const S = [], v = C / s, R = v * (n - e) + e;
        for (let z = 0; z <= r; z++) {
          const F = z / r, O = F * c + o, q = Math.sin(O), G = Math.cos(O);
          P.x = R * q, P.y = -v * i + p, P.z = R * G, d.push(P.x, P.y, P.z), x.set(q, w, G).normalize(), f.push(x.x, x.y, x.z), u.push(F, 1 - v), S.push(g++);
        }
        _.push(S);
      }
      for (let C = 0; C < r; C++)
        for (let S = 0; S < s; S++) {
          const v = _[S][C], R = _[S + 1][C], z = _[S + 1][C + 1], F = _[S][C + 1];
          (e > 0 || S !== 0) && (h.push(v, R, F), A += 3), (n > 0 || S !== s - 1) && (h.push(R, z, F), A += 3);
        }
      l.addGroup(m, A, 0), m += A;
    }
    function E(x) {
      const P = g, A = new we(), w = new N();
      let C = 0;
      const S = x === !0 ? e : n, v = x === !0 ? 1 : -1;
      for (let z = 1; z <= r; z++)
        d.push(0, p * v, 0), f.push(0, v, 0), u.push(0.5, 0.5), g++;
      const R = g;
      for (let z = 0; z <= r; z++) {
        const O = z / r * c + o, q = Math.cos(O), G = Math.sin(O);
        w.x = S * G, w.y = p * v, w.z = S * q, d.push(w.x, w.y, w.z), f.push(0, v, 0), A.x = q * 0.5 + 0.5, A.y = G * 0.5 * v + 0.5, u.push(A.x, A.y), g++;
      }
      for (let z = 0; z < r; z++) {
        const F = P + z, O = R + z;
        x === !0 ? h.push(O, O + 1, F) : h.push(O + 1, O, F), C += 3;
      }
      l.addGroup(m, C, x === !0 ? 1 : 2), m += C;
    }
  }
  copy(e) {
    return super.copy(e), this.parameters = Object.assign({}, e.parameters), this;
  }
  static fromJSON(e) {
    return new Fa(e.radiusTop, e.radiusBottom, e.height, e.radialSegments, e.heightSegments, e.openEnded, e.thetaStart, e.thetaLength);
  }
}
const dc = {
  enabled: !1,
  files: {},
  add: function(t, e) {
    this.enabled !== !1 && (this.files[t] = e);
  },
  get: function(t) {
    if (this.enabled !== !1)
      return this.files[t];
  },
  remove: function(t) {
    delete this.files[t];
  },
  clear: function() {
    this.files = {};
  }
};
class xg {
  constructor(e, n, i) {
    const r = this;
    let s = !1, a = 0, o = 0, c;
    const l = [];
    this.onStart = void 0, this.onLoad = e, this.onProgress = n, this.onError = i, this.itemStart = function(h) {
      o++, s === !1 && r.onStart !== void 0 && r.onStart(h, a, o), s = !0;
    }, this.itemEnd = function(h) {
      a++, r.onProgress !== void 0 && r.onProgress(h, a, o), a === o && (s = !1, r.onLoad !== void 0 && r.onLoad());
    }, this.itemError = function(h) {
      r.onError !== void 0 && r.onError(h);
    }, this.resolveURL = function(h) {
      return c ? c(h) : h;
    }, this.setURLModifier = function(h) {
      return c = h, this;
    }, this.addHandler = function(h, d) {
      return l.push(h, d), this;
    }, this.removeHandler = function(h) {
      const d = l.indexOf(h);
      return d !== -1 && l.splice(d, 2), this;
    }, this.getHandler = function(h) {
      for (let d = 0, f = l.length; d < f; d += 2) {
        const u = l[d], g = l[d + 1];
        if (u.global && (u.lastIndex = 0), u.test(h))
          return g;
      }
      return null;
    };
  }
}
const Mg = /* @__PURE__ */ new xg();
class Oa {
  constructor(e) {
    this.manager = e !== void 0 ? e : Mg, this.crossOrigin = "anonymous", this.withCredentials = !1, this.path = "", this.resourcePath = "", this.requestHeader = {};
  }
  load() {
  }
  loadAsync(e, n) {
    const i = this;
    return new Promise(function(r, s) {
      i.load(e, r, n, s);
    });
  }
  parse() {
  }
  setCrossOrigin(e) {
    return this.crossOrigin = e, this;
  }
  setWithCredentials(e) {
    return this.withCredentials = e, this;
  }
  setPath(e) {
    return this.path = e, this;
  }
  setResourcePath(e) {
    return this.resourcePath = e, this;
  }
  setRequestHeader(e) {
    return this.requestHeader = e, this;
  }
}
Oa.DEFAULT_MATERIAL_NAME = "__DEFAULT";
class yg extends Oa {
  constructor(e) {
    super(e);
  }
  load(e, n, i, r) {
    this.path !== void 0 && (e = this.path + e), e = this.manager.resolveURL(e);
    const s = this, a = dc.get(e);
    if (a !== void 0)
      return s.manager.itemStart(e), setTimeout(function() {
        n && n(a), s.manager.itemEnd(e);
      }, 0), a;
    const o = Wi("img");
    function c() {
      h(), dc.add(e, this), n && n(this), s.manager.itemEnd(e);
    }
    function l(d) {
      h(), r && r(d), s.manager.itemError(e), s.manager.itemEnd(e);
    }
    function h() {
      o.removeEventListener("load", c, !1), o.removeEventListener("error", l, !1);
    }
    return o.addEventListener("load", c, !1), o.addEventListener("error", l, !1), e.slice(0, 5) !== "data:" && this.crossOrigin !== void 0 && (o.crossOrigin = this.crossOrigin), s.manager.itemStart(e), o.src = e, o;
  }
}
class Sg extends Oa {
  constructor(e) {
    super(e);
  }
  load(e, n, i, r) {
    const s = new St(), a = new yg(this.manager);
    return a.setCrossOrigin(this.crossOrigin), a.setPath(this.path), a.load(e, function(o) {
      s.image = o, s.needsUpdate = !0, n !== void 0 && n(s);
    }, i, r), s;
  }
}
class ol extends pt {
  constructor(e, n = 1) {
    super(), this.isLight = !0, this.type = "Light", this.color = new Oe(e), this.intensity = n;
  }
  dispose() {
  }
  copy(e, n) {
    return super.copy(e, n), this.color.copy(e.color), this.intensity = e.intensity, this;
  }
  toJSON(e) {
    const n = super.toJSON(e);
    return n.object.color = this.color.getHex(), n.object.intensity = this.intensity, this.groundColor !== void 0 && (n.object.groundColor = this.groundColor.getHex()), this.distance !== void 0 && (n.object.distance = this.distance), this.angle !== void 0 && (n.object.angle = this.angle), this.decay !== void 0 && (n.object.decay = this.decay), this.penumbra !== void 0 && (n.object.penumbra = this.penumbra), this.shadow !== void 0 && (n.object.shadow = this.shadow.toJSON()), this.target !== void 0 && (n.object.target = this.target.uuid), n;
  }
}
const As = /* @__PURE__ */ new Ye(), fc = /* @__PURE__ */ new N(), uc = /* @__PURE__ */ new N();
class Eg {
  constructor(e) {
    this.camera = e, this.intensity = 1, this.bias = 0, this.normalBias = 0, this.radius = 1, this.blurSamples = 8, this.mapSize = new we(512, 512), this.map = null, this.mapPass = null, this.matrix = new Ye(), this.autoUpdate = !0, this.needsUpdate = !1, this._frustum = new La(), this._frameExtents = new we(1, 1), this._viewportCount = 1, this._viewports = [
      new st(0, 0, 1, 1)
    ];
  }
  getViewportCount() {
    return this._viewportCount;
  }
  getFrustum() {
    return this._frustum;
  }
  updateMatrices(e) {
    const n = this.camera, i = this.matrix;
    fc.setFromMatrixPosition(e.matrixWorld), n.position.copy(fc), uc.setFromMatrixPosition(e.target.matrixWorld), n.lookAt(uc), n.updateMatrixWorld(), As.multiplyMatrices(n.projectionMatrix, n.matrixWorldInverse), this._frustum.setFromProjectionMatrix(As), i.set(
      0.5,
      0,
      0,
      0.5,
      0,
      0.5,
      0,
      0.5,
      0,
      0,
      0.5,
      0.5,
      0,
      0,
      0,
      1
    ), i.multiply(As);
  }
  getViewport(e) {
    return this._viewports[e];
  }
  getFrameExtents() {
    return this._frameExtents;
  }
  dispose() {
    this.map && this.map.dispose(), this.mapPass && this.mapPass.dispose();
  }
  copy(e) {
    return this.camera = e.camera.clone(), this.intensity = e.intensity, this.bias = e.bias, this.radius = e.radius, this.mapSize.copy(e.mapSize), this;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  toJSON() {
    const e = {};
    return this.intensity !== 1 && (e.intensity = this.intensity), this.bias !== 0 && (e.bias = this.bias), this.normalBias !== 0 && (e.normalBias = this.normalBias), this.radius !== 1 && (e.radius = this.radius), (this.mapSize.x !== 512 || this.mapSize.y !== 512) && (e.mapSize = this.mapSize.toArray()), e.camera = this.camera.toJSON(!1).object, delete e.camera.matrix, e;
  }
}
class Tg extends Eg {
  constructor() {
    super(new Qc(-5, 5, 5, -5, 0.5, 500)), this.isDirectionalLightShadow = !0;
  }
}
class bg extends ol {
  constructor(e, n) {
    super(e, n), this.isDirectionalLight = !0, this.type = "DirectionalLight", this.position.copy(pt.DEFAULT_UP), this.updateMatrix(), this.target = new pt(), this.shadow = new Tg();
  }
  dispose() {
    this.shadow.dispose();
  }
  copy(e) {
    return super.copy(e), this.target = e.target.clone(), this.shadow = e.shadow.clone(), this;
  }
}
class Ag extends ol {
  constructor(e, n) {
    super(e, n), this.isAmbientLight = !0, this.type = "AmbientLight";
  }
}
const pc = /* @__PURE__ */ new Ye();
class wg {
  constructor(e, n, i = 0, r = 1 / 0) {
    this.ray = new Yi(e, n), this.near = i, this.far = r, this.camera = null, this.layers = new Da(), this.params = {
      Mesh: {},
      Line: { threshold: 1 },
      LOD: {},
      Points: { threshold: 1 },
      Sprite: {}
    };
  }
  set(e, n) {
    this.ray.set(e, n);
  }
  setFromCamera(e, n) {
    n.isPerspectiveCamera ? (this.ray.origin.setFromMatrixPosition(n.matrixWorld), this.ray.direction.set(e.x, e.y, 0.5).unproject(n).sub(this.ray.origin).normalize(), this.camera = n) : n.isOrthographicCamera ? (this.ray.origin.set(e.x, e.y, (n.near + n.far) / (n.near - n.far)).unproject(n), this.ray.direction.set(0, 0, -1).transformDirection(n.matrixWorld), this.camera = n) : console.error("THREE.Raycaster: Unsupported camera type: " + n.type);
  }
  setFromXRController(e) {
    return pc.identity().extractRotation(e.matrixWorld), this.ray.origin.setFromMatrixPosition(e.matrixWorld), this.ray.direction.set(0, 0, -1).applyMatrix4(pc), this;
  }
  intersectObject(e, n = !0, i = []) {
    return ga(e, this, i, n), i.sort(mc), i;
  }
  intersectObjects(e, n = !0, i = []) {
    for (let r = 0, s = e.length; r < s; r++)
      ga(e[r], this, i, n);
    return i.sort(mc), i;
  }
}
function mc(t, e) {
  return t.distance - e.distance;
}
function ga(t, e, n, i) {
  let r = !0;
  if (t.layers.test(e.layers) && t.raycast(e, n) === !1 && (r = !1), r === !0 && i === !0) {
    const s = t.children;
    for (let a = 0, o = s.length; a < o; a++)
      ga(s[a], e, n, !0);
  }
}
class gc {
  constructor(e = 1, n = 0, i = 0) {
    return this.radius = e, this.phi = n, this.theta = i, this;
  }
  set(e, n, i) {
    return this.radius = e, this.phi = n, this.theta = i, this;
  }
  copy(e) {
    return this.radius = e.radius, this.phi = e.phi, this.theta = e.theta, this;
  }
  // restrict phi to be between EPS and PI-EPS
  makeSafe() {
    return this.phi = Math.max(1e-6, Math.min(Math.PI - 1e-6, this.phi)), this;
  }
  setFromVector3(e) {
    return this.setFromCartesianCoords(e.x, e.y, e.z);
  }
  setFromCartesianCoords(e, n, i) {
    return this.radius = Math.sqrt(e * e + n * n + i * i), this.radius === 0 ? (this.theta = 0, this.phi = 0) : (this.theta = Math.atan2(e, i), this.phi = Math.acos(bt(n / this.radius, -1, 1))), this;
  }
  clone() {
    return new this.constructor().copy(this);
  }
}
class Rg extends $n {
  constructor(e, n = null) {
    super(), this.object = e, this.domElement = n, this.enabled = !0, this.state = -1, this.keys = {}, this.mouseButtons = { LEFT: null, MIDDLE: null, RIGHT: null }, this.touches = { ONE: null, TWO: null };
  }
  connect() {
  }
  disconnect() {
  }
  dispose() {
  }
  update() {
  }
}
typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: {
  revision: Ea
} }));
typeof window < "u" && (window.__THREE__ ? console.warn("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = Ea);
const Cg = `
attribute float size;
attribute vec3 customColor;

varying vec3 vColor;

void main() {
    vColor = customColor;
    vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
    gl_PointSize = size * ( 300.0 / -mvPosition.z );
    gl_Position = projectionMatrix * mvPosition;
}
`, Pg = `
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
`, Dg = 65535;
function Lg(t, e, n, i, r, s, a, o) {
  let c = e, l = n;
  const h = c, d = t.length;
  for (let f = 0; f < d; f++) {
    const u = t[f], g = f > 0 ? t[f - 1] : u, _ = f < d - 1 ? t[f + 1] : u;
    for (let p = -1; p <= 1; p += 2) {
      const m = c * 3;
      i[m] = u.x, i[m + 1] = u.y, i[m + 2] = u.z, r[m] = g.x, r[m + 1] = g.y, r[m + 2] = g.z, s[m] = _.x, s[m + 1] = _.y, s[m + 2] = _.z, a[c] = p, c++;
    }
  }
  for (let f = 0; f < d - 1; f++) {
    const u = h + f * 2;
    o[l++] = u, o[l++] = u + 1, o[l++] = u + 2, o[l++] = u + 2, o[l++] = u + 1, o[l++] = u + 3;
  }
  return { v: c, k: l };
}
function Ig(t) {
  let e = 0, n = 0;
  for (const d of t)
    d.length >= 2 && (e += d.length * 2, n += (d.length - 1) * 6);
  const i = new Float32Array(e * 3), r = new Float32Array(e * 3), s = new Float32Array(e * 3), a = new Float32Array(e), o = e > Dg ? new Uint32Array(n) : new Uint16Array(n);
  let c = 0, l = 0;
  for (const d of t) {
    if (d.length < 2) continue;
    const { v: f, k: u } = Lg(d, c, l, i, r, s, a, o);
    c = f, l = u;
  }
  const h = new _t();
  return h.setAttribute("position", new ht(i, 3)), h.setAttribute("positionPrev", new ht(r, 3)), h.setAttribute("positionNext", new ht(s, 3)), h.setAttribute("side", new ht(a, 1)), h.setIndex(new ht(o, 1)), h.computeBoundingSphere(), h;
}
const Ug = `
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
`, Ng = `
uniform vec3 color;

void main() {
  gl_FragColor = vec4(color, 1.0);
}
`;
function Fg(t = {}) {
  const e = t.color ?? 16777215, n = t.lineWidth ?? 2, i = t.resolution ?? new we(800, 700), r = new Oe(e);
  return new nn({
    uniforms: {
      resolution: { value: i },
      lineWidth: { value: n },
      color: { value: new N(r.r, r.g, r.b) }
    },
    vertexShader: Ug,
    fragmentShader: Ng,
    transparent: !1,
    depthTest: !0,
    side: Jt
  });
}
function Og(t, e, n) {
  const i = Wg(n), r = Gg(e, i), s = Fg(r), a = kg(t), o = Ig(a);
  return Xg(o, s, t);
}
function zg(t, e, n, i) {
  const r = Bg(t, e), s = Vg(r);
  let a;
  return s ? a = Og(r, n, i) : a = Hg(), a;
}
function Bg(t, e) {
  const n = [], i = [], r = [];
  for (const [s, a] of t.entries()) {
    if (a.points.length < 2) continue;
    const o = a.points.map((c) => new N(c.x * e, c.y * e, c.z * e));
    n.push(o);
    for (let c = 0; c < o.length - 1; c++) {
      const l = o[c], h = o[c + 1];
      i.push(l.x, l.y, l.z, h.x, h.y, h.z), r.push(s);
    }
  }
  return { polylines: n, segmentPositions: i, segmentEdgeIds: r };
}
function Hg() {
  return new gt();
}
function cl(t, e, n, i = 2) {
  return zg(t, e, n, i);
}
function kg(t) {
  return t.polylines;
}
function Vg(t) {
  return t.polylines.length > 0;
}
function Gg(t, e) {
  return { color: t, lineWidth: e };
}
function Wg(t) {
  return t >= 1 ? Math.max(1, Math.round(t)) : Math.max(1, Math.round(t * 100));
}
function Xg(t, e, n) {
  const i = new gt(), r = new It(t, e);
  r.userData = { segmentEdgeIds: n.segmentEdgeIds };
  const s = new Ua(new _t().setAttribute("position", new Et(n.segmentPositions, 3)));
  return r.raycast = (a, o) => {
    s.matrixWorld.copy(r.matrixWorld);
    const c = [];
    s.raycast(a, c);
    for (const l of c) o.push({ ...l, object: r });
  }, r.onBeforeRender = (a) => {
    a.getSize(e.uniforms.resolution.value);
  }, i.add(r), i;
}
const pi = new Ye(), mi = new N(), Or = new Dn(), gi = new N();
async function qg(t, e) {
  const n = s_(t, e), i = [];
  for (const [s, a] of Array.from(n).entries()) {
    const o = await $g(t, a);
    i.push(o);
  }
  return Kg(i);
}
async function $g(t, e) {
  const n = r_(e), i = await Ec(t, n), s = _l(i, 1), o = pl(i, 0.03);
  return a_(e, s, o);
}
function ll(t, e = 1, n = 16777215, i = 10) {
  const r = Array.from(t.keys()), s = typeof i == "number" ? Array(r.length).fill(i) : i, a = hl(r, t, e, n, s), o = new gt();
  return o.add(a), o;
}
function Yg(t, e = 16, n = 16777215, i = 10) {
  const r = typeof i == "number" ? Array(t.size).fill(i) : i, s = new gt(), a = new Vr({ color: n });
  let o = 0;
  for (const [c, l] of t) {
    const h = r[o], d = 2 * h * Math.PI, f = Math.ceil(d / e), u = new Fa(h, h, 10, f);
    u.name = String(c);
    const g = new It(u, a);
    g.position.set(l.x, l.y, l.z), s.add(g), o += 1;
  }
  return s;
}
function hl(t, e, n, i, r) {
  const s = t.length, a = new Ci(1, 1, 1), o = new Vr({ color: i }), c = new sl(a, o, s);
  c.name = "boxVertices", Or.identity();
  for (let l = 0; l < s; l++) {
    const h = e.get(t[l]), d = r[l];
    mi.set(h.x * n, h.y * n, h.z * n), gi.set(d, d, d), pi.compose(mi, Or, gi), c.setMatrixAt(l, pi);
  }
  return c.instanceMatrix.needsUpdate = !0, c.userData = { nodeIds: t.slice() }, c;
}
function dl(t, e) {
  let n = 0;
  for (const a of t.values())
    n += Math.max(0, a.points.length - 1);
  const i = new Float32Array(n * 6), r = [];
  let s = 0;
  for (const [a, o] of t.entries())
    for (let c = 0; c < o.points.length - 1; c++) {
      const l = o.points[c], h = o.points[c + 1];
      i[s++] = l.x * e, i[s++] = l.y * e, i[s++] = l.z * e, i[s++] = h.x * e, i[s++] = h.y * e, i[s++] = h.z * e, r.push(a);
    }
  return { positions: i, segmentEdgeIds: r };
}
function fl(t, e, n, i, r) {
  const s = t.length, a = typeof i == "number" ? Array(s).fill(i) : i, o = [], c = [], l = t.slice(), h = new Oe(r);
  for (let f = 0; f < s; f++) {
    const u = e.get(t[f]);
    o.push(u.x * n, u.y * n, u.z * n), h.toArray(c, f * 3);
  }
  const d = new _t();
  return d.setAttribute("position", new Et(o, 3)), d.setAttribute("customColor", new Et(c, 3)), d.setAttribute("size", new Et(a, 1)), d.setAttribute("label", new vf(l, 1)), d.name = "nodes", d;
}
function jg(t, e, n) {
  try {
    const i = t instanceof gt ? t.children[0] : t, r = i == null ? void 0 : i.geometry;
    if (!(r != null && r.attributes)) return;
    const s = r.attributes.customColor, a = s == null ? void 0 : s.array;
    if (!a || a.length === 0) return;
    const o = new Oe(n), c = r.attributes.label, l = c == null ? void 0 : c.array;
    if (l && l.length > 0) {
      for (const h of e)
        for (let d = 0; d < l.length; d++)
          if (l[d] === h) {
            const f = d * 3;
            f + 2 < a.length && (a[f] = o.r, a[f + 1] = o.g, a[f + 2] = o.b);
            break;
          }
    } else
      for (const h of e) {
        const d = h * 3;
        d + 2 < a.length && (a[d] = o.r, a[d + 1] = o.g, a[d + 2] = o.b);
      }
    s.needsUpdate = !0;
  } catch {
  }
}
function Kg(t) {
  const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
  for (const i of t)
    e.set(i.modularity, i.vertices), n.set(i.modularity, i.edges);
  return { nodeGroups: e, EdgeGroups: n };
}
function ul(t) {
  return new nn({
    uniforms: {
      color: { value: new Oe(16777215) },
      pointTexture: { value: new Sg().load("./Textures/Square.png") },
      alpha: { value: t }
    },
    vertexShader: Cg,
    fragmentShader: Pg,
    transparent: t < 1,
    depthWrite: t >= 1
  });
}
function pl(t, e, n = 16777215) {
  const i = new gt(), r = new Xr({ color: n });
  for (const s of t.edges.values())
    if (Math.random() <= e) {
      const a = t.nodes.get(s.start).data.pos, o = t.nodes.get(s.end).data.pos, c = [
        new N(a.x, a.y, a.z),
        new N(o.x, o.y, o.z)
      ], l = new _t().setFromPoints(c), h = new al(l, r);
      i.add(h);
    }
  return i;
}
function ml(t, e, n = 16777215, i = 0.4) {
  return cl(t, e, n, i);
}
function Zg(t, e, n, i = 16777215, r = 5) {
  const s = t.get_position_map(), a = n.map((c) => s.get(c)).filter((c) => c != null);
  if (a.length < 2)
    return new gt();
  const o = new Xi(a);
  return cl(/* @__PURE__ */ new Map([[0, o]]), e, i, r);
}
function gl(t, e = 1, n = 16777215) {
  const { positions: i, segmentEdgeIds: r } = dl(t, e), s = new _t();
  s.setAttribute("position", new ht(i, 3));
  const a = new Ua(s, new Xr({ color: n }));
  a.userData = { segmentEdgeIds: r };
  const o = new gt();
  return o.add(a), o;
}
function Jg(t, e = 1, n = 16777215, i = 10) {
  const r = t.get_position_map();
  return ll(r, e, n, i);
}
function Qg(t, e = 1, n = 16777215, i = 10) {
  const r = t.get_node_ids_order(), s = r.length, a = t.get_position_map(), o = typeof i == "number" ? Array(s).fill(i) : i, c = hl(r, a, e, n, o), l = new gt();
  return l.add(c), { group: l, updatePositions: (d) => {
    if (d instanceof Float32Array)
      for (let f = 0; f < s; f++)
        mi.set(
          d[f * 3] * e,
          d[f * 3 + 1] * e,
          d[f * 3 + 2] * e
        ), gi.set(o[f], o[f], o[f]), pi.compose(mi, Or, gi), c.setMatrixAt(f, pi);
    else
      for (let f = 0; f < s; f++) {
        const u = d.get(r[f]);
        mi.set(u.x * e, u.y * e, u.z * e), gi.set(o[f], o[f], o[f]), pi.compose(mi, Or, gi), c.setMatrixAt(f, pi);
      }
    c.instanceMatrix.needsUpdate = !0;
  } };
}
function e_(t, e = 1, n = 16777215, i = 0.4) {
  return ml(t.get_edge_map(), e, n, i);
}
function t_(t, e = 1, n = 16777215) {
  const i = t.get_edge_map();
  return gl(i, e, n);
}
function n_(t, e = 1, n = 16777215) {
  const i = new Ua(new _t(), new Xr({ color: n })), r = new gt();
  r.add(i);
  const s = () => {
    const { positions: a, segmentEdgeIds: o } = dl(t.get_edge_map(), e), c = i.geometry.getAttribute("position");
    c && c.array.length === a.length ? (c.array.set(a), c.needsUpdate = !0, i.geometry.boundingSphere = null) : (i.geometry.dispose(), i.geometry = new _t(), i.geometry.setAttribute("position", new ht(a, 3))), i.userData = { segmentEdgeIds: o };
  };
  return s(), { group: r, updateEdges: s };
}
function _l(t, e = 1, n = 1, i = 16777215, r = 1) {
  const s = Array.from(t.nodes.keys()), a = t.get_position_map(), o = fl(s, a, e, n, i), c = ul(r), l = new gt();
  return l.add(new Na(o, c)), l;
}
function i_(t, e = 1, n = 1, i = 16777215, r = 1) {
  const s = t.get_node_ids_order(), a = s.length, o = t.get_position_map(), c = fl(s, o, e, n, i), l = ul(r), h = new gt();
  h.add(new Na(c, l));
  const d = c.getAttribute("position");
  return { group: h, updatePositions: (u) => {
    const g = d.array;
    if (u instanceof Float32Array)
      for (let _ = 0; _ < a * 3; _++)
        g[_] = u[_] * e;
    else
      for (let _ = 0; _ < a; _++) {
        const p = u.get(s[_]);
        g[_ * 3] = p.x * e, g[_ * 3 + 1] = p.y * e, g[_ * 3 + 2] = p.z * e;
      }
    d.needsUpdate = !0;
  } };
}
function r_(t) {
  return t.nodeIds;
}
function s_(t, e) {
  const n = /* @__PURE__ */ new Map();
  for (const r of t.nodes.keys()) {
    const a = t.nodes.get(r).data[e], o = typeof a == "number" ? a : a != null ? Number(a) : void 0;
    o !== void 0 && (n.has(o) ? n.get(o).push(r) : n.set(o, [r]));
  }
  const i = [];
  for (const [r, s] of n.entries())
    i.push({ modularity: r, nodeIds: s });
  return i;
}
function a_(t, e, n) {
  return { modularity: t.modularity, vertices: e, edges: n };
}
function o_(t) {
  var e, n;
  try {
    const i = t instanceof gt ? t.children[0] : t, r = (n = (e = i == null ? void 0 : i.geometry) == null ? void 0 : e.attributes) == null ? void 0 : n.customColor, s = r == null ? void 0 : r.array;
    if (!s || s.length === 0) return;
    const a = r.count;
    for (let o = 0; o < a; o++) {
      const c = o * 3;
      s[c] = 1, s[c + 1] = 1, s[c + 2] = 1;
    }
    r.needsUpdate = !0;
  } catch {
  }
}
const HS = {
  DrawTHREEGraphVertices: _l,
  DrawTHREEGraphVerticesMutable: i_,
  DrawTHREEGraphEdgesThick: e_,
  DrawTHREEGraphEdgesThin: t_,
  DrawTHREEGraphEdgesThinMutable: n_,
  DrawThickPathFromNodeIds: Zg,
  AddBoxBasedImaging: ll,
  AddInModularityBasedPointGroups: qg,
  DrawThinEdgesFromEdgeMap: gl,
  DrawThickEdgesFromEdgeMap: ml,
  AddCylinderBasedImaging: Yg,
  DrawSimplifiedEdges: pl,
  ChangeTheVertexColours: jg,
  ResetVertexColors: o_,
  DrawTHREEBoxBasedVertices: Jg,
  DrawTHREEBoxBasedVerticesMutable: Qg
}, _c = { type: "change" }, za = { type: "start" }, vl = { type: "end" }, Er = new Yi(), vc = new Kt(), c_ = Math.cos(70 * Qd.DEG2RAD), lt = new N(), Rt = 2 * Math.PI, Ke = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, ws = 1e-6;
class l_ extends Rg {
  constructor(e, n = null) {
    super(e, n), this.state = Ke.NONE, this.enabled = !0, this.target = new N(), this.cursor = new N(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: _i.ROTATE, MIDDLE: _i.DOLLY, RIGHT: _i.PAN }, this.touches = { ONE: fi.ROTATE, TWO: fi.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._domElementKeyEvents = null, this._lastPosition = new N(), this._lastQuaternion = new Dn(), this._lastTargetPosition = new N(), this._quat = new Dn().setFromUnitVectors(e.up, new N(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new gc(), this._sphericalDelta = new gc(), this._scale = 1, this._panOffset = new N(), this._rotateStart = new we(), this._rotateEnd = new we(), this._rotateDelta = new we(), this._panStart = new we(), this._panEnd = new we(), this._panDelta = new we(), this._dollyStart = new we(), this._dollyEnd = new we(), this._dollyDelta = new we(), this._dollyDirection = new N(), this._mouse = new we(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = d_.bind(this), this._onPointerDown = h_.bind(this), this._onPointerUp = f_.bind(this), this._onContextMenu = x_.bind(this), this._onMouseWheel = m_.bind(this), this._onKeyDown = g_.bind(this), this._onTouchStart = __.bind(this), this._onTouchMove = v_.bind(this), this._onMouseDown = u_.bind(this), this._onMouseMove = p_.bind(this), this._interceptControlDown = M_.bind(this), this._interceptControlUp = y_.bind(this), this.domElement !== null && this.connect(), this.update();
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
  listenToKeyEvents(e) {
    e.addEventListener("keydown", this._onKeyDown), this._domElementKeyEvents = e;
  }
  stopListenToKeyEvents() {
    this._domElementKeyEvents !== null && (this._domElementKeyEvents.removeEventListener("keydown", this._onKeyDown), this._domElementKeyEvents = null);
  }
  saveState() {
    this.target0.copy(this.target), this.position0.copy(this.object.position), this.zoom0 = this.object.zoom;
  }
  reset() {
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(_c), this.update(), this.state = Ke.NONE;
  }
  update(e = null) {
    const n = this.object.position;
    lt.copy(n).sub(this.target), lt.applyQuaternion(this._quat), this._spherical.setFromVector3(lt), this.autoRotate && this.state === Ke.NONE && this._rotateLeft(this._getAutoRotationAngle(e)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let i = this.minAzimuthAngle, r = this.maxAzimuthAngle;
    isFinite(i) && isFinite(r) && (i < -Math.PI ? i += Rt : i > Math.PI && (i -= Rt), r < -Math.PI ? r += Rt : r > Math.PI && (r -= Rt), i <= r ? this._spherical.theta = Math.max(i, Math.min(r, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (i + r) / 2 ? Math.max(i, this._spherical.theta) : Math.min(r, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
    let s = !1;
    if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera)
      this._spherical.radius = this._clampDistance(this._spherical.radius);
    else {
      const a = this._spherical.radius;
      this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale), s = a != this._spherical.radius;
    }
    if (lt.setFromSpherical(this._spherical), lt.applyQuaternion(this._quatInverse), n.copy(this.target).add(lt), this.object.lookAt(this.target), this.enableDamping === !0 ? (this._sphericalDelta.theta *= 1 - this.dampingFactor, this._sphericalDelta.phi *= 1 - this.dampingFactor, this._panOffset.multiplyScalar(1 - this.dampingFactor)) : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)), this.zoomToCursor && this._performCursorZoom) {
      let a = null;
      if (this.object.isPerspectiveCamera) {
        const o = lt.length();
        a = this._clampDistance(o * this._scale);
        const c = o - a;
        this.object.position.addScaledVector(this._dollyDirection, c), this.object.updateMatrixWorld(), s = !!c;
      } else if (this.object.isOrthographicCamera) {
        const o = new N(this._mouse.x, this._mouse.y, 0);
        o.unproject(this.object);
        const c = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), s = c !== this.object.zoom;
        const l = new N(this._mouse.x, this._mouse.y, 0);
        l.unproject(this.object), this.object.position.sub(l).add(o), this.object.updateMatrixWorld(), a = lt.length();
      } else
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = !1;
      a !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position) : (Er.origin.copy(this.object.position), Er.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(Er.direction)) < c_ ? this.object.lookAt(this.target) : (vc.setFromNormalAndCoplanarPoint(this.object.up, this.target), Er.intersectPlane(vc, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const a = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), a !== this.object.zoom && (this.object.updateProjectionMatrix(), s = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, s || this._lastPosition.distanceToSquared(this.object.position) > ws || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > ws || this._lastTargetPosition.distanceToSquared(this.target) > ws ? (this.dispatchEvent(_c), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(e) {
    return e !== null ? Rt / 60 * this.autoRotateSpeed * e : Rt / 60 / 60 * this.autoRotateSpeed;
  }
  _getZoomScale(e) {
    const n = Math.abs(e * 0.01);
    return Math.pow(0.95, this.zoomSpeed * n);
  }
  _rotateLeft(e) {
    this._sphericalDelta.theta -= e;
  }
  _rotateUp(e) {
    this._sphericalDelta.phi -= e;
  }
  _panLeft(e, n) {
    lt.setFromMatrixColumn(n, 0), lt.multiplyScalar(-e), this._panOffset.add(lt);
  }
  _panUp(e, n) {
    this.screenSpacePanning === !0 ? lt.setFromMatrixColumn(n, 1) : (lt.setFromMatrixColumn(n, 0), lt.crossVectors(this.object.up, lt)), lt.multiplyScalar(e), this._panOffset.add(lt);
  }
  // deltaX and deltaY are in pixels; right and down are positive
  _pan(e, n) {
    const i = this.domElement;
    if (this.object.isPerspectiveCamera) {
      const r = this.object.position;
      lt.copy(r).sub(this.target);
      let s = lt.length();
      s *= Math.tan(this.object.fov / 2 * Math.PI / 180), this._panLeft(2 * e * s / i.clientHeight, this.object.matrix), this._panUp(2 * n * s / i.clientHeight, this.object.matrix);
    } else this.object.isOrthographicCamera ? (this._panLeft(e * (this.object.right - this.object.left) / this.object.zoom / i.clientWidth, this.object.matrix), this._panUp(n * (this.object.top - this.object.bottom) / this.object.zoom / i.clientHeight, this.object.matrix)) : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."), this.enablePan = !1);
  }
  _dollyOut(e) {
    this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale /= e : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = !1);
  }
  _dollyIn(e) {
    this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale *= e : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = !1);
  }
  _updateZoomParameters(e, n) {
    if (!this.zoomToCursor)
      return;
    this._performCursorZoom = !0;
    const i = this.domElement.getBoundingClientRect(), r = e - i.left, s = n - i.top, a = i.width, o = i.height;
    this._mouse.x = r / a * 2 - 1, this._mouse.y = -(s / o) * 2 + 1, this._dollyDirection.set(this._mouse.x, this._mouse.y, 1).unproject(this.object).sub(this.object.position).normalize();
  }
  _clampDistance(e) {
    return Math.max(this.minDistance, Math.min(this.maxDistance, e));
  }
  //
  // event callbacks - update the object state
  //
  _handleMouseDownRotate(e) {
    this._rotateStart.set(e.clientX, e.clientY);
  }
  _handleMouseDownDolly(e) {
    this._updateZoomParameters(e.clientX, e.clientX), this._dollyStart.set(e.clientX, e.clientY);
  }
  _handleMouseDownPan(e) {
    this._panStart.set(e.clientX, e.clientY);
  }
  _handleMouseMoveRotate(e) {
    this._rotateEnd.set(e.clientX, e.clientY), this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const n = this.domElement;
    this._rotateLeft(Rt * this._rotateDelta.x / n.clientHeight), this._rotateUp(Rt * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
  }
  _handleMouseMoveDolly(e) {
    this._dollyEnd.set(e.clientX, e.clientY), this._dollyDelta.subVectors(this._dollyEnd, this._dollyStart), this._dollyDelta.y > 0 ? this._dollyOut(this._getZoomScale(this._dollyDelta.y)) : this._dollyDelta.y < 0 && this._dollyIn(this._getZoomScale(this._dollyDelta.y)), this._dollyStart.copy(this._dollyEnd), this.update();
  }
  _handleMouseMovePan(e) {
    this._panEnd.set(e.clientX, e.clientY), this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd), this.update();
  }
  _handleMouseWheel(e) {
    this._updateZoomParameters(e.clientX, e.clientY), e.deltaY < 0 ? this._dollyIn(this._getZoomScale(e.deltaY)) : e.deltaY > 0 && this._dollyOut(this._getZoomScale(e.deltaY)), this.update();
  }
  _handleKeyDown(e) {
    let n = !1;
    switch (e.code) {
      case this.keys.UP:
        e.ctrlKey || e.metaKey || e.shiftKey ? this._rotateUp(Rt * this.rotateSpeed / this.domElement.clientHeight) : this._pan(0, this.keyPanSpeed), n = !0;
        break;
      case this.keys.BOTTOM:
        e.ctrlKey || e.metaKey || e.shiftKey ? this._rotateUp(-Rt * this.rotateSpeed / this.domElement.clientHeight) : this._pan(0, -this.keyPanSpeed), n = !0;
        break;
      case this.keys.LEFT:
        e.ctrlKey || e.metaKey || e.shiftKey ? this._rotateLeft(Rt * this.rotateSpeed / this.domElement.clientHeight) : this._pan(this.keyPanSpeed, 0), n = !0;
        break;
      case this.keys.RIGHT:
        e.ctrlKey || e.metaKey || e.shiftKey ? this._rotateLeft(-Rt * this.rotateSpeed / this.domElement.clientHeight) : this._pan(-this.keyPanSpeed, 0), n = !0;
        break;
    }
    n && (e.preventDefault(), this.update());
  }
  _handleTouchStartRotate(e) {
    if (this._pointers.length === 1)
      this._rotateStart.set(e.pageX, e.pageY);
    else {
      const n = this._getSecondPointerPosition(e), i = 0.5 * (e.pageX + n.x), r = 0.5 * (e.pageY + n.y);
      this._rotateStart.set(i, r);
    }
  }
  _handleTouchStartPan(e) {
    if (this._pointers.length === 1)
      this._panStart.set(e.pageX, e.pageY);
    else {
      const n = this._getSecondPointerPosition(e), i = 0.5 * (e.pageX + n.x), r = 0.5 * (e.pageY + n.y);
      this._panStart.set(i, r);
    }
  }
  _handleTouchStartDolly(e) {
    const n = this._getSecondPointerPosition(e), i = e.pageX - n.x, r = e.pageY - n.y, s = Math.sqrt(i * i + r * r);
    this._dollyStart.set(0, s);
  }
  _handleTouchStartDollyPan(e) {
    this.enableZoom && this._handleTouchStartDolly(e), this.enablePan && this._handleTouchStartPan(e);
  }
  _handleTouchStartDollyRotate(e) {
    this.enableZoom && this._handleTouchStartDolly(e), this.enableRotate && this._handleTouchStartRotate(e);
  }
  _handleTouchMoveRotate(e) {
    if (this._pointers.length == 1)
      this._rotateEnd.set(e.pageX, e.pageY);
    else {
      const i = this._getSecondPointerPosition(e), r = 0.5 * (e.pageX + i.x), s = 0.5 * (e.pageY + i.y);
      this._rotateEnd.set(r, s);
    }
    this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const n = this.domElement;
    this._rotateLeft(Rt * this._rotateDelta.x / n.clientHeight), this._rotateUp(Rt * this._rotateDelta.y / n.clientHeight), this._rotateStart.copy(this._rotateEnd);
  }
  _handleTouchMovePan(e) {
    if (this._pointers.length === 1)
      this._panEnd.set(e.pageX, e.pageY);
    else {
      const n = this._getSecondPointerPosition(e), i = 0.5 * (e.pageX + n.x), r = 0.5 * (e.pageY + n.y);
      this._panEnd.set(i, r);
    }
    this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd);
  }
  _handleTouchMoveDolly(e) {
    const n = this._getSecondPointerPosition(e), i = e.pageX - n.x, r = e.pageY - n.y, s = Math.sqrt(i * i + r * r);
    this._dollyEnd.set(0, s), this._dollyDelta.set(0, Math.pow(this._dollyEnd.y / this._dollyStart.y, this.zoomSpeed)), this._dollyOut(this._dollyDelta.y), this._dollyStart.copy(this._dollyEnd);
    const a = (e.pageX + n.x) * 0.5, o = (e.pageY + n.y) * 0.5;
    this._updateZoomParameters(a, o);
  }
  _handleTouchMoveDollyPan(e) {
    this.enableZoom && this._handleTouchMoveDolly(e), this.enablePan && this._handleTouchMovePan(e);
  }
  _handleTouchMoveDollyRotate(e) {
    this.enableZoom && this._handleTouchMoveDolly(e), this.enableRotate && this._handleTouchMoveRotate(e);
  }
  // pointers
  _addPointer(e) {
    this._pointers.push(e.pointerId);
  }
  _removePointer(e) {
    delete this._pointerPositions[e.pointerId];
    for (let n = 0; n < this._pointers.length; n++)
      if (this._pointers[n] == e.pointerId) {
        this._pointers.splice(n, 1);
        return;
      }
  }
  _isTrackingPointer(e) {
    for (let n = 0; n < this._pointers.length; n++)
      if (this._pointers[n] == e.pointerId) return !0;
    return !1;
  }
  _trackPointer(e) {
    let n = this._pointerPositions[e.pointerId];
    n === void 0 && (n = new we(), this._pointerPositions[e.pointerId] = n), n.set(e.pageX, e.pageY);
  }
  _getSecondPointerPosition(e) {
    const n = e.pointerId === this._pointers[0] ? this._pointers[1] : this._pointers[0];
    return this._pointerPositions[n];
  }
  //
  _customWheelEvent(e) {
    const n = e.deltaMode, i = {
      clientX: e.clientX,
      clientY: e.clientY,
      deltaY: e.deltaY
    };
    switch (n) {
      case 1:
        i.deltaY *= 16;
        break;
      case 2:
        i.deltaY *= 100;
        break;
    }
    return e.ctrlKey && !this._controlActive && (i.deltaY *= 10), i;
  }
}
function h_(t) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(t.pointerId), this.domElement.addEventListener("pointermove", this._onPointerMove), this.domElement.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(t) && (this._addPointer(t), t.pointerType === "touch" ? this._onTouchStart(t) : this._onMouseDown(t)));
}
function d_(t) {
  this.enabled !== !1 && (t.pointerType === "touch" ? this._onTouchMove(t) : this._onMouseMove(t));
}
function f_(t) {
  switch (this._removePointer(t), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(t.pointerId), this.domElement.removeEventListener("pointermove", this._onPointerMove), this.domElement.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(vl), this.state = Ke.NONE;
      break;
    case 1:
      const e = this._pointers[0], n = this._pointerPositions[e];
      this._onTouchStart({ pointerId: e, pageX: n.x, pageY: n.y });
      break;
  }
}
function u_(t) {
  let e;
  switch (t.button) {
    case 0:
      e = this.mouseButtons.LEFT;
      break;
    case 1:
      e = this.mouseButtons.MIDDLE;
      break;
    case 2:
      e = this.mouseButtons.RIGHT;
      break;
    default:
      e = -1;
  }
  switch (e) {
    case _i.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(t), this.state = Ke.DOLLY;
      break;
    case _i.ROTATE:
      if (t.ctrlKey || t.metaKey || t.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(t), this.state = Ke.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(t), this.state = Ke.ROTATE;
      }
      break;
    case _i.PAN:
      if (t.ctrlKey || t.metaKey || t.shiftKey) {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(t), this.state = Ke.ROTATE;
      } else {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(t), this.state = Ke.PAN;
      }
      break;
    default:
      this.state = Ke.NONE;
  }
  this.state !== Ke.NONE && this.dispatchEvent(za);
}
function p_(t) {
  switch (this.state) {
    case Ke.ROTATE:
      if (this.enableRotate === !1) return;
      this._handleMouseMoveRotate(t);
      break;
    case Ke.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseMoveDolly(t);
      break;
    case Ke.PAN:
      if (this.enablePan === !1) return;
      this._handleMouseMovePan(t);
      break;
  }
}
function m_(t) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== Ke.NONE || (t.preventDefault(), this.dispatchEvent(za), this._handleMouseWheel(this._customWheelEvent(t)), this.dispatchEvent(vl));
}
function g_(t) {
  this.enabled === !1 || this.enablePan === !1 || this._handleKeyDown(t);
}
function __(t) {
  switch (this._trackPointer(t), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case fi.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(t), this.state = Ke.TOUCH_ROTATE;
          break;
        case fi.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(t), this.state = Ke.TOUCH_PAN;
          break;
        default:
          this.state = Ke.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case fi.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(t), this.state = Ke.TOUCH_DOLLY_PAN;
          break;
        case fi.DOLLY_ROTATE:
          if (this.enableZoom === !1 && this.enableRotate === !1) return;
          this._handleTouchStartDollyRotate(t), this.state = Ke.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = Ke.NONE;
      }
      break;
    default:
      this.state = Ke.NONE;
  }
  this.state !== Ke.NONE && this.dispatchEvent(za);
}
function v_(t) {
  switch (this._trackPointer(t), this.state) {
    case Ke.TOUCH_ROTATE:
      if (this.enableRotate === !1) return;
      this._handleTouchMoveRotate(t), this.update();
      break;
    case Ke.TOUCH_PAN:
      if (this.enablePan === !1) return;
      this._handleTouchMovePan(t), this.update();
      break;
    case Ke.TOUCH_DOLLY_PAN:
      if (this.enableZoom === !1 && this.enablePan === !1) return;
      this._handleTouchMoveDollyPan(t), this.update();
      break;
    case Ke.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === !1 && this.enableRotate === !1) return;
      this._handleTouchMoveDollyRotate(t), this.update();
      break;
    default:
      this.state = Ke.NONE;
  }
}
function x_(t) {
  this.enabled !== !1 && t.preventDefault();
}
function M_(t) {
  t.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function y_(t) {
  t.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
new N();
new Kt();
new N();
function xc(t, e) {
  const n = t.edges.get(e);
  return n ? {
    edgeId: e,
    start: n.start,
    end: n.end,
    data: n.data ?? {}
  } : null;
}
function Mc(t, e) {
  var i, r;
  const n = t.nodes.get(e);
  return {
    nodeId: e,
    data: (n == null ? void 0 : n.data) ?? {},
    neighbours: ((i = n == null ? void 0 : n.neighbours) == null ? void 0 : i.slice()) ?? [],
    position: ((r = n == null ? void 0 : n.data) == null ? void 0 : r.pos) ?? void 0
  };
}
class S_ {
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/constructor
  // intent: Initialize InteractionLayer raycaster, options, bound listeners, and attach DOM listeners.
  // contract: Set scene, camera, domElement, graph, options, controls = options.controls; create raycaster = new THREE.Raycaster() (setting params.Line = { threshold: 5 } and params.Points = { threshold: 10 }), mouse = new THREE.Vector2(); set hoverEnabled = options.hoverEnabled !== false, lastHoverNodeId = null, lastHoverEdgeId = null, dragNodeId = null, wasDragging = false; bind boundOnClick = this.onClick.bind(this), boundOnPointerMove = this.onPointerMove.bind(this), boundOnPointerDown = this.onPointerDown.bind(this), boundOnPointerUp = this.onPointerUp.bind(this); check dragEnabled = !!(options.enableNodeDrag && options.onNodeDrag); attach click -> boundOnClick, if (this.hoverEnabled || dragEnabled) attach pointermove -> boundOnPointerMove, if (dragEnabled) attach pointerdown -> boundOnPointerDown, pointerup -> boundOnPointerUp, pointerleave -> boundOnPointerUp.
  constructor(e, n, i, r, s) {
    this.scene = e, this.camera = n, this.domElement = i, this.graph = r, this.options = s, this.controls = s.controls, this.raycaster = new wg(), this.raycaster.params.Line = { threshold: 5 }, this.raycaster.params.Points = { threshold: 10 }, this.mouse = new we(), this.hoverEnabled = s.hoverEnabled !== !1, this.lastHoverNodeId = null, this.lastHoverEdgeId = null, this.dragNodeId = null, this.wasDragging = !1, this.boundOnClick = this.onClick.bind(this), this.boundOnPointerMove = this.onPointerMove.bind(this), this.boundOnPointerDown = this.onPointerDown.bind(this), this.boundOnPointerUp = this.onPointerUp.bind(this);
    const a = !!(s.enableNodeDrag && s.onNodeDrag);
    this.domElement.addEventListener("click", this.boundOnClick), (this.hoverEnabled || a) && this.domElement.addEventListener("pointermove", this.boundOnPointerMove), a && (this.domElement.addEventListener("pointerdown", this.boundOnPointerDown), this.domElement.addEventListener("pointerup", this.boundOnPointerUp), this.domElement.addEventListener("pointerleave", this.boundOnPointerUp));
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
  fireHoverCallbacks(e, n) {
    if (this.options.onNodeHover && (e != null ? e !== this.lastHoverNodeId && (this.lastHoverNodeId = e, this.options.onNodeHover(Mc(this.graph, e))) : this.lastHoverNodeId != null && (this.lastHoverNodeId = null, this.options.onNodeHover(null))), this.options.onEdgeHover)
      if (n != null) {
        if (n !== this.lastHoverEdgeId) {
          this.lastHoverEdgeId = n;
          const i = xc(this.graph, n);
          i && this.options.onEdgeHover(i);
        }
      } else
        this.lastHoverEdgeId != null && (this.lastHoverEdgeId = null, this.options.onEdgeHover(null));
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/getDragPosition
  // intent: Project current mouse ray onto camera-facing plane through dragged node's position.
  // contract: _planeNormal, _plane, _intersectPoint are in scope (do NOT import). Look up const pos = this.graph.nodes.get(nodeId)?.data?.pos; if (!pos) return null; Set _planeNormal.set(0, 0, -1).applyQuaternion(this.camera.quaternion); _plane.setFromNormalAndCoplanarPoint(_planeNormal, new THREE.Vector3(pos.x, pos.y, pos.z)); this.raycaster.setFromCamera(this.mouse, this.camera); if (this.raycaster.ray.intersectPlane(_plane, _intersectPoint)) return { x: _intersectPoint.x, y: _intersectPoint.y, z: _intersectPoint.z }; return null;.
  getDragPosition(e) {
    var a, o;
    const n = (o = (a = this.graph.nodes.get(e)) == null ? void 0 : a.data) == null ? void 0 : o.pos;
    if (!n) return null;
    const i = new N(0, 0, -1);
    i.applyQuaternion(this.camera.quaternion);
    const r = new Kt();
    r.setFromNormalAndCoplanarPoint(i, new N(n.x, n.y, n.z)), this.raycaster.setFromCamera(this.mouse, this.camera);
    const s = new N();
    return this.raycaster.ray.intersectPlane(r, s) ? { x: s.x, y: s.y, z: s.z } : null;
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/getMouseNDC
  // intent: Compute normalized device coordinates in this.mouse from DOM mouse/pointer event.
  // contract: Let el = this.domElement as HTMLCanvasElement; target = event.target as HTMLElement. If (target === el) { this.mouse.x = (event.offsetX / el.offsetWidth) * 2 - 1; this.mouse.y = -(event.offsetY / el.offsetHeight) * 2 + 1; } else { const rect = el.getBoundingClientRect(); this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1; this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1; }
  getMouseNDC(e) {
    const n = this.domElement;
    if (e.target === n)
      this.mouse.x = e.offsetX / n.offsetWidth * 2 - 1, this.mouse.y = -(e.offsetY / n.offsetHeight) * 2 + 1;
    else {
      const r = n.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) / r.width * 2 - 1, this.mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    }
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/onClick
  // intent: Handle click events by picking node/edge unless click followed a drag.
  // contract: buildNodePickDetails and buildEdgePickDetails are in scope (do NOT import). If (this.wasDragging) { this.wasDragging = false; return; } Call this.getMouseNDC(event); const { nodeId, edgeId } = this.pick(); If (nodeId != null && this.options.onNodeClick) this.options.onNodeClick(buildNodePickDetails(this.graph, nodeId)); If (edgeId != null && this.options.onEdgeClick) { const details = buildEdgePickDetails(this.graph, edgeId); if (details) this.options.onEdgeClick(details); }
  onClick(e) {
    if (this.wasDragging) {
      this.wasDragging = !1;
      return;
    }
    this.getMouseNDC(e);
    const { nodeId: n, edgeId: i } = this.pick();
    if (n != null && this.options.onNodeClick && this.options.onNodeClick(Mc(this.graph, n)), i != null && this.options.onEdgeClick) {
      const r = xc(this.graph, i);
      r && this.options.onEdgeClick(r);
    }
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/onPointerDown
  // intent: Start node drag on primary mouse button if a node is picked.
  // contract: Set this.wasDragging = false; if (event.button !== 0) return; Call this.getMouseNDC(event); const { nodeId } = this.pick(); If (nodeId != null && this.options.enableNodeDrag && this.options.onNodeDrag) { this.dragNodeId = nodeId; if (this.controls) this.controls.enabled = false; }
  onPointerDown(e) {
    if (this.wasDragging = !1, e.button !== 0) return;
    this.getMouseNDC(e);
    const { nodeId: n } = this.pick();
    n != null && this.options.enableNodeDrag && this.options.onNodeDrag && (this.dragNodeId = n, this.controls && (this.controls.enabled = !1));
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/onPointerMove
  // intent: Update dragged node position or perform hover picking on pointer move.
  // contract: Call this.getMouseNDC(event); If (this.dragNodeId != null && this.options.onNodeDrag) { const newPos = this.getDragPosition(this.dragNodeId); if (newPos) this.options.onNodeDrag(this.dragNodeId, newPos); return; } If (!this.hoverEnabled) return; const { nodeId, edgeId } = this.pick(); this.fireHoverCallbacks(nodeId, edgeId);
  onPointerMove(e) {
    if (this.getMouseNDC(e), this.dragNodeId != null && this.options.onNodeDrag) {
      const r = this.getDragPosition(this.dragNodeId);
      r && this.options.onNodeDrag(this.dragNodeId, r);
      return;
    }
    if (!this.hoverEnabled) return;
    const { nodeId: n, edgeId: i } = this.pick();
    this.fireHoverCallbacks(n, i);
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/onPointerUp
  // intent: Finish node drag, mark wasDragging, and re-enable OrbitControls.
  // contract: If (this.dragNodeId != null) { this.wasDragging = true; this.dragNodeId = null; if (this.controls) this.controls.enabled = true; }
  onPointerUp(e) {
    this.dragNodeId != null && (this.wasDragging = !0, this.dragNodeId = null, this.controls && (this.controls.enabled = !0));
  }
  // slate: nodes/Drawing/InteractionLayer/InteractionLayer/pick
  // intent: Raycast scene and return nearest picked nodeId or edgeId (preferring node on ties).
  // contract: IMPORTANT: Start method signature with `private pick(): { nodeId: number | null; edgeId: number | null }` (keep `private` modifier!). resolveNodeId and resolveEdgeId are in scope (do NOT import). Call this.raycaster.setFromCamera(this.mouse, this.camera); intersects = this.raycaster.intersectObject(this.scene, true). Track nearest nodeId (nodeDistance = Infinity) and edgeId (edgeDistance = Infinity) across hits using resolveNodeId(hit) and resolveEdgeId(hit). If (nodeId != null && edgeId != null && nodeDistance <= edgeDistance) edgeId = null; else if (nodeId != null && edgeId != null) nodeId = null; Return { nodeId, edgeId }. NOTE FOR TESTS: To mock raycaster.intersectObject under strict TS, assign `(l as unknown as { raycaster: { intersectObject: unknown } }).raycaster.intersectObject = () => [...];` (cast through unknown, do NOT assign an untyped function directly to THREE.Raycaster.intersectObject).
  pick() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const e = this.raycaster.intersectObject(this.scene, !0);
    let n = null, i = null, r = 1 / 0, s = 1 / 0;
    for (const a of e) {
      const o = T_(a), c = E_(a);
      o !== null && a.distance < r && (r = a.distance, n = o), c !== null && a.distance < s && (s = a.distance, i = c);
    }
    return n !== null && i !== null && (r <= s ? i = null : n = null), { nodeId: n, edgeId: i };
  }
}
function E_(t) {
  const { edgeId: e, segmentEdgeIds: n } = t.object.userData;
  return n && t.index != null ? n[Math.floor(t.index / 2)] ?? null : e ?? null;
}
function T_(t) {
  var n, i;
  const e = t.object;
  if (e instanceof Na) {
    const r = (i = (n = e.geometry) == null ? void 0 : n.attributes) == null ? void 0 : i.label;
    return r && t.index != null ? r.array[t.index] ?? null : null;
  }
  if (e instanceof sl && t.instanceId != null) {
    const r = e.userData.nodeIds;
    return r && t.instanceId < r.length ? r[t.instanceId] : null;
  }
  return null;
}
class b_ {
  // slate: nodes/Drawing/GraphDrawer/GraphDrawer3d/constructor
  // intent: Initialize GraphDrawer3d canvas, dimensions, scene resource maps, and optional graph.
  // contract: Set this.canvas = GraphDrawerOptions3d.canvas; this.width = GraphDrawerOptions3d.width; this.height = GraphDrawerOptions3d.height; this.geometryMap = new Map(); this.materialMap = new Map(); this.meshMap = new Map(); this.graphs = new Map(); if (GraphDrawerOptions3d.graph) this.graphs.set(0, GraphDrawerOptions3d.graph);.
  constructor(e) {
    this.canvas = e.canvas, this.width = e.width, this.height = e.height, this.geometryMap = /* @__PURE__ */ new Map(), this.materialMap = /* @__PURE__ */ new Map(), this.meshMap = /* @__PURE__ */ new Map(), this.graphs = /* @__PURE__ */ new Map(), e.graph && this.graphs.set(0, e.graph);
  }
  // slate: nodes/Drawing/GraphDrawer/GraphDrawer3d/addVisElement
  // intent: Add a Three.js visual element to the drawer scene.
  // contract: Call this.scene.add(element);.
  addVisElement(e) {
    this.scene.add(e);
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
  enableInteraction(e) {
    this.disableInteraction();
    const n = { ...e, controls: e.controls ?? this.controls };
    this.interactionLayer = new S_(this.scene, this.camera, this.renderer.domElement, e.graph, n);
  }
  // slate: nodes/Drawing/GraphDrawer/GraphDrawer3d/init
  // intent: Initialize PerspectiveCamera, Scene, WebGLRenderer, lights, OrbitControls, and log init duration.
  // contract: Exact steps: const t1 = performance.now(); MUST call this.camera = new THREE.PerspectiveCamera(); with ZERO arguments (preserving Three.js defaults fov=50, near=0.1, far=2000; do NOT pass 75 or 1000). this.scene = new THREE.Scene(); this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true }); this.renderer.setSize(this.width, this.height); this.renderer.setClearColor(0xff00ff, 0); this.camera.aspect = this.width / this.height; this.camera.updateProjectionMatrix(); this.scene.add(new THREE.AmbientLight(0xffffff)); const DirectionalLight = new THREE.DirectionalLight(0xffffff, 1); DirectionalLight.position.set(0, 10, 0); this.scene.add(DirectionalLight); this.controls = new OrbitControls(this.camera, this.renderer.domElement); this.camera.position.set(0, 100, 100); this.controls.autoRotate = true; this.controls.maxPolarAngle = Math.PI * 0.5; this.controls.maxDistance = 10000; this.controls.minDistance = 10; this.controls.update(); const t2 = performance.now(); console.log("initialization has finished"); console.log(`Time to initialize ${t2 - t1} milliseconds`);. NOTE FOR TESTS: await d.init(); assert d.camera.fov === 50, d.camera.far === 2000, d.camera.aspect === 1.5, d.controls.autoRotate === true, d.scene.children.length === 2; pass canvas: {} as HTMLCanvasElement; NEVER call document.createElement or jest/vi.
  async init() {
    const e = performance.now();
    this.camera = new Bt(), this.scene = new mg(), this.renderer = new pg({ canvas: this.canvas, antialias: !0 }), this.renderer.setSize(this.width, this.height), this.renderer.setClearColor(16711935, 0), this.camera.aspect = this.width / this.height, this.camera.updateProjectionMatrix(), this.scene.add(new Ag(16777215));
    const n = new bg(16777215, 1);
    n.position.set(0, 10, 0), this.scene.add(n), this.controls = new l_(this.camera, this.renderer.domElement), this.camera.position.set(0, 100, 100), this.controls.autoRotate = !0, this.controls.maxPolarAngle = Math.PI * 0.5, this.controls.maxDistance = 1e4, this.controls.minDistance = 10, this.controls.update();
    const i = performance.now();
    console.log("initialization has finished"), console.log(`Time to initialize ${i - e} milliseconds`);
  }
  // slate: nodes/Drawing/GraphDrawer/GraphDrawer3d/rendercall
  // intent: Render the scene with the active camera and update OrbitControls.
  // contract: Call this.renderer.render(this.scene, this.camera); this.controls.update();.
  rendercall() {
    this.renderer.render(this.scene, this.camera), this.controls.update();
  }
}
const kS = {
  GraphDrawer3d: b_
};
async function A_(t, e) {
  wn(t, "n"), ct(e, "p", 0, 1);
  const n = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
  let r = 0;
  for (let s = 0; s < t; s++)
    n.set(s, new Ln({}));
  for (let s = 0; s < t; s++)
    for (let a = s + 1; a < t; a++)
      e > Math.random() && (i.set(r, new _n(s, a, {})), r += 1);
  return rn.create(n, i);
}
const VS = { GenerateErdosReyni_n_p: A_ };
function w_(t, e) {
  const n = D_(t, e), r = _a(n, 0);
  return R_(n, r, e);
}
function _a(t, e) {
  if (t.length === 0) return null;
  const n = xl(e), i = t.slice().sort((c, l) => c.point[n] - l.point[n]), r = Math.floor(i.length / 2), s = { item: i[r] }, a = _a(i.slice(0, r), e + 1), o = _a(i.slice(r + 1), e + 1);
  return a && (s.left = a), o && (s.right = o), s;
}
function R_(t, e, n) {
  const i = n * n, r = /* @__PURE__ */ new Map();
  for (const s of t) {
    const a = [];
    va(e, s.point, i, 0, a), r.set(s.nodeId, a);
  }
  return r;
}
function va(t, e, n, i, r) {
  P_(e, t.item.point) <= n && r.push(t.item.nodeId);
  const s = xl(i), a = e[s] - t.item.point[s], o = a <= 0 ? t.left : t.right, c = a <= 0 ? t.right : t.left;
  o && va(o, e, n, i + 1, r), a * a <= n && c && va(c, e, n, i + 1, r);
}
const C_ = ["x", "y", "z"];
function xl(t) {
  return C_[t % 3];
}
function P_(t, e) {
  const n = t.x - e.x, i = t.y - e.y, r = t.z - e.z;
  return n * n + i * i + r * r;
}
function D_(t, e) {
  ct(e, "radius", 0);
  for (const n of t)
    ct(n.point.x, "point coordinate"), ct(n.point.y, "point coordinate"), ct(n.point.z, "point coordinate");
  return t;
}
function L_() {
  return {
    cluster(t, e) {
      const { distanceThreshold: n } = e, i = t.get_position_map(), r = [];
      for (const [u, g] of i) r.push({ point: g, nodeId: u });
      if (r.length === 0) return { nodeToCluster: /* @__PURE__ */ new Map(), clusterCentroids: /* @__PURE__ */ new Map(), clusterIds: [] };
      const s = w_(r, n), a = new U_();
      for (const [u, g] of s)
        for (const _ of g) a.union(u, _);
      const o = /* @__PURE__ */ new Map();
      let c = 0;
      const l = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
      for (const { nodeId: u } of r) {
        const g = a.find(u);
        o.has(g) || o.set(g, c++);
        const _ = o.get(g);
        l.set(u, _), h.has(_) || h.set(_, []), h.get(_).push(u);
      }
      const d = /* @__PURE__ */ new Map();
      for (const [u, g] of h) {
        const _ = g.map((p) => i.get(p));
        d.set(u, wc(_));
      }
      const f = [...h.keys()];
      return { nodeToCluster: l, clusterCentroids: d, clusterIds: f };
    }
  };
}
function I_(t, e, n) {
  return e.cluster(t, n);
}
class U_ {
  // slate: nodes/Hierarchy/KDDistanceStrategy/UnionFind/constructor
  // intent: Initialize parent and size maps on a UnionFind instance.
  // contract: Set this.parent = new Map<number, number>(); and this.size = new Map<number, number>();.
  constructor() {
    this.parent = /* @__PURE__ */ new Map(), this.size = /* @__PURE__ */ new Map();
  }
  // slate: nodes/Hierarchy/KDDistanceStrategy/UnionFind/find
  // intent: Find canonical root of x iteratively with path compression.
  // contract: Do NOT use recursion. If (!this.parent.has(x)) { this.parent.set(x, x); this.size.set(x, 1); return x; } Walk let root = x; while (this.parent.get(root)! !== root) root = this.parent.get(root)!; Then compress path: let curr = x; while (curr !== root) { const next = this.parent.get(curr)!; this.parent.set(curr, root); curr = next; } Return root.
  find(e) {
    if (!this.parent.has(e))
      return this.parent.set(e, e), this.size.set(e, 1), e;
    let n = e;
    for (; this.parent.get(n) !== n; )
      n = this.parent.get(n);
    let i = e;
    for (; i !== n; ) {
      const r = this.parent.get(i);
      this.parent.set(i, n), i = r;
    }
    return n;
  }
  // slate: nodes/Hierarchy/KDDistanceStrategy/UnionFind/union
  // intent: Union sets containing x and y by size.
  // contract: Let px = this.find(x), py = this.find(y). If (px === py) return; if (this.size.get(px)! > this.size.get(py)!) [px, py] = [py, px]; this.parent.set(px, py); this.size.set(py, this.size.get(px)! + this.size.get(py)!);.
  union(e, n) {
    const i = this.find(e), r = this.find(n);
    if (i === r) return;
    let s = i, a = r;
    this.size.get(s) > this.size.get(a) && (s = r, a = i), this.parent.set(s, a), this.size.set(a, this.size.get(s) + this.size.get(a));
  }
}
async function Ml(t, e) {
  const n = /* @__PURE__ */ new Map();
  for (const o of e.clusterIds)
    n.set(o, new Ln({ pos: e.clusterCentroids.get(o) }));
  const i = /* @__PURE__ */ new Map();
  for (const o of t.edges.values()) {
    const c = e.nodeToCluster.get(o.start), l = e.nodeToCluster.get(o.end);
    if (c === void 0 || l === void 0 || c === l) continue;
    const h = Math.min(c, l), d = Math.max(c, l), f = `${h}:${d}`, u = i.get(f);
    u ? u.count++ : i.set(f, { a: h, b: d, count: 1 });
  }
  const r = /* @__PURE__ */ new Map();
  let s = 0;
  for (const { a: o, b: c, count: l } of i.values())
    r.set(s++, new _n(o, c, { count: l }));
  const a = new rn(n, r);
  return await a.initialize(), a;
}
async function N_(t, e) {
  const n = L_(), i = I_(t, n, e);
  return await Ml(t, i);
}
async function F_(t, e, n) {
  const i = O_(t, e, n);
  return await Ml(t, i);
}
function O_(t, e, n) {
  return e.cluster(t, n);
}
const GS = { clusterByDistance: N_, clusterByStrategy: F_ };
function WS(t, e, n, i) {
  if (wn(e, "n", 0), t.length !== e * e || n.length !== e || i.length !== e)
    throw new RangeError("matrix/vector dimensions must match n");
  for (let r = 0; r < e; r++) {
    let s = 0;
    for (let a = 0; a < e; a++)
      s += t[r * e + a] * n[a];
    i[r] = s;
  }
}
function XS(t) {
  let e = 0;
  for (let i = 0; i < t.length; i++)
    ct(t[i], "vector coordinate"), e += t[i] * t[i];
  const n = Math.sqrt(e);
  if (n > 0)
    for (let i = 0; i < t.length; i++)
      t[i] /= n;
}
var ue = 1e-6, Ue = typeof Float32Array < "u" ? Float32Array : Array, Yt = Math.random, yl = "zyx";
function tn(t) {
  return t >= 0 ? Math.round(t) : t % 0.5 === 0 ? Math.floor(t) : Math.round(t);
}
function z_(t) {
  Ue = t;
}
var B_ = Math.PI / 180, H_ = 180 / Math.PI;
function k_(t) {
  return t * B_;
}
function V_(t) {
  return t * H_;
}
function G_(t, e) {
  var n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : ue;
  return Math.abs(t - e) <= n * Math.max(1, Math.abs(t), Math.abs(e));
}
const W_ = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  ANGLE_ORDER: yl,
  get ARRAY_TYPE() {
    return Ue;
  },
  EPSILON: ue,
  RANDOM: Yt,
  equals: G_,
  round: tn,
  setMatrixArrayType: z_,
  toDegree: V_,
  toRadian: k_
}, Symbol.toStringTag, { value: "Module" }));
function X_() {
  var t = new Ue(4);
  return Ue != Float32Array && (t[1] = 0, t[2] = 0), t[0] = 1, t[3] = 1, t;
}
function q_(t) {
  var e = new Ue(4);
  return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e;
}
function $_(t, e) {
  return t[0] = e[0], t[1] = e[1], t[2] = e[2], t[3] = e[3], t;
}
function Y_(t) {
  return t[0] = 1, t[1] = 0, t[2] = 0, t[3] = 1, t;
}
function j_(t, e, n, i) {
  var r = new Ue(4);
  return r[0] = t, r[1] = e, r[2] = n, r[3] = i, r;
}
function K_(t, e, n, i, r) {
  return t[0] = e, t[1] = n, t[2] = i, t[3] = r, t;
}
function Z_(t, e) {
  if (t === e) {
    var n = e[1];
    t[1] = e[2], t[2] = n;
  } else
    t[0] = e[0], t[1] = e[2], t[2] = e[1], t[3] = e[3];
  return t;
}
function J_(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[3], a = n * s - r * i;
  return a ? (a = 1 / a, t[0] = s * a, t[1] = -i * a, t[2] = -r * a, t[3] = n * a, t) : null;
}
function Q_(t, e) {
  var n = e[0];
  return t[0] = e[3], t[1] = -e[1], t[2] = -e[2], t[3] = n, t;
}
function ev(t) {
  return t[0] * t[3] - t[2] * t[1];
}
function Sl(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = n[0], c = n[1], l = n[2], h = n[3];
  return t[0] = i * o + s * c, t[1] = r * o + a * c, t[2] = i * l + s * h, t[3] = r * l + a * h, t;
}
function tv(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = Math.sin(n), c = Math.cos(n);
  return t[0] = i * c + s * o, t[1] = r * c + a * o, t[2] = i * -o + s * c, t[3] = r * -o + a * c, t;
}
function nv(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = n[0], c = n[1];
  return t[0] = i * o, t[1] = r * o, t[2] = s * c, t[3] = a * c, t;
}
function iv(t, e) {
  var n = Math.sin(e), i = Math.cos(e);
  return t[0] = i, t[1] = n, t[2] = -n, t[3] = i, t;
}
function rv(t, e) {
  return t[0] = e[0], t[1] = 0, t[2] = 0, t[3] = e[1], t;
}
function sv(t) {
  return "mat2(" + t[0] + ", " + t[1] + ", " + t[2] + ", " + t[3] + ")";
}
function av(t) {
  return Math.sqrt(t[0] * t[0] + t[1] * t[1] + t[2] * t[2] + t[3] * t[3]);
}
function ov(t, e, n, i) {
  return t[2] = i[2] / i[0], n[0] = i[0], n[1] = i[1], n[3] = i[3] - t[2] * n[1], [t, e, n];
}
function cv(t, e, n) {
  return t[0] = e[0] + n[0], t[1] = e[1] + n[1], t[2] = e[2] + n[2], t[3] = e[3] + n[3], t;
}
function El(t, e, n) {
  return t[0] = e[0] - n[0], t[1] = e[1] - n[1], t[2] = e[2] - n[2], t[3] = e[3] - n[3], t;
}
function lv(t, e) {
  return t[0] === e[0] && t[1] === e[1] && t[2] === e[2] && t[3] === e[3];
}
function hv(t, e) {
  var n = t[0], i = t[1], r = t[2], s = t[3], a = e[0], o = e[1], c = e[2], l = e[3];
  return Math.abs(n - a) <= ue * Math.max(1, Math.abs(n), Math.abs(a)) && Math.abs(i - o) <= ue * Math.max(1, Math.abs(i), Math.abs(o)) && Math.abs(r - c) <= ue * Math.max(1, Math.abs(r), Math.abs(c)) && Math.abs(s - l) <= ue * Math.max(1, Math.abs(s), Math.abs(l));
}
function dv(t, e, n) {
  return t[0] = e[0] * n, t[1] = e[1] * n, t[2] = e[2] * n, t[3] = e[3] * n, t;
}
function fv(t, e, n, i) {
  return t[0] = e[0] + n[0] * i, t[1] = e[1] + n[1] * i, t[2] = e[2] + n[2] * i, t[3] = e[3] + n[3] * i, t;
}
var uv = Sl, pv = El;
const mv = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  LDU: ov,
  add: cv,
  adjoint: Q_,
  clone: q_,
  copy: $_,
  create: X_,
  determinant: ev,
  equals: hv,
  exactEquals: lv,
  frob: av,
  fromRotation: iv,
  fromScaling: rv,
  fromValues: j_,
  identity: Y_,
  invert: J_,
  mul: uv,
  multiply: Sl,
  multiplyScalar: dv,
  multiplyScalarAndAdd: fv,
  rotate: tv,
  scale: nv,
  set: K_,
  str: sv,
  sub: pv,
  subtract: El,
  transpose: Z_
}, Symbol.toStringTag, { value: "Module" }));
function gv() {
  var t = new Ue(6);
  return Ue != Float32Array && (t[1] = 0, t[2] = 0, t[4] = 0, t[5] = 0), t[0] = 1, t[3] = 1, t;
}
function _v(t) {
  var e = new Ue(6);
  return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e;
}
function vv(t, e) {
  return t[0] = e[0], t[1] = e[1], t[2] = e[2], t[3] = e[3], t[4] = e[4], t[5] = e[5], t;
}
function xv(t) {
  return t[0] = 1, t[1] = 0, t[2] = 0, t[3] = 1, t[4] = 0, t[5] = 0, t;
}
function Mv(t, e, n, i, r, s) {
  var a = new Ue(6);
  return a[0] = t, a[1] = e, a[2] = n, a[3] = i, a[4] = r, a[5] = s, a;
}
function yv(t, e, n, i, r, s, a) {
  return t[0] = e, t[1] = n, t[2] = i, t[3] = r, t[4] = s, t[5] = a, t;
}
function Sv(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[3], a = e[4], o = e[5], c = n * s - i * r;
  return c ? (c = 1 / c, t[0] = s * c, t[1] = -i * c, t[2] = -r * c, t[3] = n * c, t[4] = (r * o - s * a) * c, t[5] = (i * a - n * o) * c, t) : null;
}
function Ev(t) {
  return t[0] * t[3] - t[1] * t[2];
}
function Tl(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = e[4], c = e[5], l = n[0], h = n[1], d = n[2], f = n[3], u = n[4], g = n[5];
  return t[0] = i * l + s * h, t[1] = r * l + a * h, t[2] = i * d + s * f, t[3] = r * d + a * f, t[4] = i * u + s * g + o, t[5] = r * u + a * g + c, t;
}
function Tv(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = e[4], c = e[5], l = Math.sin(n), h = Math.cos(n);
  return t[0] = i * h + s * l, t[1] = r * h + a * l, t[2] = i * -l + s * h, t[3] = r * -l + a * h, t[4] = o, t[5] = c, t;
}
function bv(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = e[4], c = e[5], l = n[0], h = n[1];
  return t[0] = i * l, t[1] = r * l, t[2] = s * h, t[3] = a * h, t[4] = o, t[5] = c, t;
}
function Av(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = e[4], c = e[5], l = n[0], h = n[1];
  return t[0] = i, t[1] = r, t[2] = s, t[3] = a, t[4] = i * l + s * h + o, t[5] = r * l + a * h + c, t;
}
function wv(t, e) {
  var n = Math.sin(e), i = Math.cos(e);
  return t[0] = i, t[1] = n, t[2] = -n, t[3] = i, t[4] = 0, t[5] = 0, t;
}
function Rv(t, e) {
  return t[0] = e[0], t[1] = 0, t[2] = 0, t[3] = e[1], t[4] = 0, t[5] = 0, t;
}
function Cv(t, e) {
  return t[0] = 1, t[1] = 0, t[2] = 0, t[3] = 1, t[4] = e[0], t[5] = e[1], t;
}
function Pv(t) {
  return "mat2d(" + t[0] + ", " + t[1] + ", " + t[2] + ", " + t[3] + ", " + t[4] + ", " + t[5] + ")";
}
function Dv(t) {
  return Math.sqrt(t[0] * t[0] + t[1] * t[1] + t[2] * t[2] + t[3] * t[3] + t[4] * t[4] + t[5] * t[5] + 1);
}
function Lv(t, e, n) {
  return t[0] = e[0] + n[0], t[1] = e[1] + n[1], t[2] = e[2] + n[2], t[3] = e[3] + n[3], t[4] = e[4] + n[4], t[5] = e[5] + n[5], t;
}
function bl(t, e, n) {
  return t[0] = e[0] - n[0], t[1] = e[1] - n[1], t[2] = e[2] - n[2], t[3] = e[3] - n[3], t[4] = e[4] - n[4], t[5] = e[5] - n[5], t;
}
function Iv(t, e, n) {
  return t[0] = e[0] * n, t[1] = e[1] * n, t[2] = e[2] * n, t[3] = e[3] * n, t[4] = e[4] * n, t[5] = e[5] * n, t;
}
function Uv(t, e, n, i) {
  return t[0] = e[0] + n[0] * i, t[1] = e[1] + n[1] * i, t[2] = e[2] + n[2] * i, t[3] = e[3] + n[3] * i, t[4] = e[4] + n[4] * i, t[5] = e[5] + n[5] * i, t;
}
function Nv(t, e) {
  return t[0] === e[0] && t[1] === e[1] && t[2] === e[2] && t[3] === e[3] && t[4] === e[4] && t[5] === e[5];
}
function Fv(t, e) {
  var n = t[0], i = t[1], r = t[2], s = t[3], a = t[4], o = t[5], c = e[0], l = e[1], h = e[2], d = e[3], f = e[4], u = e[5];
  return Math.abs(n - c) <= ue * Math.max(1, Math.abs(n), Math.abs(c)) && Math.abs(i - l) <= ue * Math.max(1, Math.abs(i), Math.abs(l)) && Math.abs(r - h) <= ue * Math.max(1, Math.abs(r), Math.abs(h)) && Math.abs(s - d) <= ue * Math.max(1, Math.abs(s), Math.abs(d)) && Math.abs(a - f) <= ue * Math.max(1, Math.abs(a), Math.abs(f)) && Math.abs(o - u) <= ue * Math.max(1, Math.abs(o), Math.abs(u));
}
var Ov = Tl, zv = bl;
const Bv = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  add: Lv,
  clone: _v,
  copy: vv,
  create: gv,
  determinant: Ev,
  equals: Fv,
  exactEquals: Nv,
  frob: Dv,
  fromRotation: wv,
  fromScaling: Rv,
  fromTranslation: Cv,
  fromValues: Mv,
  identity: xv,
  invert: Sv,
  mul: Ov,
  multiply: Tl,
  multiplyScalar: Iv,
  multiplyScalarAndAdd: Uv,
  rotate: Tv,
  scale: bv,
  set: yv,
  str: Pv,
  sub: zv,
  subtract: bl,
  translate: Av
}, Symbol.toStringTag, { value: "Module" }));
function Al() {
  var t = new Ue(9);
  return Ue != Float32Array && (t[1] = 0, t[2] = 0, t[3] = 0, t[5] = 0, t[6] = 0, t[7] = 0), t[0] = 1, t[4] = 1, t[8] = 1, t;
}
function Hv(t, e) {
  return t[0] = e[0], t[1] = e[1], t[2] = e[2], t[3] = e[4], t[4] = e[5], t[5] = e[6], t[6] = e[8], t[7] = e[9], t[8] = e[10], t;
}
function kv(t) {
  var e = new Ue(9);
  return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e[6] = t[6], e[7] = t[7], e[8] = t[8], e;
}
function Vv(t, e) {
  return t[0] = e[0], t[1] = e[1], t[2] = e[2], t[3] = e[3], t[4] = e[4], t[5] = e[5], t[6] = e[6], t[7] = e[7], t[8] = e[8], t;
}
function Gv(t, e, n, i, r, s, a, o, c) {
  var l = new Ue(9);
  return l[0] = t, l[1] = e, l[2] = n, l[3] = i, l[4] = r, l[5] = s, l[6] = a, l[7] = o, l[8] = c, l;
}
function Wv(t, e, n, i, r, s, a, o, c, l) {
  return t[0] = e, t[1] = n, t[2] = i, t[3] = r, t[4] = s, t[5] = a, t[6] = o, t[7] = c, t[8] = l, t;
}
function Xv(t) {
  return t[0] = 1, t[1] = 0, t[2] = 0, t[3] = 0, t[4] = 1, t[5] = 0, t[6] = 0, t[7] = 0, t[8] = 1, t;
}
function qv(t, e) {
  if (t === e) {
    var n = e[1], i = e[2], r = e[5];
    t[1] = e[3], t[2] = e[6], t[3] = n, t[5] = e[7], t[6] = i, t[7] = r;
  } else
    t[0] = e[0], t[1] = e[3], t[2] = e[6], t[3] = e[1], t[4] = e[4], t[5] = e[7], t[6] = e[2], t[7] = e[5], t[8] = e[8];
  return t;
}
function $v(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[3], a = e[4], o = e[5], c = e[6], l = e[7], h = e[8], d = h * a - o * l, f = -h * s + o * c, u = l * s - a * c, g = n * d + i * f + r * u;
  return g ? (g = 1 / g, t[0] = d * g, t[1] = (-h * i + r * l) * g, t[2] = (o * i - r * a) * g, t[3] = f * g, t[4] = (h * n - r * c) * g, t[5] = (-o * n + r * s) * g, t[6] = u * g, t[7] = (-l * n + i * c) * g, t[8] = (a * n - i * s) * g, t) : null;
}
function Yv(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[3], a = e[4], o = e[5], c = e[6], l = e[7], h = e[8];
  return t[0] = a * h - o * l, t[1] = r * l - i * h, t[2] = i * o - r * a, t[3] = o * c - s * h, t[4] = n * h - r * c, t[5] = r * s - n * o, t[6] = s * l - a * c, t[7] = i * c - n * l, t[8] = n * a - i * s, t;
}
function jv(t) {
  var e = t[0], n = t[1], i = t[2], r = t[3], s = t[4], a = t[5], o = t[6], c = t[7], l = t[8];
  return e * (l * s - a * c) + n * (-l * r + a * o) + i * (c * r - s * o);
}
function wl(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = e[4], c = e[5], l = e[6], h = e[7], d = e[8], f = n[0], u = n[1], g = n[2], _ = n[3], p = n[4], m = n[5], T = n[6], E = n[7], x = n[8];
  return t[0] = f * i + u * a + g * l, t[1] = f * r + u * o + g * h, t[2] = f * s + u * c + g * d, t[3] = _ * i + p * a + m * l, t[4] = _ * r + p * o + m * h, t[5] = _ * s + p * c + m * d, t[6] = T * i + E * a + x * l, t[7] = T * r + E * o + x * h, t[8] = T * s + E * c + x * d, t;
}
function Kv(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = e[4], c = e[5], l = e[6], h = e[7], d = e[8], f = n[0], u = n[1];
  return t[0] = i, t[1] = r, t[2] = s, t[3] = a, t[4] = o, t[5] = c, t[6] = f * i + u * a + l, t[7] = f * r + u * o + h, t[8] = f * s + u * c + d, t;
}
function Zv(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = e[4], c = e[5], l = e[6], h = e[7], d = e[8], f = Math.sin(n), u = Math.cos(n);
  return t[0] = u * i + f * a, t[1] = u * r + f * o, t[2] = u * s + f * c, t[3] = u * a - f * i, t[4] = u * o - f * r, t[5] = u * c - f * s, t[6] = l, t[7] = h, t[8] = d, t;
}
function Jv(t, e, n) {
  var i = n[0], r = n[1];
  return t[0] = i * e[0], t[1] = i * e[1], t[2] = i * e[2], t[3] = r * e[3], t[4] = r * e[4], t[5] = r * e[5], t[6] = e[6], t[7] = e[7], t[8] = e[8], t;
}
function Qv(t, e) {
  return t[0] = 1, t[1] = 0, t[2] = 0, t[3] = 0, t[4] = 1, t[5] = 0, t[6] = e[0], t[7] = e[1], t[8] = 1, t;
}
function ex(t, e) {
  var n = Math.sin(e), i = Math.cos(e);
  return t[0] = i, t[1] = n, t[2] = 0, t[3] = -n, t[4] = i, t[5] = 0, t[6] = 0, t[7] = 0, t[8] = 1, t;
}
function tx(t, e) {
  return t[0] = e[0], t[1] = 0, t[2] = 0, t[3] = 0, t[4] = e[1], t[5] = 0, t[6] = 0, t[7] = 0, t[8] = 1, t;
}
function nx(t, e) {
  return t[0] = e[0], t[1] = e[1], t[2] = 0, t[3] = e[2], t[4] = e[3], t[5] = 0, t[6] = e[4], t[7] = e[5], t[8] = 1, t;
}
function ix(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[3], a = n + n, o = i + i, c = r + r, l = n * a, h = i * a, d = i * o, f = r * a, u = r * o, g = r * c, _ = s * a, p = s * o, m = s * c;
  return t[0] = 1 - d - g, t[3] = h - m, t[6] = f + p, t[1] = h + m, t[4] = 1 - l - g, t[7] = u - _, t[2] = f - p, t[5] = u + _, t[8] = 1 - l - d, t;
}
function rx(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[3], a = e[4], o = e[5], c = e[6], l = e[7], h = e[8], d = e[9], f = e[10], u = e[11], g = e[12], _ = e[13], p = e[14], m = e[15], T = n * o - i * a, E = n * c - r * a, x = n * l - s * a, P = i * c - r * o, A = i * l - s * o, w = r * l - s * c, C = h * _ - d * g, S = h * p - f * g, v = h * m - u * g, R = d * p - f * _, z = d * m - u * _, F = f * m - u * p, O = T * F - E * z + x * R + P * v - A * S + w * C;
  return O ? (O = 1 / O, t[0] = (o * F - c * z + l * R) * O, t[1] = (c * v - a * F - l * S) * O, t[2] = (a * z - o * v + l * C) * O, t[3] = (r * z - i * F - s * R) * O, t[4] = (n * F - r * v + s * S) * O, t[5] = (i * v - n * z - s * C) * O, t[6] = (_ * w - p * A + m * P) * O, t[7] = (p * x - g * w - m * E) * O, t[8] = (g * A - _ * x + m * T) * O, t) : null;
}
function sx(t, e, n) {
  return t[0] = 2 / e, t[1] = 0, t[2] = 0, t[3] = 0, t[4] = -2 / n, t[5] = 0, t[6] = -1, t[7] = 1, t[8] = 1, t;
}
function ax(t) {
  return "mat3(" + t[0] + ", " + t[1] + ", " + t[2] + ", " + t[3] + ", " + t[4] + ", " + t[5] + ", " + t[6] + ", " + t[7] + ", " + t[8] + ")";
}
function ox(t) {
  return Math.sqrt(t[0] * t[0] + t[1] * t[1] + t[2] * t[2] + t[3] * t[3] + t[4] * t[4] + t[5] * t[5] + t[6] * t[6] + t[7] * t[7] + t[8] * t[8]);
}
function cx(t, e, n) {
  return t[0] = e[0] + n[0], t[1] = e[1] + n[1], t[2] = e[2] + n[2], t[3] = e[3] + n[3], t[4] = e[4] + n[4], t[5] = e[5] + n[5], t[6] = e[6] + n[6], t[7] = e[7] + n[7], t[8] = e[8] + n[8], t;
}
function Rl(t, e, n) {
  return t[0] = e[0] - n[0], t[1] = e[1] - n[1], t[2] = e[2] - n[2], t[3] = e[3] - n[3], t[4] = e[4] - n[4], t[5] = e[5] - n[5], t[6] = e[6] - n[6], t[7] = e[7] - n[7], t[8] = e[8] - n[8], t;
}
function lx(t, e, n) {
  return t[0] = e[0] * n, t[1] = e[1] * n, t[2] = e[2] * n, t[3] = e[3] * n, t[4] = e[4] * n, t[5] = e[5] * n, t[6] = e[6] * n, t[7] = e[7] * n, t[8] = e[8] * n, t;
}
function hx(t, e, n, i) {
  return t[0] = e[0] + n[0] * i, t[1] = e[1] + n[1] * i, t[2] = e[2] + n[2] * i, t[3] = e[3] + n[3] * i, t[4] = e[4] + n[4] * i, t[5] = e[5] + n[5] * i, t[6] = e[6] + n[6] * i, t[7] = e[7] + n[7] * i, t[8] = e[8] + n[8] * i, t;
}
function dx(t, e) {
  return t[0] === e[0] && t[1] === e[1] && t[2] === e[2] && t[3] === e[3] && t[4] === e[4] && t[5] === e[5] && t[6] === e[6] && t[7] === e[7] && t[8] === e[8];
}
function fx(t, e) {
  var n = t[0], i = t[1], r = t[2], s = t[3], a = t[4], o = t[5], c = t[6], l = t[7], h = t[8], d = e[0], f = e[1], u = e[2], g = e[3], _ = e[4], p = e[5], m = e[6], T = e[7], E = e[8];
  return Math.abs(n - d) <= ue * Math.max(1, Math.abs(n), Math.abs(d)) && Math.abs(i - f) <= ue * Math.max(1, Math.abs(i), Math.abs(f)) && Math.abs(r - u) <= ue * Math.max(1, Math.abs(r), Math.abs(u)) && Math.abs(s - g) <= ue * Math.max(1, Math.abs(s), Math.abs(g)) && Math.abs(a - _) <= ue * Math.max(1, Math.abs(a), Math.abs(_)) && Math.abs(o - p) <= ue * Math.max(1, Math.abs(o), Math.abs(p)) && Math.abs(c - m) <= ue * Math.max(1, Math.abs(c), Math.abs(m)) && Math.abs(l - T) <= ue * Math.max(1, Math.abs(l), Math.abs(T)) && Math.abs(h - E) <= ue * Math.max(1, Math.abs(h), Math.abs(E));
}
var ux = wl, px = Rl;
const mx = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  add: cx,
  adjoint: Yv,
  clone: kv,
  copy: Vv,
  create: Al,
  determinant: jv,
  equals: fx,
  exactEquals: dx,
  frob: ox,
  fromMat2d: nx,
  fromMat4: Hv,
  fromQuat: ix,
  fromRotation: ex,
  fromScaling: tx,
  fromTranslation: Qv,
  fromValues: Gv,
  identity: Xv,
  invert: $v,
  mul: ux,
  multiply: wl,
  multiplyScalar: lx,
  multiplyScalarAndAdd: hx,
  normalFromMat4: rx,
  projection: sx,
  rotate: Zv,
  scale: Jv,
  set: Wv,
  str: ax,
  sub: px,
  subtract: Rl,
  translate: Kv,
  transpose: qv
}, Symbol.toStringTag, { value: "Module" }));
function gx() {
  var t = new Ue(16);
  return Ue != Float32Array && (t[1] = 0, t[2] = 0, t[3] = 0, t[4] = 0, t[6] = 0, t[7] = 0, t[8] = 0, t[9] = 0, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0), t[0] = 1, t[5] = 1, t[10] = 1, t[15] = 1, t;
}
function _x(t) {
  var e = new Ue(16);
  return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e[6] = t[6], e[7] = t[7], e[8] = t[8], e[9] = t[9], e[10] = t[10], e[11] = t[11], e[12] = t[12], e[13] = t[13], e[14] = t[14], e[15] = t[15], e;
}
function vx(t, e) {
  return t[0] = e[0], t[1] = e[1], t[2] = e[2], t[3] = e[3], t[4] = e[4], t[5] = e[5], t[6] = e[6], t[7] = e[7], t[8] = e[8], t[9] = e[9], t[10] = e[10], t[11] = e[11], t[12] = e[12], t[13] = e[13], t[14] = e[14], t[15] = e[15], t;
}
function xx(t, e, n, i, r, s, a, o, c, l, h, d, f, u, g, _) {
  var p = new Ue(16);
  return p[0] = t, p[1] = e, p[2] = n, p[3] = i, p[4] = r, p[5] = s, p[6] = a, p[7] = o, p[8] = c, p[9] = l, p[10] = h, p[11] = d, p[12] = f, p[13] = u, p[14] = g, p[15] = _, p;
}
function Mx(t, e, n, i, r, s, a, o, c, l, h, d, f, u, g, _, p) {
  return t[0] = e, t[1] = n, t[2] = i, t[3] = r, t[4] = s, t[5] = a, t[6] = o, t[7] = c, t[8] = l, t[9] = h, t[10] = d, t[11] = f, t[12] = u, t[13] = g, t[14] = _, t[15] = p, t;
}
function Cl(t) {
  return t[0] = 1, t[1] = 0, t[2] = 0, t[3] = 0, t[4] = 0, t[5] = 1, t[6] = 0, t[7] = 0, t[8] = 0, t[9] = 0, t[10] = 1, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, t;
}
function yx(t, e) {
  if (t === e) {
    var n = e[1], i = e[2], r = e[3], s = e[6], a = e[7], o = e[11];
    t[1] = e[4], t[2] = e[8], t[3] = e[12], t[4] = n, t[6] = e[9], t[7] = e[13], t[8] = i, t[9] = s, t[11] = e[14], t[12] = r, t[13] = a, t[14] = o;
  } else
    t[0] = e[0], t[1] = e[4], t[2] = e[8], t[3] = e[12], t[4] = e[1], t[5] = e[5], t[6] = e[9], t[7] = e[13], t[8] = e[2], t[9] = e[6], t[10] = e[10], t[11] = e[14], t[12] = e[3], t[13] = e[7], t[14] = e[11], t[15] = e[15];
  return t;
}
function Sx(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[3], a = e[4], o = e[5], c = e[6], l = e[7], h = e[8], d = e[9], f = e[10], u = e[11], g = e[12], _ = e[13], p = e[14], m = e[15], T = n * o - i * a, E = n * c - r * a, x = n * l - s * a, P = i * c - r * o, A = i * l - s * o, w = r * l - s * c, C = h * _ - d * g, S = h * p - f * g, v = h * m - u * g, R = d * p - f * _, z = d * m - u * _, F = f * m - u * p, O = T * F - E * z + x * R + P * v - A * S + w * C;
  return O ? (O = 1 / O, t[0] = (o * F - c * z + l * R) * O, t[1] = (r * z - i * F - s * R) * O, t[2] = (_ * w - p * A + m * P) * O, t[3] = (f * A - d * w - u * P) * O, t[4] = (c * v - a * F - l * S) * O, t[5] = (n * F - r * v + s * S) * O, t[6] = (p * x - g * w - m * E) * O, t[7] = (h * w - f * x + u * E) * O, t[8] = (a * z - o * v + l * C) * O, t[9] = (i * v - n * z - s * C) * O, t[10] = (g * A - _ * x + m * T) * O, t[11] = (d * x - h * A - u * T) * O, t[12] = (o * S - a * R - c * C) * O, t[13] = (n * R - i * S + r * C) * O, t[14] = (_ * E - g * P - p * T) * O, t[15] = (h * P - d * E + f * T) * O, t) : null;
}
function Ex(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[3], a = e[4], o = e[5], c = e[6], l = e[7], h = e[8], d = e[9], f = e[10], u = e[11], g = e[12], _ = e[13], p = e[14], m = e[15], T = n * o - i * a, E = n * c - r * a, x = n * l - s * a, P = i * c - r * o, A = i * l - s * o, w = r * l - s * c, C = h * _ - d * g, S = h * p - f * g, v = h * m - u * g, R = d * p - f * _, z = d * m - u * _, F = f * m - u * p;
  return t[0] = o * F - c * z + l * R, t[1] = r * z - i * F - s * R, t[2] = _ * w - p * A + m * P, t[3] = f * A - d * w - u * P, t[4] = c * v - a * F - l * S, t[5] = n * F - r * v + s * S, t[6] = p * x - g * w - m * E, t[7] = h * w - f * x + u * E, t[8] = a * z - o * v + l * C, t[9] = i * v - n * z - s * C, t[10] = g * A - _ * x + m * T, t[11] = d * x - h * A - u * T, t[12] = o * S - a * R - c * C, t[13] = n * R - i * S + r * C, t[14] = _ * E - g * P - p * T, t[15] = h * P - d * E + f * T, t;
}
function Tx(t) {
  var e = t[0], n = t[1], i = t[2], r = t[3], s = t[4], a = t[5], o = t[6], c = t[7], l = t[8], h = t[9], d = t[10], f = t[11], u = t[12], g = t[13], _ = t[14], p = t[15], m = e * a - n * s, T = e * o - i * s, E = n * o - i * a, x = l * g - h * u, P = l * _ - d * u, A = h * _ - d * g, w = e * A - n * P + i * x, C = s * A - a * P + o * x, S = l * E - h * T + d * m, v = u * E - g * T + _ * m;
  return c * w - r * C + p * S - f * v;
}
function Pl(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = e[4], c = e[5], l = e[6], h = e[7], d = e[8], f = e[9], u = e[10], g = e[11], _ = e[12], p = e[13], m = e[14], T = e[15], E = n[0], x = n[1], P = n[2], A = n[3];
  return t[0] = E * i + x * o + P * d + A * _, t[1] = E * r + x * c + P * f + A * p, t[2] = E * s + x * l + P * u + A * m, t[3] = E * a + x * h + P * g + A * T, E = n[4], x = n[5], P = n[6], A = n[7], t[4] = E * i + x * o + P * d + A * _, t[5] = E * r + x * c + P * f + A * p, t[6] = E * s + x * l + P * u + A * m, t[7] = E * a + x * h + P * g + A * T, E = n[8], x = n[9], P = n[10], A = n[11], t[8] = E * i + x * o + P * d + A * _, t[9] = E * r + x * c + P * f + A * p, t[10] = E * s + x * l + P * u + A * m, t[11] = E * a + x * h + P * g + A * T, E = n[12], x = n[13], P = n[14], A = n[15], t[12] = E * i + x * o + P * d + A * _, t[13] = E * r + x * c + P * f + A * p, t[14] = E * s + x * l + P * u + A * m, t[15] = E * a + x * h + P * g + A * T, t;
}
function bx(t, e, n) {
  var i = n[0], r = n[1], s = n[2], a, o, c, l, h, d, f, u, g, _, p, m;
  return e === t ? (t[12] = e[0] * i + e[4] * r + e[8] * s + e[12], t[13] = e[1] * i + e[5] * r + e[9] * s + e[13], t[14] = e[2] * i + e[6] * r + e[10] * s + e[14], t[15] = e[3] * i + e[7] * r + e[11] * s + e[15]) : (a = e[0], o = e[1], c = e[2], l = e[3], h = e[4], d = e[5], f = e[6], u = e[7], g = e[8], _ = e[9], p = e[10], m = e[11], t[0] = a, t[1] = o, t[2] = c, t[3] = l, t[4] = h, t[5] = d, t[6] = f, t[7] = u, t[8] = g, t[9] = _, t[10] = p, t[11] = m, t[12] = a * i + h * r + g * s + e[12], t[13] = o * i + d * r + _ * s + e[13], t[14] = c * i + f * r + p * s + e[14], t[15] = l * i + u * r + m * s + e[15]), t;
}
function Ax(t, e, n) {
  var i = n[0], r = n[1], s = n[2];
  return t[0] = e[0] * i, t[1] = e[1] * i, t[2] = e[2] * i, t[3] = e[3] * i, t[4] = e[4] * r, t[5] = e[5] * r, t[6] = e[6] * r, t[7] = e[7] * r, t[8] = e[8] * s, t[9] = e[9] * s, t[10] = e[10] * s, t[11] = e[11] * s, t[12] = e[12], t[13] = e[13], t[14] = e[14], t[15] = e[15], t;
}
function wx(t, e, n, i) {
  var r = i[0], s = i[1], a = i[2], o = Math.sqrt(r * r + s * s + a * a), c, l, h, d, f, u, g, _, p, m, T, E, x, P, A, w, C, S, v, R, z, F, O, q;
  return o < ue ? null : (o = 1 / o, r *= o, s *= o, a *= o, c = Math.sin(n), l = Math.cos(n), h = 1 - l, d = e[0], f = e[1], u = e[2], g = e[3], _ = e[4], p = e[5], m = e[6], T = e[7], E = e[8], x = e[9], P = e[10], A = e[11], w = r * r * h + l, C = s * r * h + a * c, S = a * r * h - s * c, v = r * s * h - a * c, R = s * s * h + l, z = a * s * h + r * c, F = r * a * h + s * c, O = s * a * h - r * c, q = a * a * h + l, t[0] = d * w + _ * C + E * S, t[1] = f * w + p * C + x * S, t[2] = u * w + m * C + P * S, t[3] = g * w + T * C + A * S, t[4] = d * v + _ * R + E * z, t[5] = f * v + p * R + x * z, t[6] = u * v + m * R + P * z, t[7] = g * v + T * R + A * z, t[8] = d * F + _ * O + E * q, t[9] = f * F + p * O + x * q, t[10] = u * F + m * O + P * q, t[11] = g * F + T * O + A * q, e !== t && (t[12] = e[12], t[13] = e[13], t[14] = e[14], t[15] = e[15]), t);
}
function Rx(t, e, n) {
  var i = Math.sin(n), r = Math.cos(n), s = e[4], a = e[5], o = e[6], c = e[7], l = e[8], h = e[9], d = e[10], f = e[11];
  return e !== t && (t[0] = e[0], t[1] = e[1], t[2] = e[2], t[3] = e[3], t[12] = e[12], t[13] = e[13], t[14] = e[14], t[15] = e[15]), t[4] = s * r + l * i, t[5] = a * r + h * i, t[6] = o * r + d * i, t[7] = c * r + f * i, t[8] = l * r - s * i, t[9] = h * r - a * i, t[10] = d * r - o * i, t[11] = f * r - c * i, t;
}
function Cx(t, e, n) {
  var i = Math.sin(n), r = Math.cos(n), s = e[0], a = e[1], o = e[2], c = e[3], l = e[8], h = e[9], d = e[10], f = e[11];
  return e !== t && (t[4] = e[4], t[5] = e[5], t[6] = e[6], t[7] = e[7], t[12] = e[12], t[13] = e[13], t[14] = e[14], t[15] = e[15]), t[0] = s * r - l * i, t[1] = a * r - h * i, t[2] = o * r - d * i, t[3] = c * r - f * i, t[8] = s * i + l * r, t[9] = a * i + h * r, t[10] = o * i + d * r, t[11] = c * i + f * r, t;
}
function Px(t, e, n) {
  var i = Math.sin(n), r = Math.cos(n), s = e[0], a = e[1], o = e[2], c = e[3], l = e[4], h = e[5], d = e[6], f = e[7];
  return e !== t && (t[8] = e[8], t[9] = e[9], t[10] = e[10], t[11] = e[11], t[12] = e[12], t[13] = e[13], t[14] = e[14], t[15] = e[15]), t[0] = s * r + l * i, t[1] = a * r + h * i, t[2] = o * r + d * i, t[3] = c * r + f * i, t[4] = l * r - s * i, t[5] = h * r - a * i, t[6] = d * r - o * i, t[7] = f * r - c * i, t;
}
function Dx(t, e) {
  return t[0] = 1, t[1] = 0, t[2] = 0, t[3] = 0, t[4] = 0, t[5] = 1, t[6] = 0, t[7] = 0, t[8] = 0, t[9] = 0, t[10] = 1, t[11] = 0, t[12] = e[0], t[13] = e[1], t[14] = e[2], t[15] = 1, t;
}
function Lx(t, e) {
  return t[0] = e[0], t[1] = 0, t[2] = 0, t[3] = 0, t[4] = 0, t[5] = e[1], t[6] = 0, t[7] = 0, t[8] = 0, t[9] = 0, t[10] = e[2], t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, t;
}
function Ix(t, e, n) {
  var i = n[0], r = n[1], s = n[2], a = Math.sqrt(i * i + r * r + s * s), o, c, l;
  return a < ue ? null : (a = 1 / a, i *= a, r *= a, s *= a, o = Math.sin(e), c = Math.cos(e), l = 1 - c, t[0] = i * i * l + c, t[1] = r * i * l + s * o, t[2] = s * i * l - r * o, t[3] = 0, t[4] = i * r * l - s * o, t[5] = r * r * l + c, t[6] = s * r * l + i * o, t[7] = 0, t[8] = i * s * l + r * o, t[9] = r * s * l - i * o, t[10] = s * s * l + c, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, t);
}
function Ux(t, e) {
  var n = Math.sin(e), i = Math.cos(e);
  return t[0] = 1, t[1] = 0, t[2] = 0, t[3] = 0, t[4] = 0, t[5] = i, t[6] = n, t[7] = 0, t[8] = 0, t[9] = -n, t[10] = i, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, t;
}
function Nx(t, e) {
  var n = Math.sin(e), i = Math.cos(e);
  return t[0] = i, t[1] = 0, t[2] = -n, t[3] = 0, t[4] = 0, t[5] = 1, t[6] = 0, t[7] = 0, t[8] = n, t[9] = 0, t[10] = i, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, t;
}
function Fx(t, e) {
  var n = Math.sin(e), i = Math.cos(e);
  return t[0] = i, t[1] = n, t[2] = 0, t[3] = 0, t[4] = -n, t[5] = i, t[6] = 0, t[7] = 0, t[8] = 0, t[9] = 0, t[10] = 1, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, t;
}
function Dl(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = i + i, c = r + r, l = s + s, h = i * o, d = i * c, f = i * l, u = r * c, g = r * l, _ = s * l, p = a * o, m = a * c, T = a * l;
  return t[0] = 1 - (u + _), t[1] = d + T, t[2] = f - m, t[3] = 0, t[4] = d - T, t[5] = 1 - (h + _), t[6] = g + p, t[7] = 0, t[8] = f + m, t[9] = g - p, t[10] = 1 - (h + u), t[11] = 0, t[12] = n[0], t[13] = n[1], t[14] = n[2], t[15] = 1, t;
}
function Ox(t, e) {
  var n = new Ue(3), i = -e[0], r = -e[1], s = -e[2], a = e[3], o = e[4], c = e[5], l = e[6], h = e[7], d = i * i + r * r + s * s + a * a;
  return d > 0 ? (n[0] = (o * a + h * i + c * s - l * r) * 2 / d, n[1] = (c * a + h * r + l * i - o * s) * 2 / d, n[2] = (l * a + h * s + o * r - c * i) * 2 / d) : (n[0] = (o * a + h * i + c * s - l * r) * 2, n[1] = (c * a + h * r + l * i - o * s) * 2, n[2] = (l * a + h * s + o * r - c * i) * 2), Dl(t, e, n), t;
}
function Ll(t, e) {
  return t[0] = e[12], t[1] = e[13], t[2] = e[14], t;
}
function Il(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[4], a = e[5], o = e[6], c = e[8], l = e[9], h = e[10];
  return t[0] = Math.sqrt(n * n + i * i + r * r), t[1] = Math.sqrt(s * s + a * a + o * o), t[2] = Math.sqrt(c * c + l * l + h * h), t;
}
function Ul(t, e) {
  var n = new Ue(3);
  Il(n, e);
  var i = 1 / n[0], r = 1 / n[1], s = 1 / n[2], a = e[0] * i, o = e[1] * r, c = e[2] * s, l = e[4] * i, h = e[5] * r, d = e[6] * s, f = e[8] * i, u = e[9] * r, g = e[10] * s, _ = a + h + g, p = 0;
  return _ > 0 ? (p = Math.sqrt(_ + 1) * 2, t[3] = 0.25 * p, t[0] = (d - u) / p, t[1] = (f - c) / p, t[2] = (o - l) / p) : a > h && a > g ? (p = Math.sqrt(1 + a - h - g) * 2, t[3] = (d - u) / p, t[0] = 0.25 * p, t[1] = (o + l) / p, t[2] = (f + c) / p) : h > g ? (p = Math.sqrt(1 + h - a - g) * 2, t[3] = (f - c) / p, t[0] = (o + l) / p, t[1] = 0.25 * p, t[2] = (d + u) / p) : (p = Math.sqrt(1 + g - a - h) * 2, t[3] = (o - l) / p, t[0] = (f + c) / p, t[1] = (d + u) / p, t[2] = 0.25 * p), t;
}
function zx(t, e, n, i) {
  e[0] = i[12], e[1] = i[13], e[2] = i[14];
  var r = i[0], s = i[1], a = i[2], o = i[4], c = i[5], l = i[6], h = i[8], d = i[9], f = i[10];
  n[0] = Math.sqrt(r * r + s * s + a * a), n[1] = Math.sqrt(o * o + c * c + l * l), n[2] = Math.sqrt(h * h + d * d + f * f);
  var u = 1 / n[0], g = 1 / n[1], _ = 1 / n[2], p = r * u, m = s * g, T = a * _, E = o * u, x = c * g, P = l * _, A = h * u, w = d * g, C = f * _, S = p + x + C, v = 0;
  return S > 0 ? (v = Math.sqrt(S + 1) * 2, t[3] = 0.25 * v, t[0] = (P - w) / v, t[1] = (A - T) / v, t[2] = (m - E) / v) : p > x && p > C ? (v = Math.sqrt(1 + p - x - C) * 2, t[3] = (P - w) / v, t[0] = 0.25 * v, t[1] = (m + E) / v, t[2] = (A + T) / v) : x > C ? (v = Math.sqrt(1 + x - p - C) * 2, t[3] = (A - T) / v, t[0] = (m + E) / v, t[1] = 0.25 * v, t[2] = (P + w) / v) : (v = Math.sqrt(1 + C - p - x) * 2, t[3] = (m - E) / v, t[0] = (A + T) / v, t[1] = (P + w) / v, t[2] = 0.25 * v), t;
}
function Bx(t, e, n, i) {
  var r = e[0], s = e[1], a = e[2], o = e[3], c = r + r, l = s + s, h = a + a, d = r * c, f = r * l, u = r * h, g = s * l, _ = s * h, p = a * h, m = o * c, T = o * l, E = o * h, x = i[0], P = i[1], A = i[2];
  return t[0] = (1 - (g + p)) * x, t[1] = (f + E) * x, t[2] = (u - T) * x, t[3] = 0, t[4] = (f - E) * P, t[5] = (1 - (d + p)) * P, t[6] = (_ + m) * P, t[7] = 0, t[8] = (u + T) * A, t[9] = (_ - m) * A, t[10] = (1 - (d + g)) * A, t[11] = 0, t[12] = n[0], t[13] = n[1], t[14] = n[2], t[15] = 1, t;
}
function Hx(t, e, n, i, r) {
  var s = e[0], a = e[1], o = e[2], c = e[3], l = s + s, h = a + a, d = o + o, f = s * l, u = s * h, g = s * d, _ = a * h, p = a * d, m = o * d, T = c * l, E = c * h, x = c * d, P = i[0], A = i[1], w = i[2], C = r[0], S = r[1], v = r[2], R = (1 - (_ + m)) * P, z = (u + x) * P, F = (g - E) * P, O = (u - x) * A, q = (1 - (f + m)) * A, G = (p + T) * A, Z = (g + E) * w, V = (p - T) * w, ne = (1 - (f + _)) * w;
  return t[0] = R, t[1] = z, t[2] = F, t[3] = 0, t[4] = O, t[5] = q, t[6] = G, t[7] = 0, t[8] = Z, t[9] = V, t[10] = ne, t[11] = 0, t[12] = n[0] + C - (R * C + O * S + Z * v), t[13] = n[1] + S - (z * C + q * S + V * v), t[14] = n[2] + v - (F * C + G * S + ne * v), t[15] = 1, t;
}
function kx(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[3], a = n + n, o = i + i, c = r + r, l = n * a, h = i * a, d = i * o, f = r * a, u = r * o, g = r * c, _ = s * a, p = s * o, m = s * c;
  return t[0] = 1 - d - g, t[1] = h + m, t[2] = f - p, t[3] = 0, t[4] = h - m, t[5] = 1 - l - g, t[6] = u + _, t[7] = 0, t[8] = f + p, t[9] = u - _, t[10] = 1 - l - d, t[11] = 0, t[12] = 0, t[13] = 0, t[14] = 0, t[15] = 1, t;
}
function Vx(t, e, n, i, r, s, a) {
  var o = 1 / (n - e), c = 1 / (r - i), l = 1 / (s - a);
  return t[0] = s * 2 * o, t[1] = 0, t[2] = 0, t[3] = 0, t[4] = 0, t[5] = s * 2 * c, t[6] = 0, t[7] = 0, t[8] = (n + e) * o, t[9] = (r + i) * c, t[10] = (a + s) * l, t[11] = -1, t[12] = 0, t[13] = 0, t[14] = a * s * 2 * l, t[15] = 0, t;
}
function Nl(t, e, n, i, r) {
  var s = 1 / Math.tan(e / 2);
  if (t[0] = s / n, t[1] = 0, t[2] = 0, t[3] = 0, t[4] = 0, t[5] = s, t[6] = 0, t[7] = 0, t[8] = 0, t[9] = 0, t[11] = -1, t[12] = 0, t[13] = 0, t[15] = 0, r != null && r !== 1 / 0) {
    var a = 1 / (i - r);
    t[10] = (r + i) * a, t[14] = 2 * r * i * a;
  } else
    t[10] = -1, t[14] = -2 * i;
  return t;
}
var Gx = Nl;
function Wx(t, e, n, i, r) {
  var s = 1 / Math.tan(e / 2);
  if (t[0] = s / n, t[1] = 0, t[2] = 0, t[3] = 0, t[4] = 0, t[5] = s, t[6] = 0, t[7] = 0, t[8] = 0, t[9] = 0, t[11] = -1, t[12] = 0, t[13] = 0, t[15] = 0, r != null && r !== 1 / 0) {
    var a = 1 / (i - r);
    t[10] = r * a, t[14] = r * i * a;
  } else
    t[10] = -1, t[14] = -i;
  return t;
}
function Xx(t, e, n, i) {
  var r = Math.tan(e.upDegrees * Math.PI / 180), s = Math.tan(e.downDegrees * Math.PI / 180), a = Math.tan(e.leftDegrees * Math.PI / 180), o = Math.tan(e.rightDegrees * Math.PI / 180), c = 2 / (a + o), l = 2 / (r + s);
  return t[0] = c, t[1] = 0, t[2] = 0, t[3] = 0, t[4] = 0, t[5] = l, t[6] = 0, t[7] = 0, t[8] = -((a - o) * c * 0.5), t[9] = (r - s) * l * 0.5, t[10] = i / (n - i), t[11] = -1, t[12] = 0, t[13] = 0, t[14] = i * n / (n - i), t[15] = 0, t;
}
function Fl(t, e, n, i, r, s, a) {
  var o = 1 / (e - n), c = 1 / (i - r), l = 1 / (s - a);
  return t[0] = -2 * o, t[1] = 0, t[2] = 0, t[3] = 0, t[4] = 0, t[5] = -2 * c, t[6] = 0, t[7] = 0, t[8] = 0, t[9] = 0, t[10] = 2 * l, t[11] = 0, t[12] = (e + n) * o, t[13] = (r + i) * c, t[14] = (a + s) * l, t[15] = 1, t;
}
var qx = Fl;
function $x(t, e, n, i, r, s, a) {
  var o = 1 / (e - n), c = 1 / (i - r), l = 1 / (s - a);
  return t[0] = -2 * o, t[1] = 0, t[2] = 0, t[3] = 0, t[4] = 0, t[5] = -2 * c, t[6] = 0, t[7] = 0, t[8] = 0, t[9] = 0, t[10] = l, t[11] = 0, t[12] = (e + n) * o, t[13] = (r + i) * c, t[14] = s * l, t[15] = 1, t;
}
function Yx(t, e, n, i) {
  var r, s, a, o, c, l, h, d, f, u, g = e[0], _ = e[1], p = e[2], m = i[0], T = i[1], E = i[2], x = n[0], P = n[1], A = n[2];
  return Math.abs(g - x) < ue && Math.abs(_ - P) < ue && Math.abs(p - A) < ue ? Cl(t) : (h = g - x, d = _ - P, f = p - A, u = 1 / Math.sqrt(h * h + d * d + f * f), h *= u, d *= u, f *= u, r = T * f - E * d, s = E * h - m * f, a = m * d - T * h, u = Math.sqrt(r * r + s * s + a * a), u ? (u = 1 / u, r *= u, s *= u, a *= u) : (r = 0, s = 0, a = 0), o = d * a - f * s, c = f * r - h * a, l = h * s - d * r, u = Math.sqrt(o * o + c * c + l * l), u ? (u = 1 / u, o *= u, c *= u, l *= u) : (o = 0, c = 0, l = 0), t[0] = r, t[1] = o, t[2] = h, t[3] = 0, t[4] = s, t[5] = c, t[6] = d, t[7] = 0, t[8] = a, t[9] = l, t[10] = f, t[11] = 0, t[12] = -(r * g + s * _ + a * p), t[13] = -(o * g + c * _ + l * p), t[14] = -(h * g + d * _ + f * p), t[15] = 1, t);
}
function jx(t, e, n, i) {
  var r = e[0], s = e[1], a = e[2], o = i[0], c = i[1], l = i[2], h = r - n[0], d = s - n[1], f = a - n[2], u = h * h + d * d + f * f;
  u > 0 && (u = 1 / Math.sqrt(u), h *= u, d *= u, f *= u);
  var g = c * f - l * d, _ = l * h - o * f, p = o * d - c * h;
  return u = g * g + _ * _ + p * p, u > 0 && (u = 1 / Math.sqrt(u), g *= u, _ *= u, p *= u), t[0] = g, t[1] = _, t[2] = p, t[3] = 0, t[4] = d * p - f * _, t[5] = f * g - h * p, t[6] = h * _ - d * g, t[7] = 0, t[8] = h, t[9] = d, t[10] = f, t[11] = 0, t[12] = r, t[13] = s, t[14] = a, t[15] = 1, t;
}
function Kx(t) {
  return "mat4(" + t[0] + ", " + t[1] + ", " + t[2] + ", " + t[3] + ", " + t[4] + ", " + t[5] + ", " + t[6] + ", " + t[7] + ", " + t[8] + ", " + t[9] + ", " + t[10] + ", " + t[11] + ", " + t[12] + ", " + t[13] + ", " + t[14] + ", " + t[15] + ")";
}
function Zx(t) {
  return Math.sqrt(t[0] * t[0] + t[1] * t[1] + t[2] * t[2] + t[3] * t[3] + t[4] * t[4] + t[5] * t[5] + t[6] * t[6] + t[7] * t[7] + t[8] * t[8] + t[9] * t[9] + t[10] * t[10] + t[11] * t[11] + t[12] * t[12] + t[13] * t[13] + t[14] * t[14] + t[15] * t[15]);
}
function Jx(t, e, n) {
  return t[0] = e[0] + n[0], t[1] = e[1] + n[1], t[2] = e[2] + n[2], t[3] = e[3] + n[3], t[4] = e[4] + n[4], t[5] = e[5] + n[5], t[6] = e[6] + n[6], t[7] = e[7] + n[7], t[8] = e[8] + n[8], t[9] = e[9] + n[9], t[10] = e[10] + n[10], t[11] = e[11] + n[11], t[12] = e[12] + n[12], t[13] = e[13] + n[13], t[14] = e[14] + n[14], t[15] = e[15] + n[15], t;
}
function Ol(t, e, n) {
  return t[0] = e[0] - n[0], t[1] = e[1] - n[1], t[2] = e[2] - n[2], t[3] = e[3] - n[3], t[4] = e[4] - n[4], t[5] = e[5] - n[5], t[6] = e[6] - n[6], t[7] = e[7] - n[7], t[8] = e[8] - n[8], t[9] = e[9] - n[9], t[10] = e[10] - n[10], t[11] = e[11] - n[11], t[12] = e[12] - n[12], t[13] = e[13] - n[13], t[14] = e[14] - n[14], t[15] = e[15] - n[15], t;
}
function Qx(t, e, n) {
  return t[0] = e[0] * n, t[1] = e[1] * n, t[2] = e[2] * n, t[3] = e[3] * n, t[4] = e[4] * n, t[5] = e[5] * n, t[6] = e[6] * n, t[7] = e[7] * n, t[8] = e[8] * n, t[9] = e[9] * n, t[10] = e[10] * n, t[11] = e[11] * n, t[12] = e[12] * n, t[13] = e[13] * n, t[14] = e[14] * n, t[15] = e[15] * n, t;
}
function e1(t, e, n, i) {
  return t[0] = e[0] + n[0] * i, t[1] = e[1] + n[1] * i, t[2] = e[2] + n[2] * i, t[3] = e[3] + n[3] * i, t[4] = e[4] + n[4] * i, t[5] = e[5] + n[5] * i, t[6] = e[6] + n[6] * i, t[7] = e[7] + n[7] * i, t[8] = e[8] + n[8] * i, t[9] = e[9] + n[9] * i, t[10] = e[10] + n[10] * i, t[11] = e[11] + n[11] * i, t[12] = e[12] + n[12] * i, t[13] = e[13] + n[13] * i, t[14] = e[14] + n[14] * i, t[15] = e[15] + n[15] * i, t;
}
function t1(t, e) {
  return t[0] === e[0] && t[1] === e[1] && t[2] === e[2] && t[3] === e[3] && t[4] === e[4] && t[5] === e[5] && t[6] === e[6] && t[7] === e[7] && t[8] === e[8] && t[9] === e[9] && t[10] === e[10] && t[11] === e[11] && t[12] === e[12] && t[13] === e[13] && t[14] === e[14] && t[15] === e[15];
}
function n1(t, e) {
  var n = t[0], i = t[1], r = t[2], s = t[3], a = t[4], o = t[5], c = t[6], l = t[7], h = t[8], d = t[9], f = t[10], u = t[11], g = t[12], _ = t[13], p = t[14], m = t[15], T = e[0], E = e[1], x = e[2], P = e[3], A = e[4], w = e[5], C = e[6], S = e[7], v = e[8], R = e[9], z = e[10], F = e[11], O = e[12], q = e[13], G = e[14], Z = e[15];
  return Math.abs(n - T) <= ue * Math.max(1, Math.abs(n), Math.abs(T)) && Math.abs(i - E) <= ue * Math.max(1, Math.abs(i), Math.abs(E)) && Math.abs(r - x) <= ue * Math.max(1, Math.abs(r), Math.abs(x)) && Math.abs(s - P) <= ue * Math.max(1, Math.abs(s), Math.abs(P)) && Math.abs(a - A) <= ue * Math.max(1, Math.abs(a), Math.abs(A)) && Math.abs(o - w) <= ue * Math.max(1, Math.abs(o), Math.abs(w)) && Math.abs(c - C) <= ue * Math.max(1, Math.abs(c), Math.abs(C)) && Math.abs(l - S) <= ue * Math.max(1, Math.abs(l), Math.abs(S)) && Math.abs(h - v) <= ue * Math.max(1, Math.abs(h), Math.abs(v)) && Math.abs(d - R) <= ue * Math.max(1, Math.abs(d), Math.abs(R)) && Math.abs(f - z) <= ue * Math.max(1, Math.abs(f), Math.abs(z)) && Math.abs(u - F) <= ue * Math.max(1, Math.abs(u), Math.abs(F)) && Math.abs(g - O) <= ue * Math.max(1, Math.abs(g), Math.abs(O)) && Math.abs(_ - q) <= ue * Math.max(1, Math.abs(_), Math.abs(q)) && Math.abs(p - G) <= ue * Math.max(1, Math.abs(p), Math.abs(G)) && Math.abs(m - Z) <= ue * Math.max(1, Math.abs(m), Math.abs(Z));
}
var i1 = Pl, r1 = Ol;
const s1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  add: Jx,
  adjoint: Ex,
  clone: _x,
  copy: vx,
  create: gx,
  decompose: zx,
  determinant: Tx,
  equals: n1,
  exactEquals: t1,
  frob: Zx,
  fromQuat: kx,
  fromQuat2: Ox,
  fromRotation: Ix,
  fromRotationTranslation: Dl,
  fromRotationTranslationScale: Bx,
  fromRotationTranslationScaleOrigin: Hx,
  fromScaling: Lx,
  fromTranslation: Dx,
  fromValues: xx,
  fromXRotation: Ux,
  fromYRotation: Nx,
  fromZRotation: Fx,
  frustum: Vx,
  getRotation: Ul,
  getScaling: Il,
  getTranslation: Ll,
  identity: Cl,
  invert: Sx,
  lookAt: Yx,
  mul: i1,
  multiply: Pl,
  multiplyScalar: Qx,
  multiplyScalarAndAdd: e1,
  ortho: qx,
  orthoNO: Fl,
  orthoZO: $x,
  perspective: Gx,
  perspectiveFromFieldOfView: Xx,
  perspectiveNO: Nl,
  perspectiveZO: Wx,
  rotate: wx,
  rotateX: Rx,
  rotateY: Cx,
  rotateZ: Px,
  scale: Ax,
  set: Mx,
  str: Kx,
  sub: r1,
  subtract: Ol,
  targetTo: jx,
  translate: bx,
  transpose: yx
}, Symbol.toStringTag, { value: "Module" }));
function Ba() {
  var t = new Ue(3);
  return Ue != Float32Array && (t[0] = 0, t[1] = 0, t[2] = 0), t;
}
function a1(t) {
  var e = new Ue(3);
  return e[0] = t[0], e[1] = t[1], e[2] = t[2], e;
}
function zl(t) {
  var e = t[0], n = t[1], i = t[2];
  return Math.sqrt(e * e + n * n + i * i);
}
function xa(t, e, n) {
  var i = new Ue(3);
  return i[0] = t, i[1] = e, i[2] = n, i;
}
function o1(t, e) {
  return t[0] = e[0], t[1] = e[1], t[2] = e[2], t;
}
function c1(t, e, n, i) {
  return t[0] = e, t[1] = n, t[2] = i, t;
}
function l1(t, e, n) {
  return t[0] = e[0] + n[0], t[1] = e[1] + n[1], t[2] = e[2] + n[2], t;
}
function Bl(t, e, n) {
  return t[0] = e[0] - n[0], t[1] = e[1] - n[1], t[2] = e[2] - n[2], t;
}
function Hl(t, e, n) {
  return t[0] = e[0] * n[0], t[1] = e[1] * n[1], t[2] = e[2] * n[2], t;
}
function kl(t, e, n) {
  return t[0] = e[0] / n[0], t[1] = e[1] / n[1], t[2] = e[2] / n[2], t;
}
function h1(t, e) {
  return t[0] = Math.ceil(e[0]), t[1] = Math.ceil(e[1]), t[2] = Math.ceil(e[2]), t;
}
function d1(t, e) {
  return t[0] = Math.floor(e[0]), t[1] = Math.floor(e[1]), t[2] = Math.floor(e[2]), t;
}
function f1(t, e, n) {
  return t[0] = Math.min(e[0], n[0]), t[1] = Math.min(e[1], n[1]), t[2] = Math.min(e[2], n[2]), t;
}
function u1(t, e, n) {
  return t[0] = Math.max(e[0], n[0]), t[1] = Math.max(e[1], n[1]), t[2] = Math.max(e[2], n[2]), t;
}
function p1(t, e) {
  return t[0] = tn(e[0]), t[1] = tn(e[1]), t[2] = tn(e[2]), t;
}
function m1(t, e, n) {
  return t[0] = e[0] * n, t[1] = e[1] * n, t[2] = e[2] * n, t;
}
function g1(t, e, n, i) {
  return t[0] = e[0] + n[0] * i, t[1] = e[1] + n[1] * i, t[2] = e[2] + n[2] * i, t;
}
function Vl(t, e) {
  var n = e[0] - t[0], i = e[1] - t[1], r = e[2] - t[2];
  return Math.sqrt(n * n + i * i + r * r);
}
function Gl(t, e) {
  var n = e[0] - t[0], i = e[1] - t[1], r = e[2] - t[2];
  return n * n + i * i + r * r;
}
function Wl(t) {
  var e = t[0], n = t[1], i = t[2];
  return e * e + n * n + i * i;
}
function _1(t, e) {
  return t[0] = -e[0], t[1] = -e[1], t[2] = -e[2], t;
}
function v1(t, e) {
  return t[0] = 1 / e[0], t[1] = 1 / e[1], t[2] = 1 / e[2], t;
}
function Xl(t, e) {
  var n = e[0], i = e[1], r = e[2], s = n * n + i * i + r * r;
  return s > 0 && (s = 1 / Math.sqrt(s)), t[0] = e[0] * s, t[1] = e[1] * s, t[2] = e[2] * s, t;
}
function qr(t, e) {
  return t[0] * e[0] + t[1] * e[1] + t[2] * e[2];
}
function Dr(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = n[0], o = n[1], c = n[2];
  return t[0] = r * c - s * o, t[1] = s * a - i * c, t[2] = i * o - r * a, t;
}
function x1(t, e, n, i) {
  var r = e[0], s = e[1], a = e[2];
  return t[0] = r + i * (n[0] - r), t[1] = s + i * (n[1] - s), t[2] = a + i * (n[2] - a), t;
}
function M1(t, e, n, i) {
  var r = Math.acos(Math.min(Math.max(qr(e, n), -1), 1)), s = Math.sin(r), a = Math.sin((1 - i) * r) / s, o = Math.sin(i * r) / s;
  return t[0] = a * e[0] + o * n[0], t[1] = a * e[1] + o * n[1], t[2] = a * e[2] + o * n[2], t;
}
function y1(t, e, n, i, r, s) {
  var a = s * s, o = a * (2 * s - 3) + 1, c = a * (s - 2) + s, l = a * (s - 1), h = a * (3 - 2 * s);
  return t[0] = e[0] * o + n[0] * c + i[0] * l + r[0] * h, t[1] = e[1] * o + n[1] * c + i[1] * l + r[1] * h, t[2] = e[2] * o + n[2] * c + i[2] * l + r[2] * h, t;
}
function S1(t, e, n, i, r, s) {
  var a = 1 - s, o = a * a, c = s * s, l = o * a, h = 3 * s * o, d = 3 * c * a, f = c * s;
  return t[0] = e[0] * l + n[0] * h + i[0] * d + r[0] * f, t[1] = e[1] * l + n[1] * h + i[1] * d + r[1] * f, t[2] = e[2] * l + n[2] * h + i[2] * d + r[2] * f, t;
}
function E1(t, e) {
  e = e === void 0 ? 1 : e;
  var n = Yt() * 2 * Math.PI, i = Yt() * 2 - 1, r = Math.sqrt(1 - i * i) * e;
  return t[0] = Math.cos(n) * r, t[1] = Math.sin(n) * r, t[2] = i * e, t;
}
function T1(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = n[3] * i + n[7] * r + n[11] * s + n[15];
  return a = a || 1, t[0] = (n[0] * i + n[4] * r + n[8] * s + n[12]) / a, t[1] = (n[1] * i + n[5] * r + n[9] * s + n[13]) / a, t[2] = (n[2] * i + n[6] * r + n[10] * s + n[14]) / a, t;
}
function b1(t, e, n) {
  var i = e[0], r = e[1], s = e[2];
  return t[0] = i * n[0] + r * n[3] + s * n[6], t[1] = i * n[1] + r * n[4] + s * n[7], t[2] = i * n[2] + r * n[5] + s * n[8], t;
}
function A1(t, e, n) {
  var i = n[0], r = n[1], s = n[2], a = n[3], o = e[0], c = e[1], l = e[2], h = r * l - s * c, d = s * o - i * l, f = i * c - r * o;
  return h = h + h, d = d + d, f = f + f, t[0] = o + a * h + r * f - s * d, t[1] = c + a * d + s * h - i * f, t[2] = l + a * f + i * d - r * h, t;
}
function w1(t, e, n, i) {
  var r = [], s = [];
  return r[0] = e[0] - n[0], r[1] = e[1] - n[1], r[2] = e[2] - n[2], s[0] = r[0], s[1] = r[1] * Math.cos(i) - r[2] * Math.sin(i), s[2] = r[1] * Math.sin(i) + r[2] * Math.cos(i), t[0] = s[0] + n[0], t[1] = s[1] + n[1], t[2] = s[2] + n[2], t;
}
function R1(t, e, n, i) {
  var r = [], s = [];
  return r[0] = e[0] - n[0], r[1] = e[1] - n[1], r[2] = e[2] - n[2], s[0] = r[2] * Math.sin(i) + r[0] * Math.cos(i), s[1] = r[1], s[2] = r[2] * Math.cos(i) - r[0] * Math.sin(i), t[0] = s[0] + n[0], t[1] = s[1] + n[1], t[2] = s[2] + n[2], t;
}
function C1(t, e, n, i) {
  var r = [], s = [];
  return r[0] = e[0] - n[0], r[1] = e[1] - n[1], r[2] = e[2] - n[2], s[0] = r[0] * Math.cos(i) - r[1] * Math.sin(i), s[1] = r[0] * Math.sin(i) + r[1] * Math.cos(i), s[2] = r[2], t[0] = s[0] + n[0], t[1] = s[1] + n[1], t[2] = s[2] + n[2], t;
}
function P1(t, e) {
  var n = t[0], i = t[1], r = t[2], s = e[0], a = e[1], o = e[2], c = Math.sqrt((n * n + i * i + r * r) * (s * s + a * a + o * o)), l = c && qr(t, e) / c;
  return Math.acos(Math.min(Math.max(l, -1), 1));
}
function D1(t) {
  return t[0] = 0, t[1] = 0, t[2] = 0, t;
}
function L1(t) {
  return "vec3(" + t[0] + ", " + t[1] + ", " + t[2] + ")";
}
function I1(t, e) {
  return t[0] === e[0] && t[1] === e[1] && t[2] === e[2];
}
function U1(t, e) {
  var n = t[0], i = t[1], r = t[2], s = e[0], a = e[1], o = e[2];
  return Math.abs(n - s) <= ue * Math.max(1, Math.abs(n), Math.abs(s)) && Math.abs(i - a) <= ue * Math.max(1, Math.abs(i), Math.abs(a)) && Math.abs(r - o) <= ue * Math.max(1, Math.abs(r), Math.abs(o));
}
var N1 = Bl, F1 = Hl, O1 = kl, z1 = Vl, B1 = Gl, ql = zl, H1 = Wl, k1 = (function() {
  var t = Ba();
  return function(e, n, i, r, s, a) {
    var o, c;
    for (n || (n = 3), i || (i = 0), r ? c = Math.min(r * n + i, e.length) : c = e.length, o = i; o < c; o += n)
      t[0] = e[o], t[1] = e[o + 1], t[2] = e[o + 2], s(t, t, a), e[o] = t[0], e[o + 1] = t[1], e[o + 2] = t[2];
    return e;
  };
})();
const V1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  add: l1,
  angle: P1,
  bezier: S1,
  ceil: h1,
  clone: a1,
  copy: o1,
  create: Ba,
  cross: Dr,
  dist: z1,
  distance: Vl,
  div: O1,
  divide: kl,
  dot: qr,
  equals: U1,
  exactEquals: I1,
  floor: d1,
  forEach: k1,
  fromValues: xa,
  hermite: y1,
  inverse: v1,
  len: ql,
  length: zl,
  lerp: x1,
  max: u1,
  min: f1,
  mul: F1,
  multiply: Hl,
  negate: _1,
  normalize: Xl,
  random: E1,
  rotateX: w1,
  rotateY: R1,
  rotateZ: C1,
  round: p1,
  scale: m1,
  scaleAndAdd: g1,
  set: c1,
  slerp: M1,
  sqrDist: B1,
  sqrLen: H1,
  squaredDistance: Gl,
  squaredLength: Wl,
  str: L1,
  sub: N1,
  subtract: Bl,
  transformMat3: b1,
  transformMat4: T1,
  transformQuat: A1,
  zero: D1
}, Symbol.toStringTag, { value: "Module" }));
function $l() {
  var t = new Ue(4);
  return Ue != Float32Array && (t[0] = 0, t[1] = 0, t[2] = 0, t[3] = 0), t;
}
function Yl(t) {
  var e = new Ue(4);
  return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e;
}
function jl(t, e, n, i) {
  var r = new Ue(4);
  return r[0] = t, r[1] = e, r[2] = n, r[3] = i, r;
}
function Kl(t, e) {
  return t[0] = e[0], t[1] = e[1], t[2] = e[2], t[3] = e[3], t;
}
function Zl(t, e, n, i, r) {
  return t[0] = e, t[1] = n, t[2] = i, t[3] = r, t;
}
function Jl(t, e, n) {
  return t[0] = e[0] + n[0], t[1] = e[1] + n[1], t[2] = e[2] + n[2], t[3] = e[3] + n[3], t;
}
function Ql(t, e, n) {
  return t[0] = e[0] - n[0], t[1] = e[1] - n[1], t[2] = e[2] - n[2], t[3] = e[3] - n[3], t;
}
function eh(t, e, n) {
  return t[0] = e[0] * n[0], t[1] = e[1] * n[1], t[2] = e[2] * n[2], t[3] = e[3] * n[3], t;
}
function th(t, e, n) {
  return t[0] = e[0] / n[0], t[1] = e[1] / n[1], t[2] = e[2] / n[2], t[3] = e[3] / n[3], t;
}
function G1(t, e) {
  return t[0] = Math.ceil(e[0]), t[1] = Math.ceil(e[1]), t[2] = Math.ceil(e[2]), t[3] = Math.ceil(e[3]), t;
}
function W1(t, e) {
  return t[0] = Math.floor(e[0]), t[1] = Math.floor(e[1]), t[2] = Math.floor(e[2]), t[3] = Math.floor(e[3]), t;
}
function X1(t, e, n) {
  return t[0] = Math.min(e[0], n[0]), t[1] = Math.min(e[1], n[1]), t[2] = Math.min(e[2], n[2]), t[3] = Math.min(e[3], n[3]), t;
}
function q1(t, e, n) {
  return t[0] = Math.max(e[0], n[0]), t[1] = Math.max(e[1], n[1]), t[2] = Math.max(e[2], n[2]), t[3] = Math.max(e[3], n[3]), t;
}
function $1(t, e) {
  return t[0] = tn(e[0]), t[1] = tn(e[1]), t[2] = tn(e[2]), t[3] = tn(e[3]), t;
}
function nh(t, e, n) {
  return t[0] = e[0] * n, t[1] = e[1] * n, t[2] = e[2] * n, t[3] = e[3] * n, t;
}
function Y1(t, e, n, i) {
  return t[0] = e[0] + n[0] * i, t[1] = e[1] + n[1] * i, t[2] = e[2] + n[2] * i, t[3] = e[3] + n[3] * i, t;
}
function ih(t, e) {
  var n = e[0] - t[0], i = e[1] - t[1], r = e[2] - t[2], s = e[3] - t[3];
  return Math.sqrt(n * n + i * i + r * r + s * s);
}
function rh(t, e) {
  var n = e[0] - t[0], i = e[1] - t[1], r = e[2] - t[2], s = e[3] - t[3];
  return n * n + i * i + r * r + s * s;
}
function Ha(t) {
  var e = t[0], n = t[1], i = t[2], r = t[3];
  return Math.sqrt(e * e + n * n + i * i + r * r);
}
function ka(t) {
  var e = t[0], n = t[1], i = t[2], r = t[3];
  return e * e + n * n + i * i + r * r;
}
function j1(t, e) {
  return t[0] = -e[0], t[1] = -e[1], t[2] = -e[2], t[3] = -e[3], t;
}
function K1(t, e) {
  return t[0] = 1 / e[0], t[1] = 1 / e[1], t[2] = 1 / e[2], t[3] = 1 / e[3], t;
}
function sh(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[3], a = n * n + i * i + r * r + s * s;
  return a > 0 && (a = 1 / Math.sqrt(a)), t[0] = n * a, t[1] = i * a, t[2] = r * a, t[3] = s * a, t;
}
function Va(t, e) {
  return t[0] * e[0] + t[1] * e[1] + t[2] * e[2] + t[3] * e[3];
}
function Z1(t, e, n, i) {
  var r = n[0] * i[1] - n[1] * i[0], s = n[0] * i[2] - n[2] * i[0], a = n[0] * i[3] - n[3] * i[0], o = n[1] * i[2] - n[2] * i[1], c = n[1] * i[3] - n[3] * i[1], l = n[2] * i[3] - n[3] * i[2], h = e[0], d = e[1], f = e[2], u = e[3];
  return t[0] = d * l - f * c + u * o, t[1] = -(h * l) + f * a - u * s, t[2] = h * c - d * a + u * r, t[3] = -(h * o) + d * s - f * r, t;
}
function ah(t, e, n, i) {
  var r = e[0], s = e[1], a = e[2], o = e[3];
  return t[0] = r + i * (n[0] - r), t[1] = s + i * (n[1] - s), t[2] = a + i * (n[2] - a), t[3] = o + i * (n[3] - o), t;
}
function J1(t, e) {
  e = e === void 0 ? 1 : e;
  var n, i, r, s, a, o, c;
  c = Yt(), n = c * 2 - 1, i = (4 * Yt() - 2) * Math.sqrt(c * -c + c), a = n * n + i * i, c = Yt(), r = c * 2 - 1, s = (4 * Yt() - 2) * Math.sqrt(c * -c + c), o = r * r + s * s;
  var l = Math.sqrt((1 - a) / o);
  return t[0] = e * n, t[1] = e * i, t[2] = e * r * l, t[3] = e * s * l, t;
}
function Q1(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3];
  return t[0] = n[0] * i + n[4] * r + n[8] * s + n[12] * a, t[1] = n[1] * i + n[5] * r + n[9] * s + n[13] * a, t[2] = n[2] * i + n[6] * r + n[10] * s + n[14] * a, t[3] = n[3] * i + n[7] * r + n[11] * s + n[15] * a, t;
}
function eM(t, e, n) {
  var i = n[0], r = n[1], s = n[2], a = n[3], o = e[0], c = e[1], l = e[2], h = r * l - s * c, d = s * o - i * l, f = i * c - r * o;
  return h = h + h, d = d + d, f = f + f, t[0] = o + a * h + r * f - s * d, t[1] = c + a * d + s * h - i * f, t[2] = l + a * f + i * d - r * h, t[3] = e[3], t;
}
function tM(t) {
  return t[0] = 0, t[1] = 0, t[2] = 0, t[3] = 0, t;
}
function nM(t) {
  return "vec4(" + t[0] + ", " + t[1] + ", " + t[2] + ", " + t[3] + ")";
}
function oh(t, e) {
  return t[0] === e[0] && t[1] === e[1] && t[2] === e[2] && t[3] === e[3];
}
function iM(t, e) {
  var n = t[0], i = t[1], r = t[2], s = t[3], a = e[0], o = e[1], c = e[2], l = e[3];
  return Math.abs(n - a) <= ue * Math.max(1, Math.abs(n), Math.abs(a)) && Math.abs(i - o) <= ue * Math.max(1, Math.abs(i), Math.abs(o)) && Math.abs(r - c) <= ue * Math.max(1, Math.abs(r), Math.abs(c)) && Math.abs(s - l) <= ue * Math.max(1, Math.abs(s), Math.abs(l));
}
var rM = Ql, sM = eh, aM = th, oM = ih, cM = rh, lM = Ha, hM = ka, dM = (function() {
  var t = $l();
  return function(e, n, i, r, s, a) {
    var o, c;
    for (n || (n = 4), i || (i = 0), r ? c = Math.min(r * n + i, e.length) : c = e.length, o = i; o < c; o += n)
      t[0] = e[o], t[1] = e[o + 1], t[2] = e[o + 2], t[3] = e[o + 3], s(t, t, a), e[o] = t[0], e[o + 1] = t[1], e[o + 2] = t[2], e[o + 3] = t[3];
    return e;
  };
})();
const fM = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  add: Jl,
  ceil: G1,
  clone: Yl,
  copy: Kl,
  create: $l,
  cross: Z1,
  dist: oM,
  distance: ih,
  div: aM,
  divide: th,
  dot: Va,
  equals: iM,
  exactEquals: oh,
  floor: W1,
  forEach: dM,
  fromValues: jl,
  inverse: K1,
  len: lM,
  length: Ha,
  lerp: ah,
  max: q1,
  min: X1,
  mul: sM,
  multiply: eh,
  negate: j1,
  normalize: sh,
  random: J1,
  round: $1,
  scale: nh,
  scaleAndAdd: Y1,
  set: Zl,
  sqrDist: cM,
  sqrLen: hM,
  squaredDistance: rh,
  squaredLength: ka,
  str: nM,
  sub: rM,
  subtract: Ql,
  transformMat4: Q1,
  transformQuat: eM,
  zero: tM
}, Symbol.toStringTag, { value: "Module" }));
function zr() {
  var t = new Ue(4);
  return Ue != Float32Array && (t[0] = 0, t[1] = 0, t[2] = 0), t[3] = 1, t;
}
function uM(t) {
  return t[0] = 0, t[1] = 0, t[2] = 0, t[3] = 1, t;
}
function ch(t, e, n) {
  n = n * 0.5;
  var i = Math.sin(n);
  return t[0] = i * e[0], t[1] = i * e[1], t[2] = i * e[2], t[3] = Math.cos(n), t;
}
function pM(t, e) {
  var n = Math.acos(e[3]) * 2, i = Math.sin(n / 2);
  return i > ue ? (t[0] = e[0] / i, t[1] = e[1] / i, t[2] = e[2] / i) : (t[0] = 1, t[1] = 0, t[2] = 0), n;
}
function mM(t, e) {
  var n = Wa(t, e);
  return Math.acos(2 * n * n - 1);
}
function lh(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = n[0], c = n[1], l = n[2], h = n[3];
  return t[0] = i * h + a * o + r * l - s * c, t[1] = r * h + a * c + s * o - i * l, t[2] = s * h + a * l + i * c - r * o, t[3] = a * h - i * o - r * c - s * l, t;
}
function hh(t, e, n) {
  n *= 0.5;
  var i = e[0], r = e[1], s = e[2], a = e[3], o = Math.sin(n), c = Math.cos(n);
  return t[0] = i * c + a * o, t[1] = r * c + s * o, t[2] = s * c - r * o, t[3] = a * c - i * o, t;
}
function dh(t, e, n) {
  n *= 0.5;
  var i = e[0], r = e[1], s = e[2], a = e[3], o = Math.sin(n), c = Math.cos(n);
  return t[0] = i * c - s * o, t[1] = r * c + a * o, t[2] = s * c + i * o, t[3] = a * c - r * o, t;
}
function fh(t, e, n) {
  n *= 0.5;
  var i = e[0], r = e[1], s = e[2], a = e[3], o = Math.sin(n), c = Math.cos(n);
  return t[0] = i * c + r * o, t[1] = r * c - i * o, t[2] = s * c + a * o, t[3] = a * c - s * o, t;
}
function gM(t, e) {
  var n = e[0], i = e[1], r = e[2];
  return t[0] = n, t[1] = i, t[2] = r, t[3] = Math.sqrt(Math.abs(1 - n * n - i * i - r * r)), t;
}
function uh(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[3], a = Math.sqrt(n * n + i * i + r * r), o = Math.exp(s), c = a > 0 ? o * Math.sin(a) / a : 0;
  return t[0] = n * c, t[1] = i * c, t[2] = r * c, t[3] = o * Math.cos(a), t;
}
function ph(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[3], a = Math.sqrt(n * n + i * i + r * r), o = a > 0 ? Math.atan2(a, s) / a : 0;
  return t[0] = n * o, t[1] = i * o, t[2] = r * o, t[3] = 0.5 * Math.log(n * n + i * i + r * r + s * s), t;
}
function _M(t, e, n) {
  return ph(t, e), gh(t, t, n), uh(t, t), t;
}
function Lr(t, e, n, i) {
  var r = e[0], s = e[1], a = e[2], o = e[3], c = n[0], l = n[1], h = n[2], d = n[3], f, u, g, _, p;
  return u = r * c + s * l + a * h + o * d, u < 0 && (u = -u, c = -c, l = -l, h = -h, d = -d), 1 - u > ue ? (f = Math.acos(u), g = Math.sin(f), _ = Math.sin((1 - i) * f) / g, p = Math.sin(i * f) / g) : (_ = 1 - i, p = i), t[0] = _ * r + p * c, t[1] = _ * s + p * l, t[2] = _ * a + p * h, t[3] = _ * o + p * d, t;
}
function vM(t) {
  var e = Yt(), n = Yt(), i = Yt(), r = Math.sqrt(1 - e), s = Math.sqrt(e);
  return t[0] = r * Math.sin(2 * Math.PI * n), t[1] = r * Math.cos(2 * Math.PI * n), t[2] = s * Math.sin(2 * Math.PI * i), t[3] = s * Math.cos(2 * Math.PI * i), t;
}
function xM(t, e) {
  var n = e[0], i = e[1], r = e[2], s = e[3], a = n * n + i * i + r * r + s * s, o = a ? 1 / a : 0;
  return t[0] = -n * o, t[1] = -i * o, t[2] = -r * o, t[3] = s * o, t;
}
function MM(t, e) {
  return t[0] = -e[0], t[1] = -e[1], t[2] = -e[2], t[3] = e[3], t;
}
function mh(t, e) {
  var n = e[0] + e[4] + e[8], i;
  if (n > 0)
    i = Math.sqrt(n + 1), t[3] = 0.5 * i, i = 0.5 / i, t[0] = (e[5] - e[7]) * i, t[1] = (e[6] - e[2]) * i, t[2] = (e[1] - e[3]) * i;
  else {
    var r = 0;
    e[4] > e[0] && (r = 1), e[8] > e[r * 3 + r] && (r = 2);
    var s = (r + 1) % 3, a = (r + 2) % 3;
    i = Math.sqrt(e[r * 3 + r] - e[s * 3 + s] - e[a * 3 + a] + 1), t[r] = 0.5 * i, i = 0.5 / i, t[3] = (e[s * 3 + a] - e[a * 3 + s]) * i, t[s] = (e[s * 3 + r] + e[r * 3 + s]) * i, t[a] = (e[a * 3 + r] + e[r * 3 + a]) * i;
  }
  return t;
}
function yM(t, e, n, i) {
  var r = arguments.length > 4 && arguments[4] !== void 0 ? arguments[4] : yl, s = Math.PI / 360;
  e *= s, i *= s, n *= s;
  var a = Math.sin(e), o = Math.cos(e), c = Math.sin(n), l = Math.cos(n), h = Math.sin(i), d = Math.cos(i);
  switch (r) {
    case "xyz":
      t[0] = a * l * d + o * c * h, t[1] = o * c * d - a * l * h, t[2] = o * l * h + a * c * d, t[3] = o * l * d - a * c * h;
      break;
    case "xzy":
      t[0] = a * l * d - o * c * h, t[1] = o * c * d - a * l * h, t[2] = o * l * h + a * c * d, t[3] = o * l * d + a * c * h;
      break;
    case "yxz":
      t[0] = a * l * d + o * c * h, t[1] = o * c * d - a * l * h, t[2] = o * l * h - a * c * d, t[3] = o * l * d + a * c * h;
      break;
    case "yzx":
      t[0] = a * l * d + o * c * h, t[1] = o * c * d + a * l * h, t[2] = o * l * h - a * c * d, t[3] = o * l * d - a * c * h;
      break;
    case "zxy":
      t[0] = a * l * d - o * c * h, t[1] = o * c * d + a * l * h, t[2] = o * l * h + a * c * d, t[3] = o * l * d - a * c * h;
      break;
    case "zyx":
      t[0] = a * l * d - o * c * h, t[1] = o * c * d + a * l * h, t[2] = o * l * h - a * c * d, t[3] = o * l * d + a * c * h;
      break;
    default:
      throw new Error("Unknown angle order " + r);
  }
  return t;
}
function SM(t) {
  return "quat(" + t[0] + ", " + t[1] + ", " + t[2] + ", " + t[3] + ")";
}
var EM = Yl, TM = jl, Ga = Kl, bM = Zl, AM = Jl, wM = lh, gh = nh, Wa = Va, RM = ah, Xa = Ha, CM = Xa, qa = ka, PM = qa, $a = sh, DM = oh;
function LM(t, e) {
  return Math.abs(Va(t, e)) >= 1 - ue;
}
var IM = (function() {
  var t = Ba(), e = xa(1, 0, 0), n = xa(0, 1, 0);
  return function(i, r, s) {
    var a = qr(r, s);
    return a < -0.999999 ? (Dr(t, e, r), ql(t) < 1e-6 && Dr(t, n, r), Xl(t, t), ch(i, t, Math.PI), i) : a > 0.999999 ? (i[0] = 0, i[1] = 0, i[2] = 0, i[3] = 1, i) : (Dr(t, r, s), i[0] = t[0], i[1] = t[1], i[2] = t[2], i[3] = 1 + a, $a(i, i));
  };
})(), UM = (function() {
  var t = zr(), e = zr();
  return function(n, i, r, s, a, o) {
    return Lr(t, i, a, o), Lr(e, r, s, o), Lr(n, t, e, 2 * o * (1 - o)), n;
  };
})(), NM = (function() {
  var t = Al();
  return function(e, n, i, r) {
    return t[0] = i[0], t[3] = i[1], t[6] = i[2], t[1] = r[0], t[4] = r[1], t[7] = r[2], t[2] = -n[0], t[5] = -n[1], t[8] = -n[2], $a(e, mh(e, t));
  };
})();
const FM = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  add: AM,
  calculateW: gM,
  clone: EM,
  conjugate: MM,
  copy: Ga,
  create: zr,
  dot: Wa,
  equals: LM,
  exactEquals: DM,
  exp: uh,
  fromEuler: yM,
  fromMat3: mh,
  fromValues: TM,
  getAngle: mM,
  getAxisAngle: pM,
  identity: uM,
  invert: xM,
  len: CM,
  length: Xa,
  lerp: RM,
  ln: ph,
  mul: wM,
  multiply: lh,
  normalize: $a,
  pow: _M,
  random: vM,
  rotateX: hh,
  rotateY: dh,
  rotateZ: fh,
  rotationTo: IM,
  scale: gh,
  set: bM,
  setAxes: NM,
  setAxisAngle: ch,
  slerp: Lr,
  sqlerp: UM,
  sqrLen: PM,
  squaredLength: qa,
  str: SM
}, Symbol.toStringTag, { value: "Module" }));
function OM() {
  var t = new Ue(8);
  return Ue != Float32Array && (t[0] = 0, t[1] = 0, t[2] = 0, t[4] = 0, t[5] = 0, t[6] = 0, t[7] = 0), t[3] = 1, t;
}
function zM(t) {
  var e = new Ue(8);
  return e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e[6] = t[6], e[7] = t[7], e;
}
function BM(t, e, n, i, r, s, a, o) {
  var c = new Ue(8);
  return c[0] = t, c[1] = e, c[2] = n, c[3] = i, c[4] = r, c[5] = s, c[6] = a, c[7] = o, c;
}
function HM(t, e, n, i, r, s, a) {
  var o = new Ue(8);
  o[0] = t, o[1] = e, o[2] = n, o[3] = i;
  var c = r * 0.5, l = s * 0.5, h = a * 0.5;
  return o[4] = c * i + l * n - h * e, o[5] = l * i + h * t - c * n, o[6] = h * i + c * e - l * t, o[7] = -c * t - l * e - h * n, o;
}
function _h(t, e, n) {
  var i = n[0] * 0.5, r = n[1] * 0.5, s = n[2] * 0.5, a = e[0], o = e[1], c = e[2], l = e[3];
  return t[0] = a, t[1] = o, t[2] = c, t[3] = l, t[4] = i * l + r * c - s * o, t[5] = r * l + s * a - i * c, t[6] = s * l + i * o - r * a, t[7] = -i * a - r * o - s * c, t;
}
function kM(t, e) {
  return t[0] = 0, t[1] = 0, t[2] = 0, t[3] = 1, t[4] = e[0] * 0.5, t[5] = e[1] * 0.5, t[6] = e[2] * 0.5, t[7] = 0, t;
}
function VM(t, e) {
  return t[0] = e[0], t[1] = e[1], t[2] = e[2], t[3] = e[3], t[4] = 0, t[5] = 0, t[6] = 0, t[7] = 0, t;
}
function GM(t, e) {
  var n = zr();
  Ul(n, e);
  var i = new Ue(3);
  return Ll(i, e), _h(t, n, i), t;
}
function vh(t, e) {
  return t[0] = e[0], t[1] = e[1], t[2] = e[2], t[3] = e[3], t[4] = e[4], t[5] = e[5], t[6] = e[6], t[7] = e[7], t;
}
function WM(t) {
  return t[0] = 0, t[1] = 0, t[2] = 0, t[3] = 1, t[4] = 0, t[5] = 0, t[6] = 0, t[7] = 0, t;
}
function XM(t, e, n, i, r, s, a, o, c) {
  return t[0] = e, t[1] = n, t[2] = i, t[3] = r, t[4] = s, t[5] = a, t[6] = o, t[7] = c, t;
}
var qM = Ga;
function $M(t, e) {
  return t[0] = e[4], t[1] = e[5], t[2] = e[6], t[3] = e[7], t;
}
var YM = Ga;
function jM(t, e) {
  return t[4] = e[0], t[5] = e[1], t[6] = e[2], t[7] = e[3], t;
}
function KM(t, e) {
  var n = e[4], i = e[5], r = e[6], s = e[7], a = -e[0], o = -e[1], c = -e[2], l = e[3];
  return t[0] = (n * l + s * a + i * c - r * o) * 2, t[1] = (i * l + s * o + r * a - n * c) * 2, t[2] = (r * l + s * c + n * o - i * a) * 2, t;
}
function ZM(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = n[0] * 0.5, c = n[1] * 0.5, l = n[2] * 0.5, h = e[4], d = e[5], f = e[6], u = e[7];
  return t[0] = i, t[1] = r, t[2] = s, t[3] = a, t[4] = a * o + r * l - s * c + h, t[5] = a * c + s * o - i * l + d, t[6] = a * l + i * c - r * o + f, t[7] = -i * o - r * c - s * l + u, t;
}
function JM(t, e, n) {
  var i = -e[0], r = -e[1], s = -e[2], a = e[3], o = e[4], c = e[5], l = e[6], h = e[7], d = o * a + h * i + c * s - l * r, f = c * a + h * r + l * i - o * s, u = l * a + h * s + o * r - c * i, g = h * a - o * i - c * r - l * s;
  return hh(t, e, n), i = t[0], r = t[1], s = t[2], a = t[3], t[4] = d * a + g * i + f * s - u * r, t[5] = f * a + g * r + u * i - d * s, t[6] = u * a + g * s + d * r - f * i, t[7] = g * a - d * i - f * r - u * s, t;
}
function QM(t, e, n) {
  var i = -e[0], r = -e[1], s = -e[2], a = e[3], o = e[4], c = e[5], l = e[6], h = e[7], d = o * a + h * i + c * s - l * r, f = c * a + h * r + l * i - o * s, u = l * a + h * s + o * r - c * i, g = h * a - o * i - c * r - l * s;
  return dh(t, e, n), i = t[0], r = t[1], s = t[2], a = t[3], t[4] = d * a + g * i + f * s - u * r, t[5] = f * a + g * r + u * i - d * s, t[6] = u * a + g * s + d * r - f * i, t[7] = g * a - d * i - f * r - u * s, t;
}
function ey(t, e, n) {
  var i = -e[0], r = -e[1], s = -e[2], a = e[3], o = e[4], c = e[5], l = e[6], h = e[7], d = o * a + h * i + c * s - l * r, f = c * a + h * r + l * i - o * s, u = l * a + h * s + o * r - c * i, g = h * a - o * i - c * r - l * s;
  return fh(t, e, n), i = t[0], r = t[1], s = t[2], a = t[3], t[4] = d * a + g * i + f * s - u * r, t[5] = f * a + g * r + u * i - d * s, t[6] = u * a + g * s + d * r - f * i, t[7] = g * a - d * i - f * r - u * s, t;
}
function ty(t, e, n) {
  var i = n[0], r = n[1], s = n[2], a = n[3], o = e[0], c = e[1], l = e[2], h = e[3];
  return t[0] = o * a + h * i + c * s - l * r, t[1] = c * a + h * r + l * i - o * s, t[2] = l * a + h * s + o * r - c * i, t[3] = h * a - o * i - c * r - l * s, o = e[4], c = e[5], l = e[6], h = e[7], t[4] = o * a + h * i + c * s - l * r, t[5] = c * a + h * r + l * i - o * s, t[6] = l * a + h * s + o * r - c * i, t[7] = h * a - o * i - c * r - l * s, t;
}
function ny(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = n[0], c = n[1], l = n[2], h = n[3];
  return t[0] = i * h + a * o + r * l - s * c, t[1] = r * h + a * c + s * o - i * l, t[2] = s * h + a * l + i * c - r * o, t[3] = a * h - i * o - r * c - s * l, o = n[4], c = n[5], l = n[6], h = n[7], t[4] = i * h + a * o + r * l - s * c, t[5] = r * h + a * c + s * o - i * l, t[6] = s * h + a * l + i * c - r * o, t[7] = a * h - i * o - r * c - s * l, t;
}
function iy(t, e, n, i) {
  if (Math.abs(i) < ue)
    return vh(t, e);
  var r = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]);
  i = i * 0.5;
  var s = Math.sin(i), a = s * n[0] / r, o = s * n[1] / r, c = s * n[2] / r, l = Math.cos(i), h = e[0], d = e[1], f = e[2], u = e[3];
  t[0] = h * l + u * a + d * c - f * o, t[1] = d * l + u * o + f * a - h * c, t[2] = f * l + u * c + h * o - d * a, t[3] = u * l - h * a - d * o - f * c;
  var g = e[4], _ = e[5], p = e[6], m = e[7];
  return t[4] = g * l + m * a + _ * c - p * o, t[5] = _ * l + m * o + p * a - g * c, t[6] = p * l + m * c + g * o - _ * a, t[7] = m * l - g * a - _ * o - p * c, t;
}
function ry(t, e, n) {
  return t[0] = e[0] + n[0], t[1] = e[1] + n[1], t[2] = e[2] + n[2], t[3] = e[3] + n[3], t[4] = e[4] + n[4], t[5] = e[5] + n[5], t[6] = e[6] + n[6], t[7] = e[7] + n[7], t;
}
function xh(t, e, n) {
  var i = e[0], r = e[1], s = e[2], a = e[3], o = n[4], c = n[5], l = n[6], h = n[7], d = e[4], f = e[5], u = e[6], g = e[7], _ = n[0], p = n[1], m = n[2], T = n[3];
  return t[0] = i * T + a * _ + r * m - s * p, t[1] = r * T + a * p + s * _ - i * m, t[2] = s * T + a * m + i * p - r * _, t[3] = a * T - i * _ - r * p - s * m, t[4] = i * h + a * o + r * l - s * c + d * T + g * _ + f * m - u * p, t[5] = r * h + a * c + s * o - i * l + f * T + g * p + u * _ - d * m, t[6] = s * h + a * l + i * c - r * o + u * T + g * m + d * p - f * _, t[7] = a * h - i * o - r * c - s * l + g * T - d * _ - f * p - u * m, t;
}
var sy = xh;
function ay(t, e, n) {
  return t[0] = e[0] * n, t[1] = e[1] * n, t[2] = e[2] * n, t[3] = e[3] * n, t[4] = e[4] * n, t[5] = e[5] * n, t[6] = e[6] * n, t[7] = e[7] * n, t;
}
var Mh = Wa;
function oy(t, e, n, i) {
  var r = 1 - i;
  return Mh(e, n) < 0 && (i = -i), t[0] = e[0] * r + n[0] * i, t[1] = e[1] * r + n[1] * i, t[2] = e[2] * r + n[2] * i, t[3] = e[3] * r + n[3] * i, t[4] = e[4] * r + n[4] * i, t[5] = e[5] * r + n[5] * i, t[6] = e[6] * r + n[6] * i, t[7] = e[7] * r + n[7] * i, t;
}
function cy(t, e) {
  var n = $r(e);
  return t[0] = -e[0] / n, t[1] = -e[1] / n, t[2] = -e[2] / n, t[3] = e[3] / n, t[4] = -e[4] / n, t[5] = -e[5] / n, t[6] = -e[6] / n, t[7] = e[7] / n, t;
}
function ly(t, e) {
  return t[0] = -e[0], t[1] = -e[1], t[2] = -e[2], t[3] = e[3], t[4] = -e[4], t[5] = -e[5], t[6] = -e[6], t[7] = e[7], t;
}
var yh = Xa, hy = yh, $r = qa, dy = $r;
function fy(t, e) {
  var n = $r(e);
  if (n > 0) {
    n = Math.sqrt(n);
    var i = e[0] / n, r = e[1] / n, s = e[2] / n, a = e[3] / n, o = e[4], c = e[5], l = e[6], h = e[7], d = i * o + r * c + s * l + a * h;
    t[0] = i, t[1] = r, t[2] = s, t[3] = a, t[4] = (o - i * d) / n, t[5] = (c - r * d) / n, t[6] = (l - s * d) / n, t[7] = (h - a * d) / n;
  }
  return t;
}
function uy(t) {
  return "quat2(" + t[0] + ", " + t[1] + ", " + t[2] + ", " + t[3] + ", " + t[4] + ", " + t[5] + ", " + t[6] + ", " + t[7] + ")";
}
function py(t, e) {
  return t[0] === e[0] && t[1] === e[1] && t[2] === e[2] && t[3] === e[3] && t[4] === e[4] && t[5] === e[5] && t[6] === e[6] && t[7] === e[7];
}
function my(t, e) {
  var n = t[0], i = t[1], r = t[2], s = t[3], a = t[4], o = t[5], c = t[6], l = t[7], h = e[0], d = e[1], f = e[2], u = e[3], g = e[4], _ = e[5], p = e[6], m = e[7];
  return Math.abs(n - h) <= ue * Math.max(1, Math.abs(n), Math.abs(h)) && Math.abs(i - d) <= ue * Math.max(1, Math.abs(i), Math.abs(d)) && Math.abs(r - f) <= ue * Math.max(1, Math.abs(r), Math.abs(f)) && Math.abs(s - u) <= ue * Math.max(1, Math.abs(s), Math.abs(u)) && Math.abs(a - g) <= ue * Math.max(1, Math.abs(a), Math.abs(g)) && Math.abs(o - _) <= ue * Math.max(1, Math.abs(o), Math.abs(_)) && Math.abs(c - p) <= ue * Math.max(1, Math.abs(c), Math.abs(p)) && Math.abs(l - m) <= ue * Math.max(1, Math.abs(l), Math.abs(m));
}
const gy = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  add: ry,
  clone: zM,
  conjugate: ly,
  copy: vh,
  create: OM,
  dot: Mh,
  equals: my,
  exactEquals: py,
  fromMat4: GM,
  fromRotation: VM,
  fromRotationTranslation: _h,
  fromRotationTranslationValues: HM,
  fromTranslation: kM,
  fromValues: BM,
  getDual: $M,
  getReal: qM,
  getTranslation: KM,
  identity: WM,
  invert: cy,
  len: hy,
  length: yh,
  lerp: oy,
  mul: sy,
  multiply: xh,
  normalize: fy,
  rotateAroundAxis: iy,
  rotateByQuatAppend: ty,
  rotateByQuatPrepend: ny,
  rotateX: JM,
  rotateY: QM,
  rotateZ: ey,
  scale: ay,
  set: XM,
  setDual: jM,
  setReal: YM,
  sqrLen: dy,
  squaredLength: $r,
  str: uy,
  translate: ZM
}, Symbol.toStringTag, { value: "Module" }));
function Sh() {
  var t = new Ue(2);
  return Ue != Float32Array && (t[0] = 0, t[1] = 0), t;
}
function _y(t) {
  var e = new Ue(2);
  return e[0] = t[0], e[1] = t[1], e;
}
function vy(t, e) {
  var n = new Ue(2);
  return n[0] = t, n[1] = e, n;
}
function xy(t, e) {
  return t[0] = e[0], t[1] = e[1], t;
}
function My(t, e, n) {
  return t[0] = e, t[1] = n, t;
}
function yy(t, e, n) {
  return t[0] = e[0] + n[0], t[1] = e[1] + n[1], t;
}
function Eh(t, e, n) {
  return t[0] = e[0] - n[0], t[1] = e[1] - n[1], t;
}
function Th(t, e, n) {
  return t[0] = e[0] * n[0], t[1] = e[1] * n[1], t;
}
function bh(t, e, n) {
  return t[0] = e[0] / n[0], t[1] = e[1] / n[1], t;
}
function Sy(t, e) {
  return t[0] = Math.ceil(e[0]), t[1] = Math.ceil(e[1]), t;
}
function Ey(t, e) {
  return t[0] = Math.floor(e[0]), t[1] = Math.floor(e[1]), t;
}
function Ty(t, e, n) {
  return t[0] = Math.min(e[0], n[0]), t[1] = Math.min(e[1], n[1]), t;
}
function by(t, e, n) {
  return t[0] = Math.max(e[0], n[0]), t[1] = Math.max(e[1], n[1]), t;
}
function Ay(t, e) {
  return t[0] = tn(e[0]), t[1] = tn(e[1]), t;
}
function wy(t, e, n) {
  return t[0] = e[0] * n, t[1] = e[1] * n, t;
}
function Ry(t, e, n, i) {
  return t[0] = e[0] + n[0] * i, t[1] = e[1] + n[1] * i, t;
}
function Ah(t, e) {
  var n = e[0] - t[0], i = e[1] - t[1];
  return Math.sqrt(n * n + i * i);
}
function wh(t, e) {
  var n = e[0] - t[0], i = e[1] - t[1];
  return n * n + i * i;
}
function Rh(t) {
  var e = t[0], n = t[1];
  return Math.sqrt(e * e + n * n);
}
function Ch(t) {
  var e = t[0], n = t[1];
  return e * e + n * n;
}
function Cy(t, e) {
  return t[0] = -e[0], t[1] = -e[1], t;
}
function Py(t, e) {
  return t[0] = 1 / e[0], t[1] = 1 / e[1], t;
}
function Dy(t, e) {
  var n = e[0], i = e[1], r = n * n + i * i;
  return r > 0 && (r = 1 / Math.sqrt(r)), t[0] = e[0] * r, t[1] = e[1] * r, t;
}
function Ly(t, e) {
  return t[0] * e[0] + t[1] * e[1];
}
function Iy(t, e, n) {
  var i = e[0] * n[1] - e[1] * n[0];
  return t[0] = t[1] = 0, t[2] = i, t;
}
function Uy(t, e, n, i) {
  var r = e[0], s = e[1];
  return t[0] = r + i * (n[0] - r), t[1] = s + i * (n[1] - s), t;
}
function Ny(t, e) {
  e = e === void 0 ? 1 : e;
  var n = Yt() * 2 * Math.PI;
  return t[0] = Math.cos(n) * e, t[1] = Math.sin(n) * e, t;
}
function Fy(t, e, n) {
  var i = e[0], r = e[1];
  return t[0] = n[0] * i + n[2] * r, t[1] = n[1] * i + n[3] * r, t;
}
function Oy(t, e, n) {
  var i = e[0], r = e[1];
  return t[0] = n[0] * i + n[2] * r + n[4], t[1] = n[1] * i + n[3] * r + n[5], t;
}
function zy(t, e, n) {
  var i = e[0], r = e[1];
  return t[0] = n[0] * i + n[3] * r + n[6], t[1] = n[1] * i + n[4] * r + n[7], t;
}
function By(t, e, n) {
  var i = e[0], r = e[1];
  return t[0] = n[0] * i + n[4] * r + n[12], t[1] = n[1] * i + n[5] * r + n[13], t;
}
function Hy(t, e, n, i) {
  var r = e[0] - n[0], s = e[1] - n[1], a = Math.sin(i), o = Math.cos(i);
  return t[0] = r * o - s * a + n[0], t[1] = r * a + s * o + n[1], t;
}
function ky(t, e) {
  var n = t[0], i = t[1], r = e[0], s = e[1];
  return Math.abs(Math.atan2(i * r - n * s, n * r + i * s));
}
function Vy(t, e) {
  var n = t[0], i = t[1], r = e[0], s = e[1];
  return Math.atan2(n * s - i * r, n * r + i * s);
}
function Gy(t) {
  return t[0] = 0, t[1] = 0, t;
}
function Wy(t) {
  return "vec2(" + t[0] + ", " + t[1] + ")";
}
function Xy(t, e) {
  return t[0] === e[0] && t[1] === e[1];
}
function qy(t, e) {
  var n = t[0], i = t[1], r = e[0], s = e[1];
  return Math.abs(n - r) <= ue * Math.max(1, Math.abs(n), Math.abs(r)) && Math.abs(i - s) <= ue * Math.max(1, Math.abs(i), Math.abs(s));
}
var $y = Rh, Yy = Eh, jy = Th, Ky = bh, Zy = Ah, Jy = wh, Qy = Ch, eS = (function() {
  var t = Sh();
  return function(e, n, i, r, s, a) {
    var o, c;
    for (n || (n = 2), i || (i = 0), r ? c = Math.min(r * n + i, e.length) : c = e.length, o = i; o < c; o += n)
      t[0] = e[o], t[1] = e[o + 1], s(t, t, a), e[o] = t[0], e[o + 1] = t[1];
    return e;
  };
})();
const tS = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  add: yy,
  angle: ky,
  ceil: Sy,
  clone: _y,
  copy: xy,
  create: Sh,
  cross: Iy,
  dist: Zy,
  distance: Ah,
  div: Ky,
  divide: bh,
  dot: Ly,
  equals: qy,
  exactEquals: Xy,
  floor: Ey,
  forEach: eS,
  fromValues: vy,
  inverse: Py,
  len: $y,
  length: Rh,
  lerp: Uy,
  max: by,
  min: Ty,
  mul: jy,
  multiply: Th,
  negate: Cy,
  normalize: Dy,
  random: Ny,
  rotate: Hy,
  round: Ay,
  scale: wy,
  scaleAndAdd: Ry,
  set: My,
  signedAngle: Vy,
  sqrDist: Jy,
  sqrLen: Qy,
  squaredDistance: wh,
  squaredLength: Ch,
  str: Wy,
  sub: Yy,
  subtract: Eh,
  transformMat2: Fy,
  transformMat2d: Oy,
  transformMat3: zy,
  transformMat4: By,
  zero: Gy
}, Symbol.toStringTag, { value: "Module" })), nS = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  glMatrix: W_,
  mat2: mv,
  mat2d: Bv,
  mat3: mx,
  mat4: s1,
  quat: FM,
  quat2: gy,
  vec2: tS,
  vec3: V1,
  vec4: fM
}, Symbol.toStringTag, { value: "Module" })), iS = 64, rS = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [1, 1, 0],
  [0, 0, 1],
  [1, 0, 1],
  [0, 1, 1],
  [1, 1, 1]
];
function Ph(t, e, n, i, r, s = 0) {
  if (t.length === 0) return null;
  if (t.length === 1) {
    const p = t[0];
    return { cx: p.x, cy: p.y, cz: p.z, count: 1, size: r, children: null, point: p };
  }
  if (s >= iS) {
    let p = 0, m = 0, T = 0, E = t.length;
    for (const x of t)
      p += x.x, m += x.y, T += x.z;
    return { cx: p / E, cy: m / E, cz: T / E, count: E, size: r, children: null, point: null };
  }
  const a = e + r, o = n + r, c = i + r, l = r / 2, h = sS(t, a, o, c), d = [];
  let f = 0, u = 0, g = 0, _ = 0;
  for (let p = 0; p < 8; p++) {
    if (h[p].length === 0) continue;
    const [m, T, E] = rS[p], x = Ph(h[p], e + m * r, n + T * r, i + E * r, l, s + 1);
    d.push(x), f += x.cx * x.count, u += x.cy * x.count, g += x.cz * x.count, _ += x.count;
  }
  return { cx: f / _, cy: u / _, cz: g / _, count: _, size: r, children: d, point: null };
}
function Ma(t, e, n, i, r, s, a, o) {
  if (t === null) return;
  const c = t.cx - e, l = t.cy - n, h = t.cz - i, d = c * c + l * l + h * h;
  if (d < 1e-20) {
    if (t.children)
      for (const g of t.children)
        Ma(g, e, n, i, r, s, a, o);
    return;
  }
  const f = Math.sqrt(d);
  if (t.point !== null) {
    if (t.point.index === r) return;
    const g = s / d;
    o.fx -= c * g, o.fy -= l * g, o.fz -= h * g;
    return;
  }
  if (t.size / f < a || t.children === null) {
    const g = s * t.count / d;
    o.fx -= c * g, o.fy -= l * g, o.fz -= h * g;
    return;
  }
  for (const g of t.children)
    Ma(g, e, n, i, r, s, a, o);
}
function sS(t, e, n, i) {
  const r = [[], [], [], [], [], [], [], []];
  for (const s of t) {
    let a = 0;
    s.x >= e && (a |= 1), s.y >= n && (a |= 2), s.z >= i && (a |= 4), r[a].push(s);
  }
  return r;
}
const { vec3: mt } = nS, aS = {
  simulationBound: 1e3,
  cohesionValue: 1,
  repulsionValue: 1,
  centerPull: 0.1,
  iterationsPerStep: 1,
  useOctree: !0,
  octreeThreshold: 64,
  octreeTheta: 0.8
};
function oS(t, e, n) {
  const i = mS(e), r = uS(t, i);
  return hS(r, n);
}
function cS(t) {
  const e = fS(t);
  pS(t, e);
}
function lS(t, e, n, i, r, s, a, o, c, l) {
  mt.set(o.posI, n[t * 3], n[t * 3 + 1], n[t * 3 + 2]), mt.set(o.force, 0, 0, 0);
  const h = r.get(i[t]);
  if (h && h.length > 0) {
    o.neighborAvg[0] = o.neighborAvg[1] = o.neighborAvg[2] = 0;
    for (const f of h) {
      const u = s.get(f);
      u !== void 0 && (o.neighborAvg[0] += n[u * 3], o.neighborAvg[1] += n[u * 3 + 1], o.neighborAvg[2] += n[u * 3 + 2]);
    }
    const d = 1 / h.length;
    o.neighborAvg[0] *= d, o.neighborAvg[1] *= d, o.neighborAvg[2] *= d, mt.subtract(o.diff, o.neighborAvg, o.posI), mt.scale(o.diff, o.diff, a.cohesionValue), mt.add(o.force, o.force, o.diff);
  }
  if (c && l) {
    const d = { fx: 0, fy: 0, fz: 0 };
    Ma(l, o.posI[0], o.posI[1], o.posI[2], t, a.repulsionValue, a.octreeTheta, d), o.force[0] += d.fx, o.force[1] += d.fy, o.force[2] += d.fz;
  } else
    for (let d = 0; d < e; d++) {
      if (d === t) continue;
      mt.set(o.posJ, n[d * 3], n[d * 3 + 1], n[d * 3 + 2]), mt.subtract(o.diff, o.posJ, o.posI);
      const f = mt.squaredLength(o.diff);
      if (f < 1e-10) continue;
      const u = a.repulsionValue / f;
      mt.scale(o.diff, o.diff, u), mt.subtract(o.force, o.force, o.diff);
    }
  mt.scale(o.diff, o.posI, a.centerPull), mt.subtract(o.force, o.force, o.diff), n[t * 3] += o.force[0], n[t * 3 + 1] += o.force[1], n[t * 3 + 2] += o.force[2];
}
function hS(t, e) {
  function n(s) {
    for (let a = 0; a < Math.max(1, t.opts.iterationsPerStep); a++)
      e(t);
  }
  function i() {
    return t.positions;
  }
  function r() {
    const s = /* @__PURE__ */ new Map();
    for (let a = 0; a < t.n; a++) {
      const o = t.nodeIds[a], c = t.positions[a * 3], l = t.positions[a * 3 + 1], h = t.positions[a * 3 + 2];
      s.set(o, new vt(c, l, h));
    }
    return s;
  }
  return { step: n, getPositions: i, getPositionMap: r };
}
function dS(t, e, n) {
  let i = 1 / 0, r = 1 / 0, s = 1 / 0, a = -1 / 0, o = -1 / 0, c = -1 / 0;
  for (let g = 0; g < n; g++) {
    const _ = t[g * 3], p = t[g * 3 + 1], m = t[g * 3 + 2];
    e[g].x = _, e[g].y = p, e[g].z = m, _ < i && (i = _), _ > a && (a = _), p < r && (r = p), p > o && (o = p), m < s && (s = m), m > c && (c = m);
  }
  const l = 1e-6, h = Math.max(a - i, o - r, c - s, l) / 2 + l, d = (i + a) / 2, f = (r + o) / 2, u = (s + c) / 2;
  return Ph(e, d - h, f - h, u - h, h);
}
function fS(t) {
  return t.useOctree ? dS(t.positions, t.octreePoints, t.n) : null;
}
function qS(t, e = {}) {
  return oS(t, e, cS);
}
function uS(t, e) {
  const n = t.get_node_ids_order(), i = n.length, r = t.get_adjacency(), s = /* @__PURE__ */ new Map();
  for (let h = 0; h < i; h++)
    s.set(n[h], h);
  const a = new Float32Array(i * 3);
  for (let h = 0; h < i; h++)
    a[h * 3] = Math.random() * e.simulationBound, a[h * 3 + 1] = Math.random() * e.simulationBound, a[h * 3 + 2] = Math.random() * e.simulationBound;
  const o = {
    force: mt.create(),
    diff: mt.create(),
    neighborAvg: mt.create(),
    posI: mt.create(),
    posJ: mt.create()
  }, c = e.useOctree && i >= e.octreeThreshold, l = c ? Array.from({ length: i }, (h, d) => ({ x: 0, y: 0, z: 0, index: d })) : [];
  return { opts: e, nodeIds: n, n: i, adj: r, idToIndex: s, positions: a, scratch: o, useOctree: c, octreePoints: l };
}
function pS(t, e) {
  for (let n = 0; n < t.n; n++)
    lS(n, t.n, t.positions, t.nodeIds, t.adj, t.idToIndex, t.opts, t.scratch, t.useOctree, e);
}
function mS(t) {
  const e = { ...aS, ...t };
  return ct(e.simulationBound, "simulationBound", 0), ct(e.cohesionValue, "cohesionValue"), ct(e.repulsionValue, "repulsionValue"), ct(e.centerPull, "centerPull"), ct(e.octreeTheta, "octreeTheta", 0), wn(e.iterationsPerStep, "iterationsPerStep", 1), wn(e.octreeThreshold, "octreeThreshold", 1), e;
}
const gS = {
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
async function _S(t, e, n, i) {
  const r = CS(t), s = LS(e, r), a = yS(t, r), o = xS(a, s), c = TS(s), l = wS(r, s, c);
  return vS(r, s, a, o, c, l, n, i);
}
function vS(t, e, n, i, r, s, a, o) {
  const { nodeIds: c, n: l, idToIndex: h } = t, { positions: d, initialPositionsBackup: f } = s;
  let u = 0;
  return { step: (m) => {
    const T = Math.max(1, e.epochsPerStep), E = u;
    for (let x = 0; x < T && u < e.tMax; x++) {
      const P = e.useSchedule ? i(u) : e.learningRate;
      a(d, n, r, P, e.dimensions), u++;
    }
    u !== E && o(d, l, e, f);
  }, getPositions: () => d, getPositionMap: () => {
    const m = /* @__PURE__ */ new Map();
    for (let T = 0; T < l; T++) {
      const E = h.get(c[T]);
      m.set(c[T], new vt(d[E * 3], d[E * 3 + 1], d[E * 3 + 2]));
    }
    return m;
  } };
}
function xS(t, e) {
  return SS(t, e.eps, e.tMax);
}
function MS(t, e, n) {
  const i = e.length, r = t.get_adjacency(), s = e.map((f) => {
    const u = [];
    for (const g of r.get(f)) {
      const _ = n.get(g);
      _ !== void 0 && u.push(_);
    }
    return Uint32Array.from(u);
  }), a = new Int32Array(i), o = new Uint32Array(i), c = new Int32Array(i).fill(-1);
  let l = 0;
  for (let f = 0; f < i; f++) {
    if (c[f] !== -1) continue;
    yc(f, s, a, o);
    let u = 0;
    for (let g = 0; g < i; g++)
      a[g] >= 0 && (c[g] = f, u++);
    l += u * (u - 1) / 2;
  }
  const h = {
    i: new Uint32Array(l),
    j: new Uint32Array(l),
    d: new Float32Array(l)
  };
  let d = 0;
  for (let f = 0; f < i; f++) {
    yc(f, s, a, o);
    for (let u = f + 1; u < i; u++)
      a[u] > 0 && (h.i[d] = f, h.j[d] = u, h.d[d] = a[u], d++);
  }
  return h;
}
function yS(t, e) {
  return MS(t, e.nodeIds, e.idToIndex);
}
function SS(t, e, n) {
  let i = 1 / 0, r = -1 / 0;
  for (let c = 0; c < t.d.length; c++) {
    const l = 1 / (t.d[c] * t.d[c]);
    l < i && (i = l), l > r && (r = l);
  }
  (i <= 0 || r <= 0) && (i = 1), r <= 0 && (r = 1);
  const s = 1 / i, a = e / r, o = n > 1 ? Math.log(s / a) / (n - 1) : 0;
  return (c) => s * Math.exp(-o * c);
}
function ES(t) {
  let e = t & 2147483647;
  return () => (e = Math.imul(e, 1103515245) + 12345 & 2147483647, e / 2147483648);
}
function TS(t) {
  return ES(t.seed);
}
async function $S(t, e = {}) {
  return _S(t, e, PS, RS);
}
function bS(t, e) {
  const n = t.d.length;
  for (let i = n - 1; i >= 1; i--) {
    const r = Math.floor(e() * (i + 1)), s = t.i[i];
    t.i[i] = t.i[r], t.i[r] = s;
    const a = t.j[i];
    t.j[i] = t.j[r], t.j[r] = a;
    const o = t.d[i];
    t.d[i] = t.d[r], t.d[r] = o;
  }
}
function AS(t, e, n) {
  const i = new Float32Array(t * 3);
  let r = null;
  const s = e.dimensions;
  if (e.initialPositions) {
    if (i.set(e.initialPositions.subarray(0, t * 3)), e.initialPreservation > 0 && (r = new Float32Array(e.initialPositions.subarray(0, t * 3))), s === 2)
      for (let a = 0; a < t; a++)
        i[a * 3 + 2] = 0;
  } else {
    const a = e.simulationBound;
    for (let o = 0; o < t; o++)
      i[o * 3] = n() * a, i[o * 3 + 1] = n() * a, i[o * 3 + 2] = s === 2 ? 0 : n() * a;
  }
  return { positions: i, initialPositionsBackup: r };
}
function wS(t, e, n) {
  return AS(t.n, e, n);
}
function RS(t, e, n, i) {
  const r = n.dimensions, s = n.initialPreservation;
  if (s > 0 && i)
    for (let a = 0; a < e * 3; a++)
      t[a] = (1 - s) * t[a] + s * i[a];
  if (n.centerPull > 0) {
    const a = n.centerPull;
    for (let o = 0; o < e; o++) {
      const c = o * 3;
      t[c] -= a * t[c], t[c + 1] -= a * t[c + 1], r === 3 && (t[c + 2] -= a * t[c + 2]);
    }
  }
  if (n.scaleBound > 0 && e > 0) {
    let a = 0, o = 0, c = 0;
    for (let h = 0; h < e; h++) {
      const d = h * 3;
      a += t[d], o += t[d + 1], c += t[d + 2];
    }
    a /= e, o /= e, c /= e;
    for (let h = 0; h < e; h++) {
      const d = h * 3;
      t[d] -= a, t[d + 1] -= o, t[d + 2] -= c;
    }
    let l = 0;
    for (let h = 0; h < e; h++) {
      const d = h * 3, f = t[d], u = t[d + 1], g = t[d + 2], _ = Math.sqrt(r === 3 ? f * f + u * u + g * g : f * f + u * u);
      _ > l && (l = _);
    }
    if (l > 0) {
      const h = n.scaleBound / l;
      for (let d = 0; d < e * 3; d++)
        t[d] *= h;
    }
  }
  if (r === 2)
    for (let a = 0; a < e; a++)
      t[a * 3 + 2] = 0;
}
function CS(t) {
  const e = t.get_node_ids_order(), n = e.length, i = /* @__PURE__ */ new Map();
  for (let r = 0; r < n; r++)
    i.set(e[r], r);
  return { nodeIds: e, n, idToIndex: i };
}
function yc(t, e, n, i) {
  const r = n.length;
  for (let o = 0; o < r; o++)
    n[o] = -1;
  n[t] = 0, i[0] = t;
  let s = 0, a = 1;
  for (; s < a; ) {
    const o = i[s++];
    for (let c = 0; c < e[o].length; c++) {
      const l = e[o][c];
      n[l] === -1 && (n[l] = n[o] + 1, i[a++] = l);
    }
  }
}
function PS(t, e, n, i, r) {
  bS(e, n);
  const s = 1e-12;
  for (let a = 0; a < e.d.length; a++) {
    const o = e.i[a], c = e.j[a], l = e.d[a], h = Math.min(i / (l * l), 1), d = t[o * 3] - t[c * 3], f = t[o * 3 + 1] - t[c * 3 + 1], u = r === 3 ? t[o * 3 + 2] - t[c * 3 + 2] : 0, g = Math.max(Math.sqrt(d * d + f * f + u * u), s), _ = h * (g - l) / (2 * g);
    t[o * 3] -= _ * d, t[o * 3 + 1] -= _ * f, r === 3 && (t[o * 3 + 2] -= _ * u), t[c * 3] += _ * d, t[c * 3 + 1] += _ * f, r === 3 && (t[c * 3 + 2] += _ * u);
  }
}
function DS(t, e) {
  const n = { ...gS, ...t, seed: t.seed ?? Math.floor(Math.random() * 2147483647) };
  if (n.dimensions !== 2 && n.dimensions !== 3)
    throw new RangeError("dimensions must be 2 or 3");
  if (wn(n.epochsPerStep, "epochsPerStep", 1), wn(n.tMax, "tMax", 1), wn(n.seed, "seed", -Number.MAX_SAFE_INTEGER), ct(n.simulationBound, "simulationBound", 0), ct(n.centerPull, "centerPull"), ct(n.scaleBound, "scaleBound", 0), ct(n.learningRate, "learningRate", 0), ct(n.eps, "eps", Number.MIN_VALUE, 1), ct(n.initialPreservation, "initialPreservation", 0, 1), n.initialPositions) {
    if (n.initialPositions.length !== e * 3)
      throw new RangeError("initialPositions must contain n * 3 coordinates");
    for (const i of n.initialPositions)
      ct(i, "initialPositions coordinate");
  }
  return n;
}
function LS(t, e) {
  return DS(t, e.n);
}
export {
  US as Constructors,
  zS as Drawing,
  _n as Edge,
  OS as Geometry,
  rn as Graph,
  kS as GraphDrawer,
  IS as GraphMethods,
  GS as Hierarchy,
  Xi as Line,
  VS as Models,
  vt as Point,
  BS as SampleData,
  HS as ThreeWrapper,
  FS as Utilities,
  Ln as _Node,
  qS as createKamadaKawai3D,
  $S as createStressSGD3D,
  nS as glMatrix,
  WS as matrixVectorMultiply,
  XS as normalizeVector
};
//# sourceMappingURL=pgl_standalone.js.map
