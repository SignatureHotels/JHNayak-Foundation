import { useState } from 'react';
import { Button, Stack, Box, Typography } from '@mui/material';
import { IngestionTriggerResponse } from '@ef-workspace/shared-utility';
import Icon from '@mdi/react';
import { mdiViewListOutline } from '@mdi/js';
import { ComponentIcons } from '../../utils/constants';
import { CurrencyDropdown } from '../currency-dropdown';
import { LastTimeIndicator } from '../lasttime-indicator';
import { useSectionHeaderComponentStyles } from './SectionHeaderComponent.styles';

import NewPortfolioModal from '../newportfolio-modal/NewPortfolioModal';
import { AddedStockSummary } from '../add-stocks/ExistingStockNtification';

interface SectionHeaderComponentProps {
  viewMode: 'market' | 'portfolio';
  onViewModeChange: (mode: 'market' | 'portfolio') => void;
  countries?: any[];
  selectedCountry?: string;
  onSelectCountry?: (country: string) => void;
  lastUpdated?: string;
  onIngestionTriggered?: (response: IngestionTriggerResponse, existingMetadata?: AddedStockSummary[]) => void;
  onOpenIngestionJobs?: () => void;
}

const SectionHeaderComponent = ({
  viewMode,
  onViewModeChange,
  countries,
  selectedCountry,
  onSelectCountry,
  lastUpdated,
  onIngestionTriggered,
  onOpenIngestionJobs,
}: SectionHeaderComponentProps) => {
  const [modalOpen, setModalOpen] = useState(false);
  const styles = useSectionHeaderComponentStyles();

  const handleToggle = () => {
    onViewModeChange(viewMode === 'market' ? 'portfolio' : 'market');
  };

  const handleOpenModal = () => {
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  return (
    <>
      <Stack direction="row" sx={styles.headerStack}>
        <Stack direction="row" sx={styles.toggleContainer} onClick={handleToggle}>
          <Typography variant="body2" sx={styles.toggleLabel(viewMode === 'portfolio')}>
            Portfolio
          </Typography>
          <Box sx={styles.toggleSwitch(viewMode === 'market')} />
          <Typography variant="body2" sx={styles.toggleLabel(viewMode === 'market')}>
            Market
          </Typography>
        </Stack>

        <LastTimeIndicator lastUpdated={lastUpdated} />

        <Button
          startIcon={<Icon path={mdiViewListOutline} size={0.9} />}
          sx={styles.ingestionJobsButton}
          onClick={onOpenIngestionJobs}
        >
          Ingestion Jobs
        </Button>
        <Button
          startIcon={<Icon path={ComponentIcons.PLUS} size={1} />}
          sx={styles.newPortfolioButton}
          onClick={handleOpenModal}
        >
          New Portfolio
        </Button>
        <CurrencyDropdown />
      </Stack>
      {modalOpen && (
        <NewPortfolioModal
          open={modalOpen}
          onClose={handleCloseModal}
          onIngestionTriggered={onIngestionTriggered}
        />
      )}
    </>
  );
};

export default SectionHeaderComponent;
