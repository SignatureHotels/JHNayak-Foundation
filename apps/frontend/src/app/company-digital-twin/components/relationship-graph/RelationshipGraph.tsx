import { useEffect, useMemo, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import cytoscape, {
  Core,
  ElementDefinition,
  LayoutOptions,
  NodeSingular,
} from 'cytoscape';
import fcose from 'cytoscape-fcose';
import {
  CATEGORY_COLOR_MAP,
  CATEGORY_LABEL_MAP,
  TwinCompanyGraphData,
  TwinUiEdge,
  TwinUiNode,
  TwinUiSelection,
} from '../../utils/twinGraphModel';
import { COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useRelationshipGraphStyles } from './RelationshipGraph.styles';

cytoscape.use(fcose);

type RelationshipGraphProps = {
  graph: TwinCompanyGraphData;
  selectedId?: string | null;
  searchQuery?: string;
  fitToken?: number;
  resetToken?: number;
  isLoading?: boolean;
  onSelectionChange: (selection: TwinUiSelection) => void;
};

const compoundIdForCategory = (category: string) => `compound:${category}`;

const appendCategoryCompoundNodes = (
  elements: ElementDefinition[],
  peripheralNodes: TwinUiNode[]
) => {
  const nodesByCategory = new Map<string, TwinUiNode[]>();
  peripheralNodes.forEach((node) => {
    const bucket = nodesByCategory.get(node.category) || [];
    bucket.push(node);
    nodesByCategory.set(node.category, bucket);
  });

  nodesByCategory.forEach((nodes, category) => {
    const parentId = compoundIdForCategory(category);
    elements.push({
      group: 'nodes',
      data: {
        id: parentId,
        label: CATEGORY_LABEL_MAP[category] || category,
        isCompound: true,
      },
    });

    nodes.forEach((node) => {
      elements.push({
        group: 'nodes',
        data: {
          id: node.id,
          label: node.label,
          category: node.category,
          isHub: false,
          parent: parentId,
        },
      });
    });
  });
};

const buildElements = (graph: TwinCompanyGraphData): ElementDefinition[] => {
  const elements: ElementDefinition[] = [];
  const hubId = graph.hubNodeId;
  const peripheralNodes = graph.nodes.filter((node) => node.id !== hubId);

  if (peripheralNodes.length > 0) {
    appendCategoryCompoundNodes(elements, peripheralNodes);
  }

  if (hubId) {
    const hubNode = graph.nodes.find((node) => node.id === hubId);
    if (hubNode) {
      elements.push({
        group: 'nodes',
        data: {
          id: hubNode.id,
          label: hubNode.label,
          category: hubNode.category,
          isHub: true,
        },
      });
    }
  }

  const nodeIds = new Set(graph.nodes.map((node) => node.id));
  graph.edges
    .filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target))
    .forEach((edge) => {
      const edgeType = (edge.type || '').toLowerCase();
      const isHistorical =
        edgeType.startsWith('historically_') ||
        edgeType.includes('historical');
      elements.push({
        group: 'edges',
        data: {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          type: edge.type,
          isHistorical,
        },
      });
    });

  return elements;
};

const isCyAlive = (cy: Core | null): cy is Core => {
  if (!cy) {
    return false;
  }

  try {
    return !!cy.container() && !cy.destroyed();
  } catch {
    return false;
  }
};

const getContainerCenter = (cy: Core) => {
  const container = cy.container();
  return {
    x: (container?.clientWidth || 900) / 2,
    y: (container?.clientHeight || 620) / 2,
  };
};

const runGraphLayout = (cy: Core, graph: TwinCompanyGraphData) => {
  if (!isCyAlive(cy)) {
    return;
  }

  const isAllView = graph.relationshipFilter === 'all';
  const hubId = graph.hubNodeId;
  const center = getContainerCenter(cy);
  const nodeCount = graph.nodes.length;

  if (isAllView && hubId) {
    cy.layout({
      name: 'fcose',
      quality: 'default',
      randomize: true,
      animate: false,
      fit: true,
      padding: 56,
      nodeDimensionsIncludeLabels: true,
      idealEdgeLength: () => 135,
      nodeSeparation: 95,
      nodeRepulsion: () => 6200,
      edgeElasticity: () => 0.4,
      nestingFactor: 1.5,
      gravity: 0.22,
      gravityRange: 3.8,
      tile: true,
      tilingPaddingVertical: 14,
      tilingPaddingHorizontal: 14,
      packComponents: false,
      numIter: 2500,
      stop: () => {
        const hub = cy.getElementById(hubId);
        if (hub.nonempty()) {
          const currentZoom = cy.zoom();
          if (currentZoom < 0.65) {
            cy.zoom({
              level: 0.65,
              position: hub.position()
            });
            cy.center(hub);
          }
        }
      }
    } as unknown as LayoutOptions).run();
    return;
  }

  if (nodeCount <= 24 && hubId) {
    cy.layout({
      name: 'fcose',
      quality: 'default',
      randomize: true,
      animate: false,
      fit: true,
      padding: 56,
      nodeDimensionsIncludeLabels: true,
      fixedNodeConstraint: [
        {
          nodeId: hubId,
          position: { x: center.x * 1.35, y: center.y },
        },
      ],
      idealEdgeLength: () => 100,
      nodeSeparation: 72,
      nodeRepulsion: () => 7500,
      edgeElasticity: () => 0.4,
      nestingFactor: 1.1,
      gravity: 0.18,
      numIter: 2000,
    } as unknown as LayoutOptions).run();
    return;
  }

  cy.layout({
    name: 'fcose',
    quality: 'default',
    randomize: true,
    animate: false,
    fit: true,
    padding: 56,
    nodeDimensionsIncludeLabels: true,
    idealEdgeLength: () => 110,
    nodeSeparation: 96,
    nodeRepulsion: () => 7000,
    edgeElasticity: () => 0.38,
    nestingFactor: 1.0,
    gravity: 0.15,
    tile: true,
    packComponents: true,
    numIter: 2500,
  } as unknown as LayoutOptions).run();
};

const RelationshipGraph = ({
  graph,
  selectedId,
  searchQuery = '',
  fitToken = 0,
  resetToken = 0,
  isLoading = false,
  onSelectionChange,
}: RelationshipGraphProps) => {
  const styles = useRelationshipGraphStyles();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cyRef = useRef<Core | null>(null);
  const nodeSearchTokensById = useMemo(() => {
    const map = new Map<string, string[]>();
    graph.nodes.forEach((node) => map.set(node.id, node.searchTokens));
    return map;
  }, [graph.nodes]);
  const nodesById = useMemo(() => {
    const map = new Map<string, TwinUiNode>();
    graph.nodes.forEach((node) => map.set(node.id, node));
    return map;
  }, [graph.nodes]);
  const edgesById = useMemo(() => {
    const map = new Map<string, TwinUiEdge>();
    graph.edges.forEach((edge) => map.set(edge.id, edge));
    return map;
  }, [graph.edges]);

  const legendItems = useMemo(() => {
    const present = new Set(graph.nodes.map((node) => node.category));
    return Object.keys(CATEGORY_LABEL_MAP)
      .filter((key) => present.has(key))
      .map((key) => ({
        key,
        label: CATEGORY_LABEL_MAP[key],
        color: CATEGORY_COLOR_MAP[key] || themeColors.textSecondary,
      }));
  }, [graph.nodes]);

  useEffect(() => {
    if (isLoading || !containerRef.current || graph.nodes.length === 0) {
      if (cyRef.current) {
        cyRef.current.destroy();
        cyRef.current = null;
      }
      return;
    }

    const isAllView = graph.relationshipFilter === 'all';
    let cancelled = false;
    let frameId = 0;

    const cy = cytoscape({
      container: containerRef.current,
      elements: buildElements(graph),
      style: [
        {
          selector: 'node[isCompound]',
          style: {
            shape: 'round-rectangle',
            'background-color': themeColors.grey1,
            'background-opacity': 0.96,
            'border-color': 'rgba(255,255,255,0.18)',
            'border-width': 1,
            label: 'data(label)',
            color: '#ffffff',
            'font-size': 18,
            'font-weight': 700,
            'text-valign': 'top',
            'text-halign': 'center',
            'text-margin-y': -16,
            'text-background-color': 'rgba(10,14,20,0.82)',
            'text-background-opacity': 1,
            'text-background-padding': '4px',
            'text-background-shape': 'roundrectangle',
            'text-outline-width': 0,
            padding: '32px',
            'z-index': 0,
          },
        },
        {
          selector: 'node[!isCompound]',
          style: {
            'background-color': (ele) =>
              CATEGORY_COLOR_MAP[ele.data('category')] || '#6B7C93',
            label: 'data(label)',
            color: '#ffffff',
            'font-size': 14,
            'font-weight': 600,
            'text-valign': 'bottom',
            'text-halign': 'center',
            'text-margin-y': 8,
            'text-wrap': 'wrap',
            'text-max-width': '110px',
            'line-height': 1.4,
            'text-background-color': 'rgba(10,14,20,0.82)',
            'text-background-opacity': 1,
            'text-background-padding': '4px',
            'text-background-shape': 'roundrectangle',
            'text-outline-width': 0,
            width: (ele: NodeSingular) => (ele.data('isHub') ? 64 : 28),
            height: (ele: NodeSingular) => (ele.data('isHub') ? 64 : 28),
            'border-width': 1,
            'border-color': 'rgba(255,255,255,0.25)',
            'overlay-padding': 4,
            'z-index': 10,
          },
        },
        {
          selector: 'node[!isCompound]:selected',
          style: {
            'border-width': 3,
            'border-color': themeColors.lightBlue,
            width: (ele: NodeSingular) => (ele.data('isHub') ? 52 : 28),
            height: (ele: NodeSingular) => (ele.data('isHub') ? 52 : 28),
          },
        },
        {
          selector: 'edge',
          style: {
            width: 1.2,
            'line-color': 'rgba(164,167,174,0.45)',
            'target-arrow-color': 'rgba(164,167,174,0.45)',
            'target-arrow-shape': 'triangle',
            'curve-style': isAllView ? 'straight' : 'bezier',
            'arrow-scale': 0.75,
            'z-index': 5,
          },
        },
        {
          selector: 'edge[?isHistorical]',
          style: {
            'line-style': 'dashed',
            'line-dash-pattern': [6, 4],
          },
        },
        {
          selector: 'edge:selected',
          style: {
            width: 2.2,
            'line-color': themeColors.lightBlue,
            'target-arrow-color': themeColors.lightBlue,
          },
        },
        {
          selector: '.dimmed',
          style: {
            opacity: 0.16,
          },
        },
      ],
      minZoom: 0.2,
      maxZoom: 2.5,
      wheelSensitivity: 0.25,
    });

    cyRef.current = cy;

    const emitSelection = () => {
      if (!isCyAlive(cy) || cancelled) {
        return;
      }

      const selected = cy.$(':selected');
      if (selected.empty()) {
        const hub = graph.hubNodeId ? nodesById.get(graph.hubNodeId) : null;
        onSelectionChange(hub ? { kind: 'node', node: hub } : null);
        return;
      }

      const ele = selected[0];
      if (ele.isNode() && !ele.data('isCompound')) {
        const node = nodesById.get(ele.id());
        onSelectionChange(node ? { kind: 'node', node } : null);
        return;
      }

      if (ele.isEdge()) {
        const edge = edgesById.get(ele.id());
        onSelectionChange(edge ? { kind: 'edge', edge } : null);
      }
    };

    cy.on('tap', 'node[!isCompound], edge', emitSelection);
    cy.on('tap', (event) => {
      if (event.target === cy) {
        cy.elements().unselect();
        emitSelection();
      }
    });

    if (graph.hubNodeId) {
      const hub = cy.getElementById(graph.hubNodeId);
      if (hub.nonempty()) {
        hub.select();
      }
    }

    frameId = window.requestAnimationFrame(() => {
      if (cancelled || !isCyAlive(cy)) {
        return;
      }
      runGraphLayout(cy, graph);
      emitSelection();
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
      cy.destroy();
      if (cyRef.current === cy) {
        cyRef.current = null;
      }
    };
    // Re-init when graph topology or filter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    graph.ticker,
    graph.nodes,
    graph.edges,
    graph.hubNodeId,
    graph.relationshipFilter,
    isLoading,
  ]);

  useEffect(() => {
    const cy = cyRef.current;
    if (!isCyAlive(cy)) {
      return;
    }

    cy.elements().unselect();
    if (selectedId && !selectedId.startsWith('compound:')) {
      const ele = cy.getElementById(selectedId);
      if (ele.nonempty() && !ele.data('isCompound')) {
        ele.select();
      }
    }
  }, [searchQuery, selectedId]);

  useEffect(() => {
    const cy = cyRef.current;
    if (!isCyAlive(cy)) {
      return;
    }

    const query = searchQuery.trim().toLowerCase();
    cy.elements().removeClass('dimmed');
    if (!query) {
      return;
    }

    cy.elements().addClass('dimmed');
    const matchedNodes = cy.nodes('[!isCompound]').filter((node) => {
      const nodeId = String(node.id() || '').toLowerCase();
      const label = String(node.data('label') || '').toLowerCase();
      const tokens = nodeSearchTokensById.get(String(node.id() || '')) || [];
      return (
        label.includes(query) ||
        nodeId.includes(query) ||
        tokens.some((token) => token.includes(query))
      );
    });
    matchedNodes.removeClass('dimmed');
    matchedNodes.connectedEdges().removeClass('dimmed');
    matchedNodes.neighborhood('node').removeClass('dimmed');
  }, [nodeSearchTokensById, searchQuery, selectedId]);

  useEffect(() => {
    if (!fitToken) {
      return;
    }
    const cy = cyRef.current;
    if (!isCyAlive(cy)) {
      return;
    }
    // Recalculate canvas size FIRST so layout fits the new container dimensions.
    cy.resize();
    runGraphLayout(cy, graph);
  }, [fitToken, graph]);

  useEffect(() => {
    if (!resetToken) {
      return;
    }
    const cy = cyRef.current;
    if (!isCyAlive(cy)) {
      return;
    }
    cy.elements().unselect().removeClass('dimmed');
    if (graph.hubNodeId) {
      const hub = cy.getElementById(graph.hubNodeId);
      if (hub.nonempty()) {
        hub.select();
        const node = nodesById.get(graph.hubNodeId);
        onSelectionChange(node ? { kind: 'node', node } : null);
      }
    }
    runGraphLayout(cy, graph);
  }, [
    graph,
    graph.hubNodeId,
    nodesById,
    onSelectionChange,
    resetToken,
  ]);

  const showEmptyState = !isLoading && graph.nodes.length === 0;

  return (
    <Box sx={styles.container}>
      <Box sx={styles.canvas}>
        {/* Cytoscape owns this node — keep it free of React children. */}
        <Box
          ref={containerRef}
          sx={{
            ...styles.cyMount,
            visibility: isLoading || showEmptyState ? 'hidden' : 'visible',
          }}
        />
        {isLoading && (
          <Box sx={styles.emptyState}>
            <Typography variant="body1">
              {COMPONENT_LABELS.LOADING_TWIN_DATA}
            </Typography>
          </Box>
        )}
        {showEmptyState && (
          <Box sx={styles.emptyState}>
            <Box>
              <Typography variant="body1">
                {COMPONENT_LABELS.NO_TWIN_DATA(graph.ticker)}
              </Typography>
              <Typography variant="body2" sx={styles.noDataHint}>
                {COMPONENT_LABELS.NO_TWIN_DATA_HINT}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
      {!showEmptyState && !isLoading && (
        <Box sx={styles.legend}>
          {legendItems.map((item) => (
            <Box key={item.key} sx={styles.legendItem}>
              <Box
                sx={{
                  ...styles.legendDot,
                  backgroundColor: item.color,
                }}
              />
              <Typography sx={styles.legendLabel}>{item.label}</Typography>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default RelationshipGraph;
