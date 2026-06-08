import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import TechnicalIndicatorHeader from './components/technical-indicator-header/TechnicalIndicatorHeader';
import { useTechnicalIndicatorPageStyles } from './TechnicalIndicatorPage.styles';

const TechnicalIndicatorPage = () => {
  const styles = useTechnicalIndicatorPageStyles();

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <Box sx={styles.pageContentWrapper}>
            <Box sx={styles.headerWrapper}>
              <TechnicalIndicatorHeader />
            </Box>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default TechnicalIndicatorPage;
