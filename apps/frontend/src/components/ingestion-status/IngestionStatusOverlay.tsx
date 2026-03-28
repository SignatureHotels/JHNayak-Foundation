import React from 'react';
import { Box, Typography, CircularProgress, Paper, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { mdiClose, mdiCheckCircle, mdiAlertCircle } from '@mdi/js';
import { useIngestionStatus } from '../../api-hooks/portfolio/useIngestionStatus';
import { themeColors } from '../../theme/palette';

interface IngestionStatusOverlayProps {
  jobId: number | null;
  onClose: () => void;
  onSuccess?: (tickers: string[]) => void;
}

export const IngestionStatusOverlay: React.FC<IngestionStatusOverlayProps> = ({
  jobId,
  onClose,
  onSuccess,
}) => {
  const { data, isLoading } = useIngestionStatus(jobId);

  React.useEffect(() => {
    if (data?.status === 'success') {
      onSuccess?.(data.tickers);
    }
  }, [data?.status, data?.tickers, onSuccess]);

  if (!jobId && !isLoading) return null;

  const status = data?.status || 'running';
  const tickers = data?.tickers?.join(', ') || 'Stock';

  return (
    <Paper
      elevation={3}
      sx={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        zIndex: 2000,
        borderRadius: '12px',
        minWidth: '320px',
        border: '1px solid',
        borderColor: status === 'failed' ? 'error.light' : 'divider',
        backgroundColor: 'background.paper',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {status === 'running' && <CircularProgress size={24} thickness={4} sx={{ color: themeColors.lightBlue }} />}
        {status === 'success' && <Icon path={mdiCheckCircle} size={1} color={themeColors.green} />}
        {status === 'failed' && <Icon path={mdiAlertCircle} size={1} color={themeColors.red} />}
      </Box>

      <Box sx={{ flex: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          {status === 'running' && `Ingesting ${tickers}...`}
          {status === 'success' && `Successfully added ${tickers}`}
          {status === 'failed' && `Failed to ingest ${tickers}`}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
          {status === 'running' && 'This typically takes ~40 seconds.'}
          {status === 'success' && 'Data is now available.'}
          {status === 'failed' && (data?.error_message || 'Please try again later.')}
        </Typography>
      </Box>

      <IconButton size="small" onClick={onClose} sx={{ color: themeColors.textSecondary }}>
        <Icon path={mdiClose} size={0.7} />
      </IconButton>
    </Paper>
  );
};
