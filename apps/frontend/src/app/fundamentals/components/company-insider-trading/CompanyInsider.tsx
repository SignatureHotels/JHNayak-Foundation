import { Box, Typography, useTheme } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { companyInsiderTradingData } from '../../mock-data/company-insider-trading-data';

const useCompanyInsiderStyles = () => {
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
    table: {
      width: '100%',
      borderCollapse: 'collapse',
    },
    tableHeader: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '14px',
      fontWeight: 400,
      textAlign: 'left',
      padding: theme.spacing(1, 1.5),
      borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    tableCell: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      padding: theme.spacing(1, 1.5),
      borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    typeBuy: {
      color: themeColors.green,
      fontSize: '14px',
      fontWeight: 400,
    },
    typeSale: {
      color: themeColors.red,
      fontSize: '14px',
      fontWeight: 400,
    },
  };
};

const CompanyInsider = () => {
  const styles = useCompanyInsiderStyles();
  const { transactions } = companyInsiderTradingData;

  const formatPrice = (price: number) => {
    return `$${price.toFixed(2)}`;
  };

  const formatTransacted = (transacted: number) => {
    return transacted.toLocaleString();
  };

  const formatValue = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(1)}k`;
    }
    return `$${value}`;
  };

  return (
    <CardLayout variant="black" sx={styles.container}>
      <Box sx={styles.content}>
        <Typography sx={styles.title}>Company Insider Trading</Typography>
        <Box component="table" sx={styles.table}>
          <Box component="thead">
            <Box component="tr">
              <Box component="th" sx={styles.tableHeader}>
                Name
              </Box>
              <Box component="th" sx={styles.tableHeader}>
                Date
              </Box>
              <Box component="th" sx={styles.tableHeader}>
                Type
              </Box>
              <Box component="th" sx={styles.tableHeader}>
                Price
              </Box>
              <Box component="th" sx={styles.tableHeader}>
                Transacted
              </Box>
              <Box component="th" sx={styles.tableHeader}>
                Value
              </Box>
            </Box>
          </Box>
          <Box component="tbody">
            {transactions.map((transaction, index) => (
              <Box key={index} component="tr">
                <Box component="td" sx={styles.tableCell}>
                  {transaction.name}
                </Box>
                <Box component="td" sx={styles.tableCell}>
                  {transaction.date}
                </Box>
                <Box component="td" sx={styles.tableCell}>
                  <Typography
                    sx={
                      transaction.type === 'Buy'
                        ? styles.typeBuy
                        : styles.typeSale
                    }
                  >
                    {transaction.type}
                  </Typography>
                </Box>
                <Box component="td" sx={styles.tableCell}>
                  {formatPrice(transaction.price)}
                </Box>
                <Box component="td" sx={styles.tableCell}>
                  {formatTransacted(transaction.transacted)}
                </Box>
                <Box component="td" sx={styles.tableCell}>
                  {formatValue(transaction.value)}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default CompanyInsider;
