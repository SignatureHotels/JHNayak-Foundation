import { useState } from 'react';
import { Box, Typography, Button, useTheme } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { ComponentColors, ComponentLabels } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { projectionCardData } from '../../mock-data/projection-card-data';
import { ProjectionScenario } from '../../utils/types';

const useProjectionCardStyles = () => {
  const theme = useTheme();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      borderRadius: theme.spacing(1),
      padding: `${theme.spacing(2)} ${theme.spacing(3)}`,
    },
    leftSection: {
      flexShrink: 0,
    },
    title: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '18px',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    centerSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1),
      flex: 1,
      alignItems: 'center',
    },
    companyName: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '18px',
      fontWeight: 600,
      lineHeight: 1.25,
      textAlign: 'center',
    },
    metricsContainer: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(1),
      alignItems: 'center',
      justifyContent: 'center',
      flexWrap: 'wrap',
    },
    metric: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '12px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    separator: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '12px',
      margin: `0 ${theme.spacing(0.5)}`,
    },
    rightSection: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(1),
      flexShrink: 0,
    },
    scenarioButton: (isActive: boolean) => ({
      border: isActive
        ? `1px solid ${ComponentColors.BUTTON_BORDER}`
        : '1px solid transparent',
      color: ComponentColors.BUTTON_TEXT,
      borderRadius: theme.spacing(0.75),
      padding: `${theme.spacing(0.75)} ${theme.spacing(2)}`,
      textTransform: 'none',
      minWidth: 'auto',
      backgroundColor: 'transparent',
      fontSize: '14px',
      fontWeight: 400,
      '&:hover': {
        backgroundColor: 'rgba(79, 195, 247, 0.1)',
        border: `1px solid ${ComponentColors.BUTTON_BORDER}`,
      },
    }),
  };
};

const ProjectionCard = () => {
  const theme = useTheme();
  const styles = useProjectionCardStyles();
  const [activeScenario, setActiveScenario] = useState<ProjectionScenario>(
    projectionCardData.activeScenario
  );

  const handleScenarioChange = (scenario: ProjectionScenario) => {
    setActiveScenario(scenario);
  };

  return (
    <CardLayout variant="grey" sx={styles.container}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing(3),
          width: '100%',
          position: 'relative',
        }}
      >
        <Box sx={styles.leftSection}>
          <Typography sx={styles.title}>
            {ComponentLabels.PROJECTION}
          </Typography>
        </Box>
        <Box sx={styles.centerSection}>
          <Typography sx={styles.companyName}>
            {projectionCardData.companyName}
          </Typography>
          <Box sx={styles.metricsContainer}>
            <Typography sx={styles.metric}>
              {ComponentLabels.STOCK_PRICE}: $
              {projectionCardData.stockPrice.toFixed(2)}
            </Typography>
            <Typography sx={styles.separator}>|</Typography>
            <Typography sx={styles.metric}>
              {ComponentLabels.MKT_CAP} {projectionCardData.marketCap}
            </Typography>
            <Typography sx={styles.separator}>|</Typography>
            <Typography sx={styles.metric}>
              {ComponentLabels.SHARES_OUTSTANDING}:{' '}
              {projectionCardData.sharesOutstanding}
            </Typography>
          </Box>
        </Box>
        <Box sx={styles.rightSection}>
          <Button
            sx={styles.scenarioButton(activeScenario === 'Base')}
            onClick={() => handleScenarioChange('Base')}
          >
            {ComponentLabels.BASE}
          </Button>
          <Button
            sx={styles.scenarioButton(activeScenario === 'Bear')}
            onClick={() => handleScenarioChange('Bear')}
          >
            {ComponentLabels.BEAR}
          </Button>
          <Button
            sx={styles.scenarioButton(activeScenario === 'Bull')}
            onClick={() => handleScenarioChange('Bull')}
          >
            {ComponentLabels.BULL}
          </Button>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default ProjectionCard;
