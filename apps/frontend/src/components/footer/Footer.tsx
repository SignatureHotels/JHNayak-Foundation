import { Box, Stack, Typography } from '@mui/material';
import CommonContainer from '../common-container/CommonContainer';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import bernaiLogo from '../../assets/bernai_logo.png';

const useFooterStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    root: {
      backgroundColor: themeColors.black,
      height: '80px',
      width: '100%',
      display: 'flex',
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      borderTop: `1px solid rgba(255, 255, 255, 0.1)`,
      borderBottom: `1px solid rgba(255, 255, 255, 0.1)`,
    },
    content: {
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    poweredByText: {
      color: 'rgb(255, 255, 255)',
    },
    logoContainer: {
      ...commonStyles.flexAlignCenter,
    },
    logo: {
      height: 'auto',
      maxHeight: '40px',
      width: 'auto',
    },
  };
};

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
