import { Box, Button } from '@mui/material';
import { useLocation, useNavigate } from 'react-router';
import { useStockAnalysisTabsStyles } from './StockAnalysisTabs.styles';

const tabs = [
  { id: 'insights', label: 'Insights', path: '/stock-analysis/insights' },
  {
    id: 'fundamentals',
    label: 'Fundamentals',
    path: '/stock-analysis/fundamentals',
  },
  {
    id: 'technical-indicator',
    label: 'Technical Indicator',
    path: '/stock-analysis/technical-indicator',
  },
  {
    id: 'digital-twin',
    label: 'Digital Twin',
    path: '/stock-analysis/digital-twin',
  },
  {
    id: 'chatroom-listening',
    label: 'Chatroom Listening',
    path: '/stock-analysis/chatroom-listening',
  },
  {
    id: 'research-copilot',
    label: 'Research Copilot',
    path: '/stock-analysis/analytics-copilot',
  },
  { id: 'valuation', label: 'Valuation', path: '/stock-analysis/valuation' },
  {
    id: 'transcripts',
    label: 'Transcripts',
    path: '/stock-analysis/transcripts',
  },
  { id: 'reports', label: 'Reports', path: '/stock-analysis/reports' },
];

const StockAnalysisTabs = () => {
  const styles = useStockAnalysisTabsStyles();
  const location = useLocation();
  const navigate = useNavigate();

  // Determine active tab based on current route
  const getActiveTab = () => {
    const currentPath = location.pathname;
    const activeTab = tabs.find((tab) => currentPath === tab.path);
    return activeTab?.id || 'insights'; // Default to 'insights'
  };

  const activeTab = getActiveTab();

  const handleTabClick = (path: string) => {
    navigate(path);
  };

  return (
    <Box sx={styles.container}>
      <Box sx={styles.tabsContainer}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Button
              key={tab.id}
              onClick={() => handleTabClick(tab.path)}
              sx={styles.tab(isActive)}
            >
              {tab.label}
            </Button>
          );
        })}
      </Box>
    </Box>
  );
};

export default StockAnalysisTabs;
