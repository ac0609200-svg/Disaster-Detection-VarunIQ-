"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type LayerId = "baseline" | "ml" | "flood";
const LAYERS: { id: LayerId; label: string }[] = [
  { id: "baseline", label: "Baseline risk" },
  { id: "ml", label: "ML risk" },
  { id: "flood", label: "Observed flood" },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function riskColor(prop: string): any {
  return ["interpolate", ["linear"], ["coalesce", ["get", prop], 0],
    0.0, "#1a9850", 0.3, "#91cf60", 0.45, "#d9ef8b",
    0.6, "#fee08b", 0.75, "#fc8d59", 1.0, "#d73027"];
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function floodColor(): any {
  return ["interpolate", ["linear"], ["coalesce", ["get", "flood_frac"], 0],
    0.0, "#c6dbef", 0.25, "#6baed6", 0.6, "#2171b5", 1.0, "#08306b"];
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const floodOpacity: any = ["case", [">", ["coalesce", ["get", "flood_frac"], 0], 0], 0.8, 0];

export default function RiskMap() {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const didInit = useRef(false);
  const [active, setActive] = useState<LayerId>("baseline");

  useEffect(() => {
    if (didInit.current || !container.current) return;
    didInit.current = true;

    // force explicit pixel size so MapLibre measures the full viewport at init
    container.current.style.width = window.innerWidth + "px";
    container.current.style.height = window.innerHeight + "px";

    const map = new maplibregl.Map({
      container: container.current,
      style: {
        version: 8,
        sources: {
          carto: {
            type: "raster",
            tiles: [
              "https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
              "https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
              "https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
            ],
            tileSize: 256,
            attribution: "©️ OpenStreetMap contributors ©️ CARTO",
          },
        },
        layers: [{ id: "carto", type: "raster", source: "carto" }],
      },
      center: [76.675, 9.3],
      zoom: 11,
    });
    mapRef.current = map;
    setTimeout(() => map.resize(), 200);
    map.addControl(new maplibregl.NavigationControl(), "bottom-right");

    // keep the map full-screen if the window is resized
    const onResize = () => {
      if (!container.current) return;
      container.current.style.width = window.innerWidth + "px";
      container.current.style.height = window.innerHeight + "px";
      map.resize();
    };
    window.addEventListener("resize", onResize);

    map.on("load", async () => {
      const geojson = await (await fetch(`${API}/risk`)).json();
      map.addSource("risk", { type: "geojson", data: geojson });
      map.addLayer({ id: "risk-fill", type: "fill", source: "risk",
        paint: { "fill-color": riskColor("risk"), "fill-opacity": 0.65 } });
      map.addLayer({ id: "risk-line", type: "line", source: "risk",
        paint: { "line-color": "#00000022", "line-width": 0.3 } });
      map.resize(); // re-measure once data + basemap are ready

      map.on("click", "risk-fill", (e: maplibregl.MapLayerMouseEvent) => {
        const p = e.features?.[0]?.properties;
        if (!p) return;
        const ml = p.risk_ml != null ? Number(p.risk_ml).toFixed(2) : "—";
        const fl = p.flood_frac != null ? Math.round(Number(p.flood_frac) * 100) : 0;
        new maplibregl.Popup().setLngLat(e.lngLat).setHTML(
          `<div style="font-size:12px;line-height:1.5">
             <strong>${p.risk_level}</strong><br/>
             Baseline: ${Number(p.risk).toFixed(2)}<br/>
             ML: ${ml}<br/>
             Actually flooded: ${fl}%
           </div>`).addTo(map);
      });
      map.on("mouseenter", "risk-fill", () => (map.getCanvas().style.cursor = "pointer"));
      map.on("mouseleave", "risk-fill", () => (map.getCanvas().style.cursor = ""));
    });
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.getLayer("risk-fill")) return;
    if (active === "flood") {
      map.setPaintProperty("risk-fill", "fill-color", floodColor());
      map.setPaintProperty("risk-fill", "fill-opacity", floodOpacity);
    } else {
      map.setPaintProperty("risk-fill", "fill-color", riskColor(active === "ml" ? "risk_ml" : "risk"));
      map.setPaintProperty("risk-fill", "fill-opacity", 0.65);
    }
  }, [active]);

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh" }}>
      <div ref={container} style={{ position: "absolute", inset: 0 }} />

      <div style={{ position: "absolute", right: 16, top: 16, zIndex: 10 }}
        className="flex flex-col gap-1 rounded-xl bg-white/90 p-2 shadow-lg backdrop-blur">
        {LAYERS.map((l) => (
          <button key={l.id} onClick={() => setActive(l.id)}
            className={`rounded-lg px-3 py-1.5 text-left text-xs font-medium transition ${
              active === l.id ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-100"}`}>
            {l.label}
          </button>
        ))}
      </div>

      <div style={{ position: "absolute", left: 16, bottom: 24, zIndex: 10 }}
        className="rounded-xl bg-white/90 px-4 py-3 shadow-lg backdrop-blur">
        {active === "flood" ? (
          <>
            <p className="mb-2 text-xs font-semibold text-gray-700">Observed flood · Aug 2018</p>
            <div className="flex items-center gap-2">
              <span className="h-3 w-24 rounded-sm" style={{ background: "linear-gradient(90deg,#c6dbef,#08306b)" }} />
              <span className="text-xs text-gray-600">0 → 100%</span>
            </div>
          </>
        ) : (
          <>
            <p className="mb-2 text-xs font-semibold text-gray-700">
              {active === "ml" ? "ML flood risk" : "Susceptibility (baseline)"}
            </p>
            <div className="space-y-1">
              {[{ c: "#d73027", label: "Very High" }, { c: "#fc8d59", label: "High" },
                { c: "#fee08b", label: "Moderate" }, { c: "#91cf60", label: "Low" },
                { c: "#1a9850", label: "Very Low" }].map((l) => (
                <div key={l.label} className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm" style={{ background: l.c }} />
                  <span className="text-xs text-gray-600">{l.label}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}