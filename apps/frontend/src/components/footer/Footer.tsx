import { Box, Stack, Typography } from '@mui/material';
import CommonContainer from '../common-container/CommonContainer';
import bernaiLogo from '../../assets/bernai_logo.png';
import { useFooterStyles } from './Footer.styles';

const Footer = () => {
  const styles = useFooterStyles();

  return (
    <Box sx={styles.root}>
      <CommonContainer>
        <Stack direction="row" spacing={1} sx={styles.content}>
          <Typography variant="body2" sx={styles.poweredByText}>
            Powered by
          </Typography>
          <Box sx={styles.logoContainer}>
            <Box
              component="img"
              src={bernaiLogo}
              alt="BERN AI LAB"
              sx={styles.logo}
            />
          </Box>
        </Stack>
      </CommonContainer>
    </Box>
  );
};

export default Footer;
