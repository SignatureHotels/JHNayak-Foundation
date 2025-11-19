import { Box, Typography, Chip, useTheme } from '@mui/material';
import { ComponentLabels, ComponentColors } from '../../utils/constants';
import { TabType } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface TabsProps {
  activeTab: TabType;
  onTabClick: (tab: TabType) => void;
}

const useTabsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    tabsSection: {
      ...commonStyles.flexRowGap(2),
      flexShrink: 0,
    },
    tab: (isActive: boolean) => ({
      padding: `${theme.spacing(0.75)} ${theme.spacing(1.5)}`,
      cursor: 'pointer',
      borderRadius: theme.spacing(0.5),
      backgroundColor: isActive ? 'rgba(79, 195, 247, 0.15)' : 'transparent',
      border: isActive
        ? `1px solid ${ComponentColors.ICON_PRIMARY}`
        : '1px solid transparent',
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
      transition: 'all 0.2s ease',
      '&:hover': {
        backgroundColor: isActive
          ? 'rgba(79, 195, 247, 0.15)'
          : 'rgba(255, 255, 255, 0.05)',
      },
    }),
    tabText: (isActive: boolean) => ({
      color: ComponentColors.ICON_PRIMARY,
      fontSize: '14px',
      fontWeight: isActive ? 600 : 400,
      lineHeight: 1.5,
    }),
    aiChip: {
      backgroundColor: ComponentColors.ICON_PRIMARY,
      color: ComponentColors.TEXT_WHITE,
      fontSize: '10px',
      height: '20px',
      fontWeight: 500,
      borderRadius: theme.spacing(2.5),
      '& .MuiChip-label': {
        padding: '0 8px',
        fontSize: '10px',
      },
    },
  };
};

const Tabs = ({ activeTab, onTabClick }: TabsProps) => {
  const styles = useTabsStyles();

  return (
    <Box sx={styles.tabsSection}>
      <Box
        sx={styles.tab(activeTab === 'summary')}
        onClick={() => onTabClick('summary')}
      >
        <Typography sx={styles.tabText(activeTab === 'summary')}>
          {ComponentLabels.PRESENTATION}
        </Typography>
        {activeTab === 'summary' && (
          <Chip
            label={ComponentLabels.AI_GENERATED}
            size="small"
            sx={styles.aiChip}
          />
        )}
      </Box>
      <Box
        sx={styles.tab(activeTab === 'full-transcript')}
        onClick={() => onTabClick('full-transcript')}
      >
        <Typography sx={styles.tabText(activeTab === 'full-transcript')}>
          {ComponentLabels.QA}
        </Typography>
      </Box>
    </Box>
  );
};

export default Tabs;
