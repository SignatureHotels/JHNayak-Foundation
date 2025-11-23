import { useState, lazy, Suspense } from 'react';
import { Button, Stack, Box } from '@mui/material';
import Icon from '@mdi/react';
import { LoadingFallbackComponents } from '../../../../components';
import { ComponentIcons } from '../../utils/constants';
import { CountryDropdown } from '../country-dropdown';
import { CurrencyDropdown } from '../currency-dropdown';
import { LastTimeIndicator } from '../lasttime-indicator';
import { useSectionHeaderComponentStyles } from './SectionHeaderComponent.styles';

const NewPortfolioModal = lazy(
  () => import('../newportfolio-modal/NewPortfolioModal')
);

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
