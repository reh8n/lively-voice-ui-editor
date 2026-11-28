const COMPANIES = [
  { id: 1, name: "Northwind Labs", ticker: "NWL", industry: "Industrial AI", outcome: "success", roi: "+184%", window: "2023 Q2 – 2024 Q4", sources: 4, confidence: 0.94 },
  { id: 2, name: "Halcyon Freight", ticker: "—", industry: "Logistics", outcome: "failure", roi: "−92%", window: "2022 Q1 – 2023 Q3", sources: 3, confidence: 0.88 },
  { id: 3, name: "Trellis Bio", ticker: "TRLS", industry: "Biotech", outcome: "unknown", roi: "—", window: "2024 Q1 –", sources: 1, confidence: 0.41 },
  { id: 4, name: "Cobalt Grid", ticker: "CBG", industry: "Energy storage", outcome: "success", roi: "+62%", window: "2023 Q4 – 2025 Q1", sources: 6, confidence: 0.9 },
  { id: 5, name: "Pale Fire Retail", ticker: "—", industry: "DTC retail", outcome: "failure", roi: "−78%", window: "2021 Q3 – 2022 Q4", sources: 2, confidence: 0.79 },
];

const SOURCES = [
  { id: 482, title: "Why Halcyon Freight collapsed in 18 months", channel: "Teardown Weekly", state: "done", method: "captions", duration: "41m 12s", company: "Halcyon Freight" },
  { id: 481, title: "Northwind Labs: the industrial AI compounder", channel: "Signal & Noise", state: "done", method: "captions", duration: "27m 03s", company: "Northwind Labs" },
  { id: 483, title: "Cobalt Grid Q1 breakdown (no captions)", channel: "Grid Notes", state: "processing", method: "whisper", duration: "—", company: "Cobalt Grid" },
  { id: 484, title: "Trellis Bio phase II readout reaction", channel: "Biotech Brief", state: "queued", method: "—", duration: "—", company: "—" },
];

const VECTORS = [
  { label: "Core Engagement", value: 85 },
  { label: "Burn Velocity", value: 26 },
  { label: "SaaS Expansion", value: 52 },
  { label: "CAC Efficiency", value: 61 },
  { label: "Product Virality", value: 76 },
  { label: "LTV Multiplier", value: 34 },
  { label: "Revenue Growth", value: 39 },
];

const TRANSCRIPT = `00:00  Alright, so Halcyon Freight raised a hundred and ten million dollars
00:07  across two rounds and by the end of 2023 the company was effectively gone.
00:14  The story everybody tells is fuel prices, and fuel prices were part of it,
00:22  but the actual failure was contract structure. They locked in fixed-rate
00:31  freight agreements for eighteen months while their own cost base floated.
00:39  Second problem: they scaled the sales team ahead of the ops team, so
00:47  every new contract they signed made the margin problem worse, not better.
00:55  By Q3 they were subsidising roughly forty percent of deliveries.`;

const EXTRACTION = {
  company: "Halcyon Freight",
  ticker: null,
  industry: "Logistics",
  outcome: "failure",
  roi_percent: -92,
  timeframe: { start: "2022-01", end: "2023-09" },
  causes: ["Fixed-rate contracts against a floating cost base", "Sales headcount scaled ahead of operations", "~40% of deliveries subsidised by Q3 2023"],
  summary: "Freight startup failed on contract structure rather than fuel prices; margin inverted as sales outpaced operations.",
  confidence_score: 0.88,
  model_used: "anthropic/claude",
};

Object.assign(window, { COMPANIES, SOURCES, VECTORS, TRANSCRIPT, EXTRACTION });
