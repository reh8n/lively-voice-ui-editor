import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ControlPanel from "./components/ControlPanel";
import Glass, { LiquidGlassFilter } from "./components/glass/Glass";
import Hero from "./components/Hero";
import StepRail from "./components/StepRail";
import StepIcon from "./components/StepIcon";
import Starfield from "./components/Starfield";
import MorphPanel, { type MorphRect } from "./components/MorphPanel";
import VortexMark from "./components/VortexMark";
import { useGlassProximity } from "./hooks/useGlassProximity";
import { STEPS, type StepId } from "./lib/steps";
import MapView, { type DisplayLayer } from "./components/MapView";
import ObservationInfo, {
  type AiExplanation,
  type AiState,
} from "./components/ObservationInfo";
import ResultsPanel from "./components/ResultsPanel";
import SearchPanel from "./components/SearchPanel";
import {
  aoiCenter,
  aoiFromCenter,
  clampAoi,
  formatAoi,
  formatLatLon,
  parseCoordinates,
  DEFAULT_AOI_SIZE_KM,
  type Aoi,
} from "./lib/aoi";
import {
  computeDifference,
  decodeValues,
  summarizeChange,
  type ChangeSummary,
} from "./lib/changeDetection";
import {
  datasetStatusLabel,
  datasetStatusNote,
  loadManifest,
  type PreparedDataset,
  type ViewerDataset,
} from "./lib/data";
import { searchNisarGcov, type NisarScene } from "./lib/discovery";
import { geocodePlace } from "./lib/geocode";
import { findCompatiblePairs, type ScenePair } from "./lib/pairing";
import { renderChange, renderObservation } from "./lib/raster";
import {
  buildPairDataset,
  type PairDataset,
} from "./lib/rasterSource";

interface PolLayers {
  beforeUrl: string;
  afterUrl: string;
  changeUrl: string;
  summary: ChangeSummary;
}

type PairState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; dataset: PairDataset }
  | { status: "error"; message: string };

export default function App() {
  // ---- example dataset (public/data) ---------------------------------
  const [example, setExample] = useState<PreparedDataset | null>(null);

  // ---- location and AOI ---------------------------------------------
  const [query, setQuery] = useState("");
  const [locationLabel, setLocationLabel] = useState("");
  const [locationError, setLocationError] = useState<string | null>(null);
  const [searchingLocation, setSearchingLocation] = useState(false);
  const [aoi, setAoi] = useState<Aoi | null>(null);
  const [aoiSizeKm, setAoiSizeKm] = useState(DEFAULT_AOI_SIZE_KM);
  const [drawMode, setDrawMode] = useState(false);
  const [fitKey, setFitKey] = useState(0);

  // ---- catalogue search ---------------------------------------------
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [scenes, setScenes] = useState<NisarScene[]>([]);
  const [truncated, setTruncated] = useState(false);

  // ---- selection and pair -------------------------------------------
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(null);
  const [roleBefore, setRoleBefore] = useState<string | null>(null);
  const [roleAfter, setRoleAfter] = useState<string | null>(null);
  const [pairState, setPairState] = useState<PairState>({ status: "idle" });

  // ---- viewer --------------------------------------------------------
  const [pol, setPol] = useState("");
  const [layer, setLayer] = useState<DisplayLayer>("change");
  const [layers, setLayers] = useState<PolLayers | null>(null);
  const [computing, setComputing] = useState(false);
  const [ai, setAi] = useState<AiState>({ status: "idle" });

  // ---- hero + step navigation ---------------------------------------
  useGlassProximity();
  const [heroOpen, setHeroOpen] = useState(true);
  const [heroIntro, setHeroIntro] = useState(true);
  const [wsKey, setWsKey] = useState(0);
  const [step, setStep] = useState<StepId>("locate");
  const [morph, setMorph] = useState<{ key: number; from: MorphRect | null }>({ key: 0, from: null });
  const [vw, setVw] = useState({ w: window.innerWidth, h: window.innerHeight });
  const [headerBottom, setHeaderBottom] = useState(88);
  const headerRef = useRef<HTMLDivElement>(null);
  const pendingAnchor = useRef<string | null>(null);

  const pairs = useMemo(() => findCompatiblePairs(scenes, { aoi: aoi ?? undefined }), [scenes, aoi]);
  const viewer: ViewerDataset | null =
    pairState.status === "ready" ? pairState.dataset.viewer : null;

  // ---- startup: the prepared example dataset -------------------------
  useEffect(() => {
    let cancelled = false;
    loadManifest()
      .then((m) => {
        if (cancelled) return;
        setExample({
          manifest: m,
          beforeId: m.acquisitionPair.earlier.productId,
          afterId: m.acquisitionPair.later.productId,
        });
        // The example study area is the initial AOI only; nothing is loaded
        // or searched until the user asks for it.
        if (!aoi) {
          setAoi(m.studyArea.bounds);
          setLocationLabel(`${m.studyArea.name}, ${m.studyArea.country}`);
        }
      })
      .catch(() => {
        /* the example dataset is optional; discovery works without it */
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- viewer rendering (unchanged maths, dynamic inputs) ------------
  useEffect(() => {
    if (pairState.status !== "ready" || !pol) return;
    const pair = pairState.dataset;
    const rasters = pair.perPol[pol];
    if (!rasters) return;
    let cancelled = false;
    setComputing(true);
    try {
      const beforeValues = decodeValues(rasters.before.red, pair.viewer.encoding);
      const afterValues = decodeValues(rasters.after.red, pair.viewer.encoding);
      const diff = computeDifference(beforeValues, afterValues);
      const summary = summarizeChange(diff, pair.viewer.changeScale.unit);
      const next: PolLayers = {
        beforeUrl: renderObservation(rasters.before, pair.viewer.encoding),
        afterUrl: renderObservation(rasters.after, pair.viewer.encoding),
        changeUrl: renderChange(
          rasters.before,
          rasters.after,
          pair.viewer.encoding,
          pair.viewer.changeScale.saturation,
        ),
        summary,
      };
      if (!cancelled) {
        setLayers(next);
        setComputing(false);
      }
    } catch (err) {
      if (!cancelled) {
        setComputing(false);
        setSearchError(err instanceof Error ? err.message : String(err));
      }
    }
    return () => {
      cancelled = true;
    };
  }, [pairState, pol]);

  const overlayUrl = useMemo(() => {
    if (!layers) return null;
    return layer === "before"
      ? layers.beforeUrl
      : layer === "after"
        ? layers.afterUrl
        : layers.changeUrl;
  }, [layers, layer]);

  // ---- location and AOI handlers ------------------------------------
  const applyLocation = useCallback(
    (lat: number, lon: number, label: string) => {
      setAoi(aoiFromCenter(lat, lon, aoiSizeKm));
      setLocationLabel(label);
      setLocationError(null);
      setFitKey((k) => k + 1);
    },
    [aoiSizeKm],
  );

  const handleLocationSearch = useCallback(async () => {
    const text = query.trim();
    if (!text) return;
    const coords = parseCoordinates(text);
    if (coords) {
      applyLocation(
        coords[0],
        coords[1],
        formatLatLon(coords[0], coords[1]),
      );
      return;
    }
    setSearchingLocation(true);
    setLocationError(null);
    try {
      const result = await geocodePlace(text);
      if (result) {
        applyLocation(result.lat, result.lon, result.displayName);
      } else {
        setLocationError(
          "No matching place found. Try a different name or enter coordinates as “lat, lon”.",
        );
      }
    } catch (err) {
      setLocationError(
        err instanceof Error ? err.message : "Geocoding failed.",
      );
    } finally {
      setSearchingLocation(false);
    }
  }, [query, applyLocation]);

  const handlePickLocation = useCallback(
    (lat: number, lon: number) => {
      setDrawMode(false);
      applyLocation(lat, lon, `Pinned location · ${formatLatLon(lat, lon)}`);
    },
    [applyLocation],
  );

  const handleAoiDrawn = useCallback((drawn: Aoi) => {
    setAoi(clampAoi(drawn));
    setDrawMode(false);
    setLocationLabel("Custom area of interest");
    setLocationError(null);
  }, []);

  const handleAoiSizeChange = useCallback(
    (km: number) => {
      setAoiSizeKm(km);
      if (aoi) {
        const [lat, lon] = aoiCenter(aoi);
        setAoi(aoiFromCenter(lat, lon, km));
      }
    },
    [aoi],
  );

  const handleExample = useCallback(() => {
    if (!example) return;
    const m = example.manifest;
    setAoi(m.studyArea.bounds);
    setLocationLabel(`${m.studyArea.name}, ${m.studyArea.country}`);
    setQuery(`${m.studyArea.name}`);
    setFitKey((k) => k + 1);
  }, [example]);

  // ---- catalogue search ---------------------------------------------
  const runSearch = useCallback(
    async (bounds: Aoi, from: string, to: string) => {
      setSearching(true);
      setSearchError(null);
      setSearched(true);
      // A new search never keeps stale results or a stale comparison.
      setScenes([]);
      setSelectedSceneId(null);
      setRoleBefore(null);
      setRoleAfter(null);
      setPairState({ status: "idle" });
      setLayers(null);
      setAi({ status: "idle" });
      try {
        const result = await searchNisarGcov({
          aoi: bounds,
          start: from || undefined,
          end: to || undefined,
        });
        setScenes(result.scenes);
        setTruncated(result.truncated);
      } catch (err) {
        setSearchError(
          err instanceof Error ? err.message : "Catalogue search failed.",
        );
      } finally {
        setSearching(false);
      }
    },
    [],
  );

  const handleSearchData = useCallback(() => {
    if (!aoi) return;
    void runSearch(aoi, dateFrom, dateTo);
  }, [aoi, dateFrom, dateTo, runSearch]);

  const handleApplyDates = useCallback(
    (from: string, to: string) => {
      setDateFrom(from);
      setDateTo(to);
      if (aoi) void runSearch(aoi, from, to);
    },
    [aoi, runSearch],
  );

  // ---- pair loading --------------------------------------------------
  const loadPair = useCallback(
    async (before: NisarScene, after: NisarScene) => {
      if (!aoi) return;
      setPairState({ status: "loading" });
      setAi({ status: "idle" });
      setLayers(null);
      try {
        const dataset = await buildPairDataset({
          before,
          after,
          aoi,
          prepared: example,
          areaLabel: locationLabel || formatAoi(aoi),
        });
        setPairState({ status: "ready", dataset });
        setPol(dataset.viewer.polarisations[0] ?? "");
      } catch (err) {
        setPairState({
          status: "error",
          message:
            err instanceof Error
              ? err.message
              : "The rasters for this pair could not be prepared.",
        });
      }
    },
    [aoi, example, locationLabel],
  );

  const handleAssignRole = useCallback(
    (role: "before" | "after", id: string) => {
      setSelectedSceneId(id);
      if (role === "before") setRoleBefore(id);
      else setRoleAfter(id);
    },
    [],
  );

  const handleLoadPair = useCallback(
    (beforeId: string, afterId: string) => {
      const before = scenes.find((s) => s.id === beforeId);
      const after = scenes.find((s) => s.id === afterId);
      if (before && after) void loadPair(before, after);
    },
    [scenes, loadPair],
  );

  const handleLoadSuggested = useCallback(
    (pair: ScenePair) => {
      setRoleBefore(pair.before.id);
      setRoleAfter(pair.after.id);
      setSelectedSceneId(pair.after.id);
      void loadPair(pair.before, pair.after);
    },
    [loadPair],
  );

  // ---- Gemini explain ------------------------------------------------
  const handleExplain = useCallback(async () => {
    if (!viewer || !layers) return;
    setAi({ status: "loading" });
    try {
      const res = await fetch("/api/explain-change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studyArea: {
            name: viewer.areaLabel,
            country: "",
            phenomenon: "",
          },
          acquisitionPair: {
            band: viewer.band,
            productType: viewer.productType,
            polarisation: pol,
            temporalBaselineDays: viewer.temporalBaselineDays,
            earlier: viewer.earlier.startTime,
            later: viewer.later.startTime,
          },
          dataset: {
            status: viewer.status,
            unit: viewer.encoding.unit,
            limitations: viewer.limitations,
          },
          statistics: layers.summary,
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setAi({
          status: "error",
          message:
            body && typeof body.error === "string"
              ? body.error
              : `The explanation service returned an error (${res.status}).`,
        });
        return;
      }
      const exp = body?.explanation as AiExplanation | undefined;
      if (!exp) {
        setAi({
          status: "error",
          message: "Unexpected response from the explanation service.",
        });
        return;
      }
      setAi({ status: "done", explanation: exp });
    } catch {
      setAi({
        status: "error",
        message:
          "The explanation endpoint is not available. In local development run `vercel dev` instead of `npm run dev`.",
      });
    }
  }, [viewer, layers, pol]);

  const stepAvailable: Record<StepId, boolean> = {
    locate: true,
    scenes: searched || searching,
    pairs: searched && !searching && scenes.length > 0,
    change: pairState.status === "ready",
    explain: pairState.status === "ready",
  };

  useEffect(() => {
    const onResize = () => setVw({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // the sidebar sits just under the floating header, whatever its height
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    // layout box, not getBoundingClientRect: the header enters with a transform
    const measure = () => setHeaderBottom(el.offsetTop + el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [wsKey]);

  /** Switch step; the glass sidebar grows out of `from` into place. */
  const goStep = useCallback((id: StepId, from: MorphRect | null) => {
    setStep(id);
    setMorph((m) => ({ key: m.key + 1, from }));
    pendingAnchor.current = id === "pairs" ? "step-pairs" : null;
  }, []);

  const rectOf = (r: DOMRect): MorphRect => ({ l: r.left, t: r.top, w: r.width, h: r.height, r: r.height / 2 });
  const tabRect = (id: StepId): MorphRect | null => {
    const el = document.querySelector(`[data-step="${id}"]`);
    return el ? rectOf(el.getBoundingClientRect()) : null;
  };
  const autoStep = useCallback((id: StepId) => goStep(id, tabRect(id)), [goStep]);

  // after the panel lands, bring the step's anchor into view (pairs live
  // below the scene list inside the results panel)
  useEffect(() => {
    const anchor = pendingAnchor.current;
    if (!anchor) return;
    const t = setTimeout(() => {
      document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
      pendingAnchor.current = null;
    }, 520);
    return () => clearTimeout(t);
  }, [morph.key]);

  // walk the user forward as the workflow progresses
  const prevSearching = useRef(false);
  useEffect(() => {
    if (searching && !prevSearching.current) autoStep("scenes");
    if (!searching && prevSearching.current && !searchError && pairs.length > 0) autoStep("pairs");
    prevSearching.current = searching;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searching]);
  const prevPair = useRef(pairState.status);
  useEffect(() => {
    if (pairState.status === "ready" && prevPair.current !== "ready") autoStep("change");
    prevPair.current = pairState.status;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pairState.status]);

  const enterFromHero = useCallback(
    (id: StepId) => {
      const m = window.innerWidth < 720 ? 12 : 32;
      setHeroOpen(false);
      setWsKey((k) => k + 1);
      goStep(id, { l: m, t: m, w: window.innerWidth - 2 * m, h: window.innerHeight - 2 * m, r: 36 });
    },
    [goStep],
  );

  const isNarrow = vw.w < 720;
  const panelTop = isNarrow ? Math.max(headerBottom + 12, vw.h * 0.45) : headerBottom + 12;
  const panelTo: MorphRect = { l: 16, t: panelTop, w: Math.min(380, vw.w - 32), h: Math.max(200, vw.h - panelTop - 16), r: 28 };
  const stepDef = STEPS.find((x) => x.id === step)!;

  const locked = (message: string, cta: { id: StepId; label: string }) => (
    <div className="flex flex-col items-start gap-4 px-5 py-6">
      <span className="grid h-12 w-12 place-items-center rounded-full text-app-flare" style={{ background: "rgba(79,70,229,.18)", boxShadow: "inset 1px 1px 0 rgba(157,184,255,.35)" }}>
        <StepIcon id={step} size={22} />
      </span>
      <p className="m-0 text-[13px] leading-[1.6] text-app-muted">{message}</p>
      <button
        type="button"
        onClick={() => autoStep(cta.id)}
        className="lg-btn min-h-[44px] rounded-full border-0 px-5 text-[14px] text-white"
        style={{ background: "#4F46E5", boxShadow: "inset 1px 1.5px 0 rgba(255,255,255,.4), 0 6px 20px rgba(99,102,241,.45)" }}
      >
        {cta.label}
      </button>
    </div>
  );

  const pairStatus = (
    <>
      {pairState.status === "loading" && (
        <div role="status" className="mx-4 my-3 rounded-[14px] px-4 py-3 text-[12px] text-app-muted" style={{ background: "rgba(255,255,255,.05)" }}>
          Preparing rasters for the selected pair…
        </div>
      )}
      {pairState.status === "error" && (
        <div role="alert" className="mx-4 my-3 rounded-[14px] px-4 py-3 text-[12px] leading-[1.5] text-app-text" style={{ background: "rgba(79,70,229,.18)" }}>
          {pairState.message}
        </div>
      )}
    </>
  );

  const stepBlurb: Record<StepId, string> = {
    locate: "Pick a place and the area to watch.",
    scenes: "NISAR passes over your area.",
    pairs: "Before and after scenes from the same orbit and track.",
    change: "Flip between before, after and the change between them.",
    explain: "Change statistics and an AI reading of what they may mean.",
  };

  let stepBody;
  switch (step) {
    case "locate":
      stepBody = <SearchPanel
        query={query}
        onQueryChange={setQuery}
        onLocationSearch={handleLocationSearch}
        searchingLocation={searchingLocation}
        locationLabel={locationLabel}
        locationError={locationError}
        aoi={aoi}
        aoiSizeKm={aoiSizeKm}
        onAoiSizeChange={handleAoiSizeChange}
        drawMode={drawMode}
        onToggleDraw={() => setDrawMode((d) => !d)}
        onSearchData={handleSearchData}
        searching={searching}
        exampleLabel={example ? `${example.manifest.studyArea.name}` : null}
        onExample={handleExample}
      />;
      break;
    case "scenes":
    case "pairs":
      stepBody =
        searched || searching ? (
          <>
            <ResultsPanel
              scenes={scenes}
              pairs={pairs}
              loading={searching}
              error={searchError}
              truncated={truncated}
              dateFrom={dateFrom}
              dateTo={dateTo}
              onApplyDates={handleApplyDates}
              selectedSceneId={selectedSceneId}
              onSelectScene={setSelectedSceneId}
              roleBefore={roleBefore}
              roleAfter={roleAfter}
              onAssignRole={handleAssignRole}
              onLoadPair={handleLoadPair}
              onLoadSuggested={handleLoadSuggested}
            />
            {pairStatus}
          </>
        ) : (
          locked(stepDef.locked, { id: "locate", label: "Go to Locate" })
        );
      break;
    case "change":
      stepBody =
        pairState.status === "ready" ? (
          <ControlPanel
                dataset={pairState.dataset.viewer}
                pol={pol}
                onPolChange={setPol}
                layer={layer}
                onLayerChange={setLayer}
                computing={computing}
              />
        ) : pairState.status === "loading" || pairState.status === "error" ? (
          pairStatus
        ) : (
          locked(stepDef.locked, { id: stepAvailable.pairs ? "pairs" : "locate", label: stepAvailable.pairs ? "Choose a pair" : "Go to Locate" })
        );
      break;
    case "explain":
      stepBody =
        pairState.status === "ready" ? (
          <>
            <ObservationInfo
                dataset={pairState.dataset.viewer}
                pol={pol}
                summary={layers?.summary ?? null}
                ai={ai}
                onExplain={handleExplain}
              />
            <p className="m-0 px-4 py-3 text-[11px] leading-[1.5] text-app-muted">
              {pairState.dataset.viewer.limitations[0]}
            </p>
          </>
        ) : (
          locked(stepDef.locked, { id: stepAvailable.pairs ? "pairs" : "locate", label: stepAvailable.pairs ? "Choose a pair" : "Go to Locate" })
        );
      break;
  }

  const statusChip = viewer
    ? datasetStatusLabel(viewer.status)
    : "No comparison loaded";

  return (
    <div className="relative h-full overflow-hidden bg-black text-app-text">
      <LiquidGlassFilter />

      {/* deep space behind a full-bleed map */}
      <div className="absolute inset-0">
        <Starfield count={160} />
      </div>
      <main className="absolute inset-0">
        <MapView
          aoi={aoi}
          scenes={scenes}
          selectedSceneId={selectedSceneId}
          onSelectScene={setSelectedSceneId}
          drawMode={drawMode}
          onAoiDrawn={handleAoiDrawn}
          onPickLocation={handlePickLocation}
          layer={layer}
          pol={pol}
          overlayUrl={overlayUrl}
          viewer={viewer}
          fitKey={fitKey}
        />
      </main>

      {/* floating glass header */}
      <div ref={headerRef} key={`h${wsKey}`} className="hdr-in absolute top-4 right-4 left-4 z-[1001]">
        <Glass as="header" className="rounded-[32px]">
          <div className="flex min-h-[60px] flex-wrap items-center justify-between gap-3 py-2 pr-2 pl-5">
            <div className="flex items-center gap-3">
              <VortexMark size={28} />
              <span className="font-display text-[18px] tracking-[0.06em]">NISAR</span>
              <span className="hidden text-[13px] text-app-muted sm:inline">Surface Change</span>
            </div>
            <StepRail active={step} available={stepAvailable} onPick={(id, r) => goStep(id, rectOf(r))} />
            <div className="flex items-center gap-2">
              <span
                title={viewer ? datasetStatusNote(viewer.status) : "Search for NISAR observations to load a comparison."}
                className="hidden rounded-full px-3 py-[7px] text-[12px] text-app-muted md:inline"
                style={{ background: "rgba(255,255,255,.05)", boxShadow: "inset 1px 1px 0 rgba(255,255,255,.15)" }}
              >
                {statusChip}
              </span>
              <button
                type="button"
                onClick={() => {
                  setHeroIntro(false);
                  setHeroOpen(true);
                }}
                className="lg-btn flex min-h-[44px] items-center gap-2 rounded-full border-0 px-4 text-[14px] text-app-text"
                style={{ background: "rgba(255,255,255,.08)", boxShadow: "inset 1.5px 1.5px 0 rgba(255,255,255,.35)" }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" />
                </svg>
                Globe
              </button>
            </div>
          </div>
        </Glass>
      </div>

      {/* glass sidebar: grows out of whichever tab (or hero panel) opened it */}
      <MorphPanel from={morph.from} to={panelTo} morphKey={morph.key} label={`${stepDef.label} panel`}>
        <div key={`${step}-${morph.key}`} className="step-in">
          <div className="flex items-center gap-3 px-5 pt-5 pb-1">
            <span className="text-app-flare">
              <StepIcon id={step} size={22} />
            </span>
            <div>
              <h2 className="m-0 text-[22px] leading-tight">{stepDef.label}</h2>
              <p className="m-0 text-[12px] text-app-muted">{stepBlurb[step]}</p>
            </div>
          </div>
          {stepBody}
        </div>
      </MorphPanel>

      {heroOpen && <Hero intro={heroIntro} onEnter={enterFromHero} />}
    </div>
  );
}
