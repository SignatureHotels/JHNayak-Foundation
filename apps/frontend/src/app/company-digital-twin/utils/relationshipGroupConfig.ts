import { TwinCompanyRelationshipGroup } from '@ef-workspace/shared-utility';
import {
  DEFAULT_RELATIONSHIP_FILTER,
  RelationshipFilterOption,
  RelationshipFilterValue,
} from './constants';
import {
  TwinCompanyGraphData,
  applyRelationshipGroupCategories,
} from './twinGraphModel';

export type RelationshipGroupDefinition = {
  value: string;
  label: string;
  types: string[];
  includeAllRelationships: boolean;
  visibleEdgeIds: string[];
  visibleNodeIds: string[];
};

const FALLBACK_ALL_GROUP: RelationshipGroupDefinition = {
  value: DEFAULT_RELATIONSHIP_FILTER,
  label: 'All relationships',
  types: [],
  includeAllRelationships: true,
  visibleEdgeIds: [],
  visibleNodeIds: [],
};

const sortGroups = (groups: TwinCompanyRelationshipGroup[]) =>
  [...groups].sort(
    (left, right) => (left.sort_order ?? 0) - (right.sort_order ?? 0)
  );

export const mapRelationshipGroupsToDefinitions = (
  groups: TwinCompanyRelationshipGroup[] | null | undefined
): RelationshipGroupDefinition[] => {
  if (!groups?.length) {
    return [FALLBACK_ALL_GROUP];
  }

  return sortGroups(groups).map((group) => ({
    value: group.group_key || DEFAULT_RELATIONSHIP_FILTER,
    label: group.group_label || group.group_key || 'Relationships',
    types: group.relationship_types || [],
    includeAllRelationships: group.include_all_relationships === true,
    visibleEdgeIds: group.visible_edge_ids || [],
    visibleNodeIds: group.visible_node_ids || [],
  }));
};

export const getApiRelationshipFilterOptions = (
  groups: TwinCompanyRelationshipGroup[] | null | undefined
): RelationshipFilterOption[] =>
  mapRelationshipGroupsToDefinitions(groups).map((group) => ({
    label: group.label,
    value: group.value,
  }));

export const getApiDefaultRelationshipFilter = (
  groups: TwinCompanyRelationshipGroup[] | null | undefined
): RelationshipFilterValue => {
  if (!groups?.length) {
    return DEFAULT_RELATIONSHIP_FILTER;
  }

  const defaultGroup = groups.find((group) => group.is_default === true);
  return (
    defaultGroup?.group_key ||
    sortGroups(groups)[0]?.group_key ||
    DEFAULT_RELATIONSHIP_FILTER
  );
};

export const resolveSelectedRelationshipGroup = (
  groups: TwinCompanyRelationshipGroup[] | null | undefined,
  filter: RelationshipFilterValue
): TwinCompanyRelationshipGroup | null => {
  if (!groups?.length) {
    return null;
  }

  return groups.find((group) => group.group_key === filter) || null;
};

const isEndpointInScope = (
  nodeId: string,
  hubNodeId: string | null,
  nodeIdSet: Set<string>,
  hasVisibleNodes: boolean
) => {
  if (!nodeId) {
    return false;
  }
  if (hubNodeId && nodeId === hubNodeId) {
    return true;
  }
  if (!hasVisibleNodes) {
    return true;
  }
  return nodeIdSet.has(nodeId);
};

export const filterGraphByRelationshipGroup = (
  graph: TwinCompanyGraphData,
  group: TwinCompanyRelationshipGroup | null,
  hubNodeId: string | null,
  filter: RelationshipFilterValue
): TwinCompanyGraphData => {
  if (
    !group ||
    group.include_all_relationships === true ||
    filter === DEFAULT_RELATIONSHIP_FILTER
  ) {
    return {
      ...graph,
      relationshipFilter: filter,
    };
  }

  const visibleEdgeIds = (group.visible_edge_ids || []).filter(Boolean);
  const visibleNodeIds = (group.visible_node_ids || []).filter(Boolean);
  const relationshipTypes = group.relationship_types || [];
  const edgeIdSet = new Set(visibleEdgeIds);
  const nodeIdSet = new Set(visibleNodeIds);
  const allowedTypes = new Set(
    relationshipTypes.map((type) => type.toLowerCase())
  );
  const hasVisibleEdges = visibleEdgeIds.length > 0;
  const hasVisibleNodes = visibleNodeIds.length > 0;
  const hasTypeFilter = allowedTypes.size > 0;

  const matchesType = (type: string) =>
    !hasTypeFilter || allowedTypes.has(type.toLowerCase());

  let filteredEdges = graph.edges.filter((edge) => {
    const inEdgeList = hasVisibleEdges && edgeIdSet.has(edge.id);
    const inNodeScope =
      isEndpointInScope(edge.source, hubNodeId, nodeIdSet, hasVisibleNodes) &&
      isEndpointInScope(edge.target, hubNodeId, nodeIdSet, hasVisibleNodes);

    // Prefer explicit edge IDs, but also keep type-matching edges inside the
    // visible node set so historical nodes do not render without lines.
    if (hasVisibleEdges && hasVisibleNodes) {
      return inEdgeList || (inNodeScope && matchesType(edge.type));
    }
    if (hasVisibleEdges) {
      return inEdgeList;
    }
    if (hasVisibleNodes) {
      return inNodeScope && matchesType(edge.type);
    }
    return matchesType(edge.type);
  });

  // Recover any still-orphaned visible nodes by attaching edges to hub/peers.
  if (hasVisibleNodes) {
    const coveredNodeIds = new Set<string>();
    filteredEdges.forEach((edge) => {
      coveredNodeIds.add(edge.source);
      coveredNodeIds.add(edge.target);
    });

    const orphanIds = visibleNodeIds.filter(
      (nodeId) => nodeId !== hubNodeId && !coveredNodeIds.has(nodeId)
    );

    if (orphanIds.length) {
      const orphanSet = new Set(orphanIds);
      const existingEdgeIds = new Set(filteredEdges.map((edge) => edge.id));
      const recoveredEdges = graph.edges.filter((edge) => {
        if (existingEdgeIds.has(edge.id)) {
          return false;
        }
        const touchesOrphan =
          orphanSet.has(edge.source) || orphanSet.has(edge.target);
        if (!touchesOrphan) {
          return false;
        }
        return (
          isEndpointInScope(
            edge.source,
            hubNodeId,
            nodeIdSet,
            hasVisibleNodes
          ) &&
          isEndpointInScope(edge.target, hubNodeId, nodeIdSet, hasVisibleNodes)
        );
      });
      filteredEdges = filteredEdges.concat(recoveredEdges);
    }
  }

  // Only keep nodes that participate in at least one edge (plus hub).
  const connectedIds = new Set<string>();
  filteredEdges.forEach((edge) => {
    connectedIds.add(edge.source);
    connectedIds.add(edge.target);
  });
  if (hubNodeId) {
    connectedIds.add(hubNodeId);
  }

  const filteredGraph: TwinCompanyGraphData = {
    ...graph,
    relationshipFilter: filter,
    edges: filteredEdges,
    nodes: graph.nodes.filter((node) => connectedIds.has(node.id)),
  };

  // Split compound boxes using DB node_category_map / category_keys.
  return applyRelationshipGroupCategories(
    filteredGraph,
    group.node_category_map,
    hubNodeId,
    group.category_keys
  );
};
