const { SketchPanel, PanelLabel, Annotation, StatBlock, BarChart, DataTable, Badge, Tag, Input, Select, Button } = window.VectorResearchDesignSystem_332178;

function outcomeBadge(o) {
  return <Badge tone={o === "success" ? "success" : o === "failure" ? "alert" : "neutral"}>{o}</Badge>;
}

function DashboardScreen({ onOpenCompany, onNav }) {
  const [q, setQ] = React.useState("");
  const [outcome, setOutcome] = React.useState("all");
  const rows = window.COMPANIES.filter(
    (c) => (outcome === "all" || c.outcome === outcome) && (q.trim() === "" || (c.name + " " + c.industry + " " + c.ticker).toLowerCase().includes(q.toLowerCase()))
  );
  return (
    <>
      <PageHead
        overline="Dataset // Labeled outcomes"
        title="Research Dataset"
        right={<Button onClick={() => onNav("add")}>Add source</Button>}
      />
      <div style={{ display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: "var(--panel-gap)", alignItems: "start" }}>
        <div style={{ display: "grid", gap: "var(--panel-gap)" }}>
          <SketchPanel overline="Search // Companies & events" tilt={false}>
            <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "flex-end" }}>
              <Input id="q" label="Query" placeholder="company, ticker, cause…" value={q} onChange={(e) => setQ(e.target.value)} prefix={<span aria-hidden="true">⌕</span>} />
              <div style={{ width: 190 }}>
                <Select id="o" label="Outcome" value={outcome} onChange={(e) => setOutcome(e.target.value)} options={[{ value: "all", label: "all" }, "success", "failure", "unknown"]} />
              </div>
            </div>
            <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-4)", flexWrap: "wrap" }}>
              {["ROI > 100%", "Has transcript", "Confidence > 0.8", "Reviewed"].map((t) => (
                <Tag key={t} onClick={() => {}}>{t}</Tag>
              ))}
            </div>
            <div style={{ marginTop: "var(--space-5)" }}>
              <DataTable
                rows={rows}
                onRowClick={(r) => onOpenCompany(r)}
                columns={[
                  { key: "name", label: "Company", strong: true },
                  { key: "industry", label: "Industry" },
                  { key: "outcome", label: "Outcome", render: (r) => outcomeBadge(r.outcome) },
                  { key: "roi", label: "ROI", align: "right" },
                  { key: "sources", label: "Src", align: "right" },
                ]}
                empty="No companies match that query"
              />
            </div>
            <div style={{ marginTop: "var(--space-4)", fontSize: "var(--size-micro)", letterSpacing: "var(--track-label)", textTransform: "uppercase", color: "var(--text-faint)" }}>
              {rows.length} of {window.COMPANIES.length} records · tsvector full-text
            </div>
          </SketchPanel>

          <SketchPanel overline="Dataset profile // Visual schematic" title="Active Profile: [Bar Distribution]" tilt={false}>
            <BarChart height={230} data={window.VECTORS} />
          </SketchPanel>
        </div>

        <div style={{ display: "grid", gap: "var(--panel-gap)" }}>
          <SketchPanel overline="Executive summary // System metrics" tilt={false}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-6)" }}>
              <StatBlock label="Model confidence" value="98.4%" meter={98.4} />
              <StatBlock label="Variance index" value="424" caption="Standard baseline spread" />
              <StatBlock label="Anomalies flagged" value="3" caption="Requires sensitivity review" />
              <StatBlock label="Labeled records" value="5" caption="2 success · 2 failure · 1 unknown" />
            </div>
            <div style={{ marginTop: "var(--space-6)", paddingTop: "var(--space-4)", borderTop: "1px solid var(--border-hairline)" }}>
              <Annotation arrow="→">Analytical Summary Deck</Annotation>
              <ul style={{ margin: "var(--space-3) 0 0", padding: 0, listStyle: "none", display: "grid", gap: "var(--space-2)", fontSize: "var(--size-small)", lineHeight: "var(--lh-snug)" }}>
                {[
                  "Primary growth vector driven by positive acceleration in Core Engagement (+17.4%).",
                  "Flagged 3 deviation clusters near upper variance bounds (424).",
                  "Model confidence rating is at 98.4%, indicating strong alignment across sub-segment parameters.",
                ].map((b, i) => (
                  <li key={i} style={{ display: "flex", gap: "var(--space-2)", color: "var(--text-body)" }}>
                    <span style={{ color: "var(--text-faint)" }}>·</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </SketchPanel>

          <SketchPanel overline="Pipeline // Recent jobs" tilt={false} actions={<Button size="sm" variant="ghost" onClick={() => onNav("source")}>Open</Button>}>
            <div style={{ display: "grid", gap: "var(--space-3)" }}>
              {window.SOURCES.map((s) => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", paddingBottom: "var(--space-3)", borderBottom: "1px solid var(--border-hairline)" }}>
                  <span style={{ fontSize: "var(--size-micro)", color: "var(--text-faint)", width: 34 }}>#{s.id}</span>
                  <span style={{ flex: 1, minWidth: 0, fontSize: "var(--size-small)", color: "var(--text-body)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.title}</span>
                  <Badge tone={s.state === "done" ? "success" : s.state === "processing" ? "warn" : "neutral"}>{s.state}</Badge>
                </div>
              ))}
            </div>
          </SketchPanel>
        </div>
      </div>
    </>
  );
}

Object.assign(window, { DashboardScreen, outcomeBadge });
