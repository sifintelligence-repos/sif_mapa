import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Flame,
  Download,
  Maximize2,
  Search,
  Snowflake,
  Tag,
  Unlock,
  X,
} from "lucide-react";
import {
  EDGES,
  FILTERS,
  GROUP_LABEL,
  KIND_LABEL,
  NODE_BY_ID,
  NODES,
  nodeMatches,
  nodeRadius,
  primaryGroup,
  type FilterId,
  type GroupId,
  type NodeKind,
  type SifNode,
} from "@/data/sif-graph";

type Phys = {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  pinned: boolean;
  ax: number;
  ay: number;
  ox: number;
  oy: number;
  ak: number;
  group: GroupId;
};

type Link = { a: number; b: number; rest: number; k: number; label: string };

type Phase = "asentando" | "quieto" | "congelado";

const INK = "#161616";
const MUTED = "#5e5e57";
const LINE = "#cfcbc2";
const GREEN = "#14663d";
const PAPER = "#f4f3ef";
const WHITE = "#ffffff";

const CENTERS: Record<GroupId, { x: number; y: number }> = {
  firma: { x: 0, y: 0 },
  finanzas: { x: 300, y: 8 },
  inteligencia: { x: 16, y: 292 },
  tecnologia: { x: -300, y: 4 },
  marketing: { x: -8, y: -292 },
  persona: { x: 0, y: 0 },
};

const KIND_RANK: Record<NodeKind, number> = {
  hub: 0,
  firma: 1,
  area: 2,
  rol: 3,
  persona: 4,
  servicio: 5,
};

function buildWorld(): { nodes: Phys[]; links: Link[] } {
  const grouped = new Map<GroupId, SifNode[]>();
  for (const node of NODES) {
    const group = primaryGroup(node);
    const list = grouped.get(group) ?? [];
    list.push(node);
    grouped.set(group, list);
  }

  const placed = new Map<string, { x: number; y: number }>();
  for (const [group, list] of grouped) {
    const center = CENTERS[group];
    const sorted = [...list].sort(
      (a, b) => KIND_RANK[a.kind] - KIND_RANK[b.kind] || a.label.localeCompare(b.label, "es"),
    );
    sorted.forEach((node, index) => {
      if (index === 0) {
        placed.set(node.id, { x: center.x, y: center.y });
        return;
      }
      const rest = sorted.length - 1;
      const twoRings = rest > 7;
      const innerCount = twoRings ? Math.ceil(rest / 2) : rest;
      const inner = twoRings && index <= innerCount;
      const idx = inner ? index - 1 : index - 1 - innerCount;
      const count = inner ? innerCount : rest - innerCount;
      const angle = (idx / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2;
      const radius = twoRings ? (inner ? 96 : 168) : rest > 4 ? 124 : 88;
      placed.set(node.id, {
        x: center.x + Math.cos(angle) * radius,
        y: center.y + Math.sin(angle) * radius,
      });
    });
  }

  placed.set("sif", { x: 0, y: 0 });
  placed.set("ceo", { x: -196, y: 18 });
  placed.set("bienvenida", { x: 18, y: -156 });

  const nodes: Phys[] = NODES.map((node) => {
    const point = placed.get(node.id) ?? { x: 0, y: 0 };
    const group = primaryGroup(node);
    const origin = CENTERS[group];
    return {
      id: node.id,
      x: point.x,
      y: point.y,
      vx: 0,
      vy: 0,
      r: nodeRadius(node.kind),
      pinned: false,
      ax: point.x,
      ay: point.y,
      ox: origin.x,
      oy: origin.y,
      ak: 0.11,
      group,
    };
  });

  const indexOf = new Map(nodes.map((node, index) => [node.id, index]));
  const links: Link[] = [];
  for (const edge of EDGES) {
    const a = indexOf.get(edge.source);
    const b = indexOf.get(edge.target);
    if (a === undefined || b === undefined) continue;
    const left = nodes[a];
    const right = nodes[b];
    const cross = left.group !== right.group;
    const span = Math.hypot(left.x - right.x, left.y - right.y);
    links.push({
      a,
      b,
      rest: cross ? Math.max(180, span * 0.92) : Math.max(70, span * 0.94),
      k: cross ? 0.012 : 0.05,
      label: edge.label,
    });
  }
  return { nodes, links };
}

function step(nodes: Phys[], links: Link[], alpha: number) {
  for (const node of nodes) {
    if (node.pinned) {
      node.vx = 0;
      node.vy = 0;
      continue;
    }
    node.vx += (node.ax - node.x) * node.ak;
    node.vy += (node.ay - node.y) * node.ak;
  }

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      let dx = a.x - b.x;
      let dy = a.y - b.y;
      let dist2 = dx * dx + dy * dy;
      if (dist2 < 4) {
        dx = 2;
        dy = 0;
        dist2 = 4;
      }
      const dist = Math.sqrt(dist2);
      if (dist < 320) {
        const rep = (2200 * alpha) / dist2;
        const ux = dx / dist;
        const uy = dy / dist;
        if (!a.pinned) {
          a.vx += ux * rep;
          a.vy += uy * rep;
        }
        if (!b.pinned) {
          b.vx -= ux * rep;
          b.vy -= uy * rep;
        }
      }
      const min = a.r + b.r + 36;
      if (dist < min) {
        const push = (min - dist) * 0.5;
        const ux = dx / dist;
        const uy = dy / dist;
        if (!a.pinned && !b.pinned) {
          a.x += ux * push * 0.5;
          a.y += uy * push * 0.5;
          b.x -= ux * push * 0.5;
          b.y -= uy * push * 0.5;
        } else if (!a.pinned) {
          a.x += ux * push;
          a.y += uy * push;
        } else if (!b.pinned) {
          b.x -= ux * push;
          b.y -= uy * push;
        }
      }
    }
  }

  for (const link of links) {
    const a = nodes[link.a];
    const b = nodes[link.b];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy) || 0.01;
    const force = (dist - link.rest) * link.k * alpha;
    const ux = dx / dist;
    const uy = dy / dist;
    if (!a.pinned) {
      a.vx += ux * force;
      a.vy += uy * force;
    }
    if (!b.pinned) {
      b.vx -= ux * force;
      b.vy -= uy * force;
    }
  }

  for (const node of nodes) {
    if (node.pinned) continue;
    node.vx *= 0.62;
    node.vy *= 0.62;
    const speed = Math.hypot(node.vx, node.vy);
    if (speed > 12) {
      node.vx = (node.vx / speed) * 12;
      node.vy = (node.vy / speed) * 12;
    }
    node.x += node.vx;
    node.y += node.vy;
  }
}

function warmup(nodes: Phys[], links: Link[]) {
  let alpha = 0.55;
  for (let i = 0; i < 80; i++) {
    step(nodes, links, alpha);
    alpha *= 0.97;
  }
  for (const node of nodes) {
    node.vx = 0;
    node.vy = 0;
  }
}

type Camera = { x: number; y: number; k: number };

function fitCamera(nodes: Phys[], width: number, height: number): Camera {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const node of nodes) {
    minX = Math.min(minX, node.x - node.r - 170);
    minY = Math.min(minY, node.y - node.r - 56);
    maxX = Math.max(maxX, node.x + node.r + 180);
    maxY = Math.max(maxY, node.y + node.r + 64);
  }
  const narrow = width < 768;
  const inset = {
    left: narrow ? 20 : 32,
    top: narrow ? 196 : 152,
    right: narrow ? 20 : 352,
    bottom: narrow ? 88 : 28,
  };
  const viewW = Math.max(120, width - inset.left - inset.right);
  const viewH = Math.max(120, height - inset.top - inset.bottom);
  const worldW = Math.max(1, maxX - minX);
  const worldH = Math.max(1, maxY - minY);
  const zoom = Math.max(0.2, Math.min(1.45, Math.min(viewW / worldW, viewH / worldH)));
  return {
    k: zoom,
    x: inset.left + viewW / 2 - ((minX + maxX) / 2) * zoom,
    y: inset.top + viewH / 2 - ((minY + maxY) / 2) * zoom,
  };
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

type Box = { x: number; y: number; w: number; h: number };

function overlaps(a: Box, b: Box, pad: number) {
  return !(
    a.x + a.w + pad < b.x ||
    b.x + b.w + pad < a.x ||
    a.y + a.h + pad < b.y ||
    b.y + b.h + pad < a.y
  );
}

export function NetworkMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ui = useRef({
    selected: null as string | null,
    query: "",
    filter: "todos" as FilterId,
    frozen: false,
    labels: true,
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterId>("todos");
  const [frozen, setFrozen] = useState(false);
  const [labels, setLabels] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [phase, setPhase] = useState<Phase>("quieto");
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const api = useRef<{
    reheat: () => void;
    freeze: () => void;
    fit: () => void;
    unpinAll: () => void;
    unpin: (id: string) => void;
    focus: (id: string) => void;
    draw: () => void;
  } | null>(null);

  ui.current = { selected: selectedId, query, filter, frozen, labels };

  const selected = selectedId ? NODE_BY_ID.get(selectedId) ?? null : null;
  const focusOn = query.trim().length > 0 || filter !== "todos";
  const matches = useMemo(() => {
    const ids = new Set<string>();
    if (!focusOn) return ids;
    for (const node of NODES) {
      if (nodeMatches(node, filter, query)) ids.add(node.id);
    }
    return ids;
  }, [filter, query, focusOn]);

  const listed = useMemo(
    () => (focusOn ? NODES.filter((node) => matches.has(node.id)) : NODES),
    [focusOn, matches],
  );

  const linksOf = useMemo(() => {
    if (!selected) return [];
    return EDGES.filter((edge) => edge.source === selected.id || edge.target === selected.id).map(
      (edge) => {
        const outbound = edge.source === selected.id;
        const otherId = outbound ? edge.target : edge.source;
        return {
          outbound,
          label: edge.label,
          other: NODE_BY_ID.get(otherId) ?? null,
        };
      },
    );
  }, [selected]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false }) ?? canvas.getContext("2d");
    if (!ctx) return;

    const world = buildWorld();
    warmup(world.nodes, world.links);
    const camera = { x: 0, y: 0, k: 1 };
    let alpha = 0;
    let raf = 0;
    let looping = false;
    let alive = true;
    let width = 1;
    let height = 1;
    const pointers = new Map<number, { x: number; y: number }>();
    let dragId: string | null = null;
    let panning = false;
    let moved = false;
    let travel = 0;
    let pinchDist = 0;
    let hover: string | null = null;
    let userMovedCamera = false;

    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const screenOf = (x: number, y: number) => [x * camera.k + camera.x, y * camera.k + camera.y];
    const worldOf = (sx: number, sy: number) => [(sx - camera.x) / camera.k, (sy - camera.y) / camera.k];

    const hitTest = (sx: number, sy: number) => {
      const [wx, wy] = worldOf(sx, sy);
      let found: Phys | null = null;
      let best = Infinity;
      for (const node of world.nodes) {
        const reach = Math.max(node.r, 16 / camera.k);
        const dist = Math.hypot(node.x - wx, node.y - wy);
        if (dist <= reach && dist < best) {
          best = dist;
          found = node;
        }
      }
      return found;
    };

    const applyFit = () => {
      const next = fitCamera(world.nodes, width, height);
      camera.x = next.x;
      camera.y = next.y;
      camera.k = next.k;
    };

    const zoomAt = (sx: number, sy: number, factor: number) => {
      const next = Math.max(0.22, Math.min(3.2, camera.k * factor));
      const [wx, wy] = worldOf(sx, sy);
      camera.k = next;
      camera.x = sx - wx * next;
      camera.y = sy - wy * next;
    };

    const focusNode = (id: string) => {
      const node = world.nodes.find((item) => item.id === id);
      if (!node) return;
      const k = Math.max(camera.k, 1);
      camera.k = k;
      camera.x = width / 2 - node.x * k;
      camera.y = height / 2 - node.y * k;
    };

    const publishPinned = () => {
      if (!alive) return;
      setPinnedIds(world.nodes.filter((node) => node.pinned).map((node) => node.id));
    };

    const publishPhase = (next: Phase) => {
      if (!alive) return;
      setPhase((current) => (current === next ? current : next));
    };

    const draw = () => {
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, width, height);

      const gap = 28 * camera.k;
      if (gap > 10) {
        ctx.beginPath();
        const ox = ((camera.x % gap) + gap) % gap;
        const oy = ((camera.y % gap) + gap) % gap;
        for (let x = ox; x < width; x += gap) {
          for (let y = oy; y < height; y += gap) {
            ctx.moveTo(x, y);
            ctx.arc(x, y, 0.7, 0, Math.PI * 2);
          }
        }
        ctx.fillStyle = "#e4e1d9";
        ctx.fill();
      }

      const { selected, query: q, filter: f, labels: showLabels } = ui.current;
      const focusing = q.trim().length > 0 || f !== "todos";
      const matched = new Set<string>();
      if (focusing) {
        for (const node of NODES) {
          if (nodeMatches(node, f, q)) matched.add(node.id);
        }
      }

      const nodeAlpha = (id: string) => {
        if (!focusing) return 1;
        return matched.has(id) ? 1 : 0.12;
      };

      for (const link of world.links) {
        const a = world.nodes[link.a];
        const b = world.nodes[link.b];
        const same = a.group === b.group;
        const touches = selected === a.id || selected === b.id || hover === a.id || hover === b.id;
        let opacity = same ? 0.42 : 0.2;
        if (focusing && !matched.has(a.id) && !matched.has(b.id)) opacity = 0.05;
        else if (focusing && !(matched.has(a.id) && matched.has(b.id)) && !touches) opacity = 0.08;
        if (touches) opacity = 0.95;
        const [x1, y1] = screenOf(a.x, a.y);
        const [x2, y2] = screenOf(b.x, b.y);
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const pull = b.r * camera.k + 6;
        const endX = x2 - Math.cos(angle) * pull;
        const endY = y2 - Math.sin(angle) * pull;
        ctx.strokeStyle = touches ? GREEN : same ? INK : "#b7b3aa";
        ctx.globalAlpha = opacity;
        ctx.lineWidth = touches ? 1.75 : same ? 1.15 : 1;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        if (!same) {
          const nx = -Math.sin(angle);
          const ny = Math.cos(angle);
          const bend = 22 * ((link.a + link.b) % 2 === 0 ? 1 : -1);
          ctx.quadraticCurveTo((x1 + endX) / 2 + nx * bend, (y1 + endY) / 2 + ny * bend, endX, endY);
        } else {
          ctx.lineTo(endX, endY);
        }
        ctx.stroke();
        if (same || touches) {
          ctx.beginPath();
          ctx.moveTo(endX, endY);
          ctx.lineTo(endX - Math.cos(angle - 0.42) * 7, endY - Math.sin(angle - 0.42) * 7);
          ctx.lineTo(endX - Math.cos(angle + 0.42) * 7, endY - Math.sin(angle + 0.42) * 7);
          ctx.closePath();
          ctx.fillStyle = touches ? GREEN : INK;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      const boxes: Box[] = [];
      const drawPill = (text: string, x: number, y: number, priority: boolean, color: string) => {
        ctx.font = `600 11px Manrope, ui-sans-serif, sans-serif`;
        const w = ctx.measureText(text).width;
        const box = { x: x - w / 2 - 4, y: y - 8, w: w + 8, h: 16 };
        if (!priority && boxes.some((other) => overlaps(other, box, 8))) return;
        boxes.push(box);
        ctx.fillStyle = "rgba(244, 243, 239, 0.92)";
        roundRect(ctx, box.x, box.y, box.w, box.h, 8);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, x, y);
      };

      const ordered = [...world.nodes].sort((a, b) => {
        const rank = (id: string) => (id === selected || id === hover ? 1 : 0);
        return rank(a.id) - rank(b.id);
      });

      for (const node of ordered) {
        const data = NODE_BY_ID.get(node.id);
        if (!data) continue;
        const [sx, sy] = screenOf(node.x, node.y);
        const radius = Math.max(camera.k < 0.55 ? 6 : 4.5, node.r * camera.k);
        const finance = data.tags.includes("finanzas");
        const active = node.id === selected || node.id === hover;
        const matchedNode = !focusing || matched.has(node.id);
        ctx.globalAlpha = nodeAlpha(node.id);
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = data.kind === "hub" ? INK : WHITE;
        ctx.fill();
        ctx.lineWidth = active ? 2.4 : 1.25;
        ctx.strokeStyle = finance && data.kind !== "hub" ? GREEN : INK;
        if (data.kind === "rol") ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        if (data.kind === "persona") {
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(2, radius * 0.28), 0, Math.PI * 2);
          ctx.fillStyle = INK;
          ctx.fill();
        }
        if (data.kind === "hub") {
          ctx.fillStyle = WHITE;
          ctx.font = "700 11px Manrope, ui-sans-serif, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("SIF", sx, sy);
        }
        if (active && matchedNode) {
          ctx.beginPath();
          ctx.arc(sx, sy, radius + 5, 0, Math.PI * 2);
          ctx.strokeStyle = GREEN;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        const atCore = Math.hypot(node.x - node.ox, node.y - node.oy) < 22;
        const tiny = camera.k < 0.48;
        const showName =
          node.id === selected ||
          (focusing && matched.has(node.id) && !tiny) ||
          (tiny && atCore) ||
          (!tiny &&
            camera.k <= 0.62 &&
            (atCore || data.kind === "firma" || data.kind === "persona" || data.kind === "rol" || data.kind === "area")) ||
          (!tiny && camera.k > 0.5);
        if (showName) {
          const fontPx = tiny ? 11 : 12;
          ctx.font = `${data.kind === "hub" || data.kind === "area" || data.kind === "firma" ? 700 : 600} ${fontPx}px Manrope, ui-sans-serif, sans-serif`;
          const text = tiny
            ? node.id === "finance"
              ? "Finanzas"
              : node.id === "inteligencia"
                ? "Inteligencia"
                : node.id === "tecnologia"
                  ? "Tecnología"
                  : node.id === "marketing"
                    ? "Marketing"
                    : node.id === "sif"
                      ? "SIF"
                      : data.short
            : data.short;
          const w = ctx.measureText(text).width;
          const dx = node.x - node.ox;
          const dy = node.y - node.oy;
          const span = Math.hypot(dx, dy);
          let tx = sx;
          let ty = sy + radius + 6;
          let align: CanvasTextAlign = "center";
          let base: CanvasTextBaseline = "top";
          if (span > 24) {
            const ux = dx / span;
            const uy = dy / span;
            const gap = radius + 10;
            tx = sx + ux * gap;
            ty = sy + uy * gap;
            align = ux > 0.35 ? "left" : ux < -0.35 ? "right" : "center";
            base = uy > 0.35 ? "top" : uy < -0.35 ? "bottom" : "middle";
          } else {
            ty = sy + radius + 16;
          }
          const boxW = w + 4;
          const boxH = 14;
          const boxX = align === "left" ? tx : align === "right" ? tx - boxW : tx - boxW / 2;
          const boxY = base === "top" ? ty : base === "bottom" ? ty - boxH : ty - boxH / 2;
          const box = { x: boxX, y: boxY, w: boxW, h: boxH };
          const priority =
            node.id === selected ||
            data.kind === "hub" ||
            data.kind === "firma" ||
            (focusing && matched.has(node.id));
          if (priority || !boxes.some((other) => overlaps(other, box, 3))) {
            boxes.push(box);
            ctx.fillStyle = data.kind === "hub" || data.kind === "area" ? INK : MUTED;
            ctx.textAlign = align;
            ctx.textBaseline = base;
            ctx.fillText(text, tx, ty);
          }
        }
        ctx.globalAlpha = 1;
      }

      const clearOfNodes = (x: number, y: number) => {
        for (const node of world.nodes) {
          const [nx, ny] = screenOf(node.x, node.y);
          if (Math.hypot(nx - x, ny - y) < node.r * camera.k + 16) return false;
        }
        return true;
      };

      const paintEdgeLabel = (link: Link, priority: boolean) => {
        const a = world.nodes[link.a];
        const b = world.nodes[link.b];
        const [x1, y1] = screenOf(a.x, a.y);
        const [x2, y2] = screenOf(b.x, b.y);
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        if (!priority && Math.hypot(x2 - x1, y2 - y1) < 96) return;
        if (!priority && !clearOfNodes(mx, my)) return;
        drawPill(link.label, mx, my, priority, priority ? GREEN : MUTED);
      };

      if (showLabels || selected || hover) {
        for (const link of world.links) {
          const a = world.nodes[link.a];
          const b = world.nodes[link.b];
          const touches = selected === a.id || selected === b.id || hover === a.id || hover === b.id;
          const same = a.group === b.group;
          if (!showLabels && !touches) continue;
          if (focusing && !touches && !(matched.has(a.id) && matched.has(b.id))) continue;
          if (!touches && (!same || camera.k < 0.5)) continue;
          ctx.globalAlpha = touches ? 1 : 0.9;
          paintEdgeLabel(link, touches);
          ctx.globalAlpha = 1;
        }
      }
    };

    const kick = () => {
      if (looping) return;
      looping = true;
      const loop = () => {
        if (!alive) return;
        const resting = ui.current.frozen || alpha < 0.015;
        if (!resting) {
          step(world.nodes, world.links, alpha);
          alpha *= 0.985;
        }
        draw();
        if (!ui.current.frozen && alpha >= 0.015) {
          raf = requestAnimationFrame(loop);
        } else {
          looping = false;
          if (!ui.current.frozen) publishPhase("quieto");
        }
      };
      raf = requestAnimationFrame(loop);
    };

    resize();
    if (width >= 40 && height >= 40) applyFit();
    draw();
    if (!reduce) {
      alpha = 0.55;
      publishPhase("asentando");
      kick();
    }
    const sizeTimer = window.setInterval(() => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 40) return;
      if (Math.abs(rect.width - width) < 2 && Math.abs(rect.height - height) < 2) return;
      resize();
      if (!userMovedCamera) applyFit();
      if (!looping) draw();
    }, 250);
    const stopSizeTimer = window.setTimeout(() => window.clearInterval(sizeTimer), 8000);

    const localPoint = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const onDown = (event: PointerEvent) => {
      canvas.setPointerCapture(event.pointerId);
      const point = localPoint(event);
      pointers.set(event.pointerId, point);
      moved = false;
      travel = 0;
      if (pointers.size === 2) {
        const [p1, p2] = [...pointers.values()];
        pinchDist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        dragId = null;
        panning = false;
        return;
      }
      const hit = hitTest(point.x, point.y);
      if (hit) {
        dragId = hit.id;
        panning = false;
      } else {
        dragId = null;
        panning = true;
      }
    };

    const onMove = (event: PointerEvent) => {
      const point = localPoint(event);
      const prev = pointers.get(event.pointerId);
      if (!pointers.has(event.pointerId)) {
        const hit = hitTest(point.x, point.y);
        const next = hit?.id ?? null;
        if (next !== hover) {
          hover = next;
          canvas.style.cursor = next ? "grab" : "default";
          if (!looping) draw();
        }
        return;
      }
      pointers.set(event.pointerId, point);
      if (pointers.size === 2) {
        const [p1, p2] = [...pointers.values()];
        const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        if (pinchDist > 0) zoomAt((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, dist / pinchDist);
        pinchDist = dist;
        moved = true;
        userMovedCamera = true;
        if (!looping) draw();
        return;
      }
      if (!prev) return;
      const dx = point.x - prev.x;
      const dy = point.y - prev.y;
      travel += Math.hypot(dx, dy);
      if (travel > 4) moved = true;
      if (dragId) {
        const node = world.nodes.find((item) => item.id === dragId);
        if (!node) return;
        node.x += dx / camera.k;
        node.y += dy / camera.k;
        node.vx = 0;
        node.vy = 0;
        if (moved) node.pinned = true;
        canvas.style.cursor = "grabbing";
        if (!ui.current.frozen && !reduce) {
          alpha = Math.max(alpha, 0.28);
          publishPhase("asentando");
          kick();
        } else if (!looping) draw();
      } else if (panning) {
        if (moved) userMovedCamera = true;
        camera.x += dx;
        camera.y += dy;
        if (!looping) draw();
      }
    };

    const onUp = (event: PointerEvent) => {
      const point = pointers.get(event.pointerId) ?? localPoint(event);
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinchDist = 0;
      if (dragId && !moved) {
        const id = dragId;
        if (alive) {
          setSelectedId(id);
          setSheet(true);
        }
        draw();
      } else if (panning && !moved && !dragId) {
        if (alive) setSelectedId(null);
        draw();
      }
      if (event.detail === 2 && dragId) {
        const node = world.nodes.find((item) => item.id === dragId);
        if (node) node.pinned = false;
        if (!ui.current.frozen && !reduce) {
          alpha = Math.max(alpha, 0.35);
          publishPhase("asentando");
          kick();
        }
      }
      dragId = null;
      panning = false;
      canvas.style.cursor = hover ? "grab" : "default";
      publishPinned();
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const point = localPoint(event as unknown as PointerEvent);
      const factor = Math.exp(-event.deltaY * 0.0011);
      zoomAt(point.x, point.y, factor);
      userMovedCamera = true;
      if (!looping) draw();
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    const observer = new ResizeObserver(() => {
      const prevW = width;
      const prevH = height;
      resize();
      if ((!userMovedCamera && (width !== prevW || height !== prevH)) || prevW < 40 || prevH < 40) {
        if (width > 40 && height > 40) applyFit();
      }
      if (!looping) draw();
    });
    observer.observe(canvas);

    api.current = {
      reheat: () => {
        if (reduce) return;
        alpha = 1;
        for (const node of world.nodes) {
          if (!node.pinned) {
            node.vx += (Math.random() - 0.5) * 10;
            node.vy += (Math.random() - 0.5) * 10;
          }
        }
        publishPhase("asentando");
        kick();
      },
      freeze: () => {
        alpha = 0;
        for (const node of world.nodes) {
          node.vx = 0;
          node.vy = 0;
        }
        publishPhase("congelado");
        draw();
      },
      fit: () => {
        applyFit();
        draw();
      },
      unpinAll: () => {
        for (const node of world.nodes) node.pinned = false;
        publishPinned();
        if (!ui.current.frozen && !reduce) {
          alpha = Math.max(alpha, 0.4);
          publishPhase("asentando");
          kick();
        } else draw();
      },
      unpin: (id: string) => {
        const node = world.nodes.find((item) => item.id === id);
        if (!node) return;
        node.pinned = false;
        publishPinned();
        if (!ui.current.frozen && !reduce) {
          alpha = Math.max(alpha, 0.3);
          publishPhase("asentando");
          kick();
        } else draw();
      },
      focus: (id: string) => {
        focusNode(id);
        draw();
      },
      draw: () => {
        if (!looping) draw();
      },
    };

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearInterval(sizeTimer);
      window.clearTimeout(stopSizeTimer);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("wheel", onWheel);
      api.current = null;
    };
  }, []);

  useEffect(() => {
    api.current?.draw();
  }, [selectedId, query, filter, labels, frozen]);

  const choose = (id: string) => {
    setSelectedId(id);
    setSheet(true);
    api.current?.focus(id);
  };

  const phaseLabel =
    phase === "congelado" ? "Congelado" : phase === "asentando" ? "Asentando" : "En reposo";

  return (
    <main className="fixed inset-0 bg-bg text-ink">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        aria-label="Mapa de relaciones de SIF"
      />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-2 p-3 md:p-4">
        <div className="flex items-center gap-2">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-line bg-surface py-1 pr-3 pl-1 shadow-panel">
            <span className="grid size-9 place-items-center rounded-full bg-ink text-xs font-semibold tracking-widest text-white">
              SIF
            </span>
            <span className="leading-tight">
              <span className="block text-xs font-semibold tracking-widest text-muted">MAPA</span>
              <span className="block text-sm font-semibold">SIF Mapa</span>
            </span>
          </div>

          <label className="pointer-events-auto relative hidden min-w-0 flex-1 md:block">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                if (event.target.value.trim()) setFilter("todos");
              }}
              placeholder="Buscar nodo, persona o relación"
              aria-label="Buscar nodo, persona o relación"
              className="h-11 w-full rounded-full border border-line bg-surface pr-16 pl-10 text-sm shadow-panel outline-none placeholder:text-muted"
            />
            {query ? (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </label>

          <div className="pointer-events-auto ml-auto flex items-center gap-1.5">
            <IconButton
              label="Etiquetas"
              pressed={labels}
              onClick={() => setLabels((value) => !value)}
            >
              <Tag className="size-4" />
            </IconButton>
            <IconButton label="Encajar" onClick={() => api.current?.fit()}>
              <Maximize2 className="size-4" />
            </IconButton>
            <IconButton
              label={frozen ? "Congelado" : "Congelar"}
              pressed={frozen}
              onClick={() => {
                if (frozen) {
                  setFrozen(false);
                  setPhase("quieto");
                } else {
                  setFrozen(true);
                  api.current?.freeze();
                }
              }}
            >
              <Snowflake className="size-4" />
            </IconButton>
            <button
              type="button"
              onClick={() => {
                setFrozen(false);
                api.current?.reheat();
              }}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-3 text-sm font-semibold text-white shadow-panel"
            >
              <Flame className="size-4" />
              <span className="hidden sm:inline">Recalentar</span>
            </button>
          </div>
        </div>

        <label className="pointer-events-auto relative md:hidden">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              if (event.target.value.trim()) setFilter("todos");
            }}
            placeholder="Buscar nodo, persona o relación"
            aria-label="Buscar en el mapa"
            className="h-11 w-full rounded-full border border-line bg-surface pr-10 pl-10 text-sm shadow-panel outline-none placeholder:text-muted"
          />
        </label>

        <div className="pointer-events-auto flex gap-1.5 overflow-x-auto pb-1">
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFilter(item.id);
                  setQuery("");
                }}
                className={
                  "h-9 shrink-0 rounded-full border px-3 text-sm font-medium " +
                  (active
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-surface text-ink")
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <aside
        className={
          "absolute z-20 flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-panel " +
          "max-md:inset-x-3 max-md:bottom-3 max-md:max-h-96 " +
          "md:top-36 md:right-4 md:bottom-4 md:flex md:w-80 " +
          (sheet ? "flex" : "hidden")
        }
      >
        <div className={"border-t-4 " + (selected?.tags.includes("finanzas") ? "border-accent" : "border-ink")} />
        <div className="flex items-start justify-between gap-3 px-4 pt-4">
          <div>
            <p className="text-xs font-semibold tracking-widest text-muted">
              {selected ? KIND_LABEL[selected.kind].toUpperCase() : "MAPA"}
            </p>
            <h1 className="text-lg font-semibold leading-tight">
              {selected ? selected.label : "Estructura de la firma"}
            </h1>
            {selected?.role ? <p className="mt-1 text-sm text-accent">{selected.role}</p> : null}
          </div>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-line md:hidden"
            aria-label="Cerrar ficha"
            onClick={() => setSheet(false)}
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-auto px-4 pt-3 pb-4">
          {selected ? (
            <NodeDetail
              node={selected}
              links={linksOf}
              pinned={pinnedIds.includes(selected.id)}
              onOpen={choose}
              onUnpin={() => api.current?.unpin(selected.id)}
            />
          ) : (
            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-muted">
                Relaciones públicas de Strategic Intelligence Firm. Arrastrá un nodo para fijarlo,
                el fondo para moverte y la rueda o el pellizco para el zoom. Sin montos, precios ni
                proyecciones.
              </p>
              <p className="text-xs text-muted">
                Verde: finanzas. Punteado: puesto vacante. Punto interior: persona. Doble clic suelta
                un nodo fijado.
              </p>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between text-xs text-muted">
            <span>{phaseLabel}</span>
            <span>
              {focusOn ? `${listed.length} en foco` : `${NODES.length} nodos`} · {EDGES.length} vínculos
            </span>
          </div>

          {pinnedIds.length > 0 ? (
            <button
              type="button"
              onClick={() => api.current?.unpinAll()}
              className="mt-3 inline-flex h-10 items-center gap-2 rounded-full border border-line px-3 text-sm"
            >
              <Unlock className="size-4" />
              Soltar {pinnedIds.length} {pinnedIds.length === 1 ? "fijado" : "fijados"}
            </button>
          ) : null}

          <a
            href="/downloads/sif-mapa_1.0.4_all.deb"
            download="sif-mapa_1.0.4_all.deb"
            className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-line px-3 py-3 text-sm"
          >
            <span className="min-w-0">
              <span className="block font-medium">Crear instalador Ubuntu</span>
              <span className="block text-xs text-muted">
                Descarga el paquete .deb. En Ubuntu se abre una ventana propia, no el navegador.
              </span>
            </span>
            <Download className="size-4 shrink-0" />
          </a>

          <h2 className="mt-5 text-xs font-semibold tracking-widest text-muted">ÍNDICE</h2>
          {listed.length === 0 ? (
            <p className="mt-2 text-sm text-muted">Ningún nodo coincide con la búsqueda.</p>
          ) : (
            <ul className="mt-2 space-y-1">
              {listed.map((node) => (
                <li key={node.id}>
                  <button
                    type="button"
                    onClick={() => choose(node.id)}
                    className={
                      "flex w-full items-center justify-between gap-3 rounded-2xl px-2 py-2 text-left text-sm " +
                      (node.id === selectedId ? "bg-accent-soft" : "hover:bg-bg")
                    }
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{node.label}</span>
                      <span className="block truncate text-xs text-muted">
                        {node.role ?? GROUP_LABEL[primaryGroup(node)]}
                      </span>
                    </span>
                    {node.tags.includes("finanzas") ? (
                      <span className="size-2 shrink-0 rounded-full bg-accent" />
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {!sheet ? (
        <button
          type="button"
          onClick={() => setSheet(true)}
          className="absolute bottom-4 left-1/2 z-20 h-11 -translate-x-1/2 rounded-full border border-line bg-surface px-4 text-sm font-semibold shadow-panel md:hidden"
        >
          {selected ? "Ver ficha" : "Ver índice"}
        </button>
      ) : null}
    </main>
  );
}

function IconButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={onClick}
      className={
        "inline-flex h-11 items-center gap-2 rounded-full border px-3 text-sm font-medium shadow-panel " +
        (pressed ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink")
      }
    >
      {children}
      <span className="hidden lg:inline">{label}</span>
    </button>
  );
}

function NodeDetail({
  node,
  links,
  pinned,
  onOpen,
  onUnpin,
}: {
  node: SifNode;
  links: { outbound: boolean; label: string; other: SifNode | null }[];
  pinned: boolean;
  onOpen: (id: string) => void;
  onUnpin: () => void;
}) {
  return (
    <div>
      <p className="text-sm leading-relaxed">{node.summary}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {node.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-bg px-2 py-1 text-xs text-muted">
            {GROUP_LABEL[tag]}
          </span>
        ))}
      </div>
      {pinned ? (
        <button
          type="button"
          onClick={onUnpin}
          className="mt-3 inline-flex h-10 items-center gap-2 rounded-full border border-line px-3 text-sm"
        >
          <Unlock className="size-4" />
          Soltar este nodo
        </button>
      ) : null}
      <h2 className="mt-4 text-xs font-semibold tracking-widest text-muted">VÍNCULOS</h2>
      <ul className="mt-2 space-y-1">
        {links.map((link) =>
          link.other ? (
            <li key={`${link.label}-${link.other.id}-${link.outbound ? "o" : "i"}`}>
              <button
                type="button"
                onClick={() => onOpen(link.other!.id)}
                className="flex w-full items-center justify-between gap-2 rounded-2xl px-2 py-2 text-left text-sm hover:bg-bg"
              >
                <span className="text-muted">{link.outbound ? link.label : `${link.label} desde`}</span>
                <span className="truncate font-medium">{link.other.label}</span>
              </button>
            </li>
          ) : null,
        )}
      </ul>
    </div>
  );
}
