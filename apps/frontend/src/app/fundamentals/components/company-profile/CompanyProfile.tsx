import { Box, Typography, CircularProgress } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { formatNumber } from '../../../../utils';
import { useCompanyProfileStyles } from './CompanyProfile.styles';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useCompanyProfile } from '../../../../api-hooks/fundamentals/useCompanyProfile';
import {
  COMPONENT_LABELS,
  FINANCIAL_RATING_MAP,
  DEFAULT_VALUES,
} from '../../utils/constants';

const CompanyProfile = () => {
  const styles = useCompanyProfileStyles();
  const { stockId } = useStockFromTicker();
  const {
    data: companyProfile,
    isLoading,
    ref: profileRef,
  } = useCompanyProfile(stockId);

  // Helper to get financial rating from score
  const getFinancialRating = (score: string | null | undefined): string => {
    if (!score) return DEFAULT_VALUES.NOT_AVAILABLE;
    return FINANCIAL_RATING_MAP[score.toUpperCase()] || score;
  };

  if (isLoading) {
    return (
      <Box ref={profileRef}>
        <CardLayout variant="black" sx={styles.container}>
          <Box sx={styles.content}>
            <Typography variant="h5" sx={styles.title}>
              {COMPONENT_LABELS.COMPANY_PROFILE}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', padding: 4 }}>
              <CircularProgress size={24} />
            </Box>
          </Box>
        </CardLayout>
      </Box>
    );
  }

  if (!companyProfile) {
    return (
      <Box ref={profileRef}>
        <CardLayout variant="black" sx={styles.container}>
          <Box sx={styles.content}>
            <Typography variant="h5" sx={styles.title}>
              {COMPONENT_LABELS.COMPANY_PROFILE}
            </Typography>
            <Typography variant="body2" sx={styles.description}>
              {DEFAULT_VALUES.NOT_AVAILABLE}
            </Typography>
          </Box>
        </CardLayout>
      </Box>
    );
  }

  // Use API data directly - no mapping needed
  const financialRating = getFinancialRating(
    companyProfile.financial_score?.toString()
  );

  return (
    <Box ref={profileRef}>
      <CardLayout variant="black" sx={styles.container} height="500px">
        <Box sx={styles.content}>
          <Typography variant="h5" sx={styles.title}>
            {COMPONENT_LABELS.COMPANY_PROFILE}
          </Typography>
          <Box sx={styles.detailsContainer}>
            <Box sx={styles.detailRow}>
              <Typography variant="body2" sx={styles.detailLabel}>
                {COMPONENT_LABELS.CHAIRMAN}:
              </Typography>
              <Typography variant="body2" sx={styles.detailValue}>
                {companyProfile.ceo || DEFAULT_VALUES.NOT_AVAILABLE}
              </Typography>
            </Box>
            <Box sx={styles.detailRow}>
              <Typography variant="body2" sx={styles.detailLabel}>
                {COMPONENT_LABELS.WEBSITE}:
              </Typography>
              <Typography
                variant="body2"
                component="a"
                href={companyProfile.website || DEFAULT_VALUES.NO_WEBSITE}
                target="_blank"
                rel="noopener noreferrer"
                sx={styles.websiteLink}
              >
                {companyProfile.website || DEFAULT_VALUES.NOT_AVAILABLE}
              </Typography>
            </Box>
            <Box sx={styles.detailRow}>
              <Typography variant="body2" sx={styles.detailLabel}>
                {COMPONENT_LABELS.SECTOR}:
              </Typography>
              <Typography variant="body2" sx={styles.detailValue}>
                {companyProfile.sector || DEFAULT_VALUES.NOT_AVAILABLE}
              </Typography>
            </Box>
            <Box sx={styles.detailRow}>
              <Typography variant="body2" sx={styles.detailLabel}>
                {COMPONENT_LABELS.INDUSTRY}:
              </Typography>
              <Typography variant="body2" sx={styles.detailValue}>
                {companyProfile.industry || DEFAULT_VALUES.NOT_AVAILABLE}
              </Typography>
            </Box>
            <Box sx={styles.detailRow}>
              <Typography variant="body2" sx={styles.detailLabel}>
                {COMPONENT_LABELS.FULL_TIME_EMPLOYEES}:
              </Typography>
              <Typography variant="body2" sx={styles.detailValue}>
                {formatNumber(companyProfile.full_time_employees ?? 0)}
              </Typography>
            </Box>
            <Box sx={styles.detailRow}>
              <Typography variant="body2" sx={styles.detailLabel}>
                {COMPONENT_LABELS.BETA}:
              </Typography>
              <Typography variant="body2" sx={styles.detailValue}>
                {companyProfile.beta !== null &&
                companyProfile.beta !== undefined
                  ? Number(companyProfile.beta).toFixed(2)
                  : DEFAULT_VALUES.NOT_AVAILABLE}
              </Typography>
            </Box>
            <Box sx={styles.detailRow}>
              <Typography variant="body2" sx={styles.detailLabel}>
                {COMPONENT_LABELS.PIOTROSKI_SCORE}:
              </Typography>
              <Typography variant="body2" sx={styles.piotroskiScore}>
                {companyProfile.financial_score !== null &&
                companyProfile.financial_score !== undefined
                  ? `${companyProfile.financial_score}/10`
                  : DEFAULT_VALUES.NOT_AVAILABLE}
              </Typography>
            </Box>
          </Box>
          <Typography variant="body2" sx={styles.description}>
            {companyProfile.description || DEFAULT_VALUES.NO_DESCRIPTION}
          </Typography>
        </Box>
      </CardLayout>
    </Box>
  );
};

export default CompanyProfile;
