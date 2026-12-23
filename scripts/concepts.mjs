// Coordinated crimson & white concept pictograms shared by profile SVGs and Astro site.
// All coordinates target a 24x24 viewBox with zero text and zero fabricated brand marks.
export const CONCEPT_PATHS = {
  'REST APIs':
    '<path d="M5 9h11l-3-3m6 9H8l3 3" stroke="#FFFFFF" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="5" cy="15" r="2" fill="#D45B72"/>' +
    '<circle cx="19" cy="9" r="2" fill="#D45B72"/>',
  'Offline-first architecture':
    '<ellipse cx="11" cy="7" rx="5.5" ry="2.2" stroke="#FFFFFF" stroke-width="1.5"/>' +
    '<path d="M5.5 7v8c0 1.2 2.5 2.2 5.5 2.2m5.5-10.2v4.2M5.5 11c0 1.2 2.5 2.2 5.5 2.2" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>' +
    '<path d="M13.6 15.6l2.1 2.1 4.1-4.1" stroke="#D45B72" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  SQL:
    '<ellipse cx="12" cy="6.8" rx="6.5" ry="2.5" stroke="#FFFFFF" stroke-width="1.6"/>' +
    '<path d="M5.5 6.8v10.4c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V6.8" stroke="#FFFFFF" stroke-width="1.6"/>' +
    '<path d="M5.5 12c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5" stroke="#D45B72" stroke-width="1.7"/>',
  'Relational schemas':
    '<rect x="4" y="4.5" width="7" height="5.5" rx="1.4" stroke="#FFFFFF" stroke-width="1.5"/>' +
    '<rect x="13" y="4.5" width="7" height="5.5" rx="1.4" stroke="#FFFFFF" stroke-width="1.5"/>' +
    '<rect x="8.5" y="14" width="7" height="5.5" rx="1.4" stroke="#D45B72" stroke-width="1.6"/>' +
    '<path d="M11 7.25h2M7.5 10v2h4.5v2M16.5 10v2H12" stroke="#D45B72" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  OOP:
    '<path d="M12 4.2l6.8 3.9v7.8L12 19.8l-6.8-3.9V8.1L12 4.2z" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M12 12l6.8-3.9M12 12L5.2 8.1M12 12v7.8" stroke="#D45B72" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<circle cx="12" cy="12" r="1.5" fill="#FFFFFF"/>',
  'Data structures':
    '<rect x="3.5" y="8.5" width="4.8" height="7" rx="1.2" stroke="#FFFFFF" stroke-width="1.5"/>' +
    '<rect x="9.6" y="5.5" width="4.8" height="13" rx="1.2" stroke="#D45B72" stroke-width="1.6"/>' +
    '<rect x="15.7" y="8.5" width="4.8" height="7" rx="1.2" stroke="#FFFFFF" stroke-width="1.5"/>' +
    '<path d="M8.3 12h1.3m4.8 0h1.3" stroke="#D45B72" stroke-width="1.7" stroke-linecap="round"/>',
  'Tree traversal':
    '<circle cx="12" cy="5.5" r="2.1" fill="#FFFFFF"/>' +
    '<circle cx="6.5" cy="13.5" r="2" fill="#D45B72"/>' +
    '<circle cx="17.5" cy="13.5" r="2" fill="#FFFFFF"/>' +
    '<circle cx="12" cy="19" r="1.8" fill="#D45B72"/>' +
    '<path d="M10.7 7.1L7.8 11.7M13.3 7.1l2.9 4.6M7.9 15l2.8 2.8" stroke="#D45B72" stroke-width="1.5" stroke-linecap="round"/>',
  'Issue discussion':
    '<path d="M5 6.2A2.2 2.2 0 0 1 7.2 4h9.6A2.2 2.2 0 0 1 19 6.2v7.2a2.2 2.2 0 0 1-2.2 2.2h-6.1L6.6 19v-3.4H7.2A2.2 2.2 0 0 1 5 13.4V6.2z" stroke="#FFFFFF" stroke-width="1.55" stroke-linejoin="round"/>' +
    '<circle cx="12" cy="9.8" r="2.4" stroke="#D45B72" stroke-width="1.6"/>' +
    '<circle cx="12" cy="9.8" r="0.9" fill="#FFFFFF"/>',
  'Code review':
    '<circle cx="7" cy="6.5" r="2" stroke="#FFFFFF" stroke-width="1.55"/>' +
    '<circle cx="7" cy="17.5" r="2" stroke="#FFFFFF" stroke-width="1.55"/>' +
    '<circle cx="17" cy="17.5" r="2" stroke="#D45B72" stroke-width="1.6"/>' +
    '<path d="M7 8.5v7M17 15.5V9.5c0-1.6-1.2-2.8-2.8-2.8h-3.2l1.8-1.8M11 6.7l1.8 1.8" stroke="#D45B72" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>',
  'Regression testing':
    '<path d="M12 3.8l6.8 2.8v5.1c0 4.3-2.9 7.6-6.8 8.9-3.9-1.3-6.8-4.6-6.8-8.9V6.6L12 3.8z" stroke="#FFFFFF" stroke-width="1.55" stroke-linejoin="round"/>' +
    '<path d="M8.6 12.2l2.3 2.3 4.6-4.7" stroke="#D45B72" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>',
  'Multi-model routing':
    '<circle cx="5.5" cy="12" r="2" fill="#FFFFFF"/>' +
    '<circle cx="18.5" cy="6" r="1.9" fill="#D45B72"/>' +
    '<circle cx="18.5" cy="12" r="1.9" fill="#FFFFFF"/>' +
    '<circle cx="18.5" cy="18" r="1.9" fill="#D45B72"/>' +
    '<path d="M7.5 12h3.5c2 0 2.5-6 5.6-6M7.5 12h9.1M7.5 12h3.5c2 0 2.5 6 5.6 6" stroke="#D45B72" stroke-width="1.5" stroke-linecap="round"/>',
};

export function renderConceptIcon(name, size = 32) {
  const paths = CONCEPT_PATHS[name];
  if (!paths) return '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">` +
    `<rect x="0.75" y="0.75" width="22.5" height="22.5" rx="6" fill="#14060B" stroke="#8E1F36" stroke-width="1.2"/>` +
    paths +
    `</svg>`;
}
