import { Box, useTheme } from '@mui/material';
import { alertsData } from '../../mock-data/alerts';
import { COMPONENT_COLORS, COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { SectionHeader } from '../../../../components/section-header';
import AlertCard from './AlertCard';

const useAlertsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.backgroundColor(themeColors.black),
      flex: 1,
      minHeight: 0,
      width: '100%',
      maxHeight: '880px',
      overflowY: 'auto',
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      // Hide scrollbar for Chrome, Safari and Opera
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      // Hide scrollbar for IE, Edge and Firefox
      scrollbarWidth: 'none', // Firefox
      msOverflowStyle: 'none', // IE and Edge
    },
    divider: {
      height: '1px',
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BORDER_DEFAULT),
      ...commonStyles.my(2),
    },
    alertsList: {
      ...commonStyles.flexColumnGap(0),
    },
  };
};

const Alerts = () => {
  const styles = useAlertsStyles();

  return (
    <CardLayout variant="black" sx={styles.container}>
      <SectionHeader title={COMPONENT_LABELS.ALERTS} innerHeader />
      <Box sx={styles.divider} />
      <Box sx={styles.alertsList}>
        {alertsData.map((alert, index) => (
          <Box key={alert.id}>
            <AlertCard alert={alert} />
            {index < alertsData.length - 1 && <Box sx={styles.divider} />}
          </Box>
        ))}
      </Box>
    </CardLayout>
  );
};

export default Alerts;
