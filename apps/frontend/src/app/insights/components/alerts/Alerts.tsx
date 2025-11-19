import { Box, useTheme } from '@mui/material';
import { alertsData } from '../../mock-data/alerts';
import { ComponentColors, ComponentLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { SectionHeader } from '../../../../components/section-header';
import AlertCard from './AlertCard';

const useAlertsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.backgroundColor(ComponentColors.BG_BLACK),
      flex: 1,
      minHeight: 0,
      width: '320px',
      maxHeight: '880px',
      overflowY: 'auto',
      padding: theme.spacing(2),
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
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
      ...commonStyles.backgroundColor(ComponentColors.BORDER_DEFAULT),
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
      <SectionHeader title={ComponentLabels.ALERTS} innerHeader />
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
