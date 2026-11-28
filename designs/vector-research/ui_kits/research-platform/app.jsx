const { Toast } = window.VectorResearchDesignSystem_332178;

function App() {
  const [view, setView] = React.useState("dashboard");
  const [company, setCompany] = React.useState(window.COMPANIES[1]);
  const [source, setSource] = React.useState(window.SOURCES[0]);
  const [toasts, setToasts] = React.useState([]);
  const push = (t) => {
    const id = Date.now();
    setToasts((x) => [...x, { id, ...t }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 5000);
  };
  const nav = (v) => setView(v);
  return (
    <AppShell
      view={view}
      onNav={nav}
      toast={toasts.map((t) => (
        <Toast key={t.id} tone={t.tone} title={t.title} onDismiss={() => setToasts((x) => x.filter((y) => y.id !== t.id))}>{t.body}</Toast>
      ))}
    >
      {view === "dashboard" ? (
        <DashboardScreen onNav={nav} onOpenCompany={(c) => { setCompany(c); setView("company"); }} />
      ) : view === "add" ? (
        <AddSourceScreen
          onSubmitted={() => { push({ tone: "success", title: "Scrape queued", body: "source #485 · captions-first · background task started" }); setView("dashboard"); }}
          onOpenSource={(s) => { setSource(s); setView("source"); }}
        />
      ) : view === "company" ? (
        <CompanyScreen company={company} onBack={() => setView("dashboard")} onOpenSource={(s) => { setSource(s); setView("source"); }} />
      ) : (
        <SourceScreen source={source} onBack={() => setView("dashboard")} notify={() => push({ tone: "info", title: "Analyst reply", body: "extraction re-checked against transcript #" + source.id })} />
      )}
    </AppShell>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
