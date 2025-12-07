import { Box, Typography } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { companyInsiderTradingData } from '../../mock-data/company-insider-trading-data';
import {
  formatCurrency,
  formatNumber,
  formatCurrencyCompact,
} from '../../../../utils';
import { useCompanyInsiderStyles } from './CompanyInsider.styles';

const CompanyInsider = () => {
  const styles = useCompanyInsiderStyles();
  const { transactions } = companyInsiderTradingData;

  return (
    <CardLayout variant="black" sx={styles.container}>
      <Box sx={styles.content}>
        <Typography variant="h5" sx={styles.title}>
          Company Insider Trading
        </Typography>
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
                    variant="body2"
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
                  {formatCurrency(transaction.price, 2)}
                </Box>
                <Box component="td" sx={styles.tableCell}>
                  {formatNumber(transaction.transacted)}
                </Box>
                <Box component="td" sx={styles.tableCell}>
                  {formatCurrencyCompact(transaction.value)}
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
