import { Box } from '@mui/material';
import { useNavbarStyles } from './Navbar.styles';
import CommonContainer from '../common-container/CommonContainer';
import { FadeWrapper } from '../fade-wrapper';

const Navbar = () => {
  const styles = useNavbarStyles();
  return (
    <FadeWrapper>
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
    </FadeWrapper>
  );
};

export default Navbar;
