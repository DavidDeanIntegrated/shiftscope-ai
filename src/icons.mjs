// Shared line icons for navigation and clinical workflows.
const drawings = {
  directory:
    '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  "ambient-documentation":
    '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5.5 10v2a6.5 6.5 0 0 0 13 0v-2M12 18.5V22m-3.5 0h7"/>',
  "clinical-qa":
    '<path d="M3 5.5C6 4.8 9 5 12 7c3-2 6-2.2 9-1.5v13c-3-.7-6-.5-9 1.5-3-2-6-2.2-9-1.5zM12 7v13"/>',
  "ecg-cardiac": '<path d="M2 13h5l2-6 4 12 2.5-8 1.5 2h5"/>',
  "imaging-triage":
    '<path d="M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4"/><circle cx="12" cy="12" r="4.5"/><path d="M12 10v4m-2-2h4"/>',
  "pocus-ai": '<path d="M8 4a8 8 0 0 0 8 0l5 13a17 17 0 0 1-18 0zM6 13a12 12 0 0 0 12 0"/>',
  "neuro-eeg": '<path d="M3 12h2.5l2-5 3 10L13 6l3.5 12 2-6H21"/>',
  "sepsis-triage-early-warning":
    '<path d="M12 2.5 20 6v6c0 4.5-4.5 7.7-8 9.5-3.5-1.8-8-5-8-9.5V6zM12 8v5m0 3v.2"/>',
  "discharge-patient-comms": '<path d="M13 5H5v14h8m-2-7h10m-4-4 4 4-4 4"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  mail: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3.5 6 8.5 6.5L20.5 6"/>',
  book: '<path d="M3 4h6a4 4 0 0 1 3 1.5A4 4 0 0 1 15 4h6v15h-6a4 4 0 0 0-3 1.5A4 4 0 0 0 9 19H3zM12 5.5v15"/>',
  compare:
    '<rect x="2.5" y="5" width="7" height="14" rx="1.3"/><rect x="14.5" y="5" width="7" height="14" rx="1.3"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  filter:
    '<path d="M3 7h8m5 0h5M3 17h3m5 0h10"/><circle cx="13.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  external: '<path d="M13 4h7v7m0-7L10 14M9 5H4v15h15v-5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  sort: '<path d="M4 6h16M4 12h11M4 18h6"/>',
  layers: '<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
};
export function icon(name, cls = "") {
  return `<svg class="icon ${cls}" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${drawings[name] || drawings.layers}</svg>`;
}
