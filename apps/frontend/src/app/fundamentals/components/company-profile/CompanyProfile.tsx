import { Box, Typography } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { companyProfileData } from '../../mock-data/company-profile-data';
import { formatNumber } from '../../../../utils';
import { useCompanyProfileStyles } from './CompanyProfile.styles';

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

  return (
    <CardLayout variant="black" sx={styles.container}>
      <Box sx={styles.content}>
        <Typography variant="h5" sx={styles.title}>
          Company Profile
        </Typography>
        <Box sx={styles.detailsContainer}>
          <Box sx={styles.detailRow}>
            <Typography variant="body2" sx={styles.detailLabel}>
              Chairman:
            </Typography>
            <Typography variant="body2" sx={styles.detailValue}>
              {chairman}
            </Typography>
          </Box>
          <Box sx={styles.detailRow}>
            <Typography variant="body2" sx={styles.detailLabel}>
              Website:
            </Typography>
            <Typography
              variant="body2"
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
            <Typography variant="body2" sx={styles.detailLabel}>
              Sector:
            </Typography>
            <Typography variant="body2" sx={styles.detailValue}>
              {sector}
            </Typography>
          </Box>
          <Box sx={styles.detailRow}>
            <Typography variant="body2" sx={styles.detailLabel}>
              Industry:
            </Typography>
            <Typography variant="body2" sx={styles.detailValue}>
              {industry}
            </Typography>
          </Box>
          <Box sx={styles.detailRow}>
            <Typography variant="body2" sx={styles.detailLabel}>
              Full Time Employees:
            </Typography>
            <Typography variant="body2" sx={styles.detailValue}>
              {formatNumber(fullTimeEmployees)}
            </Typography>
          </Box>
          <Box sx={styles.detailRow}>
            <Typography variant="body2" sx={styles.detailLabel}>
              Beta:
            </Typography>
            <Typography variant="body2" sx={styles.detailValue}>
              {beta}
            </Typography>
          </Box>
          <Box sx={styles.detailRow}>
            <Typography variant="body2" sx={styles.detailLabel}>
              Piotroski Score:
            </Typography>
            <Typography variant="body2" sx={styles.piotroskiScore}>
              {piotroskiScore} | ({piotroskiRating})
            </Typography>
          </Box>
        </Box>
        <Typography variant="body2" sx={styles.description}>
          {description}
        </Typography>
      </Box>
    </CardLayout>
  );
};

export default CompanyProfile;
