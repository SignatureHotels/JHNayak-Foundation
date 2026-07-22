import {
  mdiArrowRight,
  mdiChevronDown,
  mdiMagnify,
  mdiFullscreen,
  mdiClose,
} from '@mdi/js';

export const COMPONENT_ICONS = {
  ARROW_RIGHT: mdiArrowRight,
  CHEVRON_DOWN: mdiChevronDown,
  MAGNIFY: mdiMagnify,
  FULLSCREEN: mdiFullscreen,
  CLOSE: mdiClose,
} as const;

export const COMPONENT_LABELS = {
  DIGITAL_TWIN: 'Digital Twin',
  SEARCH_STOCK: 'Search Stock',
  RELATIONSHIP_VIEW: 'Relationship view',
  FIND_ENTITY: 'Find entity',
  SEARCH_NODES: 'Search nodes',
  FIT_GRAPH: 'Fit graph',
  RESET_FOCUS: 'Reset focus',
  RELEVANCE_TITLE: 'Relevance to',
  RELEVANCE_PLACEHOLDER:
    'Select a starting node to explore how entities connect to this company operating model.',
  VISIBLE_RELATIONSHIPS: 'Visible relationships',
  NO_RELATIONSHIPS: 'No relationships visible yet.',
  ENTITIES_RELATIONSHIPS: (entities: number, relationships: number) =>
    `${entities} entities · ${relationships} relationships`,
  EVIDENCE_LIBRARY: 'Evidence library Chatbot',
  EVIDENCE_LIBRARY_DESCRIPTION:
    'Pick a category, choose a question, then review supporting evidence.',
  EVIDENCE_SEARCH: 'Search',
  EVIDENCE_QUESTIONS: 'Questions',
  EVIDENCE_CHAT_HISTORY: 'Chat History',
  EVIDENCE_NEW_CHAT: 'New Chat',
  EVIDENCE_SEARCH_PLACEHOLDER: 'Ask a question about this company…',
  EVIDENCE_RESULTS: (count: number) =>
    `${count} evidence result${count === 1 ? '' : 's'}`,
  NO_EVIDENCE_RESULTS: 'No evidence results yet. Pick a question or search.',
  EVIDENCE_SEARCHING: 'Searching evidence…',
  EVIDENCE_SELECT_TICKER: 'Select a company ticker to search evidence.',
  EVIDENCE_EMPTY_HISTORY: 'Asked questions will appear here.',
  EVIDENCE_PICK_CATEGORY: 'Choose a category to explore suggested questions.',
  OPEN_SOURCE: 'Open source',
  NO_TWIN_DATA: (ticker: string) =>
    `Digital twin data for ${ticker || 'this company'} is coming soon.`,
  NO_TWIN_DATA_HINT:
    'The relationship map and evidence library will appear here once the data is available.',
  EVIDENCE_TWIN_DATA_COMING_SOON: (ticker: string) =>
    `Evidence library data for ${ticker || 'this company'} is coming soon.`,
  EVIDENCE_TWIN_DATA_COMING_SOON_HINT:
    'Suggested questions, source evidence, and chatbot answers will be available after the digital twin is ready.',
  LOADING_TWIN_DATA: 'Loading digital twin data…',
} as const;

export type RelationshipFilterOption = {
  label: string;
  value: string;
};

export type RelationshipFilterValue = string;

export const DEFAULT_RELATIONSHIP_FILTER = 'all';

export const GRAPH_LEGEND_ITEMS = [
  { label: 'Competition and peers', color: '#9CA3AF' },
  { label: 'Historical taxonomy', color: '#6B7C93' },
  { label: 'Customers and ecosystem', color: '#0F766E' },
  { label: 'Supply chain', color: '#B45309' },
  { label: 'Business structure', color: '#A16207' },
  { label: 'Products and technology', color: '#84CC16' },
  { label: 'Geography', color: '#14B8A6' },
  { label: 'Company', color: '#166534' },
  { label: 'Policy', color: '#EA580C' },
] as const;
