import React, { useMemo } from 'react';
import {
  Modal,
  Box,
  Typography,
  IconButton,
  Button,
  alpha,
  useTheme,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiClose, mdiCheckCircle, mdiInformationOutline } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';

/**
 * Shown in the post-add success modal. The API does not expose a `marketName` field;
 * for rows hydrated from `getPortfolioStocksDetails`, this is filled from
 * `country_name_display` (then `country_name`), i.e. the same country tab label as in Market Stocks.
 */
export interface AddedStockSummary {
  ticker: string;
  companyName: string;
  /** Display country: from portfolio row `country_name_display` / `country_name` when available; else user/market context (e.g. "Global"). */
  marketName: string;
  status: 'Added' | 'Ingesting';
}

export type SuccessSummaryModalVariant = 'full_success' | 'ingestion_track';

interface SuccessSummaryModalProps {
  open: boolean;
  onClose: () => void;
  stocks: AddedStockSummary[];
  variant?: SuccessSummaryModalVariant;
  onOpenIngestionJobs?: () => void;
}

const SuccessSummaryModal = ({
  open,
  onClose,
  stocks,
  variant = 'full_success',
  onOpenIngestionJobs,
}: SuccessSummaryModalProps) => {
  const theme = useTheme();
  const isIngestionTrack = variant === 'ingestion_track';

  const uniqueMarkets = useMemo(() => {
    const markets = stocks.map((s) => s.marketName).filter(Boolean);
    const uniq = Array.from(new Set(markets));
    const nonGlobal = uniq.filter(
      (m) =>
        m !== 'Global' &&
        m !== '—' &&
        m.trim() !== ''
    );
    if (nonGlobal.length > 0) return nonGlobal;
    return uniq;
  }, [stocks]);

  const hasIngestingStocks = useMemo(() => {
    return stocks.some((s) => s.status === 'Ingesting');
  }, [stocks]);

  const styles = {
    modalPaper: {
      backgroundColor: themeColors.grey2,
      color: themeColors.primaryText,
      width: '95%',
      maxWidth: 500,
      borderRadius: theme.spacing(1.5),
      display: 'flex',
      flexDirection: 'column' as const,
      boxShadow: `0 24px 56px rgba(0,0,0,0.65), 0 0 0 1px ${alpha(
        themeColors.white,
        0.06
      )}`,
      outline: 'none',
      overflow: 'hidden',
      border: `1px solid ${alpha(themeColors.white, 0.08)}`,
    },
    modalHeader: {
      padding: theme.spacing(2, 3),
      flexShrink: 0,
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
      borderBottom: `1px solid ${alpha(themeColors.white, 0.06)}`,
      backgroundColor: alpha(themeColors.black, 0.35),
    },
    modalContent: {
      padding: theme.spacing(1, 4, 4, 4),
      display: 'flex',
      flexDirection: 'column' as const,
      alignItems: 'center',
      textAlign: 'center' as const,
    },
    iconContainer: {
      width: 64,
      height: 64,
      borderRadius: '50%',
      backgroundColor: alpha(themeColors.green, 0.14),
      border: `1px solid ${alpha(themeColors.green, 0.35)}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: theme.spacing(3),
    },
    title: {
      fontWeight: 700,
      fontSize: '1.25rem',
      marginBottom: theme.spacing(1.5),
      color: themeColors.primaryText,
      letterSpacing: '-0.01em',
    },
    message: {
      color: alpha(themeColors.primaryText, 0.78),
      fontSize: '0.95rem',
      lineHeight: 1.65,
      marginBottom: theme.spacing(3),
    },
    marketHighlight: {
      color: themeColors.lightBlue,
      fontWeight: 600,
    },
    infoBox: {
      backgroundColor: alpha(themeColors.lightBlue, 0.08),
      border: `1px solid ${alpha(themeColors.lightBlue, 0.22)}`,
      borderRadius: theme.spacing(1),
      padding: theme.spacing(1.5, 2),
      display: 'flex',
      alignItems: 'flex-start',
      gap: 1.5,
      width: '100%',
      textAlign: 'left' as const,
      marginBottom: theme.spacing(3),
    },
    infoText: {
      fontSize: '0.85rem',
      color: alpha(themeColors.primaryText, 0.82),
      lineHeight: 1.45,
    },
    trackIconWrap: {
      width: 64,
      height: 64,
      borderRadius: '50%',
      backgroundColor: alpha(themeColors.lightBlue, 0.14),
      border: `1px solid ${alpha(themeColors.lightBlue, 0.28)}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: theme.spacing(3),
    },
    stockListWrap: {
      width: '100%',
      maxHeight: 220,
      overflowY: 'auto' as const,
      borderRadius: theme.spacing(1),
      border: `1px solid ${alpha(themeColors.white, 0.08)}`,
      backgroundColor: alpha(themeColors.black, 0.35),
      marginBottom: theme.spacing(2),
      py: 0.5,
    },
    stockListRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing(2),
      py: theme.spacing(1),
      px: theme.spacing(2),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.05)}`,
      '&:last-of-type': {
        borderBottom: 'none',
      },
    },
    stockListTicker: {
      fontWeight: 600,
      fontSize: '0.875rem',
      color: themeColors.primaryText,
      textAlign: 'left' as const,
      minWidth: 0,
      wordBreak: 'break-word' as const,
    },
    stockListCountry: {
      fontSize: '0.8125rem',
      color: alpha(themeColors.primaryText, 0.72),
      flexShrink: 0,
      textAlign: 'right' as const,
    },
    stockListCaption: {
      fontSize: '0.75rem',
      color: alpha(themeColors.primaryText, 0.55),
      width: '100%',
      textAlign: 'left' as const,
      marginBottom: theme.spacing(1),
    },
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        '& .MuiBackdrop-root': {
          backgroundColor: 'rgba(6, 10, 16, 0.78)',
          backdropFilter: 'blur(6px)',
        },
      }}
      disableEscapeKeyDown
    >
      <Box sx={styles.modalPaper}>
        <Box sx={styles.modalHeader}>
          <IconButton
            onClick={onClose}
            size="small"
            sx={{
              color: alpha(themeColors.primaryText, 0.65),
              '&:hover': {
                color: themeColors.primaryText,
                backgroundColor: alpha(themeColors.white, 0.06),
              },
            }}
          >
            <Icon path={mdiClose} size={0.8} />
          </IconButton>
        </Box>

        <Box sx={styles.modalContent}>
          {isIngestionTrack ? (
            <>
              <Box sx={styles.trackIconWrap}>
                <Icon
                  path={mdiInformationOutline}
                  size={2}
                  color={themeColors.lightBlue}
                />
              </Box>

              <Typography sx={styles.title}>
                Track progress in Ingestion Jobs
              </Typography>

              <Typography sx={styles.message}>
                Your stock add request is running in the background. Open{' '}
                <Box
                  component="span"
                  sx={{ fontWeight: 600, color: themeColors.primaryText }}
                >
                  Ingestion Jobs
                </Box>{' '}
                and wait until{' '}
                <Box
                  component="span"
                  sx={{ fontWeight: 600, color: themeColors.primaryText }}
                >
                  Core
                </Box>{' '}
                shows Success — then data is saved and the holding appears in
                this portfolio and under the right country in{' '}
                <Box component="span" sx={styles.marketHighlight}>
                  Market Stocks
                </Box>
                .
              </Typography>

              <Box sx={styles.infoBox}>
                <Icon
                  path={mdiInformationOutline}
                  size={0.7}
                  color={themeColors.lightBlue}
                />
                <Typography sx={styles.infoText}>
                  We will show a confirmation when Core completes. You can keep
                  this page open; Ingestion Jobs auto-refreshes while you are
                  here.
                </Typography>
              </Box>

              <StackRow gap={1.5}>
                {onOpenIngestionJobs ? (
                  <Button
                    onClick={() => {
                      onOpenIngestionJobs();
                      onClose();
                    }}
                    variant="contained"
                    fullWidth
                    sx={{
                      py: 1.5,
                      fontWeight: 700,
                      textTransform: 'none',
                      fontSize: '1rem',
                      color: themeColors.black,
                      backgroundColor: themeColors.lightBlue,
                      '&:hover': {
                        backgroundColor: alpha(themeColors.lightBlue, 0.88),
                      },
                    }}
                  >
                    Open Ingestion Jobs
                  </Button>
                ) : null}
                <Button
                  onClick={onClose}
                  variant="outlined"
                  fullWidth
                  sx={{
                    py: 1.5,
                    fontWeight: 600,
                    textTransform: 'none',
                    fontSize: '1rem',
                    borderColor: alpha(themeColors.primaryText, 0.22),
                    color: alpha(themeColors.primaryText, 0.92),
                    '&:hover': {
                      borderColor: alpha(themeColors.primaryText, 0.35),
                      backgroundColor: alpha(themeColors.white, 0.05),
                    },
                  }}
                >
                  Close
                </Button>
              </StackRow>
            </>
          ) : (
            <>
              <Box sx={styles.iconContainer}>
                <Icon
                  path={mdiCheckCircle}
                  size={2}
                  color={themeColors.green}
                />
              </Box>

              <Typography sx={styles.title}>
                Stocks Added Successfully
              </Typography>

              <Typography sx={styles.message}>
                Each row lists the ticker and the country view where it appears
                in{' '}
                <Box component="span" sx={styles.marketHighlight}>
                  Market Stocks
                </Box>
                . Country tabs that include these holdings:{' '}
                <Box component="span" sx={styles.marketHighlight}>
                  {uniqueMarkets.length > 0
                    ? uniqueMarkets.join(', ')
                    : 'Global'}
                </Box>
                .
              </Typography>

              {stocks.length > 0 && (
                <>
                  <Typography sx={styles.stockListCaption}>
                    Ticker and country
                  </Typography>
                  <Box sx={styles.stockListWrap}>
                    {stocks.map((s, idx) => (
                      <Box key={`${s.ticker}-${idx}`} sx={styles.stockListRow}>
                        <Box sx={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
                          <Typography sx={styles.stockListTicker}>
                            {s.ticker}
                          </Typography>
                          {s.companyName &&
                            s.companyName !== s.ticker &&
                            s.companyName !== 'New Stock' &&
                            s.companyName !== 'Existing Stock' && (
                              <Typography
                                sx={{
                                  fontSize: '0.72rem',
                                  color: alpha(themeColors.primaryText, 0.5),
                                  mt: 0.25,
                                  lineHeight: 1.3,
                                }}
                              >
                                {s.companyName}
                              </Typography>
                            )}
                        </Box>
                        <Typography sx={styles.stockListCountry}>
                          {s.marketName || '—'}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </>
              )}

              {hasIngestingStocks && (
                <Box sx={styles.infoBox}>
                  <Icon
                    path={mdiInformationOutline}
                    size={0.7}
                    color={themeColors.lightBlue}
                  />
                  <Typography sx={styles.infoText}>
                    Some new stocks require data synchronization. You can track
                    their ingestion progress in the
                    <Box
                      component="span"
                      sx={{ fontWeight: 600, color: themeColors.primaryText }}
                    >
                      {' '}
                      Ingestion Jobs{' '}
                    </Box>
                    panel.
                  </Typography>
                </Box>
              )}

              <Button
                onClick={onClose}
                variant="contained"
                fullWidth
                sx={{
                  py: 1.5,
                  fontWeight: 700,
                  textTransform: 'none',
                  fontSize: '1rem',
                  color: themeColors.black,
                  backgroundColor: themeColors.lightBlue,
                  '&:hover': {
                    backgroundColor: alpha(themeColors.lightBlue, 0.88),
                  },
                }}
              >
                Got it, thanks!
              </Button>
            </>
          )}
        </Box>
      </Box>
    </Modal>
  );
};

/** Minimal vertical stack for two full-width buttons without importing Stack */
function StackRow({
  gap,
  children,
}: {
  gap: number;
  children: React.ReactNode;
}) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap, width: '100%' }}>
      {children}
    </Box>
  );
}

export default SuccessSummaryModal;
