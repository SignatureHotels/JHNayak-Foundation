import CommonContainer from '../../components/common-container/CommonContainer';
import { Box } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import SectionContainer from './components/section/SectionContainer';

const useResearchCopilotPageStyles = () => {
  const commonStyles = useCommonStyles();
  return {
    container: {
      ...commonStyles.mt(2),
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
    },
  };
};

const ResearchCopilotPage = () => {
  const styles = useResearchCopilotPageStyles();
  return (
    <CommonContainer paddingBottom={5}>
      <Box sx={styles.container}>
        <SectionContainer />
      </Box>
    </CommonContainer>
  );
};

export default ResearchCopilotPage;
