import { TwinGraphEdge, TwinGraphNode } from '@ef-workspace/shared-utility';
import {
  DEFAULT_RELATIONSHIP_FILTER,
  RelationshipFilterValue,
} from './constants';

/** UI-facing graph models. Keep API mappers aligned to these. */
export type TwinUiNode = {
  id: string;
  label: string;
  category: string;
  roleLabel: string | null;
  explanation: string | null;
  significance: string | null;
  relationshipCount: number;
  entityTicker: string | null;
  searchTokens: string[];
};

export type TwinUiEdge = {
  id: string;
  source: string;
  target: string;
  type: string;
  title: string | null;
  roleLabel: string | null;
  explanation: string | null;
  significance: string | null;
  evidenceText: string | null;
  documentTitle: string | null;
  sourceName: string | null;
  sourceUrl: string | null;
  publishedAt: string | null;
  validFrom: string | null;
  validTo: string | null;
  confidence: number | null;
  authoritative: boolean | null;
};

export type TwinUiSelection =
  | { kind: 'node'; node: TwinUiNode }
  | { kind: 'edge'; edge: TwinUiEdge }
  | null;

export type TwinCompanyGraphData = {
  ticker: string;
  companyName: string;
  nodes: TwinUiNode[];
  edges: TwinUiEdge[];
  hubNodeId: string | null;
  relationshipFilter: RelationshipFilterValue;
};

export const EMPTY_TWIN_GRAPH: TwinCompanyGraphData = {
  ticker: '',
  companyName: '',
  nodes: [],
  edges: [],
  hubNodeId: null,
  relationshipFilter: DEFAULT_RELATIONSHIP_FILTER,
};

export const CATEGORY_COLOR_MAP: Record<string, string> = {
  competition: '#9CA3AF',
  historical: '#6B7C93',
  ecosystem: '#0F766E',
  supply: '#B45309',
  business: '#A16207',
  product: '#84CC16',
  segment: '#A16207',
  geography: '#14B8A6',
  company: '#166534',
  policy: '#EA580C',
  'corporate-group': '#14532D',
  corporate: '#14532D',
};

export const CATEGORY_LABEL_MAP: Record<string, string> = {
  competition: 'Competition and peers',
  historical: 'Historical taxonomy',
  ecosystem: 'Customers and ecosystem',
  supply: 'Supply chain',
  business: 'Business structure',
  product: 'Products and technology',
  segment: 'Business structure',
  geography: 'Geography',
  company: 'Company',
  policy: 'Policy',
  'corporate-group': 'Corporate group',
  corporate: 'Corporate group',
};

const collectNodeSearchTokens = (node: TwinGraphNode): string[] => {
  const tokens = new Set<string>();
  const add = (value: unknown) => {
    if (typeof value === 'string' && value.trim()) {
      tokens.add(value.trim().toLowerCase());
    }
  };

  add(node.node_label);
  add(node.node_id);
  add(node.entity_ticker);
  add(node.role_label_en);

  const properties = node.properties;
  if (properties && typeof properties === 'object') {
    Object.values(properties as Record<string, unknown>).forEach((value) => {
      if (typeof value === 'string') {
        add(value);
      } else if (Array.isArray(value)) {
        value.forEach((item) => add(item));
      }
    });
  }

  return [...tokens];
};

export const normalizeConfidenceScore = (value: number | null) => {
  if (value === null || Number.isNaN(value)) {
    return null;
  }
  if (value >= 0 && value <= 1) {
    return value;
  }
  if (value > 1 && value <= 100) {
    return value / 100;
  }
  return value;
};

export const mapApiNodeToUi = (node: TwinGraphNode): TwinUiNode => ({
  id: node.node_id || '',
  label: node.node_label || node.node_id || 'Unknown',
  category: (node.node_type || 'company').toLowerCase(),
  roleLabel: node.role_label_en ?? null,
  explanation: node.explanation_en ?? null,
  significance: node.significance_en ?? null,
  relationshipCount: 0,
  entityTicker: node.entity_ticker ?? null,
  searchTokens: collectNodeSearchTokens(node),
});

export const mapApiEdgeToUi = (edge: TwinGraphEdge): TwinUiEdge => ({
  id: edge.edge_id || `${edge.source_node_id}-${edge.target_node_id}`,
  source: edge.source_node_id || '',
  target: edge.target_node_id || '',
  type: edge.edge_type || edge.edge_label || 'related_to',
  title: edge.edge_label ?? null,
  roleLabel: edge.role_label_en ?? null,
  explanation: edge.explanation_en ?? null,
  significance: edge.significance_en ?? null,
  evidenceText: edge.evidence_text ?? null,
  documentTitle: edge.document_title ?? null,
  sourceName: edge.source_name ?? null,
  sourceUrl: edge.source_url ?? null,
  publishedAt: edge.published_at ?? null,
  validFrom: edge.valid_from ?? null,
  validTo: edge.valid_to ?? null,
  confidence: normalizeConfidenceScore(edge.confidence_score ?? null),
  authoritative: edge.authoritative ?? null,
});

export const resolveHubNodeId = (
  nodes: TwinUiNode[],
  edges: TwinUiEdge[],
  ticker: string,
  companyName: string
): string | null => {
  if (!nodes.length) {
    return null;
  }

  const normalizedTicker = ticker.trim().toUpperCase();
  const baseTicker = normalizedTicker.split('.')[0] || normalizedTicker;
  const companyNodes = nodes.filter((node) => node.category === 'company');

  if (!companyNodes.length) {
    return nodes[0]?.id ?? null;
  }

  const byEntityTicker = companyNodes.find((node) => {
    const entityTicker = node.entityTicker?.trim().toUpperCase();
    return (
      !!entityTicker &&
      (entityTicker === normalizedTicker || entityTicker === baseTicker)
    );
  });
  if (byEntityTicker) {
    return byEntityTicker.id;
  }

  if (companyName) {
    const normalizedName = companyName.trim().toLowerCase();
    const byCompanyName = companyNodes.find(
      (node) => node.label.trim().toLowerCase() === normalizedName
    );
    if (byCompanyName) {
      return byCompanyName.id;
    }
  }

  const degree = new Map<string, number>();
  edges.forEach((edge) => {
    degree.set(edge.source, (degree.get(edge.source) || 0) + 1);
    degree.set(edge.target, (degree.get(edge.target) || 0) + 1);
  });

  const hubByDegree = [...companyNodes].sort(
    (left, right) => (degree.get(right.id) || 0) - (degree.get(left.id) || 0)
  )[0];

  return hubByDegree?.id ?? companyNodes[0]?.id ?? null;
};

export const pruneEdgesToKnownNodes = (
  nodes: TwinUiNode[],
  edges: TwinUiEdge[]
): TwinUiEdge[] => {
  const nodeIds = new Set(nodes.map((node) => node.id));
  return edges.filter(
    (edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target)
  );
};

export const filterGraphByRelationshipTypes = (
  graph: TwinCompanyGraphData,
  allowedTypes: string[] | null,
  hubNodeId: string | null,
  filter: RelationshipFilterValue
): TwinCompanyGraphData => {
  if (!allowedTypes) {
    return {
      ...graph,
      relationshipFilter: filter,
    };
  }

  const allowed = new Set(allowedTypes.map((type) => type.toLowerCase()));
  const filteredEdges = graph.edges.filter((edge) =>
    allowed.has(edge.type.toLowerCase())
  );
  const connectedIds = new Set<string>();
  filteredEdges.forEach((edge) => {
    connectedIds.add(edge.source);
    connectedIds.add(edge.target);
  });
  if (hubNodeId) {
    connectedIds.add(hubNodeId);
  }

  return {
    ...graph,
    relationshipFilter: filter,
    edges: filteredEdges,
    nodes: graph.nodes.filter((node) => connectedIds.has(node.id)),
  };
};

export const humanizeRelationshipType = (type: string) =>
  type
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

export const buildNodeLabelLookup = (nodes: TwinUiNode[]) =>
  new Map(nodes.map((node) => [node.id, node.label]));

export const resolveNodeLabel = (
  nodeId: string,
  lookup: Map<string, string>
) => lookup.get(nodeId) || nodeId;

export const formatEdgeRelationshipTitle = (
  edge: TwinUiEdge,
  lookup: Map<string, string>
) => {
  const sourceLabel = resolveNodeLabel(edge.source, lookup);
  const targetLabel = resolveNodeLabel(edge.target, lookup);
  const relationshipTitle = `${sourceLabel} → ${targetLabel}`;

  if (!edge.title) {
    return relationshipTitle;
  }

  if (
    edge.title.includes('→') ||
    edge.title.toLowerCase().includes(sourceLabel.toLowerCase())
  ) {
    return edge.title;
  }

  return relationshipTitle;
};

export const formatValidityRange = (
  validFrom: string | null,
  validTo: string | null
) => {
  const format = (value: string | null) => {
    if (!value) {
      return null;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const from = format(validFrom);
  const to = format(validTo);

  if (from && to) {
    return `${from} – ${to}`;
  }
  if (from) {
    return `${from} – present`;
  }
  if (to) {
    return `Until ${to}`;
  }
  return null;
};

export const enrichGraphWithRelationshipCounts = (
  graph: TwinCompanyGraphData
): TwinCompanyGraphData => {
  const counts = new Map<string, number>();
  graph.edges.forEach((edge) => {
    counts.set(edge.source, (counts.get(edge.source) || 0) + 1);
    counts.set(edge.target, (counts.get(edge.target) || 0) + 1);
  });

  return {
    ...graph,
    nodes: graph.nodes.map((node) => ({
      ...node,
      relationshipCount: counts.get(node.id) || 0,
    })),
  };
};

const isHistoricalEdgeType = (type: string) => {
  const normalized = type.trim().toLowerCase();
  return (
    normalized.startsWith('historically_') ||
    normalized.includes('historical')
  );
};

const parseNodeCategoryMap = (value: unknown): Record<string, string> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  const result: Record<string, string> = {};
  Object.entries(value as Record<string, unknown>).forEach(([key, mapped]) => {
    if (typeof mapped === 'string' && mapped.trim()) {
      result[key] = mapped.trim().toLowerCase();
    }
  });
  return result;
};

const resolveFallbackCategory = (categoryKeys?: string[] | null) => {
  const keys = (categoryKeys || [])
    .map((key) => key.trim().toLowerCase())
    .filter(Boolean);
  return keys.find((key) => key !== 'company') || null;
};

const inferCategoryFromEdgeTypes = (edgeTypes: string[]): string | null => {
  if (!edgeTypes.length) {
    return null;
  }
  if (edgeTypes.every((type) => isHistoricalEdgeType(type))) {
    return 'historical';
  }

  const scores = new Map<string, number>();
  edgeTypes.forEach((type) => {
    const normalized = type.trim().toLowerCase();
    let category: string | null = null;
    if (isHistoricalEdgeType(normalized)) {
      category = 'historical';
    } else if (
      normalized.includes('customer') ||
      normalized.includes('contract') ||
      normalized.includes('deployed_solution') ||
      normalized.includes('awarded_')
    ) {
      category = 'ecosystem';
    } else if (
      normalized.includes('compet') ||
      normalized.includes('peer')
    ) {
      category = 'competition';
    } else if (
      normalized.includes('subsidiary') ||
      normalized.includes('corporate')
    ) {
      category = 'corporate';
    } else if (
      normalized.includes('supplier') ||
      normalized.includes('supply') ||
      normalized.includes('foundry') ||
      normalized.includes('manufactur')
    ) {
      category = 'supply';
    } else if (
      normalized.includes('product') ||
      normalized.includes('platform') ||
      normalized.startsWith('offers_')
    ) {
      category = 'product';
    } else if (
      normalized.includes('geographic') ||
      normalized.includes('export') ||
      normalized.includes('policy')
    ) {
      category = 'geography';
    } else if (
      normalized.includes('segment') ||
      normalized.includes('revenue_category') ||
      normalized.includes('business')
    ) {
      category = 'business';
    } else if (normalized.includes('partner')) {
      category = 'ecosystem';
    }

    if (category) {
      scores.set(category, (scores.get(category) || 0) + 1);
    }
  });

  let best: string | null = null;
  let bestScore = 0;
  scores.forEach((score, category) => {
    if (score > bestScore) {
      best = category;
      bestScore = score;
    }
  });
  return best;
};

/**
 * Apply display categories for compound boxes within a relationship group.
 * Hub stays company; peripheral nodes use DB node_category_map / category_keys.
 */
export const applyRelationshipGroupCategories = (
  graph: TwinCompanyGraphData,
  nodeCategoryMapValue: unknown,
  hubNodeId: string | null,
  categoryKeys?: string[] | null
): TwinCompanyGraphData => {
  const nodeCategoryMap = parseNodeCategoryMap(nodeCategoryMapValue);
  const fallbackCategory = resolveFallbackCategory(categoryKeys);
  const edgeTypesByNode = new Map<string, string[]>();

  graph.edges.forEach((edge) => {
    const type = edge.type || '';
    [edge.source, edge.target].forEach((nodeId) => {
      if (!nodeId || nodeId === hubNodeId) {
        return;
      }
      const existing = edgeTypesByNode.get(nodeId) || [];
      existing.push(type);
      edgeTypesByNode.set(nodeId, existing);
    });
  });

  return {
    ...graph,
    nodes: graph.nodes.map((node) => {
      // Only the hub is forced to company. Counterparty firms also have
      // node_type=company and must be remapped via the group config.
      if (node.id === hubNodeId) {
        return { ...node, category: 'company' };
      }

      const mappedCategory = nodeCategoryMap[node.id];
      if (mappedCategory && mappedCategory !== 'company') {
        return { ...node, category: mappedCategory };
      }

      const edgeTypes = edgeTypesByNode.get(node.id) || [];
      const inferredCategory = inferCategoryFromEdgeTypes(edgeTypes);
      if (inferredCategory) {
        return { ...node, category: inferredCategory };
      }

      if (mappedCategory) {
        return { ...node, category: mappedCategory };
      }

      if (node.category === 'company' && fallbackCategory) {
        return { ...node, category: fallbackCategory };
      }

      if (fallbackCategory) {
        return { ...node, category: fallbackCategory };
      }

      return node;
    }),
  };
};
