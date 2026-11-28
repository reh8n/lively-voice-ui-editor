View switcher inside a panel (Transcript / Extraction / Sources).

```jsx
<Tabs tabs={[{value:"raw",label:"Transcript"},{value:"json",label:"Extraction",count:3}]} onChange={setView} />
```

Active tab gets a 2px ink underline; counts render as `[3]` in mono micro, not as a filled badge.
