const { SketchPanel, PanelLabel, Input, Select, Switch, Checkbox, Button, Badge, StatusDot, DataTable, Dialog, Annotation } = window.VectorResearchDesignSystem_332178;

function AddSourceScreen({ onSubmitted, onOpenSource }) {
  const [url, setUrl] = React.useState("");
  const [confirm, setConfirm] = React.useState(false);
  const [err, setErr] = React.useState("");
  const submit = () => {
    if (!/^https?:\/\/.+/.test(url.trim())) { setErr("Enter a full http(s) URL"); return; }
    setErr("");
    setConfirm(true);
  };
  return (
    <>
      <PageHead overline="Ingest // Source submission" title="Add Source" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.1fr", gap: "var(--panel-gap)", alignItems: "start" }}>
        <SketchPanel overline="New source // YouTube" title="Submit a video URL" tilt={false}>
          <div style={{ display: "grid", gap: "var(--space-4)" }}>
            <Input id="u" label="Source URL" placeholder="https://youtube.com/watch?v=…" value={url} error={err} onChange={(e) => setUrl(e.target.value)} prefix={<span aria-hidden="true">⛓</span>} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
              <Select id="t" label="Source type" options={["youtube", "article", "filing"]} />
              <Select id="p" label="Extraction provider" options={[{ value: "anthropic", label: "anthropic" }, { value: "openai", label: "openai" }]} />
            </div>
            <Input id="c" label="Attach to company" hint="optional" placeholder="leave blank to resolve later" />
            <div style={{ display: "grid", gap: "var(--space-3)", paddingTop: "var(--space-2)" }}>
              <Switch defaultChecked label="Whisper fallback when no captions exist" />
              <Checkbox defaultChecked label="Run AI extraction after transcription" />
              <Checkbox label="Flag for human review before export" />
            </div>
            <div style={{ display: "flex", gap: "var(--space-2)", paddingTop: "var(--space-2)" }}>
              <Button onClick={submit}>Queue scrape</Button>
              <Button variant="ghost" onClick={() => { setUrl(""); setErr(""); }}>Clear</Button>
            </div>
            <div style={{ fontSize: "var(--size-micro)", color: "var(--text-faint)", letterSpacing: "var(--track-label)", textTransform: "uppercase" }}>
              POST /sources/youtube → BackgroundTasks
            </div>
          </div>
        </SketchPanel>

        <div style={{ display: "grid", gap: "var(--panel-gap)" }}>
          <SketchPanel overline="Pipeline // Job queue" tilt={false}>
            <DataTable
              rows={window.SOURCES}
              onRowClick={(r) => onOpenSource(r)}
              columns={[
                { key: "id", label: "ID", width: 52 },
                { key: "title", label: "Video", strong: true },
                { key: "method", label: "Method" },
                { key: "state", label: "State", render: (r) => <Badge tone={r.state === "done" ? "success" : r.state === "processing" ? "warn" : "neutral"}>{r.state}</Badge> },
              ]}
            />
          </SketchPanel>
          <SketchPanel overline="Pipeline // Stages" tilt={false}>
            <div style={{ display: "grid", gap: "var(--space-3)" }}>
              {[
                ["Fetch captions", "ok", "youtube-transcript-api"],
                ["Whisper fallback", "idle", "yt-dlp → whisper, only when captions absent"],
                ["Write transcript file", "ok", "data/transcripts/{source_id}.json"],
                ["AI extraction", "warn", "provider-agnostic Extractor"],
                ["Persist rows", "idle", "companies · events · extractions"],
              ].map(([name, state, note]) => (
                <div key={name} style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
                  <StatusDot state={state} label={name} />
                  <span style={{ marginLeft: "auto", fontSize: "var(--size-micro)", color: "var(--text-faint)" }}>{note}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: "var(--space-5)" }}>
              <Annotation>captions first — whisper is expensive</Annotation>
            </div>
          </SketchPanel>
        </div>
      </div>
      <Dialog
        open={confirm}
        overline="Pipeline // Confirm"
        title="Queue this source?"
        onClose={() => setConfirm(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button>
            <Button onClick={() => { setConfirm(false); setUrl(""); onSubmitted(); }}>Queue scrape</Button>
          </>
        }
      >
        The scrape runs as a background task. Transcription falls back to Whisper if the video has no captions, then extraction runs with the selected provider.
      </Dialog>
    </>
  );
}

Object.assign(window, { AddSourceScreen });
