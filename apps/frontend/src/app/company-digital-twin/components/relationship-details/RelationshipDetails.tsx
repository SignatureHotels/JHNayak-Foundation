import { Box, Link, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import {
  CATEGORY_LABEL_MAP,
  TwinCompanyGraphData,
  TwinUiSelection,
  buildNodeLabelLookup,
  formatEdgeRelationshipTitle,
  formatValidityRange,
  humanizeRelationshipType,
  normalizeConfidenceScore,
  resolveNodeLabel,
} from '../../utils/twinGraphModel';
import { useRelationshipDetailsStyles } from './RelationshipDetails.styles';

type RelationshipDetailsProps = {
  graph: TwinCompanyGraphData;
  selection: TwinUiSelection;
  onSelectEdge?: (edgeId: string) => void;
};

const formatConfidence = (value: number | null) => {
  const normalized = normalizeConfidenceScore(value);
  if (normalized === null || Number.isNaN(normalized)) {
    return '—';
  }
  return `${Math.round(normalized * 100)}%`;
};

const formatDate = (value: string | null) => {
  if (!value) {
    return '—';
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

const RelationshipDetails = ({
  graph,
  selection,
  onSelectEdge,
}: RelationshipDetailsProps) => {
  const styles = useRelationshipDetailsStyles();
  const nodeLabelLookup = buildNodeLabelLookup(graph.nodes);

  if (!selection) {
    return (
      <Box sx={styles.container}>
        <Box sx={styles.section}>
          <Typography variant="subtitle1" sx={styles.sectionTitle}>
            {COMPONENT_LABELS.RELEVANCE_TITLE} {graph.companyName}
          </Typography>
          <Typography variant="body2" sx={styles.sectionBody}>
            {COMPONENT_LABELS.RELEVANCE_PLACEHOLDER}
          </Typography>
        </Box>
      </Box>
    );
  }

  if (selection.kind === 'edge') {
    const { edge } = selection;
    const validity = formatValidityRange(edge.validFrom, edge.validTo);

    return (
      <Box sx={styles.container}>
        <Box sx={styles.section}>
          <Typography sx={styles.eyebrow}>
            {edge.roleLabel || humanizeRelationshipType(edge.type)}
          </Typography>
          <Typography variant="h6" sx={styles.title}>
            {formatEdgeRelationshipTitle(edge, nodeLabelLookup)}
          </Typography>
        </Box>

        <Box sx={styles.metaList}>
          <Box sx={styles.metaRow}>
            <Typography sx={styles.metaLabel}>Basis</Typography>
            <Typography sx={styles.metaValue}>
              {edge.authoritative ? 'Accepted source evidence' : 'Source evidence'}
            </Typography>
          </Box>
          <Box sx={styles.metaRow}>
            <Typography sx={styles.metaLabel}>Evidence confidence</Typography>
            <Typography sx={styles.metaValue}>
              {formatConfidence(edge.confidence)}
            </Typography>
          </Box>
          <Box sx={styles.metaRow}>
            <Typography sx={styles.metaLabel}>Published</Typography>
            <Typography sx={styles.metaValue}>
              {formatDate(edge.publishedAt)}
            </Typography>
          </Box>
          {validity && (
            <Box sx={styles.metaRow}>
              <Typography sx={styles.metaLabel}>Validity</Typography>
              <Typography sx={styles.metaValue}>{validity}</Typography>
            </Box>
          )}
        </Box>

        {edge.explanation && (
          <Box sx={styles.section}>
            <Typography variant="subtitle1" sx={styles.sectionTitle}>
              Explanation
            </Typography>
            <Typography variant="body2" sx={styles.sectionBody}>
              {edge.explanation}
            </Typography>
          </Box>
        )}

        {edge.significance && (
          <Box sx={styles.section}>
            <Typography variant="subtitle1" sx={styles.sectionTitle}>
              {COMPONENT_LABELS.RELEVANCE_TITLE} {graph.companyName}
            </Typography>
            <Typography variant="body2" sx={styles.sectionBody}>
              {edge.significance}
            </Typography>
          </Box>
        )}

        {edge.evidenceText && (
          <Box sx={styles.section}>
            <Typography variant="subtitle1" sx={styles.sectionTitle}>
              Direct evidence
            </Typography>
            <Box sx={styles.evidenceBox}>{edge.evidenceText}</Box>
          </Box>
        )}

        {edge.sourceUrl && (edge.documentTitle || edge.sourceName) && (
          <Box sx={styles.section}>
            <Typography variant="subtitle1" sx={styles.sectionTitle}>
              Open source
            </Typography>
            <Link
              href={edge.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              sx={styles.sourceLink}
            >
              {edge.documentTitle || edge.sourceName}
            </Link>
          </Box>
        )}
      </Box>
    );
  }

  const { node } = selection;
  const relatedEdges = graph.edges.filter(
    (edge) => edge.source === node.id || edge.target === node.id
  );

  return (
    <Box sx={styles.container}>
      <Box sx={styles.section}>
        <Typography sx={styles.eyebrow}>
          {CATEGORY_LABEL_MAP[node.category] || node.category}
          {node.roleLabel ? `: ${node.roleLabel}` : ''}
        </Typography>
        <Typography variant="h6" sx={styles.title}>
          {node.label}
        </Typography>
      </Box>

      {node.explanation && (
        <Box sx={styles.section}>
          <Typography variant="subtitle1" sx={styles.sectionTitle}>
            Explanation
          </Typography>
          <Typography variant="body2" sx={styles.sectionBody}>
            {node.explanation}
          </Typography>
        </Box>
      )}

      {node.significance && (
        <Box sx={styles.section}>
          <Typography variant="subtitle1" sx={styles.sectionTitle}>
            {COMPONENT_LABELS.RELEVANCE_TITLE} {graph.companyName}
          </Typography>
          <Typography variant="body2" sx={styles.sectionBody}>
            {node.significance}
          </Typography>
        </Box>
      )}

      <Box sx={styles.section}>
        <Typography variant="subtitle1" sx={styles.sectionTitle}>
          {COMPONENT_LABELS.VISIBLE_RELATIONSHIPS}
        </Typography>
        <Box sx={styles.relationshipsList}>
          {relatedEdges.length === 0 ? (
            <Typography variant="body2" sx={styles.emptyRelationships}>
              {COMPONENT_LABELS.NO_RELATIONSHIPS}
            </Typography>
          ) : (
            relatedEdges.map((edge) => {
              const counterpartId =
                edge.source === node.id ? edge.target : edge.source;
              return (
                <Box
                  key={edge.id}
                  sx={styles.relationshipRow}
                  onClick={() => onSelectEdge?.(edge.id)}
                >
                  <Typography sx={styles.relationshipLabel}>
                    {edge.roleLabel || humanizeRelationshipType(edge.type)}
                  </Typography>
                  <Typography
                    className="relationship-value"
                    sx={styles.relationshipValue}
                  >
                    {resolveNodeLabel(counterpartId, nodeLabelLookup)}
                  </Typography>
                </Box>
              );
            })
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default RelationshipDetails;
