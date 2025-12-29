import { Box, Typography, CircularProgress } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import {
  formatCurrency,
  formatNumber,
  formatCurrencyCompact,
} from '../../../../utils';
import { useCompanyInsiderTrading } from '../../../../api-hooks/fundamentals/useCompanyInsiderTrading';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { formatShortDate } from '../../../../utils/formater/formatDate';
import { useCompanyInsiderStyles } from './CompanyInsider.styles';

const CompanyInsider = () => {
  const styles = useCompanyInsiderStyles();
  const { stockId } = useStockFromTicker();
  const { data: transactions, isLoading } = useCompanyInsiderTrading(stockId);
  // Remove mock data usage
  // const { transactions } = companyInsiderTradingData;

  if (isLoading) {
    return (
      <CardLayout variant="black" sx={styles.container}>
        <Box sx={{ ...styles.content, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px' }}>
          <CircularProgress color="inherit" />
        </Box>
      </CardLayout>
    );
  }

  if (!transactions || transactions.length === 0) {
    return (
      <CardLayout variant="black" sx={styles.container}>
        <Box sx={styles.content}>
          <Typography variant="h5" sx={styles.title}>
            Company Insider Trading
          </Typography>
          <Box sx={{ p: 2, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            <Typography variant="body2" color="textSecondary">
              No insider trading data available.
            </Typography>
          </Box>
        </Box>
      </CardLayout>
    );
  }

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
                  {transaction.insider_name || '-'}
                </Box>
                <Box component="td" sx={styles.tableCell}>
                  {transaction.trade_date ? formatShortDate(transaction.trade_date) : '-'}
                </Box>
                <Box component="td" sx={styles.tableCell}>
                  <Typography
                    variant="body2"
                    sx={
                      (transaction.trade_type || '').toLowerCase() === 'buy'
                        ? styles.typeBuy
                        : styles.typeSale
                    }
                  >
                    {transaction.trade_type || '-'}
                  </Typography>
                </Box>
                <Box component="td" sx={styles.tableCell}>
                  {transaction.price ? formatCurrency(transaction.price, 2) : '-'}
                </Box>
                <Box component="td" sx={styles.tableCell}>
                  {transaction.quantity ? formatNumber(transaction.quantity) : '-'}
                </Box>
                <Box component="td" sx={styles.tableCell}>
                  {transaction.value ? formatCurrencyCompact(transaction.value) : '-'}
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
