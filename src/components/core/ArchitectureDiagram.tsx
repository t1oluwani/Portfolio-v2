import { useState } from "react";
import { useReveal } from "@/hooks/useReveal";
import type { Project } from "@/types";

const layers = ["sense", "route", "model", "act"] as const;
const layerY = [52, 128, 204, 280];

const HEIGHT = 340;
const LEFT = 90; // room for the layer labels
const RIGHT_PAD = 20;
const MIN_GAP = 18;
const PORT_PAD = 14; // keep arrow ports away from rounded corners
const CORNER = 8;
const CLEARANCE = 10; // free space kept around nodes when routing past them

type Pt = { x: number; y: number };
type NodeInfo = { x: number; y: number; w: number; h: number; li: number };

const wrapLabel = (label: string, max = 24) => {
  const lines = label.split(/\s+/).reduce<string[]>((acc, word) => {
    const cur = acc[acc.length - 1];
    if (cur !== undefined && `${cur} ${word}`.length <= max) acc[acc.length - 1] = `${cur} ${word}`;
    else acc.push(word);
    return acc;
  }, []);
  return lines.length > 2 ? [lines[0], `${lines[1].slice(0, max - 1)}…`] : lines;
};

/** Polyline with rounded corners. */
const roundedPath = (raw: Pt[], r: number) => {
  const p = raw.filter((pt, i) => !i || pt.x !== raw[i - 1].x || pt.y !== raw[i - 1].y);
  if (p.length < 2) return "";
  const len = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);
  const toward = (c: Pt, o: Pt, rr: number) =>
    `${c.x + ((o.x - c.x) / len(c, o)) * rr} ${c.y + ((o.y - c.y) / len(c, o)) * rr}`;
  let d = `M ${p[0].x} ${p[0].y}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [prev, cur, next] = [p[i - 1], p[i], p[i + 1]];
    const rr = Math.min(r, len(prev, cur) / 2, len(cur, next) / 2);
    d += ` L ${toward(cur, prev, rr)} Q ${cur.x} ${cur.y} ${toward(cur, next, rr)}`;
  }
  return `${d} L ${p[p.length - 1].x} ${p[p.length - 1].y}`;
};

const append = (m: Map<any, number[]>, k: any, v: number) => m.set(k, [...(m.get(k) ?? []), v]);

export function ArchitectureDiagram({ project }: { project: Project }) {
  const ref = useReveal<HTMLDivElement>();
  const [hover, setHover] = useState<string | null>(null); // "n:<nodeId>" or "e:<edgeIndex>"
  const { nodes, edges } = project.architecture;

  // --- Node sizes (from their labels) -------------------------------------
  const sizes = new Map(
    nodes.map((node) => {
      const lines = wrapLabel(node.label);
      const longest = Math.max(0, ...lines.map((l) => l.length));
      const w = Math.min(200, Math.max(100, Math.ceil(longest * 5.4 + 28)));
      return [node.id, { lines, w, h: lines.length > 1 ? 42 : 34 }] as const;
    })
  );

  const grouped = layers.map((layer) => nodes.filter((n) => n.layer === layer));
  const sumW = (ns: typeof nodes) => ns.reduce((s, n) => s + sizes.get(n.id)!.w, 0);

  // Widen the canvas if a row of nodes would not otherwise fit.
  const rowMin = (ns: typeof nodes) => sumW(ns) + MIN_GAP * Math.max(0, ns.length - 1);
  const WIDTH = Math.max(800, LEFT + RIGHT_PAD + Math.max(0, ...grouped.map(rowMin)));

  // --- Positions ----------------------------------------------------------
  const info = new Map<string, NodeInfo>();
  const avail = WIDTH - RIGHT_PAD - LEFT;
  grouped.forEach((ns, li) => {
    const gap = Math.max(MIN_GAP, Math.min(70, (avail - sumW(ns)) / (ns.length + 1)));
    let cursor = LEFT + (avail - (sumW(ns) + gap * Math.max(0, ns.length - 1))) / 2;
    ns.forEach((node) => {
      const { w, h } = sizes.get(node.id)!;
      info.set(node.id, { x: cursor + w / 2, y: layerY[li], w, h, li });
      cursor += w + gap;
    });
  });

  // Vertical extent of each layer, used to find the gap between layers.
  const layerH = grouped.map((ns) => Math.max(34, ...ns.map((n) => sizes.get(n.id)!.h)));
  const gapMid = (upper: number) => {
    const bottom = layerY[upper] + layerH[upper] / 2;
    const top = layerY[upper + 1] - layerH[upper + 1] / 2;
    return { mid: (bottom + top) / 2, size: top - bottom };
  };

  /** Nearest x to `x` that does not pass through a node in layer `li`. */
  const freeColumn = (li: number, x: number) => {
    const rects = grouped[li]
      .map((n) => info.get(n.id)!)
      .map((n) => ({ l: n.x - n.w / 2 - CLEARANCE, r: n.x + n.w / 2 + CLEARANCE }))
      .sort((a, b) => a.l - b.l);
    if (!rects.some((r) => x >= r.l && x <= r.r)) return x;

    const spans: [number, number][] = [];
    let start = LEFT - 20;
    rects.forEach((r) => {
      if (r.l - start >= 8) spans.push([start, r.l]);
      start = Math.max(start, r.r);
    });
    if (WIDTH - RIGHT_PAD - start >= 8) spans.push([start, WIDTH - RIGHT_PAD]);

    const clamped = spans.map(([lo, hi]) => Math.min(hi - 3, Math.max(lo + 3, x)));
    return clamped.reduce((best, c) => (Math.abs(c - x) < Math.abs(best - x) ? c : best), x);
  };

  // --- Edge routing -------------------------------------------------------
  const valid = edges
    .map((edge, index) => ({ edge, index }))
    .filter(({ edge }) => info.has(edge.from) && info.has(edge.to));

  const dirOf = (i: number) =>
    Math.sign(info.get(valid[i].edge.to)!.li - info.get(valid[i].edge.from)!.li); // 1 down, -1 up, 0 same layer
  const xOf = (id: string) => info.get(id)!.x;

  // Group edges by the node side they attach to, so ports can be spread out.
  const outPorts = new Map<string, number[]>();
  const inPorts = new Map<string, number[]>();
  valid.forEach(({ edge }, i) => {
    const d = dirOf(i);
    if (d === 0) return;
    append(outPorts, `${edge.from}:${d > 0 ? "b" : "t"}`, i);
    append(inPorts, `${edge.to}:${d > 0 ? "t" : "b"}`, i);
  });
  outPorts.forEach((l) => l.sort((a, b) => xOf(valid[a].edge.to) - xOf(valid[b].edge.to)));
  inPorts.forEach((l) => l.sort((a, b) => xOf(valid[a].edge.from) - xOf(valid[b].edge.from)));

  const portX = (node: NodeInfo, list: number[], i: number) => {
    if (list.length === 1) return node.x;
    const span = Math.max(0, node.w - PORT_PAD * 2);
    return node.x - span / 2 + (span * list.indexOf(i)) / (list.length - 1);
  };

  // Which edges share each gap between layers, so their runs can be staggered into lanes.
  const gapUsers = new Map<number, number[]>();
  valid.forEach(({ edge }, i) => {
    const [a, b] = [info.get(edge.from)!, info.get(edge.to)!];
    for (let g = Math.min(a.li, b.li); g < Math.max(a.li, b.li); g++) append(gapUsers, g, i);
  });
  gapUsers.forEach((l) => l.sort((a, b) => xOf(valid[a].edge.from) - xOf(valid[b].edge.from)));

  const routeEdge = (i: number) => {
    const { edge } = valid[i];
    const [a, b] = [info.get(edge.from)!, info.get(edge.to)!];
    const dir = dirOf(i);

    // Same layer: connect the facing sides with a straight line.
    if (dir === 0) {
      const s = b.x > a.x ? 1 : -1;
      const pts = [
        { x: a.x + (s * a.w) / 2, y: a.y },
        { x: b.x - (s * b.w) / 2 - s, y: b.y },
      ];
      return { d: roundedPath(pts, CORNER), start: pts[0] };
    }

    const side = dir > 0;
    const x1 = portX(a, outPorts.get(`${edge.from}:${side ? "b" : "t"}`)!, i);
    const x2 = portX(b, inPorts.get(`${edge.to}:${side ? "t" : "b"}`)!, i);
    const y1 = a.y + (dir * a.h) / 2;
    const y2 = b.y - (dir * b.h) / 2 - dir; // tip stops 1px short of the box

    // Walk layer by layer; in each layer we pass through, use a free column.
    const seq: number[] = [];
    for (let li = a.li; li !== b.li + dir; li += dir) seq.push(li);

    const columns = [x1];
    seq.slice(1, -1).forEach((li) => columns.push(freeColumn(li, columns[columns.length - 1])));
    columns.push(x2);

    const pts: Pt[] = [{ x: x1, y: y1 }];
    for (let k = 0; k < seq.length - 1; k++) {
      const upper = Math.min(seq[k], seq[k + 1]);
      const { mid, size } = gapMid(upper);
      const users = gapUsers.get(upper) ?? [i];
      const step = Math.min(6, Math.max(2, (size - 14) / users.length));
      const y = mid + (users.indexOf(i) - (users.length - 1) / 2) * step;
      pts.push({ x: columns[k], y }, { x: columns[k + 1], y });
    }
    pts.push({ x: x2, y: y2 });

    return { d: roundedPath(pts, CORNER), start: pts[0] };
  };

  // --- Hover state --------------------------------------------------------
  // hot = hovered edge, or an edge leaving the hovered node
  // up  = every edge on a path leading into the hovered node, back to the start
  const target = hover?.startsWith("n:") ? hover.slice(2) : null;
  const upstream = new Set<string>(); // nodes that feed (directly or not) into the target
  for (const stack = target ? [target] : []; stack.length; ) {
    const id = stack.pop()!;
    valid.forEach(({ edge }) => {
      if (edge.to === id && !upstream.has(edge.from)) upstream.add(edge.from), stack.push(edge.from);
    });
  }
  const routes = valid.map((v, i) => {
    const state =
      hover === `e:${v.index}` || v.edge.from === target ? "hot"
      : target && (v.edge.to === target || upstream.has(v.edge.to)) ? "up"
      : hover ? "dim" : "idle";
    return { ...v, ...routeEdge(i), state };
  });
  const lit = new Set(routes.filter((r) => r.state === "hot").flatMap((r) => [r.edge.from, r.edge.to]));
  const look = {
    idle: { stroke: "#2ad6c2", width: 1.6, opacity: 1, arrow: "architecture-arrow" },
    dim: { stroke: "#2ad6c2", width: 1.6, opacity: 0.15, arrow: "architecture-arrow" },
    up: { stroke: "#6ec8ff", width: 2.4, opacity: 1, arrow: "architecture-arrow-up" },
    hot: { stroke: "#d9fffa", width: 2.8, opacity: 1, arrow: "architecture-arrow-hot" },
  };
  const fade = "opacity .15s, stroke .15s, stroke-width .15s";
  const rank = (s: string) => (s === "hot" ? 2 : s === "up" ? 1 : 0); // draw hot on top
  const glow: Record<string, string> = { hot: "#3df2dc", up: "#6ec8ff" };

  return (
    <div ref={ref} className="schematic reveal">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${project.title} system schematic`}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <pattern id="architecture-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#0d2a22" strokeWidth="0.6" />
          </pattern>

          {/* Fixed-size solid arrowheads so they never shrink with the line */}
          {[["architecture-arrow", "#3df2dc"], ["architecture-arrow-hot", "#d9fffa"], ["architecture-arrow-up", "#6ec8ff"]].map(([id, fill]) => (
            <marker key={id} id={id} viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse"
              markerWidth="10" markerHeight="10" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 L 2.5 5 Z" fill={fill} />
            </marker>
          ))}
        </defs>

        {/* Background */}
        <rect width={WIDTH} height={HEIGHT} fill="#020e09" />
        <rect width={WIDTH} height={HEIGHT} fill="url(#architecture-grid)" />

        {layers.map((layer, li) =>
          grouped[li].length > 0 && (
            <text key={layer} x="18" y={layerY[li] + 4} fill="#15c5b4"
              fontFamily="IBM Plex Mono, monospace" fontSize="10" letterSpacing="1.5">
              {layer.toUpperCase()}
            </text>
          )
        )}

        {/* Edges are drawn before nodes so they tuck behind the boxes; hot ones are drawn last, on top */}
        {[...routes]
          .sort((a, b) => rank(a.state) - rank(b.state))
          .map(({ edge, index, d, start, state }) => {
            const s = look[state as keyof typeof look];
            return (
              <g key={`${edge.from}-${edge.to}-${index}`} style={{ opacity: s.opacity, transition: fade }}>
                {/* Dark halo keeps lines readable across the grid and each other */}
                <path d={d} fill="none" stroke="#020e09" strokeWidth="4" strokeLinejoin="round" />
                <path
                  d={d} fill="none" stroke={s.stroke} strokeWidth={s.width} strokeLinejoin="round"
                  markerEnd={`url(#${s.arrow})`}
                  style={{ transition: fade, filter: glow[state] && `drop-shadow(0 0 3px ${glow[state]})` }}
                />
                {/* dot = where it starts, arrowhead = where it goes */}
                <circle cx={start.x} cy={start.y} r="2.5" fill={s.stroke} stroke="#020e09" strokeWidth="1" />
                {/* wide invisible stroke makes thin lines easy to hover */}
                <path
                  d={d} fill="none" stroke="transparent" strokeWidth="12" pointerEvents="stroke"
                  onMouseEnter={() => setHover(`e:${index}`)}
                />
              </g>
            );
          })}

        {nodes.map((node) => {
          const p = info.get(node.id)!;
          const { lines } = sizes.get(node.id)!;
          const main = hover === `n:${node.id}` || lit.has(node.id);
          const up = !main && upstream.has(node.id);
          const on = main || up;
          const accent = up ? "#6ec8ff" : "#3df2dc";

          return (
            <g
              key={node.id}
              onMouseEnter={() => setHover(`n:${node.id}`)}
              style={{ opacity: hover && !on ? 0.35 : 1, transition: fade }}
            >
              <rect
                x={p.x - p.w / 2} y={p.y - p.h / 2} width={p.w} height={p.h} rx={10}
                fill="#0a1f20" stroke={on ? accent : "#24a13f"} strokeWidth={on ? 1.6 : 1}
                style={{ transition: fade }}
              />
              <text
                x={p.x} y={p.y + (lines.length === 1 ? 3 : -2)} textAnchor="middle"
                fill={up ? "#d6efff" : on ? "#d9fffa" : "#7dbd9b"} fontFamily="IBM Plex Sans, sans-serif" fontSize="9"
              >
                {lines.map((line, i) => (
                  <tspan key={i} x={p.x} dy={i === 0 ? 0 : 11}>{line}</tspan>
                ))}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}