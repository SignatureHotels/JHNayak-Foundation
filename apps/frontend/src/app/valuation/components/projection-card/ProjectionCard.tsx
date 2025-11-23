import { useState } from 'react';
import { Box, Typography, Button, useTheme, alpha } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { projectionCardData } from '../../mock-data/projection-card-data';
import { ProjectionScenario } from '../../utils/types';
import { formatCurrency } from '../../../../utils';

const useProjectionCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingY(2),
      ...commonStyles.paddingX(3),
    },
    contentRow: {
      ...commonStyles.flexRowGap(3),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      position: 'relative',
    },
    leftSection: {
      flexShrink: 0,
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize || '18px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.h5.fontWeight || 600,
      lineHeight: 1.25,
    },
    centerSection: {
      ...commonStyles.flexColumnGap(1),
      flex: 1,
      ...commonStyles.flexAlignCenter,
    },
    companyName: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize || '18px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.h5.fontWeight || 600,
      lineHeight: 1.25,
      textAlign: 'center',
    },
    metricsContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexWrap: 'wrap',
    },
    metric: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.caption.fontSize || '12px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.caption.fontWeight || 400,
      lineHeight: 1.5,
    },
    separator: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.caption.fontSize || '12px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      ...commonStyles.mx(0.5),
    },
    rightSection: {
      ...commonStyles.flexRowGap(1),
      flexShrink: 0,
    },
    scenarioButton: (isActive: boolean) => ({
      border: isActive
        ? `1px solid ${themeColors.lightBlue}`
        : '1px solid transparent',
      color: themeColors.lightBlue,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingY(0.75),
      ...commonStyles.paddingX(2),
      textTransform: 'none',
      minWidth: 'auto',
      backgroundColor: 'transparent',
      fontSize: theme.typography.body2.fontSize || '14px',
      fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
      fontWeight: theme.typography.body2.fontWeight || 400,
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
        border: `1px solid ${themeColors.lightBlue}`,
      },
    }),
  };
};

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
            sx={styles.scenarioButton(activeScenario === 'Base')}
            onClick={() => handleScenarioChange('Base')}
          >
            {COMPONENT_LABELS.BASE}
          </Button>
          <Button
            sx={styles.scenarioButton(activeScenario === 'Bear')}
            onClick={() => handleScenarioChange('Bear')}
          >
            {COMPONENT_LABELS.BEAR}
          </Button>
          <Button
            sx={styles.scenarioButton(activeScenario === 'Bull')}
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
