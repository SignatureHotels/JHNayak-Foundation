import { Box, Button, Typography } from '@mui/material';
import { useLocation, useNavigate } from 'react-router';
import { CMS_PAGES } from '@jhnayak-workspace/shared-utility';
import { useDashboardSidebarStyles } from './DashboardSidebar.styles';

const DashboardSidebar = () => {
  const styles = useDashboardSidebarStyles();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Box component="aside" sx={styles.root} aria-label="CMS pages">
      <Typography sx={styles.heading}>Pages</Typography>
      <Box component="nav" sx={styles.nav}>
        {CMS_PAGES.map((page) => {
          const path = `/dashboard/pages/${page.slug}`;
          const active =
            location.pathname === path ||
            location.pathname.startsWith(`${path}/`);

          return (
            <Button
              key={page.slug}
              fullWidth
              onClick={() => navigate(path)}
              aria-current={active ? 'page' : undefined}
              sx={{
                ...styles.link,
                ...(active ? styles.linkActive : {}),
              }}
            >
              {page.title}
            </Button>
          );
        })}
      </Box>
    </Box>
  );
};

export default DashboardSidebar;
