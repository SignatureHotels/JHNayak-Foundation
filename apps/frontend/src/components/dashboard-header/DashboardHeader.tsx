import { Box, Button, IconButton, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiMagnify } from '@mdi/js';
import { useNavigate } from 'react-router';
import CommonContainer from '../common-container/CommonContainer';
import { themeColors } from '../../theme/palette';
import { useLogout } from '../../api-hooks/auth/useAuth';
import { useDashboardHeaderStyles } from './DashboardHeader.styles';

const DashboardHeader = () => {
  const styles = useDashboardHeaderStyles();
  const navigate = useNavigate();
  const logout = useLogout();

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <Box component="header" sx={styles.root}>
      <CommonContainer hFull>
        <Box sx={styles.row}>
          <Typography component="h1" sx={styles.title}>
            Dashboard
          </Typography>
          <Box sx={styles.actions}>
            <IconButton aria-label="Search" sx={styles.iconButton} size="small">
              <Icon
                path={mdiMagnify}
                size={0.95}
                color={themeColors.neutralMid}
              />
            </IconButton>
            <Button sx={styles.logoutButton} onClick={handleLogout}>
              Log out
            </Button>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default DashboardHeader;
