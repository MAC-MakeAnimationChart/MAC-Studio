"use client";

import { useEffect, useState } from "react";
import type { FeatureCollection } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import { f, INK, tw, type Box } from "./chartKit";

/**
 * WorldShapes — 세계 지도 단계구분도의 나라 모양(DataChartPlus WorldMap 안에서 그려요).
 * 지도 모양(약 100KB)은 지도 차트를 처음 그릴 때 한 번만 불러와요 — 다른 차트만 있는 화면은 가볍게.
 * 브라우저에서 불러와야 해서 이 부분만 클라이언트 컴포넌트예요(서비스 소개처럼 서버에서 그리는 차트 판 안에도 들어갈 수 있게).
 * 투영은 팀 서비스(MAC Studio)와 같은 Equal Earth, 남극(010)은 빼요.
 */
type Geo = { countries: FeatureCollection; geoEqualEarth: typeof import("d3-geo").geoEqualEarth; geoPath: typeof import("d3-geo").geoPath };
let GEO: Geo | null = null;
let geoLoad: Promise<Geo> | null = null;
function loadGeo() {
  geoLoad ??= Promise.all([import("d3-geo"), import("topojson-client"), import("world-atlas/countries-110m.json")]).then(([d3, topo, world]) => {
    const topology = (world.default ?? world) as unknown as Topology<{ countries: GeometryCollection }>;
    const all = topo.feature(topology, topology.objects.countries) as FeatureCollection;
    GEO = { countries: { type: "FeatureCollection", features: all.features.filter((ft) => ft.id !== "010") }, geoEqualEarth: d3.geoEqualEarth, geoPath: d3.geoPath };
    return GEO;
  });
  return geoLoad;
}

type Shape = { key: string; d: string; cx: number; cy: number };
const cache = new Map<string, Shape[]>();
/** 같은 크기면 다시 계산하지 않아요 */
function shapesFor(geo: Geo, wd: number, ht: number) {
  const k = `${Math.round(wd)}x${Math.round(ht)}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const projection = geo.geoEqualEarth().fitSize([wd, ht], geo.countries);
  const path = geo.geoPath(projection).digits(2);
  const shapes = geo.countries.features.map((ft) => {
    const [cx, cy] = path.centroid(ft);
    return { key: String(ft.id ?? (ft.properties as { name?: string } | null)?.name), d: path(ft) ?? "", cx, cy };
  });
  cache.set(k, shapes);
  return shapes;
}

/**
 * fills: [지도 키, 칠할 색] — 없는 나라는 grey-100
 * names: 이름을 쓸 나라 [지도 키, 이름] — 값이 큰 순서로 넘겨요. 먼저 놓인 이름과 겹치면 건너뛰어요(영국 · 독일, 한국 · 일본처럼 붙은 나라), 60개까지
 */
export function WorldShapes({ box, fills, names, bg, nameSize, className }: { box: Box; fills: [string, string][]; names: [string, string][]; bg: string; nameSize: number; className?: string }) {
  const [geo, setGeo] = useState<Geo | null>(GEO);
  useEffect(() => {
    if (!geo) loadGeo().then(setGeo);
  }, [geo]);
  const wd = box.right - box.left;
  const ht = box.bot - box.top;
  const shapes = geo ? shapesFor(geo, wd, ht) : [];
  const fill = new Map(fills);
  const at = new Map(shapes.map((sh) => [sh.key, sh]));
  const s = nameSize;
  const placed: Box[] = [];
  const named: { sh: Shape; name: string }[] = [];
  for (const [key, name] of names) {
    const sh = at.get(key);
    if (!sh || !Number.isFinite(sh.cx) || named.length >= 60) continue;
    const hw = tw(name, s) / 2 + 4;
    const r: Box = { left: sh.cx - hw, right: sh.cx + hw, top: sh.cy - s * 0.7, bot: sh.cy + s * 0.7 };
    if (placed.some((p) => r.left < p.right && r.right > p.left && r.top < p.bot && r.bot > p.top)) continue;
    placed.push(r);
    named.push({ sh, name });
  }
  // 등장 효과 클래스는 바깥 g에 — '동작 줄이기' 설정에선 그 클래스가 transform을 없애서, 위치(translate)와 같은 g에 두면 지도가 판 왼쪽 위로 가요
  return (
    <g className={className}>
      <g transform={`translate(${f(box.left)} ${f(box.top)})`}>
        {shapes.map((sh) => (
          <path key={sh.key} d={sh.d} fill={fill.get(sh.key) ?? "var(--color-grey-100)"} stroke={bg} strokeWidth={0.8} strokeLinejoin="round" />
        ))}
        {named.map(({ sh, name }) => (
          <text key={`t${sh.key}`} x={f(sh.cx)} y={f(sh.cy + s * 0.36)} fontSize={s} fontWeight={700} textAnchor="middle" fill={INK} stroke={bg} strokeWidth={4} strokeLinejoin="round" paintOrder="stroke">
            {name}
          </text>
        ))}
      </g>
    </g>
  );
}
