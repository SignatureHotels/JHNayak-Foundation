import { Box, Stack, Typography, useTheme, alpha } from '@mui/material';
import CommonContainer from '../common-container/CommonContainer';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import bernaiLogo from '../../assets/bernai_logo.png';

const useFooterStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      backgroundColor: themeColors.black,
      height: theme.spacing(10), // 80px
      width: '100%',
      display: 'flex',
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    content: {
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    poweredByText: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontWeight: theme.typography.body2.fontWeight,
      fontFamily: theme.typography.fontFamily,
    },
    logoContainer: {
      ...commonStyles.flexAlignCenter,
    },
    logo: {
      height: 'auto',
      maxHeight: theme.spacing(5), // 40px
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
