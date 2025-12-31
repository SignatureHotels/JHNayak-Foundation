import { Box, Typography, Button } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { COMPONENT_LABELS } from '../../utils/constants';
import { ProjectionScenario } from '../../utils/types';
import { formatCurrency, formatNumber } from '../../../../utils';
import { useProjectionCardStyles } from './ProjectionCard.styles';

interface ProjectionCardProps {
  activeScenario: ProjectionScenario;
  onScenarioChange: (scenario: ProjectionScenario) => void;
  stockPrice?: number;
  marketCap?: number;
  sharesOutstanding?: number;
  companyName?: string;
  currencyCode?: string;
}

const ProjectionCard = ({
  activeScenario,
  onScenarioChange,
  stockPrice = 0,
  marketCap = 0,
  sharesOutstanding = 0,
  companyName = '',
  currencyCode,
}: ProjectionCardProps) => {
  const styles = useProjectionCardStyles();

  return (
    <CardLayout variant="grey" sx={styles.container}>
      <Box sx={styles.contentRow}>
        <Box sx={styles.leftSection}>
          <Typography variant="h5" sx={styles.title}>
            {COMPONENT_LABELS.PROJECTION}
          </Typography>
        </Box>
        <Box sx={styles.centerSection}>
          <Typography variant="h5" sx={styles.companyName}>
            {companyName}
          </Typography>
          <Box sx={styles.metricsContainer}>
            <Typography variant="caption" sx={styles.metric}>
              {COMPONENT_LABELS.STOCK_PRICE}:{' '}
              {formatCurrency(stockPrice, 2, currencyCode)}
            </Typography>
            <Typography variant="caption" sx={styles.separator}>|</Typography>
            <Typography variant="caption" sx={styles.metric}>
              {COMPONENT_LABELS.MKT_CAP} {formatNumber(marketCap)}
            </Typography>
            <Typography variant="caption" sx={styles.separator}>|</Typography>
            <Typography variant="caption" sx={styles.metric}>
              {COMPONENT_LABELS.SHARES_OUTSTANDING}:{' '}
              {formatNumber(sharesOutstanding)}
            </Typography>
          </Box>
        </Box>
        <Box sx={styles.rightSection}>
          <Button
            sx={styles.getScenarioButton(activeScenario === 'Base')}
            onClick={() => onScenarioChange('Base')}
          >
            {COMPONENT_LABELS.BASE}
          </Button>
          <Button
            sx={styles.getScenarioButton(activeScenario === 'Bear')}
            onClick={() => onScenarioChange('Bear')}
          >
            {COMPONENT_LABELS.BEAR}
          </Button>
          <Button
            sx={styles.getScenarioButton(activeScenario === 'Bull')}
            onClick={() => onScenarioChange('Bull')}
          >
            {COMPONENT_LABELS.BULL}
          </Button>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default ProjectionCard;
