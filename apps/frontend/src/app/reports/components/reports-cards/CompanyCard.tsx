import { Box, Typography } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { CompanyInfo } from '../../utils/types';
import { useCompanyCardStyles } from './ReportsCards.styles';

interface CompanyCardProps {
  company: CompanyInfo;
}

const CompanyCard = ({ company }: CompanyCardProps) => {
  const styles = useCompanyCardStyles();

  const companySection = (
    <Box sx={styles.companySection}>
      <Box sx={styles.iconContainer}>
        <Box sx={styles.iconSquare}>
          <Box sx={styles.iconDiamond} />
        </Box>
      </Box>
      <Box sx={styles.companyInfo}>
        <Typography variant="h4" sx={styles.companyName}>{company.name}</Typography>
        <Typography variant="body2" sx={styles.stockPrice}>{company.stockPrice}</Typography>
      </Box>
    </Box>
  );

  return (
    <CardLayout variant="black" sx={styles.container}>
      <SectionHeader title={companySection} />
    </CardLayout>
  );
};

export default CompanyCard;

