import { BRUCE_JOURNALS } from "@/lib/cases";
import { WORKBENCH_JOURNAL } from "@/lib/gear-workbench-data";

import { GearOrbitRing } from "@/components/gear-orbit-ring";
import { GearRelatedCorvette, GearRelatedSignal } from "@/components/gear-related";


import { MOTORCYCLE_COMPARE_COPY } from '@/lib/gear-batcycle-data';


import { GearStageBackdrop, GearStageBar, GearStageFooter } from "@/components/gear-stage-frame";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Expand, Crosshair, Minimize2, X } from "lucide-react";
import { Lightbox } from "@/components/lightbox";
import { GearCaveScene } from "@/components/gear-cave-scene";
import { CAVE_AREAS, DEFAULT_CAVE_OUTLINES, type CaveArea } from "@/lib/gear-cave-data";
import { GearFormPicker, GearFormView, type FormGroup } from "@/components/gear-form-selection";
import { WORKSHOP } from "@/lib/gear-workshop";
import { TOOLS } from "@/lib/gear-tools";
import {
  GEAR_COPY,
  LOADOUT,
  SUIT_OVERVIEW,
  VEHICLES,
  type ArchiveGear,
  type Bilingual,
  type GearPlate,
} from "@/lib/gear-archive";
import { pageTitle } from "@/lib/film";
import { useI18n } from "@/lib/i18n";
import { markGearViewed } from "@/lib/gear-discovery";
import {
  BODY_MATERIAL_META,
  BODY_REGION_IDS,
  BODY_TURNTABLE_VIEWS,
  BODY_VIEW_HOTSPOTS,
} from "@/lib/gear-suit-meta";
import { BODY_PART_RECORDS } from "@/lib/gear-body-records";
import { SUIT_LAYERS, suitLayerOf } from "@/lib/gear-suit-layers";

type SuitOutlinesModule = typeof import("@/lib/gear-suit-outlines");
let cachedSuitOutlines: SuitOutlinesModule | null = null;

import { DRIFTER_PART_RECORDS } from "@/lib/gear-drifter-records";
import { seededRandom } from "@/lib/paper-aging";
import { BATMOBILE_PART_RECORDS, BATMOBILE_RECORD_ALIASES } from "@/lib/gear-batmobile-records";
import "@/components/gear-archive.css";

const GothamJournal = lazy(() => import("@/components/gotham-journal").then((module) => ({ default: module.GothamJournal })));
const GearWorkbench = lazy(() => import("@/components/gear-workbench").then((module) => ({ default: module.GearWorkbench })));
const GearBatcycleTurntable = lazy(() => import("@/components/gear-batcycle-turntable").then((module) => ({ default: module.GearBatcycleTurntable })));
const GearMotorcycleCompare = lazy(() => import("@/components/gear-motorcycle-compare").then((module) => ({ default: module.GearMotorcycleCompare })));
const GearBatmobileTurntable = lazy(() => import("@/components/gear-batmobile-turntable").then((module) => ({ default: module.GearBatmobileTurntable })));
const GearComparison = lazy(() => import("@/components/gear-comparison").then((module) => ({ default: module.GearComparison })));
const GearDrifterTurntable = lazy(() => import("@/components/gear-drifter-turntable").then((module) => ({ default: module.GearDrifterTurntable })));

export const Route = createFileRoute("/gear")({
  head: () => ({ meta: [{ title: pageTitle("探索蝙蝠洞") }] }),
  component: Gear,
});
const BODY_TOOLS = ["light-flare", "magnetic-charge", "adrenaline-injector", "throwing-spikes", "surveillance-earpiece", "finger-taser"].map(
  (id) => TOOLS.find((item) => item.id === id)!,
);
const BODY_RECORDS = [SUIT_OVERVIEW, ...LOADOUT, ...BODY_TOOLS];
const ALL_RECORDS = [SUIT_OVERVIEW, ...LOADOUT, ...TOOLS, ...VEHICLES, ...WORKSHOP, ...Object.values(DRIFTER_PART_RECORDS), ...Object.values(BATMOBILE_PART_RECORDS)];
// Catalogue number printed on each dossier tab; stable as long as the record order is.
const RECORD_NUMBERS = new Map(
  [...new Set([...ALL_RECORDS.map((item) => item.id), ...Object.keys(BODY_PART_RECORDS)])].map((id, index) => [id, `SV-EQ-${String(index + 1).padStart(3, "0")}`]),
);
const RELATED_RECORDS = WORKSHOP.filter((item) => ["corvette", "signal"].includes(item.id));
const CAVE_MOTORCYCLES = VEHICLES.filter((item) => ["batcycle", "drifter"].includes(item.id));
const PERSON_FORMS = [SUIT_OVERVIEW, TOOLS.find((item) => item.id === "drifter-kit")!];
const CAVE_VEHICLES = VEHICLES.filter((item) => !CAVE_MOTORCYCLES.includes(item));
const CAVE_WORKSHOP = [
  WORKBENCH_JOURNAL,
  ...TOOLS.filter((item) => item.id !== "drifter-kit" && !BODY_TOOLS.some((tool) => tool.id === item.id)),
  ...WORKSHOP.filter((item) => !["corvette", "cave", "signal"].includes(item.id)),
];
// Records counted towards each area's progress in the Batcave.
const CAVE_AREA_RECORD_IDS: Record<string, string[]> = {
  // The Batmobile and its part files: opening the car marks it seen, so counting the parts keeps the area's
  // panorama marker until they have been read, as the figure's marker waits for its sixteen files.
  vehicle: [...CAVE_VEHICLES.map((item) => item.id), ...Object.keys(BATMOBILE_PART_RECORDS)],
  body: [...new Set([...BODY_RECORDS, ...PERSON_FORMS].map((item) => item.id))],
  workshop: CAVE_WORKSHOP.map((item) => item.id),
  motorcycle: CAVE_MOTORCYCLES.map((item) => item.id),
};
const recordNumber = (id: string) => RECORD_NUMBERS.get(id);
const caveAreaForRecord = (id: string): CaveArea => id === "cave" || RELATED_RECORDS.some((item) => item.id === id) ? "overview" : id === "drifter-kit" || DRIFTER_PART_RECORDS[id] ? "body" : CAVE_MOTORCYCLES.some((item) => item.id === id)
  ? "motorcycle" : CAVE_VEHICLES.some((item) => item.id === id) || BATMOBILE_PART_RECORDS[id] ? "vehicle" : "workshop";
const UNDERSUIT_REGIONS = ["abdominal-armor", "gauntlet", "gloves", "pants", "thigh-straps", "thigh-holster", "upper-arm-armor"];
const HEAD_DETAILS = ["surveillance-earpiece", "contact-lens"];
// Tiny instruments on the face keep their exact outline only.
const NO_HALO = new Set(HEAD_DETAILS);
// Tools mounted on a larger region stay selectable while that region is focused.
const TOOL_PARENT: Record<string, string> = {
  "adrenaline-injector": "belt",
  "magnetic-charge": "belt",
  "light-flare": "belt",
  "finger-taser": "forearm-armor",
  "throwing-spikes": "forearm-armor",
  grapnel: "forearm-armor",
};
const BODY_MARKERS = [...BODY_MATERIAL_META.filter((region, index, regions) => regions.findIndex((other) => other.id === region.id) === index), ...[...LOADOUT, ...BODY_TOOLS].filter((item) => !BODY_MATERIAL_META.some((region) => region.id === item.id))].sort(
  (a, b) => Number(HEAD_DETAILS.includes(a.id)) - Number(HEAD_DETAILS.includes(b.id)),
);
const canFocusBody = (id: string) => Object.values(BODY_VIEW_HOTSPOTS).some((view) => view[id]);

const BODY_CALIBRATE_ITEMS = [
  { id: "cowl", name: "蝙蝠头罩 (面罩)" },
  { id: "contact-lens", name: "记录隐形眼镜 (眼睛)" },
  { id: "surveillance-earpiece", name: "监控耳麦 (耳朵)" },
  { id: "chest-blade", name: "胸前蝙蝠徽记" },
  { id: "gauntlet", name: "战术护臂" },
  { id: "belt", name: "实用腰带" },
  { id: "grapnel", name: "抓钩发射器" },
  { id: "sticky-bomb-gun", name: "黏弹发射器" },
  { id: "cape", name: "披风与翼装" },
  { id: "finger-taser", name: "指尖电击器" },
  { id: "light-flare", name: "照明荧光棒" },
  { id: "magnetic-charge", name: "磁吸炸药" },
  { id: "adrenaline-injector", name: "肾上腺素针" },
  { id: "throwing-spikes", name: "小型投掷飞镖" },
];

type OutlinePoint = { x: number; y: number };
interface LocalOutlineEditor {
  GearOutlineEditor: React.ComponentType<{
    mode?: "cave" | "body";
    onSwitchMode?: (mode: "cave" | "body") => void;
    bodyView?: number;
    isHeadZoomed?: boolean;
    onToggleHeadZoom?: () => void;
    availableItems: Array<{ id: string; name: string }>;
    currentOutlines: Record<string, string>;
    defaultOutlines?: Record<string, string>;
    onUpdateOutline: (id: string, path: string) => void;
    selectedEquipmentId?: string;
    onSelectEquipment?: (id: string) => void;
    onClose?: () => void;
  }>;
  InteractiveOutlineHandles: React.ComponentType<{
    pathString: string;
    onPointChange: (index: number, point: OutlinePoint) => void;
    onAddPoint: (index: number, point: OutlinePoint) => void;
    onDeletePoint: (index: number) => void;
  }>;
  updatePathPoint: (path: string, index: number, point: OutlinePoint) => string;
  addPathPoint: (path: string, insertIndex: number, point: OutlinePoint) => string;
  deletePathPoint: (path: string, index: number) => string;
}

// Optional, ignored local tool: clean checkouts and production builds need no editor file.
const localEditors = import.meta.env.DEV
  ? import.meta.glob<LocalOutlineEditor>("/src/local-tools/gear-outline-editor.tsx")
  : {};

const hasLocalEditor = Boolean(localEditors["/src/local-tools/gear-outline-editor.tsx"]);

function Gear() {
  const { locale } = useI18n();
  const text = (value: Bilingual) => value[locale];
  const [selectedId, setSelectedId] = useState("suit");
  const [caveArea, setCaveArea] = useState<CaveArea>("overview");
  const [personForm, setPersonForm] = useState("suit");
  const [motorcycleForm, setMotorcycleForm] = useState<string | null>(null);
  const [formPicker, setFormPicker] = useState<FormGroup | null>(null);
  const formPickerTrigger = useRef<HTMLElement | SVGElement | null>(null);
  const dossierTrigger = useRef<HTMLElement | SVGElement | null>(null);
  const [dossierOpen, setDossierOpen] = useState(false);
  const [journalEntry, setJournalEntry] = useState<string | null>(null);
  const [batmobileOpen, setBatmobileOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  // Every opened dossier (and the Batmobile showcase) counts towards the Batcave progress.
  useEffect(() => { if (dossierOpen && selectedId) markGearViewed(selectedId); }, [dossierOpen, selectedId]);
  useEffect(() => { if (batmobileOpen) markGearViewed("car"); }, [batmobileOpen]);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [bodyView, setBodyView] = useState(0);
  // The cape is worn only on the outermost layer.
  const [suitLayer, setSuitLayer] = useState(0);
  const capeVisible = suitLayer === 0;
  const canCalibrate = import.meta.env.DEV && hasLocalEditor;
  const [editorOpen, setEditorOpen] = useState(false);
  const [localEditor, setLocalEditor] = useState<LocalOutlineEditor | null>(null);
  const [editingEquipmentId, setEditingEquipmentId] = useState<string>("cowl");
  const bodyOutlineKey = `${bodyView}-${capeVisible ? "cape" : "armor"}`;
  const [customOutlines, setCustomOutlines] = useState<Record<string, Record<string, string>>>(() => {
    try {
      const cached = import.meta.env.DEV && typeof window !== "undefined"
        ? localStorage.getItem("custom_gear_outlines_v2") : null;
      return cached ? JSON.parse(cached) : {};
    } catch {
      return {};
    }
  });
  const [customCaveOutlines, setCustomCaveOutlines] = useState<Record<string, string>>(() => {
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem("custom_cave_outlines");
      }
      const cached = import.meta.env.DEV && typeof window !== "undefined"
        ? localStorage.getItem("custom_cave_outlines_v2") : null;
      return cached ? JSON.parse(cached) : {};
    } catch {
      return {};
    }
  });
  const [editingCaveAreaId, setEditingCaveAreaId] = useState<string>("vehicle");

  function handleUpdateCaveOutline(areaId: string, newPath: string) {
    setCustomCaveOutlines((prev) => {
      const next = { ...prev, [areaId]: newPath };
      try {
        localStorage.setItem("custom_cave_outlines_v2", JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  const toggleEditor = useCallback(async (forcedOpen?: boolean) => {
    if (!canCalibrate) return;
    if (!localEditor) {
      const loadEditor = localEditors["/src/local-tools/gear-outline-editor.tsx"];
      if (loadEditor) {
        const mod = await loadEditor();
        setLocalEditor(mod);
      }
    }
    setEditorOpen((open) => (forcedOpen !== undefined ? forcedOpen : !open));
  }, [canCalibrate, localEditor]);

  async function handleStartCalibrate() {
    if (!canCalibrate) return;
    enterCaveArea("body");
    setPersonForm("suit");
    void toggleEditor(true);
  }

  useEffect(() => {
    if (!canCalibrate) return;
    const loadEditor = localEditors["/src/local-tools/gear-outline-editor.tsx"];
    if (!loadEditor) return;
    let cancelled = false;
    void loadEditor().then((module) => {
      if (!cancelled) setLocalEditor(module);
    });
    const query = new URLSearchParams(window.location.search);
    if (query.has("calibrate") || query.has("edit")) {
      if (window.location.hash === "#batsuit-look") {
        setCaveArea("body");
        setPersonForm("suit");
      }
      void toggleEditor(true);
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.altKey && e.key.toLowerCase() === "e") {
        e.preventDefault();
        void toggleEditor();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [canCalibrate, toggleEditor]);

  function handleUpdateOutline(eqId: string, newPath: string) {
    setCustomOutlines((prev) => {
      const next = {
        ...prev,
        [bodyOutlineKey]: {
          ...(prev[bodyOutlineKey] ?? {}),
          [eqId]: newPath,
        },
      };
      try {
        localStorage.setItem("custom_gear_outlines_v2", JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }
  const [viewDimmed, setViewDimmed] = useState(false);
  const [hoveredEquipmentId, setHoveredEquipmentId] = useState<string | null>(null);
  const dragStart = useRef<{ x: number; y: number; view: number; horizontal: boolean } | null>(null);
  const suppressDragClick = useRef(false);
  const viewIndex = useRef(0);
  const viewTarget = useRef(0);
  const viewMoving = useRef(false);
  const archiveButton = useRef<HTMLButtonElement>(null);
  const bodyStage = useRef<HTMLDivElement>(null);
  const turntableTimers = useRef<number[]>([]);
  const [comparison, setComparison] = useState<ArchiveGear[] | null>(null);
  const [drifterInitialVariant, setDrifterInitialVariant] = useState<"hood" | "helmet">("hood");
  const [viewer, setViewer] = useState<{ plates: GearPlate[]; index: number } | null>(null);
  const [suitOutlines, setSuitOutlines] = useState<SuitOutlinesModule | null>(() => cachedSuitOutlines);
  useEffect(() => {
    if (suitOutlines || caveArea !== "body" || personForm !== "suit") return;
    let active = true;
    void import("@/lib/gear-suit-outlines").then((mod) => {
      cachedSuitOutlines = mod;
      if (active) setSuitOutlines(mod);
    });
    return () => {
      active = false;
    };
  }, [caveArea, personForm, suitOutlines]);
  const selectedRegion = BODY_MATERIAL_META.find((item) => item.view === bodyView && item.id === selectedId);
  const selected = BODY_PART_RECORDS[selectedRegion?.id ?? selectedId]
    ?? ALL_RECORDS.find((item) => item.id === (selectedRegion?.recordId ?? selectedId))
    ?? SUIT_OVERVIEW;
  const displayedForm = caveArea === "body" && personForm === "drifter-kit" ? PERSON_FORMS[1]
    : caveArea === "motorcycle" ? CAVE_MOTORCYCLES.find((item) => item.id === motorcycleForm) : undefined;
  // The motorcycle bay opens on the two-bike comparison; each bike's own turntable is one step further in.
  const motorcycleCompare = caveArea === "motorcycle" && motorcycleForm === "compare";
  const headFocused = focusedId === "cowl" || HEAD_DETAILS.includes(focusedId ?? "");
  const focusPoint = focusedId
    ? (BODY_VIEW_HOTSPOTS[bodyView]?.[headFocused ? "cowl" : focusedId] ?? null)
    : null;
  const bodyAngle = BODY_TURNTABLE_VIEWS[bodyView]!;
  // Default outlines for the local calibrator include the generated regions of the current cape mode.
  const bodyDefaultOutlines: Record<string, string> = {
    ...(suitOutlines?.BODY_VIEW_OUTLINES[bodyView] ?? {}),
    ...Object.fromEntries(Object.entries(suitOutlines?.BODY_REGION_OUTLINES[bodyView] ?? {}).flatMap(([id, region]) => {
      const path = capeVisible ? region.cape : region.armor;
      return path ? [[id, path]] : [];
    })),
  };
  const clearViewTimers = useCallback(() => {
    turntableTimers.current.forEach((timer) => window.clearTimeout(timer));
    turntableTimers.current = [];
    viewMoving.current = false;
    viewTarget.current = viewIndex.current;
  }, []);
  const selectBody = useCallback(
    (id: string, focus = false, keepView = false) => {
      setPersonForm("suit");
      setFormPicker(null);
      setCaveArea("body");
      clearViewTimers();
      setViewDimmed(false);
      setSelectedId(id);
      setHoveredEquipmentId(null);
      setFocusedId(focus && canFocusBody(id) ? id : null);
      // Head instruments picked inside the cowl close-up keep the armour layer, so the cowl stays reachable.
      const layer = suitLayerOf(id);
      const armorLayer = suitLayerOf("cowl");
      if (layer >= 0) setSuitLayer((current) => (HEAD_DETAILS.includes(id) && current === armorLayer ? current : layer));
      // A press on the figure keeps its angle. Links and the catalogue prefer an angle with the
      // coloured material layer, then any angle where the part is outlined.
      const hasMaterial = (index: number) => BODY_MATERIAL_META.some((region) => region.view === index && region.id === id);
      const materialView = BODY_TURNTABLE_VIEWS.findIndex((_, index) => hasMaterial(index));
      const next = keepView && BODY_VIEW_HOTSPOTS[viewIndex.current]?.[id]
        ? viewIndex.current
        : materialView >= 0
          ? hasMaterial(viewIndex.current) ? viewIndex.current : materialView
          : BODY_VIEW_HOTSPOTS[viewIndex.current]?.[id]
            ? viewIndex.current
            : Math.max(0, BODY_TURNTABLE_VIEWS.findIndex((_, index) => BODY_VIEW_HOTSPOTS[index]?.[id]));
      viewIndex.current = viewTarget.current = next;
      setBodyView(next);
    },
    [clearViewTimers],
  );
  function resetBodyFocus() {
    clearViewTimers();
    setFocusedId(null);
    requestAnimationFrame(() => {
      const target = bodyStage.current?.querySelector<SVGElement>(
        headFocused ? '[data-equipment="cowl"]' : '.gear-outline-hit[aria-pressed="true"]',
      );
      (target ?? bodyStage.current)?.focus({ preventScroll: true });
    });
  }

  function toggleHeadZoom() {
    if (headFocused) {
      resetBodyFocus();
    } else {
      setFocusedId("cowl");
      setSelectedId("cowl");
      setEditingEquipmentId("cowl");
    }
  }

  function handleSelectBodyEquipment(id: string) {
    setEditingEquipmentId(id);
    setSelectedId(id);
    if (HEAD_DETAILS.includes(id) || id === "cowl") {
      setFocusedId("cowl");
    }
  }
  useEffect(() => {
    return clearViewTimers;
  }, [clearViewTimers]);

  // Orbit ring at the suit's feet, in the stage's 500 × 771 canvas. The four angles are not evenly spaced and do
  // not wrap: front, three-quarter (turned 45° to screen left), side (90°), back.
  const suitOrbit = {
    cx: 250, cy: 738, rx: 150, ry: 22, width: 500, height: 771, loop: false,
    headings: [0, 45, 90, 180], index: bodyView, onTurn: (next: number) => transitionBodyView(next),
    names: BODY_TURNTABLE_VIEWS.map((view) => (locale === "zh" ? view.zh : view.en)),
    labels: {
      group: locale === "zh" ? "战衣视角" : "Batsuit views",
      previous: locale === "zh" ? "上一视角" : "Previous angle",
      next: locale === "zh" ? "下一视角" : "Next angle",
    },
    hidden: Boolean(focusPoint) || editorOpen,
  };
  function transitionBodyView(next: number) {
    viewTarget.current = Math.max(0, Math.min(BODY_TURNTABLE_VIEWS.length - 1, next));
    if (viewMoving.current || viewTarget.current === viewIndex.current) return;
    setFocusedId(null);
    function step() {
      turntableTimers.current = [];
      if (viewTarget.current === viewIndex.current) {
        viewMoving.current = false;
        return;
      }
      viewMoving.current = true;
      const nextView = viewIndex.current + Math.sign(viewTarget.current - viewIndex.current);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        viewIndex.current = viewTarget.current;
        setBodyView(viewIndex.current);
        viewMoving.current = false;
        return;
      }
      setViewDimmed(true);
      turntableTimers.current.push(window.setTimeout(() => {
        viewIndex.current = nextView;
        setBodyView(nextView);
      }, 60));
      turntableTimers.current.push(window.setTimeout(() => {
        setViewDimmed(false);
        turntableTimers.current = [window.setTimeout(step, 60)];
      }, 140));
    }
    step();
  }


  useEffect(() => {
    function readHash() {
      let id: string;
      try {
        id = decodeURIComponent(window.location.hash.slice(1));
        if (UNDERSUIT_REGIONS.includes(id)) id = "undersuit";
        if (BATMOBILE_RECORD_ALIASES[id]) {
          id = BATMOBILE_RECORD_ALIASES[id];
          window.history.replaceState(null, "", `#${id}`);
        }
      } catch {
        return;
      }
      clearViewTimers();
      setViewDimmed(false);
      setDossierOpen(false);
      setJournalEntry(null);
      setViewer(null);
      setComparison(null);
      setFormPicker(null);
      setMotorcycleForm(null);
      // The vehicle bay holds only the Batmobile, so its links (and the car's own file) open the Batmobile stage.
      setBatmobileOpen(["car", "batmobile-look", "vehicle-bay", "vehicles"].includes(id) || Boolean(BATMOBILE_PART_RECORDS[id]));
      const bodyRegion = BODY_MATERIAL_META.some((item) => item.id === id && item.recordId === "suit");
      const bodyRecord = bodyRegion || BODY_RECORDS.some((item) => item.id === id);
      const record = ALL_RECORDS.find((item) => item.id === id);
      if (id === "journal" || BRUCE_JOURNALS.some((entry) => entry.id === id)) {
        setCaveArea("workshop"); setFocusedId(null); setJournalEntry(id === "journal" ? BRUCE_JOURNALS[0]!.id : id);
      } else if (id === "batmobile-look") {
        setFocusedId(null); setCaveArea("vehicle");
      } else if (["drifter-look", "batcycle-look", "drifter-bike-look"].includes(id)) {
        setFocusedId(null);
        setCaveArea(id === "drifter-look" ? "body" : "motorcycle");
        if (id === "drifter-look") setPersonForm("drifter-kit");
        else setMotorcycleForm(id === "batcycle-look" ? "batcycle" : "drifter");
      } else if (id === "motorcycle-bay") {
        setFocusedId(null);
        setCaveArea("motorcycle");
        setMotorcycleForm("compare");
      } else if (id === "bruce") {
        setFocusedId(null);
        setCaveArea("overview");
        setFormPicker("body");
      } else if (bodyRecord) {
        selectBody(id, true);
        setDossierOpen(!bodyRegion);
      } else if (id === "batsuit-look") selectBody("suit");
      else {
        setFocusedId(null);
        setCaveArea(record ? caveAreaForRecord(id) : ["vehicle-bay", "vehicles"].includes(id) ? "vehicle" : id === "motorcycle-bay" ? "motorcycle" : ["workbench", "tools"].includes(id) ? "workshop" : "overview");
        if (id === "drifter-kit" || DRIFTER_PART_RECORDS[id]) setPersonForm("drifter-kit");
        if (id === "drifter-helmet") setDrifterInitialVariant("helmet");
        if (CAVE_MOTORCYCLES.some((item) => item.id === id)) setMotorcycleForm(id);
        if (record) { setSelectedId(id); setDossierOpen(true); }
      }
      requestAnimationFrame(() => {
        document.getElementById(bodyRegion || record || ["batcave", "bruce", "vehicle-bay", "vehicles", "motorcycle-bay", "workbench", "tools", "batsuit-look", "drifter-look", "batcycle-look", "drifter-bike-look", "batmobile-look"].includes(id) ? "loadout" : id)?.scrollIntoView({ block: "start" });
      });
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    window.addEventListener("popstate", readHash);
    return () => {
      window.removeEventListener("hashchange", readHash);
      window.removeEventListener("popstate", readHash);
    };
  }, [selectBody, clearViewTimers]);
  function enterCaveArea(area: CaveArea) {
    setBatmobileOpen(false);
    setFormPicker(null);
    clearViewTimers();
    setViewDimmed(false);
    setFocusedId(null);
    setIndexOpen(false);
    setCaveArea(area);
    setDossierOpen(false);
    setViewer(null);
    window.history.pushState(null, "", area === "body" ? "#batsuit-look" : area === "vehicle" ? "#vehicle-bay" : area === "motorcycle" ? "#motorcycle-bay" : area === "workshop" ? "#workbench" : "#batcave");
    requestAnimationFrame(() => {
      document.getElementById("loadout")?.scrollIntoView({ block: "start", behavior: "instant" });
      if (area === "body") {
        document.querySelector<HTMLElement>(".gear-person-mode:not([hidden]) .gear-body-stage, .gear-form-view")?.focus({ preventScroll: true });
      } else if (area === "vehicle" && batmobileOpen) {
        document.querySelector<HTMLElement>('[data-cave-record="car"]')?.focus({ preventScroll: true });
      } else if (area === "overview") {
        document.querySelector<SVGElement>(`[data-cave-area="${caveArea === "body" ? "body" : caveArea}"]`)?.focus({ preventScroll: true });
      }
    });
  }
  function showFormPicker(group: FormGroup) {
    const active = document.activeElement as HTMLElement | SVGElement | null;
    formPickerTrigger.current = active && active !== document.body ? active
      : document.querySelector<SVGElement>(`[data-cave-area="${group}"]`);
    setFormPicker(group);
  }
  function closeFormPicker() {
    setFormPicker(null);
    requestAnimationFrame(() => {
      if (formPickerTrigger.current?.isConnected && formPickerTrigger.current.getClientRects().length) {
        formPickerTrigger.current.focus({ preventScroll: true });
      } else document.querySelector<HTMLElement>(caveArea === "workshop" ? ".gear-workbench" : ".gear-cave-viewport")?.focus({ preventScroll: true });
    });
  }
  function requestCaveArea(area: CaveArea) {
    if (area === "body") showFormPicker(area);
    else if (area === "motorcycle") openMotorcycleCompare();
    else if (area === "vehicle") exploreBatmobile();
    else enterCaveArea(area);
  }
  function openMotorcycleCompare() {
    setMotorcycleForm("compare");
    enterCaveArea("motorcycle");
  }
  function inspectMotorcycle(id: "batcycle" | "drifter", replace = false) {
    setMotorcycleForm(id);
    const hash = id === "batcycle" ? "#batcycle-look" : "#drifter-bike-look";
    // The opener can receive another confirmation while its lazy stage is loading.
    if (window.location.hash !== hash) window.history[replace ? "replaceState" : "pushState"](null, "", hash);
  }
  function backToMotorcycleCompare() {
    setMotorcycleForm("compare");
    window.history.pushState(null, "", "#motorcycle-bay");
  }
  function chooseForm(id: string) {
    const group = formPicker!;
    if (group === "body") setPersonForm(id);
    else setMotorcycleForm(id);
    enterCaveArea(group);
    const hash = group === "body" ? (id === "suit" ? "batsuit-look" : "drifter-look") : id === "batcycle" ? "batcycle-look" : "drifter-bike-look";
    window.history.replaceState(null, "", `#${hash}`);
  }
  function exploreBatmobile() {
    setBatmobileOpen(true); setCaveArea("vehicle"); setDossierOpen(false);
    setFocusedId(null); setViewer(null); setFormPicker(null);
    window.history.pushState(null, "", "#batmobile-look");
    requestAnimationFrame(() => {
      document.getElementById("loadout")?.scrollIntoView({ block: "start", behavior: "instant" });
      document.querySelector<HTMLElement>(".gear-batmobile")?.focus({ preventScroll: true });
    });
  }
  function openCaveRecord(id: string) {
    dossierTrigger.current = document.activeElement as HTMLElement | SVGElement | null;
    setSelectedId(id);
    setDossierOpen(true);
    window.history.pushState(null, "", `#${id}`);
  }
  function openJournal() {
    setJournalEntry(BRUCE_JOURNALS[0]!.id); markGearViewed("gotham-journal");
    window.history.pushState(null, "", "#journal");
  }
  function select(id: string, keepView = false) {
    dossierTrigger.current = document.activeElement as HTMLElement | SVGElement | null;
    selectBody(id, true, keepView);
    setIndexOpen(false);
    setDossierOpen(!canFocusBody(id));
    if (window.location.hash !== `#${id}`) window.history.pushState(null, "", `#${id}`);
  }
  return (
    <main className="gear-page" data-manual-hash-scroll>
      <header className="gear-heading">
        <div>
          <p className="gear-eyebrow">{text(GEAR_COPY.eyebrow)} / BATCAVE</p>
          <h1>{text(GEAR_COPY.title)}</h1>
          <p className="gear-intro">{text(GEAR_COPY.intro)}</p>
        </div>
        <nav
          className="gear-section-links"
          aria-label={locale === "zh" ? "装备栏目" : "Equipment sections"}
        >
          <a href="#batcave">{locale === "zh" ? "进入蝙蝠洞" : "Enter the Batcave"}</a>
          <a href="#related">{text(GEAR_COPY.related)}</a>
        </nav>
      </header>
      <section
        id="loadout"
        className="gear-loadout"
        data-focused={Boolean(focusPoint)}
        data-area={caveArea}
        aria-label={text(GEAR_COPY.loadout)}
      >
        <GearCaveScene
          area={caveArea}
          onArea={requestCaveArea}
          records={caveArea === "vehicle" ? CAVE_VEHICLES : caveArea === "motorcycle" ? CAVE_MOTORCYCLES : CAVE_WORKSHOP}
          areaRecordIds={CAVE_AREA_RECORD_IDS}
          recordNumber={recordNumber}
          presentationHidden={Boolean(displayedForm) || motorcycleCompare || batmobileOpen || caveArea === "workshop"}
          onExploreBatmobile={exploreBatmobile}
          onRecord={openCaveRecord}
          customAreaPaths={customCaveOutlines}
          calibrateActive={editorOpen && caveArea === "overview"}
          activeCalibrateArea={editingCaveAreaId}
          onSelectCalibrateArea={(id) => setEditingCaveAreaId(id)}
          caveEditorHandles={
            canCalibrate && editorOpen && localEditor && caveArea === "overview" && editingCaveAreaId ? (
              <localEditor.InteractiveOutlineHandles
                pathString={
                  customCaveOutlines[editingCaveAreaId] ??
                  DEFAULT_CAVE_OUTLINES[editingCaveAreaId] ??
                  ""
                }
                onPointChange={(index, newPt) => {
                  const raw =
                    customCaveOutlines[editingCaveAreaId] ??
                    DEFAULT_CAVE_OUTLINES[editingCaveAreaId] ??
                    "";
                  handleUpdateCaveOutline(editingCaveAreaId, localEditor.updatePathPoint(raw, index, newPt));
                }}
                onAddPoint={(insertIndex, newPt) => {
                  const raw =
                    customCaveOutlines[editingCaveAreaId] ??
                    DEFAULT_CAVE_OUTLINES[editingCaveAreaId] ??
                    "";
                  handleUpdateCaveOutline(editingCaveAreaId, localEditor.addPathPoint(raw, insertIndex, newPt));
                }}
                onDeletePoint={(deleteIndex) => {
                  const raw =
                    customCaveOutlines[editingCaveAreaId] ??
                    DEFAULT_CAVE_OUTLINES[editingCaveAreaId] ??
                    "";
                  handleUpdateCaveOutline(editingCaveAreaId, localEditor.deletePathPoint(raw, deleteIndex));
                }}
              />
            ) : null
          }
          onCalibrateCave={canCalibrate ? () => {
            enterCaveArea("overview");
            void toggleEditor(true);
          } : undefined}
          onCalibrateSuit={canCalibrate ? handleStartCalibrate : undefined}
        />
        <Suspense fallback={<p role="status">{locale === "zh" ? "正在加载展台…" : "Loading the stage…"}</p>}>
        {caveArea === "workshop" ? <GearWorkbench records={CAVE_WORKSHOP}
          onBack={() => enterCaveArea("overview")} onRecord={openCaveRecord}
          focusId={selectedId} dialogOpen={dossierOpen || Boolean(journalEntry)} onJournal={openJournal} recordNumber={recordNumber} /> : null}
        {/* Like every other stage, leaving the Batmobile returns to the Batcave, not to the one-record vehicle bay. */}
        {batmobileOpen ? <GearBatmobileTurntable onBack={() => enterCaveArea("overview")} onDossier={(part) => openCaveRecord(part ? `batmobile-${part}` : "car")}
          focusPart={BATMOBILE_PART_RECORDS[selectedId] ? selectedId.replace("batmobile-", "") : undefined} dialogOpen={dossierOpen}
          recordNumber={(part) => RECORD_NUMBERS.get(`batmobile-${part}`)} /> : null}
        {motorcycleCompare ? <GearMotorcycleCompare
          records={CAVE_MOTORCYCLES}
          recordNumber={recordNumber}
          onBack={() => enterCaveArea("overview")}
          onInspect={(id) => inspectMotorcycle(id)}
          onDossier={openCaveRecord}
          onCompare={() => setComparison(CAVE_MOTORCYCLES)}
          dialogOpen={dossierOpen || Boolean(comparison)} /> : null}
        {displayedForm?.id === "drifter-kit" ? <GearDrifterTurntable
          onChange={() => showFormPicker("body")}
          onBack={() => enterCaveArea("overview")}
          initialVariant={drifterInitialVariant}
          onDossier={openCaveRecord}
          onCompare={() => setComparison(PERSON_FORMS)} recordNumber={recordNumber} />
          : (displayedForm?.id === "batcycle" || displayedForm?.id === "drifter") ? <GearBatcycleTurntable
            key={displayedForm.id}
            motorcycle={displayedForm.id}
            onChange={() => inspectMotorcycle(displayedForm.id === "batcycle" ? "drifter" : "batcycle", true)}
            onBack={backToMotorcycleCompare}
            backLabel={MOTORCYCLE_COMPARE_COPY.back[locale]}
            onDossier={() => openCaveRecord(displayedForm.id)}
            dialogOpen={dossierOpen} />
          : displayedForm ? <GearFormView key={displayedForm.id} item={displayedForm}
          onChange={() => showFormPicker(caveArea === "body" ? "body" : "motorcycle")}
          onBack={() => enterCaveArea("overview")}
          onDossier={() => openCaveRecord(displayedForm.id)}
          onCompare={() => setComparison(caveArea === "body" ? PERSON_FORMS : CAVE_MOTORCYCLES)}
          onImage={(plates, index) => setViewer({ plates, index })} /> : null}
        </Suspense>
        {caveArea === "body" && personForm === "suit" ? <div className="gear-person-mode" onKeyDown={(event) => {
          if (event.key === "Escape" && !focusPoint && !dossierOpen) {
            event.preventDefault();
            enterCaveArea("overview");
          }
        }}>
        <GearStageBar
          onBack={() => enterCaveArea("overview")}
          title={text(SUIT_OVERVIEW.name)}
          action={<>
            {canCalibrate ? (
              <button
                type="button"
                className="gear-editor-top-switch"
                onClick={() => void toggleEditor()}
                title="快捷键 Alt+E"
              >
                ⚡ {editorOpen ? "关闭校准" : "校准轮廓"}
              </button>
            ) : null}
            <button className="gear-person-form-switch" type="button" onClick={() => showFormPicker("body")}>
              {locale === "zh" ? "更换造型" : "Change form"}
            </button>
          </>}
        />
        <GearStageBackdrop style={{ "--gear-backdrop-x": `${(bodyView - 1.5) * -2}%` } as React.CSSProperties} />
        <figure className="gear-body" onKeyDown={(event) => {
          if (event.key === "Escape" && focusPoint && !dossierOpen) {
            event.preventDefault();
            event.stopPropagation();
            resetBodyFocus();
          }
        }}>
          <div
            ref={bodyStage}
            className="gear-body-stage"
            role="group"
            tabIndex={0}
            aria-label={
              locale === "zh"
                ? "战衣视角，左右方向键切换视角，上下方向键切换层次"
                : "Batsuit views, use left and right arrow keys to change angle and up and down to change layer"
            }
            data-focused={focusPoint ? "true" : "false"}
            data-focus-region={focusedId ?? undefined}
            data-dimmed={viewDimmed ? "true" : "false"}
            data-view={bodyAngle.id}
            data-layered={editorOpen ? "false" : "true"}
            onKeyDown={(event) => {
              if (event.key === "Escape" && focusPoint) {
                event.preventDefault();
                event.stopPropagation();
                resetBodyFocus();
              } else if (!focusPoint && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
                event.preventDefault();
                transitionBodyView(viewTarget.current + (event.key === "ArrowRight" ? 1 : -1));
              } else if (!focusPoint && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
                event.preventDefault();
                setSuitLayer((layer) => Math.max(0, Math.min(SUIT_LAYERS.length - 1, layer + (event.key === "ArrowDown" ? 1 : -1))));
              }
            }}
            onPointerDown={(event) => {
              if (import.meta.env.DEV && editorOpen) return;
              if (focusPoint) {
                if (event.isPrimary && event.button === 0) resetBodyFocus();
                return;
              }
              if (!event.isPrimary || event.button !== 0) return;
              suppressDragClick.current = false;
              dragStart.current = {
                x: event.clientX, y: event.clientY, view: viewTarget.current, horizontal: false,
              };
            }}
            onPointerMove={(event) => {
              const drag = dragStart.current;
              if (!drag || focusPoint) return;
              const dx = event.clientX - drag.x;
              const dy = event.clientY - drag.y;
              if (!drag.horizontal && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
                dragStart.current = null;
                return;
              }
              if (!drag.horizontal) {
                if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
                drag.horizontal = true;
                suppressDragClick.current = true;
                event.currentTarget.setPointerCapture(event.pointerId);
              }
              const threshold = Math.max(38, Math.min(64, event.currentTarget.clientWidth * 0.12));
              transitionBodyView(drag.view - Math.trunc(dx / threshold));
            }}
            onClickCapture={(event) => {
              if (suppressDragClick.current) {
                event.preventDefault();
                event.stopPropagation();
                suppressDragClick.current = false;
              }
            }}
            onPointerUp={() => {
              dragStart.current = null;
            }}
            onPointerCancel={() => {
              dragStart.current = null;
            }}
            onLostPointerCapture={(event) => {
              if (event.target === event.currentTarget) dragStart.current = null;
            }}
          >
            <GearOrbitRing layer="back" {...suitOrbit} />
            <div
              className="gear-body-pan"
              style={{
                transform: focusPoint
                  ? `translate(${50 - focusPoint.x}%, ${50 - focusPoint.y}%)`
                  : "translate(0, 0)",
              }}
            >
              <div
                className="gear-body-zoom"
                style={{
                  transformOrigin: focusPoint ? `${focusPoint.x}% ${focusPoint.y}%` : "50% 50%",
                }}
              >
                <div
                  className="gear-turntable-frame"
                  style={{
                    left: `${(250 + bodyAngle.cropX - bodyAngle.centerX) / 5}%`,
                    width: `${bodyAngle.cropWidth / 5}%`,
                  }}
                >
                  <img
                    className="gear-turntable-image"
                    src={
                      capeVisible
                        ? "/media/gear-archive/turntable-cape.webp"
                        : "/media/gear-archive/turntable-armor.webp"
                    }
                    alt={
                      locale === "zh"
                        ? `蝙蝠战衣 · ${BODY_TURNTABLE_VIEWS[bodyView].zh}`
                        : `Batsuit · ${BODY_TURNTABLE_VIEWS[bodyView].en}`
                    }
                    width="1920"
                    height="1234"
                    style={{
                      width: `${(1200 / bodyAngle.cropWidth) * 100}%`,
                      transform: `translateX(-${(bodyAngle.cropX / 1200) * 100}%)`,
                    }}
                    draggable={false}
                  />
                  {/* The figure is dimmed; this copy is clipped to the current layer and keeps full brightness. */}
                  {!editorOpen ? (
                    <img
                      className="gear-turntable-lit"
                      src={
                        capeVisible
                          ? "/media/gear-archive/turntable-cape.webp"
                          : "/media/gear-archive/turntable-armor.webp"
                      }
                      alt=""
                      aria-hidden="true"
                      width="1920"
                      height="1234"
                      style={{
                        width: `${(1200 / bodyAngle.cropWidth) * 100}%`,
                        transform: `translateX(-${(bodyAngle.cropX / 1200) * 100}%)`,
                        mask: "url(#gear-layer-mask)",
                      }}
                      draggable={false}
                    />
                  ) : null}
                  {BODY_MATERIAL_META.filter((region) => region.view === bodyView).map((region) => (
                    <img
                      key={`${region.view}-${region.id}`}
                      className="gear-material-layer"
                      src={capeVisible ? region.capeSrc : region.armorSrc}
                      alt=""
                      aria-hidden="true"
                      width="1920"
                      height="1234"
                      data-material={region.id}
                      data-selected={bodyView === region.view && focusedId === region.id && (region.id !== "cape" || capeVisible)}
                      data-hovered={bodyView === region.view && hoveredEquipmentId === region.id && (region.id !== "cape" || capeVisible)}
                      style={{
                        width: `${(1200 / bodyAngle.cropWidth) * 100}%`,
                        transform: `translateX(-${(bodyAngle.cropX / 1200) * 100}%)`,
                      }}
                      draggable={false}
                    />
                  ))}
                </div>
                <svg
                  className="gear-body-outlines"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-label={locale === "zh" ? "可探索的装备" : "Explore equipment"}
                >
                  {(() => {
                    const outlines = BODY_MARKERS.flatMap((item) => {
                    if (bodyView < 3 && UNDERSUIT_REGIONS.includes(item.id)) return [];
                    const material = suitOutlines?.BODY_MATERIALS.find((region) => region.view === bodyView && region.id === item.id);
                    const generated = suitOutlines?.BODY_REGION_OUTLINES[bodyView]?.[item.id];
                    const path = material
                      ? capeVisible ? material.capePath : material.path
                      : (import.meta.env.DEV ? customOutlines[bodyOutlineKey]?.[item.id] : undefined) ??
                      (generated ? capeVisible ? generated.cape : generated.armor : undefined) ??
                      (generated ? undefined : suitOutlines?.BODY_VIEW_OUTLINES[bodyView]?.[item.id]) ??
                      (import.meta.env.DEV && editorOpen
                        ? item.id === "contact-lens"
                          ? "M45.8 13.1 L48.5 13.1 L50 13.6 L51.8 13.1 L54.7 12.9 L54.4 14.4 L52 14.9 L50.2 14.6 L48.4 15.1 L46.5 14.7 Z"
                          : item.id === "surveillance-earpiece"
                          ? "M56.1 13.8 L57.5 13.4 L57.2 16.3 L56.1 18 L55.5 16.6 Z"
                          : item.id === "cowl"
                          ? "M45.4 3.3 L46.7 7 L51 6.4 L54.8 6.9 L56.7 2.8 L57.6 13 L55.9 17.7 L54.2 21.3 L52 22.7 L47.2 22.5 L45.6 20.4 L45.1 16.8 L43.7 11.9 Z"
                          : undefined
                        : undefined);
                    const visible =
                      item.id === "light-flare" || item.id === "sticky-bomb-gun"
                        ? !capeVisible
                        : item.id === "cape"
                          ? capeVisible
                          : true;
                    const headDetail = HEAD_DETAILS.includes(item.id);
                    const region = Boolean(material || generated);
                    // Only the current layer is selectable; a head close-up keeps the cowl and its instruments together.
                    const inLayer = editorOpen || (SUIT_LAYERS[suitLayer].parts as readonly string[]).includes(item.id)
                      || (headFocused && (item.id === "cowl" || headDetail));
                    if (!path || !visible || !inLayer || (headDetail && !headFocused && !editorOpen && SUIT_LAYERS[suitLayer].id !== "kit")) return [];
                    if (!editorOpen && focusPoint && focusedId !== item.id && !(headFocused && (item.id === "cowl" || headDetail)) && !(region && BODY_REGION_IDS.has(focusedId ?? "")) && TOOL_PARENT[item.id] !== focusedId) return [];
                    return [{ item, path, material: Boolean(material), region }];
                    });
                    const activate = (id: string) => {
                      if (import.meta.env.DEV && editorOpen) handleSelectBodyEquipment(id);
                      else select(id, true);
                    };
                    return <>
                      {/* Mask for the lit copy of the figure. Outlines use stage percentages; the sheet image is
                          240% of the stage wide and starts at (250 - centerX) / 5, so map them into its box.
                          A mask, not a clipPath: Chrome merges evenodd clip children into one shape, so where a
                          region's hole meets the part that fills it (chest armour and bat emblem) the overlap
                          cancelled out and part of the emblem stayed dimmed. Painting each region keeps a plain union. */}
                      {!editorOpen ? (
                        <defs>
                          <mask
                            id="gear-layer-mask"
                            maskUnits="objectBoundingBox"
                            maskContentUnits="objectBoundingBox"
                            x="0"
                            y="0"
                            width="1"
                            height="1"
                          >
                            {outlines.map(({ item, path, region }) => (
                              <path
                                key={item.id}
                                d={path}
                                fill="#fff"
                                fillRule={region ? "evenodd" : undefined}
                                transform={`scale(${1 / 240} 0.01) translate(${-(250 - bodyAngle.centerX) / 5} 0)`}
                              />
                            ))}
                          </mask>
                        </defs>
                      ) : null}
                      {/* Small tools keep a wider pointer target, but it sits beneath every body region,
                          so it only catches presses on the background around the tool. */}
                      {outlines.filter((outline) => !outline.region && !NO_HALO.has(outline.item.id)).map(({ item, path }) => (
                        <path
                          key={`halo-${item.id}`}
                          className="gear-outline-halo"
                          d={path}
                          aria-hidden="true"
                          data-equipment-halo={item.id}
                          onMouseEnter={() => setHoveredEquipmentId(item.id)}
                          onMouseLeave={() => setHoveredEquipmentId((cur) => (cur === item.id ? null : cur))}
                          onPointerDown={(event) => {
                            if (focusPoint || (import.meta.env.DEV && editorOpen)) event.stopPropagation();
                          }}
                          onClick={() => activate(item.id)}
                        />
                      ))}
                      {outlines.map(({ item, path, material, region }) => (
                      <g
                        key={item.id}
                        className="gear-outline"
                        data-material-region={material}
                        data-selected={selectedId === item.id || (editorOpen && editingEquipmentId === item.id)}
                        data-hovered={hoveredEquipmentId === item.id}
                        onMouseEnter={() => setHoveredEquipmentId(item.id)}
                        onMouseLeave={() => setHoveredEquipmentId((cur) => (cur === item.id ? null : cur))}
                      >
                        <path
                          className="gear-outline-hit"
                          data-material-hit={region}
                          fillRule={region ? "evenodd" : undefined}
                          d={path}
                          role="button"
                          tabIndex={0}
                          aria-label={text(item.name)}
                          aria-pressed={selectedId === item.id || (editorOpen && editingEquipmentId === item.id)}
                          data-equipment={item.id}
                          onPointerDown={(event) => {
                            if (focusPoint || (import.meta.env.DEV && editorOpen)) event.stopPropagation();
                          }}
                          onClick={() => activate(item.id)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              event.stopPropagation();
                              activate(item.id);
                            }
                          }}
                        >
                          <title>{text(item.name)}</title>
                        </path>
                        <path
                          className="gear-outline-visible"
                          fillRule={region ? "evenodd" : undefined}
                          d={path}
                          vectorEffect="non-scaling-stroke"
                        />
                        <path
                          className="gear-outline-trace"
                          d={path}
                          pathLength={100}
                          vectorEffect="non-scaling-stroke"
                        />
                        {focusedId === item.id ? (
                          <path
                            key={`${bodyView}-${item.id}`}
                            className="gear-outline-scan"
                            d={path}
                            pathLength={100}
                            vectorEffect="non-scaling-stroke"
                          />
                        ) : null}
                      </g>
                      ))}
                    </>;
                  })()}
                  {canCalibrate && editorOpen && localEditor && editingEquipmentId ? (() => {
                    const activeBodyEditingPath =
                      customOutlines[bodyOutlineKey]?.[editingEquipmentId] ??
                      bodyDefaultOutlines[editingEquipmentId] ??
                      (editingEquipmentId === "contact-lens"
                        ? "M45.8 13.1 L48.5 13.1 L50 13.6 L51.8 13.1 L54.7 12.9 L54.4 14.4 L52 14.9 L50.2 14.6 L48.4 15.1 L46.5 14.7 Z"
                        : editingEquipmentId === "surveillance-earpiece"
                        ? "M56.1 13.8 L57.5 13.4 L57.2 16.3 L56.1 18 L55.5 16.6 Z"
                        : editingEquipmentId === "cowl"
                        ? "M45.4 3.3 L46.7 7 L51 6.4 L54.8 6.9 L56.7 2.8 L57.6 13 L55.9 17.7 L54.2 21.3 L52 22.7 L47.2 22.5 L45.6 20.4 L45.1 16.8 L43.7 11.9 Z"
                        : "");
                    return (
                      <localEditor.InteractiveOutlineHandles
                        pathString={activeBodyEditingPath}
                        onPointChange={(index, newPt) => {
                          handleUpdateOutline(editingEquipmentId, localEditor.updatePathPoint(activeBodyEditingPath, index, newPt));
                        }}
                        onAddPoint={(insertIndex, newPt) => {
                          handleUpdateOutline(editingEquipmentId, localEditor.addPathPoint(activeBodyEditingPath, insertIndex, newPt));
                        }}
                        onDeletePoint={(deleteIndex) => {
                          handleUpdateOutline(editingEquipmentId, localEditor.deletePathPoint(activeBodyEditingPath, deleteIndex));
                        }}
                      />
                    );
                  })() : null}
                </svg>
              </div>
            </div>

            {/* The orbit ring at the figure's feet replaces the angle buttons and the former rotation hint (10-18). */}
            <GearOrbitRing layer="front" {...suitOrbit} />

            {canCalibrate && !editorOpen && !focusPoint ? (
              <button
                type="button"
                className="gear-editor-toggle-btn"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => void toggleEditor(true)}
                title="按快捷键 Alt+E 快速开关"
              >
                ⚡ 校准轮廓
              </button>
            ) : null}

            {focusPoint ? (
              <button
                type="button"
                className="gear-focus-reset"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={resetBodyFocus}
                aria-label={locale === "zh" ? "返回全景" : "Return to full view"}
              >
                <Minimize2 size={14} aria-hidden="true" />
                <span>{locale === "zh" ? "返回全景" : "Full view"}</span>
              </button>
            ) : null}
          </div>
          <figcaption>
            {focusPoint ? (
              <div key={focusedId ?? selected.id} className="gear-focus-card" role="region" aria-label={locale === "zh" ? "当前装备" : "Selected equipment"}>
                <strong aria-live="polite">{text(selectedRegion?.name ?? selected.name)}</strong>
                {selectedRegion ? <p>{text(selected.summary)}</p> : null}
                <button ref={archiveButton} type="button" aria-haspopup="dialog" onClick={() => setDossierOpen(true)}>
                  {locale === "zh" ? "查看档案" : "View dossier"}
                  <Expand size={13} aria-hidden="true" />
                </button>
              </div>
            ) : null}
            <div
              className="gear-suit-layers"
              role="radiogroup"
              aria-label={locale === "zh" ? "穿戴层次" : "Suit layers"}
              inert={Boolean(focusPoint)}
              aria-hidden={Boolean(focusPoint)}
            >
              {SUIT_LAYERS.map((layer, index) => (
                <button
                  key={layer.id}
                  type="button"
                  role="radio"
                  aria-checked={suitLayer === index}
                  data-suit-layer={layer.id}
                  data-past={index < suitLayer}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => setSuitLayer(index)}
                >
                  <span className="gear-suit-layer-dot" aria-hidden="true" />
                  <b>0{index + 1}</b>
                  {locale === "zh" ? layer.zh : layer.en}
                </button>
              ))}
            </div>
            <span className="sr-only" aria-live="polite">
              {locale === "zh" ? BODY_TURNTABLE_VIEWS[bodyView].zh : BODY_TURNTABLE_VIEWS[bodyView].en}
            </span>
          </figcaption>
        </figure>
        <GearStageFooter hint={<><Crosshair size={13} aria-hidden="true" />
          {locale === "zh" ? "左右拖动切换视角 · 点击轮廓探索装备" : "Drag to rotate · Select an outline to explore"}</>}>
        <nav className="gear-index" aria-label={text(GEAR_COPY.loadout)} data-open={indexOpen}>
          <button
            type="button"
            className="gear-index-toggle"
            aria-expanded={indexOpen}
            aria-controls="body-equipment-index"
            onClick={() => setIndexOpen(!indexOpen)}
          >
            {locale === "zh" ? "装备目录" : "Equipment index"}
          </button>
          <div id="body-equipment-index" hidden={!indexOpen}>
            <p className="gear-eyebrow">01 / LOADOUT</p>
            <button
              className="gear-overview"
              type="button"
              aria-pressed={selectedId === "suit"}
              aria-haspopup="dialog"
              onClick={() => select("suit")}
            >
              {text(GEAR_COPY.overview)}
            </button>
            <div className="gear-index-items">
              {LOADOUT.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selectedId === item.id}
                  aria-haspopup={canFocusBody(item.id) ? undefined : "dialog"}
                  onMouseEnter={() => setHoveredEquipmentId(item.id)}
                  onMouseLeave={() => setHoveredEquipmentId((cur) => (cur === item.id ? null : cur))}
                  onClick={() => select(item.id)}
                >
                  <span className="gear-number">{String(index + 1).padStart(2, "0")}</span>
                  <span>
                    <strong>{text(item.name)}</strong>
                    <small>{text(item.category)}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </nav>
          <button className="gear-person-compare" type="button" aria-haspopup="dialog" onClick={() => setComparison(PERSON_FORMS)}>
            {locale === "zh" ? "图片对照" : "Compare images"}
          </button>
        </GearStageFooter>

        </div> : null}

        {canCalibrate && editorOpen && localEditor ? (
          <localEditor.GearOutlineEditor
            mode={caveArea === "overview" ? "cave" : "body"}
            onSwitchMode={(targetMode) => {
              if (targetMode === "cave") {
                enterCaveArea("overview");
              } else {
                enterCaveArea("body");
                setPersonForm("suit");
              }
            }}
            bodyView={bodyView}
            isHeadZoomed={headFocused}
            onToggleHeadZoom={toggleHeadZoom}
            availableItems={
              caveArea === "overview"
                ? CAVE_AREAS.map((a) => ({ id: a.id, name: `${a.zh} (${a.en})` }))
                : BODY_CALIBRATE_ITEMS.map((item) => ({
                    id: item.id,
                    name: `${item.name} (${bodyDefaultOutlines[item.id] ? "本视角已有" : "新建"})`,
                  }))
            }
            currentOutlines={
              caveArea === "overview"
                ? customCaveOutlines
                : (customOutlines[bodyOutlineKey] ?? {})
            }
            defaultOutlines={
              caveArea === "overview"
                ? DEFAULT_CAVE_OUTLINES
                : bodyDefaultOutlines
            }
            onUpdateOutline={(id, path) => {
              if (caveArea === "overview") {
                handleUpdateCaveOutline(id, path);
              } else {
                handleUpdateOutline(id, path);
              }
            }}
            selectedEquipmentId={caveArea === "overview" ? editingCaveAreaId : editingEquipmentId}
            onSelectEquipment={(id) => {
              if (caveArea === "overview") {
                setEditingCaveAreaId(id);
              } else {
                handleSelectBodyEquipment(id);
              }
            }}
            onClose={() => setEditorOpen(false)}
          />
        ) : null}
      </section>
      <section id="related" className="gear-related">
        <div className="gear-section-heading">
          <p className="gear-eyebrow">02 / RELATED</p>
          <h2>{text(GEAR_COPY.related)}</h2>
          <p>{text(GEAR_COPY.relatedIntro)}</p>
        </div>
        <div className="gear-related-grid">
          {RELATED_RECORDS.map((item) => item.id === "corvette"
            ? <GearRelatedCorvette key={item.id} item={item} onRecord={openCaveRecord} />
            : <GearRelatedSignal key={item.id} item={item} onRecord={openCaveRecord} />)}
        </div>
        <div className="gear-footer-links">
          <Link to="/gallery">{locale === "zh" ? "电影剧照" : "Film gallery"}</Link>
          <Link to="/recap">{locale === "zh" ? "回顾第一部" : "Revisit The Batman"}</Link>
        </div>
      </section>
      {formPicker ? <GearFormPicker group={formPicker}
        options={formPicker === "body" ? PERSON_FORMS : CAVE_MOTORCYCLES}
        onSelect={chooseForm} onClose={closeFormPicker} /> : null}
      <Suspense fallback={<p role="status">{locale === "zh" ? "正在加载档案…" : "Loading the record…"}</p>}>
      {journalEntry ? <EquipmentDialog title={locale === "zh" ? "布鲁斯·韦恩夜巡日记《哥谭项目》" : "Bruce Wayne's Journal: The Gotham Project"}
        category={locale === "zh" ? "夜巡记录 · 中英对照" : "Patrol journal · Chinese & English"} fileNo="THE GOTHAM PROJECT" paper={paperAging("gotham-journal")} imageOpen={false}
        returnLabel={locale === "zh" ? "返回工作台" : "Return to workbench"}
        onClose={() => { setJournalEntry(null); window.history.replaceState(null, "", "#workbench"); }}
        onReturnFocus={() => { document.querySelector<SVGElement>('[data-workbench-pick="gotham-journal"]')?.focus({ preventScroll: true }); }}>
        <GothamJournal entryId={journalEntry} onEntry={(id) => { setJournalEntry(id); window.history.replaceState(null, "", `#${id}`); }} />
      </EquipmentDialog> : null}
      </Suspense>
      {dossierOpen ? (
        <EquipmentDialog
          key={selected.id}
          title={text(selected.name)}
          category={text(selected.category)}
          onClose={() => {
            setDossierOpen(false);
            if (batmobileOpen) window.history.replaceState(null, "", "#batmobile-look");
            else if (motorcycleCompare) window.history.replaceState(null, "", "#motorcycle-bay");
            else if (displayedForm?.id === "batcycle") window.history.replaceState(null, "", "#batcycle-look");
            else if (displayedForm?.id === "drifter") window.history.replaceState(null, "", "#drifter-bike-look");
            else if (displayedForm?.id === "drifter-kit") window.history.replaceState(null, "", "#drifter-look");
            else if (caveArea === "workshop") window.history.replaceState(null, "", "#workbench");
          }}
          imageOpen={Boolean(viewer || comparison)}
          onReturnFocus={() => {
            if (caveArea !== "body" || !focusPoint) {
              if (dossierTrigger.current?.isConnected && dossierTrigger.current.getClientRects().length) {
                dossierTrigger.current.focus({ preventScroll: true });
              } else if (displayedForm) {
                document.querySelector<HTMLElement>(".gear-form-view, .gear-batcycle")?.focus({ preventScroll: true });
              } else if (motorcycleCompare) {
                document.querySelector<HTMLElement>(".gear-moto-compare")?.focus({ preventScroll: true });
              } else if (caveArea === "body") {
                bodyStage.current?.focus({ preventScroll: true });
              } else {
                document.querySelector<HTMLElement>(caveArea === "workshop" ? ".gear-workbench" : ".gear-cave-viewport")?.focus({ preventScroll: true });
              }
              return;
            }
            if (archiveButton.current) {
              archiveButton.current.focus({ preventScroll: true });
              return;
            }
            const target = bodyStage.current?.querySelector<SVGElement>(
              '.gear-outline-hit[aria-pressed="true"]',
            );
            if (target) target.focus({ preventScroll: true });
            else bodyStage.current?.focus({ preventScroll: true });
          }}
          fileNo={RECORD_NUMBERS.get(selected.id) ?? "SV-EQ"}
          paper={paperAging(selected.id)}
          returnLabel={batmobileOpen ? (locale === "zh" ? "返回蝙蝠车" : "Return to Batmobile") : motorcycleCompare ? MOTORCYCLE_COMPARE_COPY.back[locale] : displayedForm?.id === "batcycle" ? (locale === "zh" ? "返回蝙蝠机车" : "Return to Batcycle") : displayedForm?.id === "drifter" ? (locale === "zh" ? "返回流浪者摩托" : "Return to Drifter motorcycle") : caveArea === "workshop" ? (locale === "zh" ? "返回工作台" : "Return to workbench") : locale === "zh" ? (caveArea === "body" ? "返回人物" : "返回蝙蝠洞") : (caveArea === "body" ? "Return to Batman" : "Return to Batcave")}
        >
          <EquipmentRecord
            key={selected.id}
            item={selected}
            onCompare={selected.plates.length > 1 ? () => setComparison([selected]) : undefined}
            recordId={`dossier-${selected.id}`}
            onOpen={(plates, index) => setViewer({ plates, index })}
          />
          {viewer ? (
            <GearViewer
              plates={viewer.plates}
              index={viewer.index}
              onClose={() => setViewer(null)}
              onIndex={(index) => setViewer({ ...viewer, index })}
            />
          ) : null}
        </EquipmentDialog>
      ) : null}
      <Suspense fallback={null}>
      {comparison ? <GearComparison records={comparison} onClose={() => setComparison(null)} /> : null}
      </Suspense>
      {viewer && !dossierOpen ? (
        <GearViewer
          plates={viewer.plates}
          index={viewer.index}
          onClose={() => setViewer(null)}
          onIndex={(index) => setViewer({ ...viewer, index })}
        />
      ) : null}
    </main>
  );
}

function EquipmentDialog({
  title,
  category,
  fileNo,
  paper,
  children,
  onClose,
  onReturnFocus,
  imageOpen,
  returnLabel,
}: {
  title: string;
  category: string;
  fileNo: string;
  paper: React.CSSProperties;
  children: React.ReactNode;
  onClose: () => void;
  onReturnFocus: () => void;
  imageOpen: boolean;
  returnLabel: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const closeRequested = useRef(false);
  const closeTimer = useRef<number | null>(null);
  const [origin] = useState(() => {
    const bounds = document.activeElement?.getBoundingClientRect();
    return {
      "--gear-file-x": `${bounds ? Math.max(-160, Math.min(160, bounds.x + bounds.width / 2 - window.innerWidth / 2)) : 0}px`,
      "--gear-file-y": `${bounds ? Math.max(40, Math.min(160, bounds.y + bounds.height / 2 - 24)) : 80}px`,
    } as React.CSSProperties;
  });
  function finishClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
    onClose();
  }
  function requestClose() {
    if (closeRequested.current) return;
    closeRequested.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(finishClose, 300);
  }
  const onReturnFocusRef = useRef(onReturnFocus);
  useEffect(() => {
    onReturnFocusRef.current = onReturnFocus;
  });
  useEffect(() => {
    const overflow = document.body.style.overflow;
    const background: { element: HTMLElement; inert: boolean }[] = [];
    let ancestor: HTMLElement | null = root.current;
    while (ancestor && ancestor !== document.body) {
      for (const sibling of ancestor.parentElement?.children ?? []) {
        if (sibling instanceof HTMLElement && sibling !== ancestor) {
          background.push({ element: sibling, inert: sibling.inert });
        }
      }
      ancestor = ancestor.parentElement;
    }
    background.forEach(({ element }) => {
      element.inert = true;
    });
    document.body.style.overflow = "hidden";
    root.current
      ?.querySelector<HTMLButtonElement>(".gear-dossier-close")
      ?.focus({ preventScroll: true });
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
      background.forEach(({ element, inert }) => {
        element.inert = inert;
      });
      document.body.style.overflow = overflow;
      onReturnFocusRef.current();
    };
  }, []);
  return (
    <div
      ref={root}
      data-closing={closing}
      onClickCapture={(event) => {
        if (closing) { event.preventDefault(); event.stopPropagation(); }
      }}
      style={origin}
      inert={imageOpen}
      aria-hidden={imageOpen || undefined}
      onKeyDown={(event) => {
        if (imageOpen) return;
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          requestClose();
        }
        if (event.key === "Tab") {
          const buttons = Array.from(
            root.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [],
          ).filter((button) => button.getClientRects().length);
          const first = buttons[0],
            last = buttons.at(-1);
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          }
          if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }
      }}
    >
      <div className="gear-dossier-overlay" onClick={requestClose} aria-hidden="true" />
      <div
        className="gear-dossier"
        style={paper}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget && event.animationName === "gearDossierFold" && closing) finishClose();
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gear-dossier-title"
        aria-describedby="gear-dossier-description"
      >
        <div className="gear-dossier-cover" aria-hidden="true" />
        <div className="gear-dossier-tab" aria-hidden="true">{fileNo}</div>
        <header className="gear-dossier-bar">
          <div>
            <h2 id="gear-dossier-title">{title}</h2>
            <p id="gear-dossier-description">{category}</p>
          </div>
          <button
            type="button"
            className="gear-dossier-close"
            onClick={requestClose}
            aria-label={returnLabel}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}

function EquipmentRecord({
  item,
  recordId = item.id,
  onOpen,
  onCompare,
}: {
  item: ArchiveGear;
  recordId?: string;
  onCompare?: () => void;
  onOpen: (plates: GearPlate[], index: number) => void;
}) {
  const { locale } = useI18n();
  const text = (value: Bilingual) => value[locale];
  const stamp = provenanceStamp(item);
  const extras = paperExtras(item.id, item.plates.length);
  const pageHolder = useRef<HTMLDivElement>(null);
  // Keep the record page in view beside a long column of attachments. A page taller than the
  // dossier scrolls through first, then holds with its bottom edge in view.
  useEffect(() => {
    const holder = pageHolder.current;
    const dossier = holder?.closest<HTMLElement>(".gear-dossier");
    if (!holder || !dossier) return;
    const place = () => {
      const bar = dossier.querySelector<HTMLElement>(".gear-dossier-bar")?.offsetHeight ?? 0;
      const top = Math.min(bar + 16, dossier.clientHeight - holder.offsetHeight - 24);
      holder.style.setProperty("--record-sticky-top", `${Math.round(top)}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(holder);
    observer.observe(dossier);
    return () => observer.disconnect();
  }, []);
  const sections = [
    { key: "film", label: item.usageLabel ?? GEAR_COPY.film, paragraphs: item.filmDetails ?? [item.film] },
    { key: "design", label: GEAR_COPY.design, paragraphs: item.designDetails ?? [item.design] },
  ];
  const zh = locale === "zh";
  // An open case file: typed record on the left page, every plate pinned as an attachment on the right.
  return (
    <article id={recordId} className="gear-record gear-record-sheet">
      <div ref={pageHolder} className="gear-record-page-holder">
      {extras.clip === "page" ? <PaperClip style={extras.clipStyle} /> : null}
      <div className="gear-record-page" style={extras.tear ? { clipPath: extras.tear } : undefined}>
        <dl className="gear-record-fields">
          {zh ? <><dt>英文</dt><dd>{item.name.en}</dd></> : null}
          {item.mounting ? <><dt>{zh ? "挂载／收纳" : "Carry position"}</dt><dd>{text(item.mounting)}</dd></> : null}
          <dt>{zh ? "附件" : "Plates"}</dt><dd>{zh ? `${item.plates.length} 件` : item.plates.length}</dd>
          {item.sources?.length ? <><dt>{zh ? "来源" : "Sources"}</dt><dd>{zh ? `${item.sources.length} 份` : item.sources.length}</dd></> : null}
        </dl>
        {stamp ? <span className="gear-record-stamp" aria-hidden="true">{text(stamp)}</span> : null}
        <p className="gear-summary">{text(item.summary)}</p>
        {item.brandReferences?.length ? <div className="gear-brand-references" aria-label={zh ? "品牌与款式" : "Brand and model"}>
          <p>{zh ? "品牌与款式" : "Brand and model"}</p>
          {item.brandReferences.map((reference) => <div key={reference.name}>
            <a href={reference.source.sourceUrl} target="_blank" rel="noopener noreferrer">{reference.name}</a>
            <span>{text(reference.status)}</span>
            <p>{text(reference.detail)}</p>
          </div>)}
        </div> : null}
        {sections.map((section, index) => (
          <section key={section.key} className="gear-record-section" aria-labelledby={`${recordId}-${section.key}`}>
            <h3 id={`${recordId}-${section.key}`}><span>{String(index + 1).padStart(2, "0")}</span>{text(section.label)}</h3>
            <div className="gear-record-prose">
              {section.paragraphs.map((paragraph, paragraphIndex) => (
                <p key={`${item.id}-${section.key}-${paragraphIndex}`}>{text(paragraph)}</p>
              ))}
            </div>
          </section>
        ))}
        {item.related?.length ? (
          <ul className="gear-record-related" aria-label={zh ? "交叉引用" : "Cross references"}>
            {item.related.map((link) => <li key={link.href}><a href={`${import.meta.env.BASE_URL}${link.href.slice(1)}`}>→ {text(link.label)}</a></li>)}
          </ul>
        ) : null}
        {item.sources?.length ? (
          <div className="gear-record-sources" aria-label={zh ? "来源" : "Sources"}>
            <span>{zh ? "参考来源" : "Sources"}</span>
            {item.sources.map((source) => (
              <a key={source.sourceUrl} href={source.sourceUrl} target="_blank" rel="noopener noreferrer">
                {source.source}
              </a>
            ))}
          </div>
        ) : null}
      </div>
      </div>
      <section className="gear-record-attachments" aria-labelledby={`${recordId}-attachments`}>
        <div className="gear-record-attachments-head">
          <h3 id={`${recordId}-attachments`}>{zh ? `附件 · ${item.plates.length} 件` : `Attachments · ${item.plates.length}`}</h3>
          {onCompare ? <button type="button" className="gear-person-compare" aria-haspopup="dialog" onClick={onCompare}>{zh ? "图片对照" : "Compare images"}</button> : null}
        </div>
        {item.plates.map((plate, index) => (
          <figure key={plate.src} className="gear-attachment" style={plateAging(item.id, index)}>
            {extras.clip === index ? <PaperClip style={extras.clipStyle} /> : null}
            <AnnotatedPlate plate={plate} onOpen={() => onOpen(item.plates, index)} />
            <figcaption className="gear-plate-caption">
              <span className="gear-attachment-label">{zh ? "附件" : "Plate"} {String.fromCharCode(65 + index)} · {text(plate.stage)}</span>
              <span>{text(plate.caption)}</span>
              <span className="gear-attachment-credit">
                {plate.provenance.sourceUrl ? (
                  <a href={plate.provenance.sourceUrl} target="_blank" rel="noopener noreferrer">
                    {zh ? "图源" : "Image source"} · {plate.credit}
                  </a>
                ) : plate.credit}
              </span>
            </figcaption>
          </figure>
        ))}
      </section>
    </article>
  );
}

// Each record's paper ages differently but stays the same every time it is opened.
function paperAging(id: string): React.CSSProperties {
  const r = seededRandom(id);
  const between = (min: number, max: number, digits = 1) => (min + r() * (max - min)).toFixed(digits);
  const pct = (min = 4, max = 96) => `${between(min, max)}%`;
  const corner = ["4% 4%", "96% 4%", "4% 96%", "96% 96%"][Math.floor(r() * 4)];
  const ring = r() < 0.6;
  const water = r() < 0.45;
  return {
    "--age-manila": `hsl(${between(36, 42)} ${between(36, 46)}% ${between(58, 66)}%)`,
    "--age-sheet": `hsl(${between(38, 46)} ${between(38, 52)}% ${between(83, 89)}%)`,
    "--age-mottle-x": `${between(-600, 0, 0)}px`,
    "--age-mottle-y": `${between(-600, 0, 0)}px`,
    "--age-mottle2-x": `${between(-600, 0, 0)}px`,
    "--age-mottle2-y": `${between(-600, 0, 0)}px`,
    "--age-mottle-s": `${between(700, 1100, 0)}px`,
    "--age-blot1-x": pct(0, 30), "--age-blot1-y": pct(60, 100),
    "--age-blot1-w": `${between(180, 320, 0)}px`, "--age-blot1-h": `${between(120, 220, 0)}px`, "--age-blot1-a": between(0.12, 0.3, 2),
    "--age-blot2-x": pct(35, 100), "--age-blot2-y": pct(0, 100),
    "--age-blot2-w": `${between(220, 420, 0)}px`, "--age-blot2-h": `${between(90, 200, 0)}px`, "--age-blot2-a": between(0.08, 0.22, 2),
    "--age-fox1": `${pct()} ${pct()}`, "--age-fox2": `${pct()} ${pct()}`, "--age-fox3": `${pct()} ${pct()}`,
    "--age-fox4": `${pct()} ${pct()}`, "--age-fox5": `${pct()} ${pct()}`,
    "--age-ring-x": pct(10, 92), "--age-ring-y": pct(55, 98),
    "--age-ring-r": `${between(32, 50, 0)}px`, "--age-ring-a": ring ? between(0.14, 0.26, 2) : "0",
    "--age-water-x": pct(15, 85), "--age-water-y": pct(20, 80),
    "--age-water-w": `${between(140, 260, 0)}px`, "--age-water-h": `${between(90, 170, 0)}px`, "--age-water-a": water ? between(0.14, 0.24, 2) : "0",
    "--age-corner": corner,
    "--age-fold-angle": `${between(172, 188)}deg`, "--age-fold-at": pct(22, 70),
    "--age-page-tilt": `${between(-0.6, 0.6, 2)}deg`,
    "--age-stamp-tilt": `${between(-13, 7)}deg`,
  } as React.CSSProperties;
}
// Paper clip and torn corner, drawn from their own seed so the stains above stay as they are.
function paperExtras(id: string, plates: number) {
  const r = seededRandom(`${id}:extras`);
  const clipRoll = r();
  // Most records carry a clip: on the record sheet, or holding one of the pinned prints.
  const clip: "page" | number | null = clipRoll < 0.45 ? "page" : clipRoll < 0.8 ? Math.floor(r() * plates) : null;
  const clipStyle = {
    "--clip-x": `${(14 + r() * 40).toFixed(1)}%`,
    "--clip-tilt": `${(-12 + r() * 18).toFixed(1)}deg`,
  } as React.CSSProperties;
  // A torn corner on the record sheet, away from the stamp in the top-right.
  let tear: string | null = null;
  if (r() < 0.65) {
    const corner = ["bottom-right", "bottom-left", "top-left"][Math.floor(r() * 3)];
    const w = 52 + r() * 48, h = 40 + r() * 42, steps = 11;
    const edge: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, jitter = i === 0 || i === steps ? 0 : (r() - 0.5) * 12;
      // Walk the tear line from the vertical edge to the horizontal one, offset across the diagonal.
      const dx = w * t + jitter * 0.7, dy = h * (1 - t) + jitter * 0.7;
      edge.push(corner === "bottom-right" ? `calc(100% - ${dx.toFixed(1)}px) calc(100% - ${dy.toFixed(1)}px)`
        : corner === "bottom-left" ? `${dx.toFixed(1)}px calc(100% - ${dy.toFixed(1)}px)`
        : `${dx.toFixed(1)}px ${dy.toFixed(1)}px`);
    }
    const ring = corner === "bottom-right" ? ["0 0", "100% 0", ...edge, "0 100%"]
      : corner === "bottom-left" ? ["0 0", "100% 0", "100% 100%", ...edge.reverse()]
      : [...edge, "100% 0", "100% 100%", "0 100%"];
    tear = `polygon(${ring.join(", ")})`;
  }
  return { clip, clipStyle, tear };
}

function PaperClip({ style }: { style: React.CSSProperties }) {
  return (
    <svg className="gear-paper-clip" style={style} viewBox="0 0 24 70" aria-hidden="true" focusable="false">
      <path d="M8 22V58a7 7 0 0 0 14 0V12a10 10 0 0 0-20 0v46" fill="none" stroke="#4d5257" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M8 22V58a7 7 0 0 0 14 0V12a10 10 0 0 0-20 0v46" fill="none" stroke="#e8ebee" strokeWidth="1" strokeLinecap="round" transform="translate(-0.7 -0.7)" />
    </svg>
  );
}

function plateAging(id: string, index: number): React.CSSProperties {
  const r = seededRandom(`${id}#${index}`);
  const tilt = (0.5 + r() * 1.3) * (r() < 0.5 ? -1 : 1);
  return {
    "--plate-tilt": `${tilt.toFixed(2)}deg`,
    "--tape-x": `${(30 + r() * 40).toFixed(1)}%`,
    "--tape-tilt": `${(-6 + r() * 12).toFixed(1)}deg`,
  } as React.CSSProperties;
}

// The dossier stamp names the kinds of text sources the record draws on: a provenance label,
// never a verdict. Mixed records list each kind once, in source order.
function provenanceStamp(item: ArchiveGear): Bilingual | null {
  const kinds: Bilingual[] = [];
  for (const source of item.sources ?? []) {
    const kind = /Art of The Batman/i.test(source.source) ? { zh: "设定集", en: "Art book" }
      : source.sourceTier === "official" ? { zh: "官方", en: "Official" }
      : source.sourceTier === "press" ? { zh: "媒体", en: "Press" }
      : null;
    if (kind && !kinds.some((known) => known.zh === kind.zh)) kinds.push(kind);
  }
  if (!kinds.length) return null;
  return { zh: kinds.map((kind) => kind.zh).join("·"), en: kinds.map((kind) => kind.en).join(" · ") };
}

function AnnotatedPlate({ plate, onOpen }: { plate: GearPlate; onOpen: () => void }) {
  const { locale } = useI18n();
  const paper = useRef<HTMLButtonElement>(null);
  const reading = useRef<HTMLDialogElement>(null);
  const [readingClosing, setReadingClosing] = useState(false);
  const [readingOrigin, setReadingOrigin] = useState<React.CSSProperties>({});
  const readingCloseTimer = useRef<number | null>(null);
  const readingCloseRequested = useRef(false);
  useEffect(() => () => {
    if (readingCloseTimer.current) clearTimeout(readingCloseTimer.current);
  }, []);
  function openNote() {
    const bounds = paper.current?.getBoundingClientRect();
    setReadingOrigin({
      "--gear-note-x": `${bounds ? Math.max(-120, Math.min(120, bounds.x + bounds.width / 2 - window.innerWidth / 2)) : 0}px`,
      "--gear-note-y": `${bounds ? Math.max(-120, Math.min(120, bounds.y + bounds.height / 2 - window.innerHeight / 2)) : 0}px`,
    } as React.CSSProperties);
    reading.current?.showModal();
  }
  function closeNote() {
    if (readingCloseRequested.current) return;
    readingCloseRequested.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reading.current?.close();
      return;
    }
    setReadingClosing(true);
    readingCloseTimer.current = window.setTimeout(() => reading.current?.close(), 260);
  }
  const note = plate.annotation;
  return (
    <div className="gear-sheet">
      <div className="gear-sheet-page">
        <img src={plate.preview ?? plate.src} alt={plate.title[locale]} loading="lazy" decoding="async" />
        {note ? (
          <div
            className="gear-sheet-cover"
            aria-hidden="true"
            style={{
              left: `${note.x}%`,
              top: `${note.y}%`,
              width: `${note.width}%`,
              height: `${note.height}%`,
            }}
          />
        ) : null}
        {note ? (
          <button
            ref={paper}
            type="button"
            className="gear-sheet-note"
            aria-label={locale === "zh" ? "放大说明纸条" : "Enlarge annotation"}
            aria-haspopup="dialog"
            onClick={openNote}
            style={{
              left: `${note.x}%`,
              top: `${note.y}%`,
              width: `${note.width}%`,
              height: `${note.height}%`,
              "--note-height": `${note.height}%`,
            } as React.CSSProperties}
          >
            <span>{note.text[locale]}</span>
            <Expand className="gear-sheet-note-hint" size={12} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {note ? (
        <dialog
          ref={reading}
          className="gear-sheet-reading"
          data-closing={readingClosing}
          style={readingOrigin}
          onCancel={(event) => { event.preventDefault(); event.stopPropagation(); closeNote(); }}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget && event.animationName === "gearNoteReturn") reading.current?.close();
          }}
          aria-label={locale === "zh" ? "装备说明" : "Equipment annotation"}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === "Tab") {
              event.preventDefault();
              reading.current?.querySelector<HTMLButtonElement>("button")?.focus();
            }
          }}
          onClose={() => {
            if (readingCloseTimer.current) clearTimeout(readingCloseTimer.current);
            readingCloseTimer.current = null;
            readingCloseRequested.current = false;
            setReadingClosing(false);
            paper.current?.focus({ preventScroll: true });
          }}
          onClick={(event) => {
            if (event.target !== event.currentTarget) return;
            const bounds = event.currentTarget.getBoundingClientRect();
            if (
              event.clientX < bounds.left || event.clientX > bounds.right ||
              event.clientY < bounds.top || event.clientY > bounds.bottom
            ) closeNote();
          }}
        >
          <header>
            <h3>{locale === "zh" ? "装备说明" : "Equipment annotation"}</h3>
            <button
              type="button"
              aria-label={locale === "zh" ? "收起说明纸条" : "Close annotation"}
              onClick={closeNote}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          <p>{note.text[locale]}</p>
        </dialog>
      ) : null}
      <button type="button" className="gear-sheet-enlarge" onClick={onOpen} aria-label={`${locale === "zh" ? "查看原图" : "View original"} · ${plate.title[locale]}`}>
        <Expand size={14} aria-hidden="true" />
        {locale === "zh" ? "查看原图" : "View original"}
      </button>
    </div>
  );
}

function GearViewer({
  plates,
  index,
  onClose,
  onIndex,
}: {
  plates: GearPlate[];
  index: number;
  onClose: () => void;
  onIndex: (index: number) => void;
}) {
  const { locale } = useI18n();
  return (
    <Lightbox
      locale={locale}
      items={plates.map((p) => ({
        src: p.src,
        title: p.title[locale],
        caption: p.caption[locale],
        source: "",
      }))}
      index={index}
      onClose={onClose}
      onIndex={onIndex}
    />
  );
}
