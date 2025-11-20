import { useState, lazy, Suspense } from 'react';
import { Button, Stack, useTheme, CircularProgress, Box } from '@mui/material';
import Icon from '@mdi/react';
import { useCommonStyles } from '../../../assets/styles/commonStyles';
import { themeColors } from '../../../theme/palette';
import { ComponentIcons } from '../utils/constants';
import CountryDropdown from './country-dropdown/CountryDropdown';
import CurrencyDropdown from './currency-dropdown/CurrencyDropdown';

const NewPortfolioModal = lazy(() => import('./newportfolio-modal/NewPortfolioModal'));

const useSectionHeaderComponentStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    newPortfolioButton: {
      border: `1px solid ${themeColors.lightBlue}`,
      color: themeColors.lightBlue,
      borderRadius: theme.spacing(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      backgroundColor: 'transparent',
      '&:hover': {
        backgroundColor: 'rgba(79, 195, 247, 0.1)',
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
      <Stack direction="row" gap={2} alignItems="center">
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
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '200px',
              }}
            >
              <CircularProgress />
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
