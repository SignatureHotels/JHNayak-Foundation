import { useState, lazy, Suspense } from 'react';
import { Button, Stack, useTheme, Box, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { useCommonStyles } from '../../../assets/styles/commonStyles';
import { themeColors } from '../../../theme/palette';
import { LoadingFallbackComponents } from '../../../components';
import { ComponentIcons } from '../utils/constants';
import CountryDropdown from './country-dropdown/CountryDropdown';
import CurrencyDropdown from './currency-dropdown/CurrencyDropdown';
import LastTimeIndicator from './LastTimeIndicator';

const NewPortfolioModal = lazy(
  () => import('./newportfolio-modal/NewPortfolioModal')
);

const useSectionHeaderComponentStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerStack: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    newPortfolioButton: {
      border: `1px solid ${themeColors.lightBlue}`,
      color: themeColors.lightBlue,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      backgroundColor: 'transparent',
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
        border: `1px solid ${themeColors.lightBlue}`,
      },
      '& .MuiSvgIcon-root': {
        color: themeColors.lightBlue,
      },
    },
  };
};

const SectionHeaderComponent = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const styles = useSectionHeaderComponentStyles();

  const handleOpenModal = () => {
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  return (
    <>
      <Stack direction="row" sx={styles.headerStack}>
        <LastTimeIndicator />
        <Button
          startIcon={<Icon path={ComponentIcons.PLUS} size={1} />}
          sx={styles.newPortfolioButton}
          onClick={handleOpenModal}
        >
          New Portfolio
        </Button>
        <CountryDropdown />
        <CurrencyDropdown />
      </Stack>
      {modalOpen && (
        <Suspense
          fallback={
            <Box>
              <LoadingFallbackComponents />
            </Box>
          }
        >
          <NewPortfolioModal open={modalOpen} onClose={handleCloseModal} />
        </Suspense>
      )}
    </>
  );
};

export default SectionHeaderComponent;
