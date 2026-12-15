import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Eye,
  EyeOff,
  MapPin,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Search,
  Sun,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react';
import { MAP_LOCATIONS, MapLocation, ZONE_LABELS, ZoneKey } from './data/locations';
import { MapSceneEngine } from './three/MapSceneEngine';
import { downloadStandaloneHtml } from './utils/exportSingleHtml';

const ZONE_ORDER: ZoneKey[] = ['front', 'center', 'left', 'right'];

function formatHour(hour: number): string {
  const h = Math.floor(hour);
  const m = Math.round((hour - h) * 60);
  const finalH = m === 60 ? (h + 1) % 24 : h;
  const finalM = m === 60 ? 0 : m;
  return `${String(finalH).padStart(2, '0')}:${String(finalM).padStart(2, '0')}`;
}

function getTimePhaseLabel(hour: number): string {
  if (hour >= 5.5 && hour < 8.5) return 'ยามเช้า';
  if (hour >= 8.5 && hour < 16.5) return 'กลางวัน';
  if (hour >= 16.5 && hour < 19) return 'ยามเย็น';
  return 'กลางคืน';
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<MapSceneEngine | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hour, setHour] = useState<number>(13.5);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [menuOpen, setMenuOpen] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [contextLost, setContextLost] = useState<boolean>(false);

  const isNight = hour < 6.5 || hour >= 18.2;

  const selectedLocation: MapLocation | null = useMemo(
    () => MAP_LOCATIONS.find((l) => l.id === selectedId) ?? null,
    [selectedId],
  );

  const handleSelectById = useCallback((id: string | null) => {
    setSelectedId(id);
    if (!id) {
      engineRef.current?.resetOverview();
      return;
    }
    const loc = MAP_LOCATIONS.find((l) => l.id === id);
    if (loc) {
      engineRef.current?.focusLocation(loc);
    }
  }, []);

  // Mount Three.js scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new MapSceneEngine(container, {
      initialHour: 13.5,
      onSelectLocation: (locId) => {
        if (!locId) return;
        setSelectedId(locId);
        const loc = MAP_LOCATIONS.find((l) => l.id === locId);
        if (loc) engine.focusLocation(loc);
      },
      onContextLostChange: (lost) => setContextLost(lost),
    });

    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sync Day / Night lighting smoothly
  useEffect(() => {
    engineRef.current?.setTimeOfDay(hour);
  }, [hour]);

  const handleResetOverview = () => {
    setSelectedId(null);
    engineRef.current?.resetOverview();
  };

  const handleStepTour = (dir: -1 | 1) => {
    if (!selectedId) {
      handleSelectById(MAP_LOCATIONS[0].id);
      return;
    }
    const idx = MAP_LOCATIONS.findIndex((l) => l.id === selectedId);
    const nextIdx = (idx + dir + MAP_LOCATIONS.length) % MAP_LOCATIONS.length;
    handleSelectById(MAP_LOCATIONS[nextIdx].id);
  };

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MAP_LOCATIONS;
    return MAP_LOCATIONS.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.shortName.toLowerCase().includes(q) ||
        loc.zoneLabel.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  // Surface styles without backdrop-filter over WebGL
  const panelSurface = isNight
    ? 'bg-slate-900/92 text-slate-100 border-slate-700/80 shadow-xl'
    : 'bg-white/94 text-slate-900 border-slate-200/90 shadow-lg';

  const mutedText = isNight ? 'text-slate-400' : 'text-slate-500';
  const subtleDivider = isNight ? 'border-slate-700/80' : 'border-slate-200/80';

  return (
    <div className={`relative w-screen h-screen overflow-hidden ${isNight ? 'dark-panel' : ''}`}>
      {/* Isolated WebGL Canvas Container */}
      <div
        ref={mountRef}
        className="fixed inset-0 w-full h-full"
        aria-label="แผนที่ 3 มิติ ศูนย์การเรียนรู้เศรษฐกิจพอเพียง ชีววิถี"
      />

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 text-white p-6">
          <div className="max-w-md text-center space-y-3">
            <h2 className="font-display text-xl font-semibold">กำลังกู้คืนการแสดงผล 3 มิติ</h2>
            <p className="text-sm text-slate-300">
              กรุณารอสักครู่หรือรีเฟรชหน้าเว็บหากแผนที่ยังไม่แสดงผล
            </p>
          </div>
        </div>
      )}

      {/* Floating 3D-Projected Thai Building Labels */}
      <div
        className={`fixed inset-0 z-10 pointer-events-none transition-opacity duration-200 ${
          showLabels ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden={!showLabels}
      >
        {MAP_LOCATIONS.map((loc) => {
          const isActive = selectedId === loc.id;
          return (
            <button
              key={loc.id}
              type="button"
              ref={(el) => engineRef.current?.registerLabelButton(loc.id, el)}
              onClick={() => handleSelectById(loc.id)}
              style={{ opacity: 0 }}
              className={`fixed left-0 top-0 pointer-events-auto cursor-pointer px-2.5 py-1 rounded-lg border text-xs font-display font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                isActive
                  ? 'bg-teal-700 text-white border-teal-500 shadow-md z-20'
                  : isNight
                    ? 'bg-slate-900/90 text-amber-100 border-amber-400/35 hover:bg-teal-700 hover:text-white hover:border-teal-500 shadow-sm'
                    : 'bg-white/95 text-slate-900 border-slate-300/90 hover:bg-teal-700 hover:text-white hover:border-teal-600 shadow-sm'
              }`}
              title={`คลิกเพื่อซูมดู ${loc.name}`}
            >
              {loc.shortName}
            </button>
          );
        })}
      </div>

      {/* Top Navigation & Action Bar */}
      <header className="fixed top-3.5 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div
          className={`pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-xl border ${panelSurface}`}
        >
          <Compass className="w-5 h-5 text-teal-600 shrink-0" />
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h1 className="font-display text-sm sm:text-base font-bold tracking-tight whitespace-nowrap truncate">
              ศูนย์การเรียนรู้เศรษฐกิจพอเพียง ชีววิถี
            </h1>
            <span className={`hidden md:inline text-xs whitespace-nowrap ${mutedText}`}>
              · แผนที่ 3 มิติ Low-Poly
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetOverview}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs sm:text-sm font-display font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${panelSurface} ${
              isNight ? 'hover:bg-slate-800' : 'hover:bg-teal-50 hover:border-teal-600/40'
            }`}
          >
            <RotateCcw className="w-4 h-4 text-teal-600" />
            <span>ภาพรวม</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs sm:text-sm font-display font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${panelSurface} ${
              isNight ? 'hover:bg-slate-800' : 'hover:bg-teal-50 hover:border-teal-600/40'
            }`}
          >
            {showLabels ? (
              <Eye className="w-4 h-4 text-teal-600" />
            ) : (
              <EyeOff className="w-4 h-4 text-slate-400" />
            )}
            <span>{showLabels ? 'ซ่อนป้ายชื่อ' : 'แสดงป้ายชื่อ'}</span>
          </button>

          <button
            type="button"
            onClick={downloadStandaloneHtml}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs sm:text-sm font-display font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${panelSurface} ${
              isNight ? 'hover:bg-slate-800' : 'hover:bg-teal-50 hover:border-teal-600/40'
            }`}
            title="ดาวน์โหลดแผนที่ 3 มิติเป็นไฟล์ HTML เดี่ยว"
          >
            <Download className="w-4 h-4 text-teal-600" />
            <span>HTML ไฟล์เดียว</span>
          </button>
        </div>
      </header>

      {/* Left Collapsible Building Selector Menu */}
      <aside className="fixed top-18 left-3.5 bottom-3.5 z-20 flex items-start pointer-events-none">
        {menuOpen ? (
          <div
            className={`pointer-events-auto w-60 sm:w-64 max-h-full flex flex-col rounded-xl border overflow-hidden ${panelSurface}`}
          >
            <div className={`flex items-center justify-between px-3.5 py-2.5 border-b ${subtleDivider}`}>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="font-display text-sm font-semibold whitespace-nowrap">
                  จุดเรียนรู้ ({MAP_LOCATIONS.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="พับเมนูด้านซ้าย"
                className={`p-1 rounded-lg cursor-pointer transition-colors ${
                  isNight ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>

            <div className={`px-3 py-2 border-b ${subtleDivider}`}>
              <div
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border ${
                  isNight
                    ? 'bg-slate-800/80 border-slate-700 text-slate-100'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                <Search className={`w-3.5 h-3.5 shrink-0 ${mutedText}`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาอาคาร / โซน..."
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className={`${mutedText} hover:text-teal-600 cursor-pointer`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <nav
              className="flex-1 overflow-y-auto p-2 space-y-2.5 map-scroll"
              aria-label="เมนูเลือกอาคาร"
            >
              {ZONE_ORDER.map((zoneKey) => {
                const items = filteredLocations.filter((l) => l.zone === zoneKey);
                if (items.length === 0) return null;
                return (
                  <div key={zoneKey}>
                    <div className={`px-2 py-1 text-[11px] font-display font-semibold ${mutedText}`}>
                      {ZONE_LABELS[zoneKey]}
                    </div>
                    <div className="space-y-0.5">
                      {items.map((loc) => {
                        const active = selectedId === loc.id;
                        return (
                          <button
                            key={loc.id}
                            type="button"
                            onClick={() => handleSelectById(loc.id)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs sm:text-[13px] transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                              active
                                ? 'bg-teal-700 text-white font-semibold'
                                : isNight
                                  ? 'text-slate-200 hover:bg-slate-800'
                                  : 'text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span className="truncate">{loc.shortName}</span>
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: active ? '#FFFFFF' : loc.accentColor }}
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              {filteredLocations.length === 0 && (
                <p className={`text-xs text-center py-4 ${mutedText}`}>
                  ไม่พบสถานที่ที่ค้นหา
                </p>
              )}
            </nav>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className={`pointer-events-auto flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-display font-semibold cursor-pointer transition-colors ${panelSurface}`}
          >
            <PanelLeftOpen className="w-4 h-4 text-teal-600" />
            <span>เมนูสถานที่</span>
          </button>
        )}
      </aside>

      {/* Right Day / Night Time Control Panel */}
      <aside
        className={`fixed top-18 right-3.5 z-20 w-52 sm:w-56 p-3.5 rounded-xl border pointer-events-auto ${panelSurface}`}
        aria-label="แถบปรับเวลากลางวันและกลางคืน"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5">
            {isNight ? (
              <Moon className="w-4 h-4 text-amber-300" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
            <span className="font-display text-xs font-semibold">ช่วงเวลา</span>
          </div>
          <div className="text-right tabular-nums">
            <span className="font-display text-sm font-bold">{formatHour(hour)}</span>
            <span className={`ml-1.5 text-[11px] ${mutedText}`}>{getTimePhaseLabel(hour)}</span>
          </div>
        </div>

        <input
          type="range"
          min={5}
          max={23.5}
          step={0.1}
          value={hour}
          onChange={(e) => setHour(parseFloat(e.target.value))}
          aria-label="เลื่อนปรับเวลากลางวันและกลางคืน"
          className="time-slider w-full cursor-pointer"
          style={{
            background:
              'linear-gradient(90deg, #1E293B 0%, #F59E0B 18%, #38BDF8 50%, #F97316 76%, #0F172A 100%)',
          }}
        />

        <div className="grid grid-cols-4 gap-1 mt-2.5">
          {[
            { label: 'เช้า', val: 6.6, Icon: Sunrise },
            { label: 'กลางวัน', val: 13.0, Icon: Sun },
            { label: 'เย็น', val: 17.8, Icon: Sunset },
            { label: 'กลางคืน', val: 21.5, Icon: Moon },
          ].map(({ label, val, Icon }) => {
            const isClose = Math.abs(hour - val) < 1.1;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setHour(val)}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg border text-[11px] font-display font-medium cursor-pointer transition-colors ${
                  isClose
                    ? 'bg-teal-700 text-white border-teal-600'
                    : isNight
                      ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5 mb-0.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Bottom Selected Building Detail Card */}
      {selectedLocation ? (
        <section
          className={`fixed bottom-3.5 left-1/2 -translate-x-1/2 z-20 w-[min(480px,92vw)] p-4 rounded-xl border pointer-events-auto ${panelSurface}`}
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className={`text-[11px] font-display font-semibold ${isNight ? 'text-teal-400' : 'text-teal-700'}`}>
                {selectedLocation.zoneLabel}
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold leading-snug mt-0.5">
                {selectedLocation.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="ปิดรายละเอียด"
              className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                isNight ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className={`text-xs sm:text-sm leading-relaxed mt-2 ${isNight ? 'text-slate-300' : 'text-slate-600'}`}>
            {selectedLocation.description}
          </p>

          <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 mt-2.5 text-xs ${mutedText}`}>
            {selectedLocation.highlights.map((item, idx) => (
              <span key={item} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{item}</span>
              </span>
            ))}
          </div>

          <div className={`flex items-center justify-between gap-2 pt-3 mt-3 border-t ${subtleDivider}`}>
            <button
              type="button"
              onClick={() => handleStepTour(-1)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-display font-medium cursor-pointer transition-colors ${
                isNight
                  ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                  : 'border-slate-200 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>จุดก่อนหน้า</span>
            </button>

            <button
              type="button"
              onClick={handleResetOverview}
              className="px-3 py-1.5 rounded-lg text-xs font-display font-medium text-teal-600 hover:underline cursor-pointer"
            >
              กลับมุมมองภาพรวม
            </button>

            <button
              type="button"
              onClick={() => handleStepTour(1)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-display font-medium cursor-pointer transition-colors"
            >
              <span>จุดถัดไป</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      ) : (
        <div
          className={`fixed bottom-3.5 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-xl border text-xs pointer-events-none hidden sm:flex items-center gap-3 ${panelSurface}`}
        >
          <span>ลากเพื่อหมุน 360°</span>
          <span aria-hidden="true">·</span>
          <span>เลื่อนลูกกลิ้งเพื่อซูม</span>
          <span aria-hidden="true">·</span>
          <span>คลิกป้ายชื่อหรือตัวอาคารเพื่อเข้าไปดูใกล้ๆ</span>
        </div>
      )}
    </div>
  );
}
