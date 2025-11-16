import { SectionHeader } from '../../components';
import CommonContainer from '../../components/common-container/CommonContainer';
import { Typography } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';

const StockAnalysisPage = () => {
  const commonStyles = useCommonStyles();
  return (
    <CommonContainer paddingBottom={5}>
      <SectionHeader title="Stock Analysis" />
      
      <Typography variant="h4" color="whiteText" sx={commonStyles.mt(3)}>
        Welcome to Stock Analysis
      </Typography>
      <Typography variant="body1" color="whiteText" sx={commonStyles.mt(2)}>
        Analyze stocks with detailed metrics and insights.
      </Typography>
    </CommonContainer>
  );
};

export default StockAnalysisPage;

