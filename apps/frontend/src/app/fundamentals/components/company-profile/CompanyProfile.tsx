import { Box, Typography, useTheme } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { ComponentColors } from '../../utils/constants';
import { companyProfileData } from '../../mock-data/company-profile-data';

const useCompanyProfileStyles = () => {
  const theme = useTheme();

  return {
    container: {
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
    },
    content: {
      padding: theme.spacing(2),
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(2),
    },
    title: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '18px',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    detailsContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1.5),
      width: '100%',
    },
    detailRow: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'flex-start',
      width: '100%',
      gap: theme.spacing(2),
    },
    detailLabel: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
      textAlign: 'left',
      flexShrink: 0,
      minWidth: '140px',
    },
    detailValue: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
      textAlign: 'left',
      flex: 1,
      wordBreak: 'break-word',
    },
    websiteLink: {
      color: ComponentColors.ICON_PRIMARY,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
      textDecoration: 'none',
      '&:hover': {
        textDecoration: 'underline',
      },
    },
    piotroskiScore: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    description: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.6,
      textAlign: 'left',
      marginTop: theme.spacing(1),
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
