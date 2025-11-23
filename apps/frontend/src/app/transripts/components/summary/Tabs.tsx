import { Box, Typography, Chip, useTheme, alpha } from '@mui/material';
import { COMPONENT_LABELS, COMPONENT_COLORS } from '../../utils/constants';
import { TabType } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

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
      ...commonStyles.paddingY(0.75),
      ...commonStyles.paddingX(1.5),
      cursor: 'pointer',
      ...commonStyles.borderRadius(0.5),
      backgroundColor: isActive
        ? alpha(themeColors.lightBlue, 0.15)
        : 'transparent',
      border: isActive
        ? `1px solid ${COMPONENT_COLORS.ICON_PRIMARY}`
        : '1px solid transparent',
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      transition: 'all 0.2s ease',
      '&:hover': {
        backgroundColor: isActive
          ? alpha(themeColors.lightBlue, 0.15)
          : alpha(themeColors.white, 0.05),
      },
    }),
    tabText: (isActive: boolean) => ({
      color: COMPONENT_COLORS.ICON_PRIMARY,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: isActive
        ? theme.typography.h6.fontWeight
        : theme.typography.body2.fontWeight,
      lineHeight: 1.5,
    }),
    aiChip: {
      backgroundColor: COMPONENT_COLORS.ICON_PRIMARY,
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      height: theme.spacing(2.5),
      fontWeight: theme.typography.button.fontWeight,
      ...commonStyles.borderRadius(2.5),
      '& .MuiChip-label': {
        padding: `0 ${theme.spacing(1)}`,
        fontSize: theme.typography.caption.fontSize,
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
          {COMPONENT_LABELS.PRESENTATION}
        </Typography>
        {activeTab === 'summary' && (
          <Chip
            label={COMPONENT_LABELS.AI_GENERATED}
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
          {COMPONENT_LABELS.QA}
        </Typography>
      </Box>
    </Box>
  );
};

export default Tabs;
