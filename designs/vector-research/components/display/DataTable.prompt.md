List view for companies, events and sources.

```jsx
<DataTable onRowClick={open} columns={[
  {key:"name",label:"Company",strong:true},
  {key:"outcome",label:"Outcome",render:(r)=><Badge tone={r.outcome==="success"?"success":"alert"}>{r.outcome}</Badge>},
  {key:"roi",label:"ROI",align:"right"},
]} rows={rows} />
```

Right-align numerics. Put status in a `Badge` via `render`, never as bare coloured text.
