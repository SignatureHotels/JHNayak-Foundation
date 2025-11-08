import { Box } from '@mui/material';
import { useNavbarStyles } from './Navbar.styles';
import CommonContainer from '../common-container/CommonContainer';

const Navbar = () => {
  const styles = useNavbarStyles();
  return (
    <Box sx={styles.root}>
      <CommonContainer hFull>
        <Box sx={styles.navbarFlex}>
          <Box>
            <img src={'/assets/brand-logo.png'} alt="logo" />
          </Box>
          <Box></Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default Navbar;
