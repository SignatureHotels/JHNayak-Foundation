import { Box, Typography, useTheme, alpha } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { companyProfileData } from '../../mock-data/company-profile-data';

const useCompanyProfileStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      ...commonStyles.flexColumnGap(0),
    },
    content: {
      ...commonStyles.flexColumnGap(2),
      padding: theme.spacing(2),
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize || '18px',
      fontWeight: theme.typography.h5.fontWeight || 600,
      lineHeight: 1.25,
    },
    detailsContainer: {
      ...commonStyles.flexColumnGap(1.5),
      width: '100%',
    },
    detailRow: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignStart,
      width: '100%',
    },
    detailLabel: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
      textAlign: 'left',
      flexShrink: 0,
      minWidth: theme.spacing(17.5), // 140px / 8 = 17.5
    },
    detailValue: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
      textAlign: 'left',
      flex: 1,
      wordBreak: 'break-word',
    },
    websiteLink: {
      color: themeColors.lightBlue,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
      textDecoration: 'none',
      '&:hover': {
        textDecoration: 'underline',
      },
    },
    piotroskiScore: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
    },
    description: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.6,
      textAlign: 'left',
      ...commonStyles.mt(1),
    },
  };
};

const CompanyProfile = () => {
  const styles = useCompanyProfileStyles();
  const {
    chairman,
    website,
    sector,
    industry,
    fullTimeEmployees,
    beta,
    piotroskiScore,
    piotroskiRating,
    description,
  } = companyProfileData;

  const formatEmployees = (count: number) => {
    return count.toLocaleString();
  };

  return (
    <CardLayout variant="black" sx={styles.container}>
      <Box sx={styles.content}>
        <Typography sx={styles.title}>Company Profile</Typography>
        <Box sx={styles.detailsContainer}>
          <Box sx={styles.detailRow}>
            <Typography sx={styles.detailLabel}>Chairman:</Typography>
            <Typography sx={styles.detailValue}>{chairman}</Typography>
          </Box>
          <Box sx={styles.detailRow}>
            <Typography sx={styles.detailLabel}>Website:</Typography>
            <Typography
              component="a"
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              sx={styles.websiteLink}
            >
              {website}
            </Typography>
          </Box>
          <Box sx={styles.detailRow}>
            <Typography sx={styles.detailLabel}>Sector:</Typography>
            <Typography sx={styles.detailValue}>{sector}</Typography>
          </Box>
          <Box sx={styles.detailRow}>
            <Typography sx={styles.detailLabel}>Industry:</Typography>
            <Typography sx={styles.detailValue}>{industry}</Typography>
          </Box>
          <Box sx={styles.detailRow}>
            <Typography sx={styles.detailLabel}>
              Full Time Employees:
            </Typography>
            <Typography sx={styles.detailValue}>
              {formatEmployees(fullTimeEmployees)}
            </Typography>
          </Box>
          <Box sx={styles.detailRow}>
            <Typography sx={styles.detailLabel}>Beta:</Typography>
            <Typography sx={styles.detailValue}>{beta}</Typography>
          </Box>
          <Box sx={styles.detailRow}>
            <Typography sx={styles.detailLabel}>Piotroski Score:</Typography>
            <Typography sx={styles.piotroskiScore}>
              {piotroskiScore} | ({piotroskiRating})
            </Typography>
          </Box>
        </Box>
        <Typography sx={styles.description}>{description}</Typography>
      </Box>
    </CardLayout>
  );
};

export default CompanyProfile;
