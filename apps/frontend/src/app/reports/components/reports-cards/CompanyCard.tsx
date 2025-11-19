import { Box, Typography, useTheme } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { CompanyInfo } from '../../utils/types';

interface CompanyCardProps {
  company: CompanyInfo;
}

const useCompanyCardStyles = () => {
  const theme = useTheme();

  return {
    container: {
      width: '320px',
      flexShrink: 0,
      maxWidth: '320px',
      overflow: 'hidden',
    },
    companySection: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(2),
      width: '100%',
    },
    iconContainer: {
      width: '48px',
      height: '48px',
      borderRadius: '50%',
      backgroundColor: themeColors.white,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      padding: '2px',
    },
    iconSquare: {
      width: '36px',
      height: '36px',
      borderRadius: theme.spacing(0.5),
      backgroundColor: ComponentColors.ICON_BG_BLUE,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconDiamond: {
      width: '12px',
      height: '12px',
      backgroundColor: themeColors.red,
      transform: 'rotate(45deg)',
    },
    companyInfo: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(0.5),
    },
    companyName: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '24px',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    stockPrice: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
  };
};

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
        <Typography sx={styles.companyName}>{company.name}</Typography>
        <Typography sx={styles.stockPrice}>{company.stockPrice}</Typography>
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

