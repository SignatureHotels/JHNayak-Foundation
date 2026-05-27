import { Box, Typography } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { DocumentViewMode, QuarterlyReportGroup } from '../../utils/types';
import { MicroPortCard } from './';
import { useMicroPortStyles } from './MicroPort.styles';

interface MicroPortProps {
  selectedGroup: QuarterlyReportGroup | null;
  onGroupSelect: (group: QuarterlyReportGroup) => void;
  onDocumentSummarySelect: (group: QuarterlyReportGroup) => void;
  onDocumentPdfSelect: (group: QuarterlyReportGroup) => void;
  documentViewMode: DocumentViewMode;
  groups: QuarterlyReportGroup[];
  ticker: string;
  companyName: string;
}

const getQuarterColor = (quarter: string) => {
  switch (quarter) {
    case 'Q1':
      return COMPONENT_COLORS.Q1_COLOR;
    case 'Q2':
      return COMPONENT_COLORS.Q2_COLOR;
    case 'Q3':
      return COMPONENT_COLORS.Q3_COLOR;
    case 'Q4':
      return COMPONENT_COLORS.Q4_COLOR;
    default:
      return COMPONENT_COLORS.Q3_COLOR;
  }
};

const MicroPort = ({
  selectedGroup,
  onGroupSelect,
  onDocumentSummarySelect,
  onDocumentPdfSelect,
  documentViewMode,
  groups,
  ticker,
  companyName,
}: MicroPortProps) => {
  const styles = useMicroPortStyles();

  const companyInfo = groups.length > 0 ? groups[0] : null;

  return (
    <Box sx={styles.container}>
      {/* Header Card */}
      <CardLayout variant="black" sx={styles.headerCard}>
        <Box sx={styles.headerContent}>
          <Box sx={styles.companyIcon}>
            <Box sx={styles.iconInner}>
              <Box sx={styles.iconSquare}>
                <Box sx={styles.iconDiamond} />
              </Box>
            </Box>
          </Box>
          <Box sx={styles.headerText}>
            <Typography sx={styles.companyName}>
              {companyName || companyInfo?.company_name || 'Microport'} ({ticker || companyInfo?.ticker})
            </Typography>
            <Typography sx={styles.companyPrice}>
              {companyInfo?.currency_code} {companyInfo?.stock_price || ''}
            </Typography>
          </Box>
        </Box>
      </CardLayout>

      {/* Quarterly Reports List */}
      <Box sx={styles.reportsList}>
        {groups.map((group) => {
          const isSelected = selectedGroup?.id === group.id;
          return (
            <MicroPortCard
              key={group.id}
              group={group}
              isSelected={isSelected}
              onGroupSelect={onGroupSelect}
              onDocumentSummarySelect={onDocumentSummarySelect}
              onDocumentPdfSelect={onDocumentPdfSelect}
              documentViewMode={documentViewMode}
              quarterColor={getQuarterColor(group.quarter)}
            />
          );
        })}
      </Box>
    </Box>
  );
};

export default MicroPort;
