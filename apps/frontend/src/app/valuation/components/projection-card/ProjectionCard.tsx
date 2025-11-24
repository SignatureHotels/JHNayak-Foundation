import { useState } from 'react';
import { Box, Typography, Button } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { COMPONENT_LABELS } from '../../utils/constants';
import { projectionCardData } from '../../mock-data/projection-card-data';
import { ProjectionScenario } from '../../utils/types';
import { formatCurrency } from '../../../../utils';
import { useProjectionCardStyles } from './ProjectionCard.styles';

const ProjectionCard = () => {
  const styles = useProjectionCardStyles();
  const [activeScenario, setActiveScenario] = useState<ProjectionScenario>(
    projectionCardData.activeScenario
  );

  const handleScenarioChange = (scenario: ProjectionScenario) => {
    setActiveScenario(scenario);
  };

  return (
    <CardLayout variant="grey" sx={styles.container}>
      <Box sx={styles.contentRow}>
        <Box sx={styles.leftSection}>
          <Typography sx={styles.title}>
            {COMPONENT_LABELS.PROJECTION}
          </Typography>
        </Box>
        <Box sx={styles.centerSection}>
          <Typography sx={styles.companyName}>
            {projectionCardData.companyName}
          </Typography>
          <Box sx={styles.metricsContainer}>
            <Typography sx={styles.metric}>
              {COMPONENT_LABELS.STOCK_PRICE}:{' '}
              {formatCurrency(projectionCardData.stockPrice, 2)}
            </Typography>
            <Typography sx={styles.separator}>|</Typography>
            <Typography sx={styles.metric}>
              {COMPONENT_LABELS.MKT_CAP} {projectionCardData.marketCap}
            </Typography>
            <Typography sx={styles.separator}>|</Typography>
            <Typography sx={styles.metric}>
              {COMPONENT_LABELS.SHARES_OUTSTANDING}:{' '}
              {projectionCardData.sharesOutstanding}
            </Typography>
          </Box>
        </Box>
        <Box sx={styles.rightSection}>
          <Button
            sx={styles.getScenarioButton(activeScenario === 'Base')}
            onClick={() => handleScenarioChange('Base')}
          >
            {COMPONENT_LABELS.BASE}
          </Button>
          <Button
            sx={styles.getScenarioButton(activeScenario === 'Bear')}
            onClick={() => handleScenarioChange('Bear')}
          >
            {COMPONENT_LABELS.BEAR}
          </Button>
          <Button
            sx={styles.getScenarioButton(activeScenario === 'Bull')}
            onClick={() => handleScenarioChange('Bull')}
          >
            {COMPONENT_LABELS.BULL}
          </Button>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default ProjectionCard;
