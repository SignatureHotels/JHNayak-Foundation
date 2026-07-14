import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { TwinGraphEdge, TwinGraphNode } from '@ef-workspace/shared-utility';
import { useTwinGraphEdges } from '../../../api-hooks/digital-twin/useTwinGraphEdges';
import { useTwinGraphNodes } from '../../../api-hooks/digital-twin/useTwinGraphNodes';
import { useTwinLatestRun } from '../../../api-hooks/digital-twin/useTwinLatestRun';
import { useTwinRelationshipGroups } from '../../../api-hooks/digital-twin/useTwinRelationshipGroups';
import {
  DEFAULT_RELATIONSHIP_FILTER,
  RelationshipFilterOption,
  RelationshipFilterValue,
} from '../utils/constants';
import {
  filterGraphByRelationshipGroup,
  getApiDefaultRelationshipFilter,
  getApiRelationshipFilterOptions,
  resolveSelectedRelationshipGroup,
} from '../utils/relationshipGroupConfig';
import {
  EMPTY_TWIN_GRAPH,
  TwinCompanyGraphData,
  enrichGraphWithRelationshipCounts,
  mapApiEdgeToUi,
  mapApiNodeToUi,
  pruneEdgesToKnownNodes,
  resolveHubNodeId,
} from '../utils/twinGraphModel';

export const useTwinCompanyGraph = (
  relationshipFilter: RelationshipFilterValue
) => {
  const [searchParams] = useSearchParams();
  const urlTicker = searchParams.get('ticker') || '';
  const shouldFetch = !!urlTicker;

  const {
    data: latestRun,
    isLoading: isLoadingLatestRun,
    error: latestRunError,
  } = useTwinLatestRun(urlTicker, false, {
    enabled: shouldFetch,
  });

  const {
    data: relationshipGroups,
    isLoading: isLoadingRelationshipGroups,
    error: relationshipGroupsError,
  } = useTwinRelationshipGroups(
    urlTicker,
    { availableOnly: true },
    false,
    { enabled: shouldFetch }
  );

  const filterOptions = useMemo<RelationshipFilterOption[]>(
    () => getApiRelationshipFilterOptions(relationshipGroups),
    [relationshipGroups]
  );

  const defaultFilter = useMemo(
    () => getApiDefaultRelationshipFilter(relationshipGroups),
    [relationshipGroups]
  );

  const {
    data: apiNodes,
    isLoading: isLoadingNodes,
    error: nodesError,
  } = useTwinGraphNodes(urlTicker, undefined, 2000, false, {
    enabled: shouldFetch,
  });

  const {
    data: apiEdges,
    isLoading: isLoadingEdges,
    error: edgesError,
  } = useTwinGraphEdges(
    urlTicker,
    // Include non-current edges so historically_* relationships appear
    // in groups like Business segments (matches Argus twin reference).
    { currentOnly: false, limit: 5000 },
    false,
    { enabled: shouldFetch }
  );

  const graph = useMemo<TwinCompanyGraphData>(() => {
    if (!shouldFetch) {
      return {
        ...EMPTY_TWIN_GRAPH,
        ticker: urlTicker,
        companyName: urlTicker,
        relationshipFilter,
      };
    }

    const nodes = ((apiNodes || []) as TwinGraphNode[])
      .map(mapApiNodeToUi)
      .filter((node) => !!node.id);
    const edges = pruneEdgesToKnownNodes(
      nodes,
      ((apiEdges || []) as TwinGraphEdge[])
        .map(mapApiEdgeToUi)
        .filter((edge) => !!edge.source && !!edge.target)
    );
    const graphTicker = latestRun?.ticker || urlTicker;
    const companyName =
      latestRun?.company_name ||
      nodes.find((node) => node.category === 'company')?.label ||
      graphTicker;
    const hubNodeId = resolveHubNodeId(nodes, edges, graphTicker, companyName);

    const baseGraph = {
      ticker: graphTicker,
      companyName,
      nodes,
      edges,
      hubNodeId,
      relationshipFilter,
    };

    const selectedGroup = resolveSelectedRelationshipGroup(
      relationshipGroups,
      relationshipFilter
    );
    const filteredGraph = filterGraphByRelationshipGroup(
      baseGraph,
      selectedGroup,
      hubNodeId,
      relationshipFilter
    );

    return enrichGraphWithRelationshipCounts(filteredGraph);
  }, [
    apiEdges,
    apiNodes,
    latestRun,
    relationshipFilter,
    relationshipGroups,
    shouldFetch,
    urlTicker,
  ]);

  const hasData = graph.nodes.length > 0;
  const isLoading = shouldFetch
    ? isLoadingNodes ||
      isLoadingEdges ||
      isLoadingLatestRun ||
      isLoadingRelationshipGroups
    : false;

  return {
    graph,
    filterOptions,
    defaultFilter: defaultFilter || DEFAULT_RELATIONSHIP_FILTER,
    hasData,
    requestedTicker: urlTicker,
    isTickerSupported: !urlTicker || hasData || isLoading,
    isLoading,
    error: shouldFetch
      ? nodesError ||
        edgesError ||
        latestRunError ||
        relationshipGroupsError
      : null,
  };
};
