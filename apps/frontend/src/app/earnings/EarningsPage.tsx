import { SectionHeader } from '../../components';
import CommonContainer from '../../components/common-container/CommonContainer';
import { Typography } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';

const EarningsPage = () => {
  const commonStyles = useCommonStyles();
  return (
    <CommonContainer paddingBottom={5}>
      <SectionHeader title="Earnings" />
      
      <Typography variant="h4" color="whiteText" sx={commonStyles.mt(3)}>
        Welcome to Earnings
      </Typography>
      <Typography variant="body1" color="whiteText" sx={commonStyles.mt(2)}>
        View earnings reports and upcoming earnings announcements.
      </Typography>
    </CommonContainer>
  );
};

export default EarningsPage;

