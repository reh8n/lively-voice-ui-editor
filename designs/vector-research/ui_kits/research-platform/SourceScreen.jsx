const { SketchPanel, PanelLabel, Badge, Button, Tabs, ChatBubble, SuggestionChip, PromptInput, StatusDot, IconButton, Tooltip, Annotation } = window.VectorResearchDesignSystem_332178;

function SourceScreen({ source, onBack, notify }) {
  const s = source || window.SOURCES[0];
  const [tab, setTab] = React.useState("both");
  const [turns, setTurns] = React.useState([
    { role: "user", time: "10:42 AM", text: "Analyzing Q3 growth metrics, revenue distribution, and anomaly patterns across core business dimensions…" },
    {
      role: "assistant",
      time: "10:42 AM",
      text: "Initialization complete. Processed 7 primary business vectors with 98.4% model confidence. Dataset profile updated in primary deck.",
      bullets: ["Revenue & CAC Efficiency vectors show stable upward trajectory.", "Identified 3 minor metric deviations requiring monitoring."],
    },
  ]);
  const ask = (q) => {
    setTurns((t) => [
      ...t,
      { role: "user", time: "10:44 AM", text: q },
      { role: "assistant", time: "10:44 AM", text: "Re-reading transcript #" + s.id + " against the extraction schema.", bullets: ["Outcome held at failure; ROI −92% unchanged.", "Cause list stable across 2 of 3 attached sources."] },
    ]);
    notify && notify();
  };
  return (
    <>
      <PageHead
        overline={"Source #" + s.id + " // " + s.channel}
        title={s.title}
        right={
          <div style={{ display: "flex", gap: "var(--space-2)", alignItems: "center" }}>
            <StatusDot state={s.state === "done" ? "ok" : s.state === "processing" ? "warn" : "idle"} label={s.state} pulse={s.state === "processing"} />
            <Button variant="secondary" onClick={onBack}>Back</Button>
            <Tooltip label="Open on YouTube"><IconButton label="Open source" variant="outline">↗</IconButton></Tooltip>
          </div>
        }
      />
      <div style={{ display: "grid", gridTemplateColumns: "1.35fr 1fr", gap: "var(--panel-gap)", alignItems: "start" }}>
        <SketchPanel overline="Source detail // Raw vs extracted" tilt={false}>
          <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center", marginBottom: "var(--space-4)" }}>
            <Badge tone={s.method === "whisper" ? "ink" : "neutral"}>{s.method}</Badge>
            <Badge tone="accent">{s.duration}</Badge>
            <span style={{ fontSize: "var(--size-micro)", color: "var(--text-faint)" }}>data/transcripts/{s.id}.json</span>
          </div>
          <Tabs value={tab} onChange={setTab} tabs={[{ value: "both", label: "Side by side" }, { value: "raw", label: "Transcript" }, { value: "json", label: "Extraction" }]} />
          <div style={{ display: "grid", gridTemplateColumns: tab === "both" ? "1fr 1fr" : "1fr", gap: "var(--space-4)", marginTop: "var(--space-4)" }}>
            {tab !== "json" ? (
              <div>
                <PanelLabel>Transcript // captions</PanelLabel>
                <pre style={{ margin: "var(--space-2) 0 0", padding: "var(--space-3)", background: "var(--surface-sunken)", border: "1px solid var(--border-hairline)", borderRadius: "var(--radius-sketch-sm)", fontFamily: "var(--font-mono)", fontSize: "var(--size-small)", lineHeight: 1.7, color: "var(--text-body)", whiteSpace: "pre-wrap", maxHeight: 330, overflow: "auto" }}>{window.TRANSCRIPT}</pre>
              </div>
            ) : null}
            {tab !== "raw" ? (
              <div>
                <PanelLabel>Extraction // structured</PanelLabel>
                <pre style={{ margin: "var(--space-2) 0 0", padding: "var(--space-3)", background: "var(--paper-000)", border: "1px solid var(--border-hairline)", borderLeft: "var(--rail-w) solid var(--rail-accent)", borderRadius: "var(--radius-sketch-sm)", fontFamily: "var(--font-mono)", fontSize: "var(--size-small)", lineHeight: 1.7, color: "var(--text-body)", whiteSpace: "pre-wrap", maxHeight: 330, overflow: "auto" }}>{JSON.stringify(window.EXTRACTION, null, 2)}</pre>
              </div>
            ) : null}
          </div>
          <div style={{ marginTop: "var(--space-4)" }}>
            <Annotation arrow="→">causes read straight from 00:22–00:55</Annotation>
          </div>
        </SketchPanel>

        <SketchPanel overline="AI Analyst chat // Interactive deck" title="Data Intelligence Assistant" tilt={false}
          actions={<StatusDot state="ok" label="Online" pulse />}>
          <div style={{ display: "grid", gap: "var(--space-3)", maxHeight: 330, overflow: "auto", paddingRight: 2 }}>
            {turns.map((t, i) => (
              <ChatBubble key={i} role={t.role} time={t.time} bullets={t.bullets || []}>{t.text}</ChatBubble>
            ))}
          </div>
          <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-4)", overflowX: "auto", paddingBottom: 2 }}>
            <SuggestionChip emoji="📈" onClick={() => ask("Deep dive anomalies")}>Deep Dive Anomalies</SuggestionChip>
            <SuggestionChip emoji="⚡" onClick={() => ask("Forecast Q4 shift")}>Forecast Q4 Shift</SuggestionChip>
            <SuggestionChip emoji="🎯" onClick={() => ask("Recalibrate baseline")}>Recalibrate Baseline</SuggestionChip>
          </div>
          <div style={{ marginTop: "var(--space-4)" }}>
            <PromptInput onSubmit={ask} placeholder="What drove the variance spike in Q3 growth metrics?" />
          </div>
        </SketchPanel>
      </div>
    </>
  );
}

Object.assign(window, { SourceScreen });
