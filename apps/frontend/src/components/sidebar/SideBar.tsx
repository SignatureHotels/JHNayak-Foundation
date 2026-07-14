import { Box, IconButton, Typography } from '@mui/material';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import Icon from '@mdi/react';
import {
  mdiChartPieOutline,
  mdiChartLine,
  mdiChartTimelineVariant,
  mdiChatOutline,
  mdiBookOpenPageVariant,
  mdiCurrencyUsd,
  mdiFileChartOutline,
  mdiEqualBox,
  mdiChevronLeft,
  mdiCubeOutline,
} from '@mdi/js';
import { useSidebarStyles } from './SideBar.styles';
import { useSidebar } from './SidebarContext';
import { themeColors } from '../../theme/palette';

const menuItems = [
  {
    id: 'insights',
    label: 'Insights',
    path: '/stock-analysis/insights',
    icon: mdiChartPieOutline,
  },
  {
    id: 'technical-indicator',
    label: 'Technical Indicator',
    path: '/stock-analysis/technical-indicator',
    icon: mdiChartTimelineVariant,
  },
  {
    id: 'fundamentals',
    label: 'Fundamentals',
    path: '/stock-analysis/fundamentals',
    icon: mdiChartLine,
  },
  {
    id: 'digital-twin',
    label: 'Digital Twin',
    path: '/stock-analysis/digital-twin',
    icon: mdiCubeOutline,
  },
  {
    id: 'chatroom-listening',
    label: 'Chatroom Listening',
    path: '/stock-analysis/chatroom-listening',
    icon: mdiChatOutline,
  },
  {
    id: 'research-copilot',
    label: 'Research Copilot',
    path: '/stock-analysis/analytics-copilot',
    icon: mdiBookOpenPageVariant,
  },
  {
    id: 'valuation',
    label: 'Valuation',
    path: '/stock-analysis/valuation',
    icon: mdiCurrencyUsd,
  },
  {
    id: 'transcripts',
    label: 'Transcript',
    path: '/stock-analysis/transcripts',
    icon: mdiEqualBox,
  },
  {
    id: 'reports',
    label: 'Reports',
    path: '/stock-analysis/reports',
    icon: mdiFileChartOutline,
  },
];

const SideBar = () => {
  const styles = useSidebarStyles();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isCollapsed, setIsCollapsed } = useSidebar();

  const handleItemClick = (path: string) => {
    // Preserve ticker parameter when switching tabs
    const ticker = searchParams.get('ticker');
    if (ticker) {
      navigate(`${path}?ticker=${encodeURIComponent(ticker)}`);
    } else {
      navigate(path);
    }
  };

  const handleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const getActiveItem = () => {
    const currentPath = location.pathname;
    return (
      menuItems.find((item) => currentPath === item.path)?.id || 'insights'
    );
  };

  const activeItem = getActiveItem();

  return (
    <Box sx={styles.sidebar(isCollapsed)}>
      <Box sx={styles.header}>
        {!isCollapsed && <Box sx={styles.spacer} />}
        <IconButton
          onClick={handleCollapse}
          sx={styles.collapseButton}
          size="small"
        >
          <Box sx={styles.chevronIcon(isCollapsed)}>
            <Icon path={mdiChevronLeft} size={1} color={themeColors.white} />
          </Box>
        </IconButton>
      </Box>

      <Box sx={styles.menuContainer}>
        {menuItems.map((item) => {
          const isActive = activeItem === item.id;
          return (
            <Box
              key={item.id}
              onClick={() => handleItemClick(item.path)}
              sx={styles.menuItem(isActive, isCollapsed)}
            >
              {isActive && <Box sx={styles.activeIndicator} />}
              <Icon
                path={item.icon}
                size={1.25}
                color={isActive ? themeColors.lightBlue : themeColors.white}
              />
              {!isCollapsed && (
                <Typography variant="body1" sx={styles.menuItemText(isActive)}>
                  {item.label}
                </Typography>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default SideBar;
