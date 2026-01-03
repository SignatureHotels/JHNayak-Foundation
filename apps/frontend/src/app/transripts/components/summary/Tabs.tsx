import { Box, Typography, Chip } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { useTabsStyles } from './Summary.styles';
import { TabItem } from '../../utils/types';

interface TabsProps {
  activeTab: string;
  onTabClick: (tab: string) => void;
  tabs: TabItem[];
  rightContent?: React.ReactNode;
}

const Tabs = ({ activeTab, onTabClick, tabs, rightContent }: TabsProps) => {
  const styles = useTabsStyles();

  return (
    <Box sx={styles.tabsSection}>
      {tabs.map((tab) => (
        <Box
          key={tab.id}
          sx={styles.getTab(activeTab === tab.id)}
          onClick={() => onTabClick(tab.id)}
        >
          <Typography sx={styles.getTabText(activeTab === tab.id)}>
            {tab.label}
          </Typography>
          {tab.isAiGenerated && activeTab === tab.id && (
            <Chip
              label={COMPONENT_LABELS.AI_GENERATED}
              size="small"
              sx={styles.aiChip}
            />
          )}
        </Box>
      ))}
      {rightContent && <Box sx={{ ml: 'auto' }}>{rightContent}</Box>}
    </Box>
  );
};

export default Tabs;
