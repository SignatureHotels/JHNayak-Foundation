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
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiClose, mdiFileDocumentOutline } from '@mdi/js';

import SectionHeader from '../../../../components/section-header/SectionHeader';
import { themeColors } from '../../../../theme/palette';
import { useNewPortfolioModalStyles } from './NewPortfolioModal.styles';
import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useCreatePortfolio } from '../../../../api-hooks/portfolio/useCreatePortfolio';
import { useTickerSearch } from '../../../../api-hooks/portfolio/useTickerSearch';
import { useTriggerIngestion } from '../../../../api-hooks/portfolio/useTriggerIngestion';
import { useCheckStocksExist } from '../../../../api-hooks/portfolio/useCheckStocksExist';
import { useProfile } from '../../../../api-hooks/auth/useAuth';
import { useUserPortfolios } from '../../../../api-hooks/portfolio/useUserPortfolios';
import { parseTickersFromCsv } from '../../../../utils/csv-parser';

interface NewPortfolioModalProps {
  open: boolean;
  onClose: () => void;
  onIngestionTriggered?: (jobId: number) => void;
}

const NewPortfolioModal = ({ open, onClose, onIngestionTriggered }: NewPortfolioModalProps) => {
  const [portfolioName, setPortfolioName] = useState('');
  const [selectedStocks, setSelectedStocks] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const lastSyncedTickers = useRef<string[]>([]);
  const styles = useNewPortfolioModalStyles();
  const { data: userProfile } = useProfile();
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // Fetch stock suggestions from the first portfolio available
  const suggestionPortfolioId = userPortfolios[0]?.portfolio_id || 1;
  const { data: stockSuggestions = [] } = usePortfolioStocksDetails(suggestionPortfolioId, {
    enabled: true,
  });

  const { data: tickerSearchData = [] } = useTickerSearch(debouncedSearchQuery, 400, 0, {
    enabled: !!debouncedSearchQuery,
  });

  const options = useMemo(() => {
    const uniqueStocks = new Map<string, { ticker: string; company: string; label: string }>();

    stockSuggestions.forEach(stock => {
      if (stock.ticker && !uniqueStocks.has(stock.ticker)) {
        uniqueStocks.set(stock.ticker, {
          ticker: stock.ticker,
          company: stock.company_name || '',
          label: stock.ticker
        });
      }
    });

    tickerSearchData.forEach(stock => {
      if (stock.symbol && !uniqueStocks.has(stock.symbol)) {
        uniqueStocks.set(stock.symbol, {
          ticker: stock.symbol,
          company: stock.company_name || '',
          label: stock.symbol
        });
      }
    });

    return Array.from(uniqueStocks.values());
  }, [stockSuggestions, tickerSearchData]);

  const { mutate: createPortfolio, isPending: isCreating } = useCreatePortfolio();
  const { mutateAsync: triggerIngestion, isPending: isIngesting } = useTriggerIngestion();
  const { mutateAsync: checkExist, isPending: isCheckingExist } = useCheckStocksExist();

  const isProcessing = isCreating || isIngesting || isCheckingExist;

  const handleCreate = async () => {
    if (!portfolioName) return;

    // 1. Check which selected stocks are truly new to the whole system
    const internalSymbols = new Set(stockSuggestions.map(s => s.ticker).filter(Boolean));
    const tickersToCheck = selectedStocks.filter(s => !internalSymbols.has(s));
    let tickersToIngest: string[] = [];

    if (tickersToCheck.length > 0) {
      try {
        const existenceMap = await checkExist(tickersToCheck);
        tickersToIngest = tickersToCheck.filter(t => !existenceMap[t]);
      } catch (e) {
        console.error('Failed to check stock existence', e);
        // Fallback to old behavior if check fails
        tickersToIngest = tickersToCheck;
      }
    }

    try {
      // 2. Create the portfolio first to get a portfolio_id
      createPortfolio(
        { name: portfolioName, tickers: selectedStocks },
        {
          onSuccess: async (data: any) => {
            const newPortfolioId = data.portfolio_id;

            // 3. Trigger ingestion for truly new tickers if any
            if (tickersToIngest.length > 0 && newPortfolioId) {
              try {
                const result = await triggerIngestion({
                  tickers: tickersToIngest,
                  requested_by: userProfile?.email || '',
                  portfolio_id: newPortfolioId
                });
                onIngestionTriggered?.(result.job_id);
              } catch (e) {
                console.error('Failed to trigger ingestion', e);
              }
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
          const newTickers = tickers.filter((t: string) => !selectedStocks.includes(t));
          setSelectedStocks(prev => [...prev, ...newTickers]);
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
              filterOptions={(options, params) => {
                const { inputValue } = params;
                return options.filter(option =>
                  option.ticker.toLowerCase().includes(inputValue.toLowerCase()) ||
                  option.company.toLowerCase().includes(inputValue.toLowerCase())
                );
              }}
              value={selectedStocks.map(s => options.find(o => o.ticker === s) || { ticker: s, company: '', label: s })}
              onInputChange={(_, newValue) => {
                setSearchQuery(newValue);
              }}
              onChange={(_, newValue) => {
                setError(null);
                const tickers = newValue.map(v => typeof v === 'string' ? v : v.ticker);

                // Check for duplicates
                if (tickers.length > selectedStocks.length) {
                  const lastAdded = tickers[tickers.length - 1];
                  if (lastAdded && selectedStocks.includes(lastAdded)) {
                    setError('Stock is already present on this portfolio');
                    return;
                  }
                }

                setSelectedStocks(tickers);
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
                <Box component="li" {...props} key={option.ticker} sx={{ py: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: '500' }}>
                    {option.ticker} {option.company ? `(${option.company})` : ''}
                  </Typography>
                </Box>
              )}
            />
            <Box sx={styles.chipContainer}>
              {selectedStocks.map((ticker) => {
                const isOriginal = lastSyncedTickers.current.includes(ticker);
                if (isOriginal) return null;

                const isNewIngestion = !stockSuggestions.some(s => s.ticker === ticker);
                return (
                  <Chip
                    key={ticker}
                    label={ticker}
                    onDelete={() => {
                      setSelectedStocks(prev => prev.filter(t => t !== ticker));
                    }}
                    sx={isNewIngestion ? styles.newStockChip : styles.stockChip}
                  />
                );
              })}
            </Box>
            {error && (
              <Typography sx={{ color: themeColors.red, fontSize: '0.75rem', mt: 1 }}>
                {error}
              </Typography>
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
