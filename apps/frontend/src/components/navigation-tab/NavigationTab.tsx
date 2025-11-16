import { Box, Button, Typography } from '@mui/material';
import { useNavigate, useLocation } from 'react-router';
import CommonContainer from '../common-container/CommonContainer';
import { useNavigationTabStyles } from './NavigationTab.styles';

interface TabItem {
  label: string;
  path: string;
}

const tabs: TabItem[] = [
  { label: 'Portfolio', path: '/portfolio' },
  { label: 'Stock Analysis', path: '/stock-analysis' },
  { label: 'Research Copilot', path: '/research-copilot' },
  { label: 'Earnings', path: '/earnings' },
];

const NavigationTab = () => {
  const styles = useNavigationTabStyles();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Box sx={styles.root}>
      <CommonContainer>
        <Box sx={styles.container}>
          {tabs.map((tab) => {
            const isActive = location.pathname === tab.path;
            return (
              <Button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                sx={{
                  ...styles.tabButton,
                  ...(isActive
                    ? styles.activeTabButton
                    : styles.inactiveTabButton),
                }}
              >
                <Typography variant="body1" component="span">
                  {tab.label}
                </Typography>
              </Button>
            );
          })}
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default NavigationTab;
