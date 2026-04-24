import { useState, useRef, useMemo, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Box,
  Typography,
  IconButton,
  Button,
  TextField,
  Autocomplete,
  Chip,
  Alert,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiClose, mdiFileDocumentOutline } from '@mdi/js';

import SectionHeader from '../../../../components/section-header/SectionHeader';
import { themeColors } from '../../../../theme/palette';
import { useNewPortfolioModalStyles } from './NewPortfolioModal.styles';
import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useGlobalWatchlist } from '../../../../api-hooks/portfolio/useGlobalWatchlist';
import { useCreatePortfolio } from '../../../../api-hooks/portfolio/useCreatePortfolio';
import { useTickerSearch } from '../../../../api-hooks/portfolio/useTickerSearch';
import { useCheckStocksExist } from '../../../../api-hooks/portfolio/useCheckStocksExist';
import { useUserMarkets } from '../../../../api-hooks/users/useUserMarkets';
import { useProfile } from '../../../../api-hooks/auth/useAuth';
import { useUserPortfolios } from '../../../../api-hooks/portfolio/useUserPortfolios';
import { IngestionTriggerResponse } from '@ef-workspace/shared-utility';
import { parseTickersFromCsv } from '../../../../utils/csv-parser';
import { formatStockOptionLabel } from '../../utils/formatStockOptionLabel';
import { AddedStockSummary } from '../add-stocks/ExistingStockNtification';

interface NewPortfolioModalProps {
  open: boolean;
  onClose: () => void;
  onIngestionTriggered?: (response: IngestionTriggerResponse, existingMetadata?: AddedStockSummary[]) => void;
}

const NewPortfolioModal = ({ open, onClose, onIngestionTriggered }: NewPortfolioModalProps) => {
  const [portfolioName, setPortfolioName] = useState('');
  const [selectedStocks, setSelectedStocks] = useState<{ ticker: string; canonicalTicker: string; catalogId?: string | null; companyName?: string; marketName?: string }[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const lastSyncedTickers = useRef<string[]>([]);
  const styles = useNewPortfolioModalStyles();
  const { data: userProfile } = useProfile();
  const { data: userMarketsResponse } = useUserMarkets(userProfile?.user_id || 0);
  const userMarkets = userMarketsResponse?.markets || [];

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  // Fetch user portfolios
  const { data: userPortfolios = [] } = useUserPortfolios(userProfile?.user_id || 0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Use the global watchlist for suggestions to show all unique stocks from all of the user's portfolios
  const { data: stockSuggestions = [] } = useGlobalWatchlist(userProfile?.user_id || 0, undefined);

  const { data: tickerSearchData = [] } = useTickerSearch(debouncedSearchQuery, 400, 0, {
    enabled: !!debouncedSearchQuery,
  });

  const options = useMemo(() => {
    const uniqueStocks = new Map<string, { ticker: string; canonicalTicker: string; catalogId?: string | null; company: string; label: string; country?: string }>();
    const allowedCountries = userMarkets;
    const hasFullAccess = allowedCountries.includes('Global') || allowedCountries.length === 0;

    // Helper to check if ticker matches allowed markets
    const isAllowed = (country?: string) => hasFullAccess || (country && allowedCountries.includes(country));

    stockSuggestions.forEach(stock => {
      const displayTicker = stock.canonical_ticker || stock.ticker;
      if (displayTicker && !uniqueStocks.has(displayTicker) && isAllowed(stock.country_name_display || stock.country_name)) {
        uniqueStocks.set(displayTicker, {
          ticker: stock.ticker || '',
          canonicalTicker: displayTicker,
          catalogId: null,
          company: stock.company_name || '',
          label: formatStockOptionLabel(displayTicker, stock.company_name),
          country: stock.country_name_display || stock.country_name || ''
        });
      }
    });

    tickerSearchData.forEach(stock => {
      const displayTicker = stock.canonical_ticker || stock.ticker || stock.symbol || '';
      if (displayTicker && !uniqueStocks.has(displayTicker) && isAllowed(stock.country_name || stock.country)) {
        uniqueStocks.set(displayTicker, {
          ticker: stock.ticker || stock.symbol || '',
          canonicalTicker: displayTicker,
          catalogId: stock.catalog_id || null,
          company: stock.company_name || '',
          label: formatStockOptionLabel(displayTicker, stock.company_name),
          country: stock.country_name || stock.country || ''
        });
      }
    });

    return Array.from(uniqueStocks.values());
  }, [stockSuggestions, tickerSearchData, userMarkets]);

  const { mutate: createPortfolio, isPending: isCreating } = useCreatePortfolio();
  const { mutateAsync: checkExist, isPending: isCheckingExist } = useCheckStocksExist();

  const isProcessing = isCreating || isCheckingExist;

  const handleCreate = async () => {
    if (!portfolioName) return;

    // 1. Separate selected stocks into those that need ingestion and those already in shared suggestions
    const internalCanonicalTickers = new Set(stockSuggestions.map(s => s.canonical_ticker || s.ticker).filter(Boolean));
    const newStocks = selectedStocks.filter(s => !internalCanonicalTickers.has(s.canonicalTicker));
    
    // Separate into those with catalog_id and those without (for ingestion trigger)
    const stocksToIngestWithIds = newStocks.filter(s => s.catalogId);
    const stocksToIngestWithTickers = newStocks.filter(s => !s.catalogId);

    try {
      // 2. Create the portfolio first to get a portfolio_id
      createPortfolio(
        { 
          name: portfolioName, 
          tickers: selectedStocks.map(s => s.ticker),
          catalog_ids: selectedStocks.map(s => s.catalogId!).filter(Boolean),
          canonical_tickers: selectedStocks.map(s => s.canonicalTicker).filter(Boolean)
        },
        {
          onSuccess: async (data: any) => {
            const newPortfolioId = data.portfolio_id;

            // Capture metadata for the success modal
            const metadata: AddedStockSummary[] = selectedStocks.map(s => ({
              ticker: s.canonicalTicker,
              companyName: s.companyName || s.canonicalTicker,
              marketName: s.marketName || 'Global',
              status: 'Added' as const
            }));

            // If we have an ingestion response, it's handled via the trigger callback
            if (onIngestionTriggered) {
              onIngestionTriggered({ jobs: data.jobs || [] } as any, metadata);
            }


            // 3. Reset form and close
            setPortfolioName('');
            setSelectedStocks([]);
            onClose();
          },
        }
      );
    } catch (error) {
      console.error('Portfolio creation failed', error);
    }
  };

  const handleCancel = () => {
    setPortfolioName('');
    setSelectedStocks([]);
    onClose();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setError(null);
      try {
        const tickers = await parseTickersFromCsv(file);
        if (tickers.length > 0) {
          // Filter out existing ones and combine
          const newUniqueTickers = tickers.filter((t: string) => !selectedStocks.some(s => s.ticker === t || s.canonicalTicker === t));
          
                      if (newUniqueTickers.length > 0) {
                        const allowedCountries = userMarkets;
                        const hasFullAccess = allowedCountries.includes('Global') || allowedCountries.length === 0;

                        if (!hasFullAccess) {
                            const rejectedTickers: string[] = [];
                            const authorizedTickers: string[] = [];

                            newUniqueTickers.forEach(ticker => {
                                // Find stock in suggestions to get its country
                                const stockInfo = stockSuggestions.find(s => s.ticker === ticker || s.canonical_ticker === ticker);
                                if (stockInfo && (stockInfo.country_name_display || stockInfo.country_name) && !allowedCountries.includes((stockInfo.country_name_display || stockInfo.country_name) || '')) {
                                    rejectedTickers.push(`${ticker} (${stockInfo.country_name_display || stockInfo.country_name})`);
                                } else {
                                    authorizedTickers.push(ticker);
                                }
                            });

                            if (rejectedTickers.length > 0) {
                                setError(`Market Restriction: The following stocks were skipped because they belong to unauthorized markets: ${rejectedTickers.join(', ')}`);
                                if (authorizedTickers.length > 0) {
                                  setSelectedStocks(prev => [...prev, ...authorizedTickers.map(t => {
                                    const info = stockSuggestions.find(s => s.ticker === t || s.canonical_ticker === t) as any;
                                    return { 
                                      ticker: info?.ticker || t, 
                                      canonicalTicker: info?.canonical_ticker || t,
                                      catalogId: info?.catalog_id || null,
                                      companyName: info?.company_name || '',
                                      marketName: info?.country_name_display || info?.country_name || '',
                                    };
                                  })]);
                                }
                                return;
                            }
                        }
                        
                        setSelectedStocks(prev => [...prev, ...newUniqueTickers.map(t => {
                          const info = stockSuggestions.find(s => s.ticker === t || s.canonical_ticker === t) as any;
                          return { 
                            ticker: info?.ticker || t, 
                            canonicalTicker: info?.canonical_ticker || t,
                            catalogId: info?.catalog_id || null,
                            companyName: info?.company_name || '',
                            marketName: info?.country_name_display || info?.country_name || '',
                          };
                        })]);
                    }
        }
      } catch (e) {
        console.error('Failed to parse CSV:', e);
        setError('Failed to parse CSV file. Please ensure it follows the correct format.');
      }
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      sx={styles.dialog}
      slotProps={{
        paper: {
          sx: styles.dialogPaper,
        },
      }}
    >
      <DialogTitle sx={styles.dialogTitle}>
        <SectionHeader
          title="Create New Portfolio"
          innerHeader={true}
          rightComponent={
            <IconButton onClick={onClose} sx={styles.closeButton} size="small">
              <Icon
                path={mdiClose}
                size={1}
                color={themeColors.white}
              />
            </IconButton>
          }
        />
      </DialogTitle>
      <DialogContent sx={styles.dialogContent}>
        <Typography variant="body2" sx={styles.description}>
          Enter a portfolio name and select the stocks you want to add.
        </Typography>
        <Box sx={styles.formContainer}>
          <Box sx={styles.section}>
            <Typography sx={styles.sectionTitle}>Portfolio Name</Typography>
            <TextField
              fullWidth
              placeholder="e.g., Tech Growth Portfolio"
              value={portfolioName}
              onChange={(e) => setPortfolioName(e.target.value)}
              variant="outlined"
              sx={styles.inputField}
            />
          </Box>

          <Box sx={styles.section}>
            <Box sx={styles.sectionHeader}>
              <Typography sx={styles.sectionTitle}>Select Stocks</Typography>
            </Box>

            <Autocomplete
              multiple
              freeSolo
              renderTags={() => null}
              options={options}
              getOptionLabel={(option) => typeof option === 'string' ? option : option.label}
              value={selectedStocks.map(s => options.find(o => o.canonicalTicker === s.canonicalTicker) || { ticker: s.ticker, canonicalTicker: s.canonicalTicker, catalogId: s.catalogId, company: s.companyName || '', label: formatStockOptionLabel(s.canonicalTicker, s.companyName), country: s.marketName || '' })}
              onInputChange={(_, newValue) => {
                setSearchQuery(newValue);
              }}
              onChange={(_, newValue) => {
                setError(null);
                const items = newValue.map(v => {
                    if (typeof v === 'string') return { ticker: v, canonicalTicker: v };
                    return { 
                        ticker: v.ticker, 
                        canonicalTicker: v.canonicalTicker,
                        catalogId: v.catalogId,
                        companyName: v.company,
                        marketName: v.country
                    };
                });

                // Check for duplicates or market restrictions
                if (items.length > selectedStocks.length) {
                  const lastAddedValue = newValue[newValue.length - 1];
                  const ticker = typeof lastAddedValue === 'string' ? lastAddedValue : lastAddedValue.ticker;
                  const canonicalTicker = typeof lastAddedValue === 'string' ? lastAddedValue : lastAddedValue.canonicalTicker;
                  const country = typeof lastAddedValue === 'string' ? undefined : lastAddedValue.country;

                  if (canonicalTicker && selectedStocks.some(s => s.canonicalTicker === canonicalTicker)) {
                    setError('Stock is already present on this portfolio');
                    return;
                  }

                  const allowedCountries = userMarkets;
                  const hasFullAccess = allowedCountries.includes('Global') || allowedCountries.length === 0;

                  if (!hasFullAccess && country && !allowedCountries.includes(country)) {
                    setError(`Market Restriction: You are not authorized to add stocks from ${country}.`);
                    return;
                  }
                }

                setSelectedStocks(items);
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Search for stocks..."
                  variant="outlined"
                  sx={styles.inputField}
                />
              )}
              renderOption={(props, option) => (
                <Box component="li" {...props} key={option.catalogId || option.canonicalTicker} sx={{ py: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: '500' }}>
                    {option.label}
                  </Typography>
                </Box>
              )}
            />
            <Box sx={styles.chipContainer}>
              {selectedStocks.map((stock) => {
                const isOriginal = lastSyncedTickers.current.includes(stock.canonicalTicker);
                if (isOriginal) return null;

                const isNewIngestion = !stockSuggestions.some(s => (s.canonical_ticker || s.ticker) === stock.canonicalTicker);
                return (
                  <Chip
                    key={stock.canonicalTicker}
                    label={formatStockOptionLabel(stock.canonicalTicker, stock.companyName)}
                    onDelete={() => {
                      setSelectedStocks(prev => prev.filter(t => t.canonicalTicker !== stock.canonicalTicker));
                    }}
                    sx={isNewIngestion ? styles.newStockChip : styles.stockChip}
                  />
                );
              })}
            </Box>
            {error && (
              <Alert 
                severity="error" 
                sx={styles.errorAlert}
                onClose={() => setError(null)}
              >
                {error}
              </Alert>
            )}
          </Box>

          <Box sx={styles.section}>
            <Typography sx={styles.sectionTitle}>Upload Files</Typography>
            <Typography sx={styles.sectionSubtitle}>Upload bulk stocks in this Portfolio.</Typography>

            <input
              type="file"
              accept=".csv"
              hidden
              ref={fileInputRef}
              onChange={handleFileUpload}
            />

            <Box sx={styles.uploadZone} onClick={() => fileInputRef.current?.click()}>
              <Icon path={mdiFileDocumentOutline} size={1.5} style={styles.uploadIcon} />
              <Typography sx={styles.uploadText}>Link or drag and drop</Typography>
              <Typography sx={styles.uploadSubtext}>CSV File</Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={styles.dialogActions}>
        <Button onClick={handleCancel} sx={styles.cancelButton}>
          Cancel
        </Button>
        <Button
          onClick={handleCreate}
          variant="contained"
          disabled={!portfolioName || isProcessing}
          sx={styles.createButton}
        >
          {isProcessing ? 'Processing...' : 'Create Portfolio'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default NewPortfolioModal;
