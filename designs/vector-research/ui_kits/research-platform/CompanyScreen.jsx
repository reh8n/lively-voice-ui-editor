const { SketchPanel, PanelLabel, StatBlock, Badge, Tag, Button, DataTable, Tabs, Annotation, Tooltip, IconButton } = window.VectorResearchDesignSystem_332178;

function CompanyScreen({ company, onBack, onOpenSource }) {
  const c = company || window.COMPANIES[1];
  const [tab, setTab] = React.useState("events");
  const events = [
    { id: 1, type: c.outcome, roi: c.roi, window: c.window, summary: "Margin inversion after fixed-rate contracts", conf: c.confidence },
    { id: 2, type: "unknown", roi: "—", window: "2023 Q2", summary: "Attempted refinance; outcome unresolved in sources", conf: 0.44 },
  ];
  return (
    <>
      <PageHead
        overline={"Company // " + (c.ticker !== "—" ? c.ticker : "unlisted")}
        title={c.name}
        right={
          <div style={{ display: "flex", gap: "var(--space-2)" }}>
            <Button variant="secondary" onClick={onBack}>Back to dataset</Button>
            <Tooltip label="Re-run extraction"><IconButton label="Re-run" variant="outline">↻</IconButton></Tooltip>
            <Button>Export JSON</Button>
          </div>
        }
      />
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "var(--panel-gap)", alignItems: "start" }}>
        <div style={{ display: "grid", gap: "var(--panel-gap)" }}>
          <SketchPanel tilt={false}>
            <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center", flexWrap: "wrap" }}>
              {window.outcomeBadge(c.outcome)}
              <Badge tone="accent">{c.sources} sources</Badge>
              <Badge>{c.industry}</Badge>
              <span style={{ marginLeft: "auto", fontSize: "var(--size-micro)", color: "var(--text-faint)", letterSpacing: "var(--track-label)", textTransform: "uppercase" }}>{c.window}</span>
            </div>
            <p style={{ margin: "var(--space-4) 0 0", fontSize: "var(--size-body)", lineHeight: "var(--lh-body)", color: "var(--text-body)", maxWidth: "var(--max-prose)" }}>
              {window.EXTRACTION.summary}
            </p>
            <div style={{ marginTop: "var(--space-5)" }}>
              <Tabs value={tab} onChange={setTab} tabs={[{ value: "events", label: "Events", count: events.length }, { value: "sources", label: "Sources", count: c.sources }, { value: "causes", label: "Causes" }]} />
              <div style={{ marginTop: "var(--space-4)" }}>
                {tab === "events" ? (
                  <DataTable
                    rows={events}
                    columns={[
                      { key: "type", label: "Type", render: (r) => window.outcomeBadge(r.type) },
                      { key: "summary", label: "Summary", strong: true },
                      { key: "window", label: "Timeframe" },
                      { key: "roi", label: "ROI", align: "right" },
                      { key: "conf", label: "Conf", align: "right", render: (r) => r.conf.toFixed(2) },
                    ]}
                  />
                ) : tab === "sources" ? (
                  <DataTable
                    rows={window.SOURCES.filter((s) => s.company === c.name)}
                    onRowClick={onOpenSource}
                    columns={[
                      { key: "id", label: "ID", width: 52 },
                      { key: "title", label: "Video", strong: true },
                      { key: "channel", label: "Channel" },
                      { key: "method", label: "Method", render: (r) => <Badge tone={r.method === "whisper" ? "ink" : "neutral"}>{r.method}</Badge> },
                    ]}
                    empty="No sources attached yet"
                  />
                ) : (
                  <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: "var(--space-3)" }}>
                    {window.EXTRACTION.causes.map((x, i) => (
                      <li key={i} style={{ display: "flex", gap: "var(--space-3)", fontSize: "var(--size-small)", lineHeight: "var(--lh-snug)", color: "var(--text-body)" }}>
                        <span style={{ color: "var(--text-faint)" }}>{String(i + 1).padStart(2, "0")}</span>
                        <span>{x}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </SketchPanel>
        </div>
        <div style={{ display: "grid", gap: "var(--panel-gap)" }}>
          <SketchPanel overline="Confidence // Extraction" tilt={false}>
            <div style={{ display: "grid", gap: "var(--space-6)" }}>
              <StatBlock label="Extraction confidence" value={(c.confidence * 100).toFixed(0) + "%"} meter={c.confidence * 100} />
              <StatBlock label="Reported ROI" value={c.roi} caption={"Window " + c.window} size="sm" />
              <div>
                <PanelLabel>Provenance</PanelLabel>
                <div style={{ marginTop: "var(--space-2)", fontSize: "var(--size-small)", color: "var(--text-muted)", lineHeight: "var(--lh-loose)" }}>
                  model_used: {window.EXTRACTION.model_used}<br />
                  reviewed: false<br />
                  export: /export/data?company={c.id}
                </div>
              </div>
            </div>
          </SketchPanel>
          <SketchPanel overline="Review // Queue" tilt={false}>
            <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
              <Tag active>Needs review</Tag>
              <Tag>ROI unverified</Tag>
              <Tag onRemove={() => {}}>Single source</Tag>
            </div>
            <div style={{ marginTop: "var(--space-4)" }}>
              <Annotation arrow="↘">cross-check against filings later</Annotation>
            </div>
          </SketchPanel>
        </div>
      </div>
    </>
  );
}

Object.assign(window, { CompanyScreen });
