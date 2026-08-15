import RiskMap from "@/components/RiskMap";

export default function Home() {
  return (
    <main className="relative h-screen w-screen">
      <RiskMap />
      <div className="pointer-events-none absolute left-4 top-4 z-20 rounded-xl bg-white/90 px-4 py-3 shadow-lg backdrop-blur">
        <h1 className="text-lg font-semibold text-gray-900">Pralay — Flood Intelligence</h1>
        <p className="text-xs text-gray-500">Pamba Basin, Kerala · Aug 2018</p>
      </div>
    </main>
  );
}