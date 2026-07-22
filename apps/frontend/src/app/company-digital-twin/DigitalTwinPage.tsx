import { useCallback, useEffect, useState } from 'react';
import { Box, Dialog, IconButton, Tooltip } from '@mui/material';
import { mdiChevronLeft, mdiChevronRight } from '@mdi/js';
import Icon from '@mdi/react';
import DigitalTwinHeader from './components/digital-twin-header/DigitalTwinHeader';
import RelationshipToolbar from './components/relationship-toolbar';
import RelationshipGraph from './components/relationship-graph';
import RelationshipDetails from './components/relationship-details';
import EvidenceLibrary from './components/evidence-library';
import { useTwinCompanyGraph } from './hooks/useTwinCompanyGraph';
import {
  DEFAULT_RELATIONSHIP_FILTER,
  RelationshipFilterValue,
} from './utils/constants';
import { TwinUiSelection } from './utils/twinGraphModel';
import { useDigitalTwinPageStyles } from './DigitalTwinPage.styles';

const DigitalTwinPage = () => {
  const styles = useDigitalTwinPageStyles();
  const [relationshipFilter, setRelationshipFilter] =
    useState<RelationshipFilterValue>(DEFAULT_RELATIONSHIP_FILTER);
  const [searchNodes, setSearchNodes] = useState('');
  const [selection, setSelection] = useState<TwinUiSelection>(null);
  const [fitToken, setFitToken] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [isDetailsPanelOpen, setIsDetailsPanelOpen] = useState(false);
  const [isEvidenceModalOpen, setIsEvidenceModalOpen] = useState(false);

  const {
    graph,
    filterOptions,
    defaultFilter,
    hasData,
    requestedTicker,
    isTickerSupported,
    isLoading,
  } = useTwinCompanyGraph(relationshipFilter);

  useEffect(() => {
    const isValidFilter = filterOptions.some(
      (option) => option.value === relationshipFilter
    );
    if (!isValidFilter) {
      setRelationshipFilter(defaultFilter);
    }
  }, [defaultFilter, filterOptions, graph.ticker, relationshipFilter]);

  useEffect(() => {
    setRelationshipFilter(defaultFilter);
    setSearchNodes('');
    setSelection(null);
  }, [defaultFilter, graph.ticker, requestedTicker]);

  // When the details panel opens or closes, give the DOM one animation frame
  // to apply the new CSS grid columns, then resize and refit the cytoscape graph.
  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      setFitToken((v) => v + 1);
    });
    return () => cancelAnimationFrame(frameId);
  }, [isDetailsPanelOpen]);

  const handleSelectEdge = useCallback(
    (edgeId: string) => {
      const edge = graph.edges.find((item) => item.id === edgeId) || null;
      if (edge) {
        setSelection({ kind: 'edge', edge });
      }
    },
    [graph.edges]
  );

  return (
    <Box sx={styles.pageContainer}>
      <Box sx={styles.contentContainer}>
        <Box sx={styles.pageContentWrapper}>
          <Box sx={styles.headerWrapper}>
            <DigitalTwinHeader />
          </Box>

          <Box sx={styles.toolbarWrapper}>
            <RelationshipToolbar
              relationshipFilter={relationshipFilter}
              onRelationshipFilterChange={setRelationshipFilter}
              filterOptions={filterOptions}
              searchNodes={searchNodes}
              onSearchNodesChange={setSearchNodes}
              entityCount={graph.nodes.length}
              relationshipCount={graph.edges.length}
              onFitGraph={() => setFitToken((value) => value + 1)}
              onResetFocus={() => setResetToken((value) => value + 1)}
            />
          </Box>

          <Box sx={styles.mainContentWrapper(isDetailsPanelOpen)}>
            <Box sx={styles.graphWrapper}>
              <RelationshipGraph
                graph={graph}
                isLoading={isLoading}
                selectedId={
                  selection?.kind === 'node'
                    ? selection.node.id
                    : selection?.kind === 'edge'
                    ? selection.edge.id
                    : graph.hubNodeId
                }
                searchQuery={searchNodes}
                fitToken={fitToken}
                resetToken={resetToken}
                onSelectionChange={setSelection}
              />

              {/* Panel toggle button — floats at right edge of graph */}
              <Tooltip
                title={isDetailsPanelOpen ? 'Hide details' : 'Show details'}
                placement="left"
              >
                <IconButton
                  size="small"
                  onClick={() => setIsDetailsPanelOpen((v) => !v)}
                  sx={styles.detailsToggleButton}
                  aria-label={
                    isDetailsPanelOpen
                      ? 'Hide details panel'
                      : 'Show details panel'
                  }
                >
                  <Icon
                    path={isDetailsPanelOpen ? mdiChevronRight : mdiChevronLeft}
                    size={0.75}
                  />
                </IconButton>
              </Tooltip>
            </Box>

            {isDetailsPanelOpen && (
              <Box sx={styles.detailsWrapper}>
                <RelationshipDetails
                  graph={graph}
                  selection={hasData && isTickerSupported ? selection : null}
                  onSelectEdge={handleSelectEdge}
                />
              </Box>
            )}
          </Box>

          <Box sx={styles.evidenceWrapper}>
            <EvidenceLibrary
              hasTwinData={hasData && isTickerSupported}
              isTwinLoading={isLoading}
              requestedTicker={requestedTicker}
              onOpenModal={() => setIsEvidenceModalOpen(true)}
            />
          </Box>

          <Dialog
            fullScreen
            open={isEvidenceModalOpen}
            onClose={() => setIsEvidenceModalOpen(false)}
            PaperProps={{
              sx: {
                backgroundColor: '#000000',
              },
            }}
          >
            <EvidenceLibrary
              isModalMode
              hasTwinData={hasData && isTickerSupported}
              isTwinLoading={isLoading}
              requestedTicker={requestedTicker}
              onCloseModal={() => setIsEvidenceModalOpen(false)}
            />
          </Dialog>
        </Box>
      </Box>
    </Box>
  );
};

export default DigitalTwinPage;
