import { Box, Typography, Chip } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { TabType } from '../../utils/types';
import { useTabsStyles } from './Summary.styles';

interface TabsProps {
  activeTab: TabType;
  onTabClick: (tab: TabType) => void;
  rightContent?: React.ReactNode;
}

const Tabs = ({ activeTab, onTabClick, rightContent }: TabsProps) => {
  const styles = useTabsStyles();

  return (
    <Box sx={styles.tabsSection}>
      <Box
        sx={styles.getTab(activeTab === 'summary')}
        onClick={() => onTabClick('summary')}
      >
        <Typography sx={styles.getTabText(activeTab === 'summary')}>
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
        sx={styles.getTab(activeTab === 'full-transcript')}
        onClick={() => onTabClick('full-transcript')}
      >
        <Typography sx={styles.getTabText(activeTab === 'full-transcript')}>
          {COMPONENT_LABELS.QA}
        </Typography>
      </Box>
      {rightContent && <Box sx={{ ml: 'auto' }}>{rightContent}</Box>}
    </Box>
  );
};

export default Tabs;
