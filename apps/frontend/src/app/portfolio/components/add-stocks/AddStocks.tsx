import {
    Modal,
    Box,
    Typography,
    IconButton,
    Button,
    TextField,
    Autocomplete,
    useTheme,
    Chip,
    Alert,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiClose, mdiFileDocumentOutline } from '@mdi/js';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useAddStocksStyles } from './AddStocks.style';
import { themeColors } from '../../../../theme/palette';

import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useGlobalWatchlist } from '../../../../api-hooks/portfolio/useGlobalWatchlist';
import { useUserPortfolios } from '../../../../api-hooks/portfolio/useUserPortfolios';
import { useTickerSearch } from '../../../../api-hooks/portfolio/useTickerSearch';
import { useTriggerIngestion } from '../../../../api-hooks/portfolio/useTriggerIngestion';
import { useCheckStocksExist } from '../../../../api-hooks/portfolio/useCheckStocksExist';
import { useUserMarkets } from '../../../../api-hooks/users/useUserMarkets';
import { useProfile } from '../../../../api-hooks/auth/useAuth';
import { parseTickersFromCsv } from '../../../../utils/csv-parser';

interface AddStocksProps {
    open: boolean;
    onClose: () => void;
    onAdd: (stocks: string[], portfolioId: number, name: string) => void;
    onIngestionTriggered?: (jobId: number) => void;
}

const AddStocks = ({ open, onClose, onAdd, onIngestionTriggered }: AddStocksProps) => {
    const theme = useTheme();
    const styles = useAddStocksStyles(theme);
    const [selectedStocks, setSelectedStocks] = useState<string[]>([]);
    const [selectedPortfolioId, setSelectedPortfolioId] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const lastSyncedTickers = useRef<string[]>([]);
    const { mutateAsync: triggerIngestion, isPending: isIngestionPending } = useTriggerIngestion();
    const { mutateAsync: checkExist, isPending: isCheckPending } = useCheckStocksExist();
    const { data: userProfile } = useProfile();
    const { data: userMarketsResponse } = useUserMarkets(userProfile?.user_id || 0);
    const userMarkets = userMarketsResponse?.markets || [];

    const isPending = isIngestionPending || isCheckPending;

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
        }, 500);

        return () => {
            clearTimeout(handler);
        };
    }, [searchQuery]);

    // Fetch user portfolios
    const { data: portfolios = [] } = useUserPortfolios(userProfile?.user_id || 0);

    // Use the global watchlist for suggestions to show all unique stocks from all of the user's portfolios
    const { data: stockSuggestions = [] } = useGlobalWatchlist(userProfile?.user_id || 0, undefined);

    const { data: tickerSearchData = [] } = useTickerSearch(debouncedSearchQuery, 400, 0, {
        enabled: !!debouncedSearchQuery,
    });

    // Fetch existing stocks for the selected portfolio to check for duplicates
    const { data: existingStocksData } = usePortfolioStocksDetails(selectedPortfolioId || 0, 50, {
        enabled: !!selectedPortfolioId,
    });



    const portfolioOptions = useMemo(() => portfolios.map(p => ({
        id: p.portfolio_id,
        label: p.portfolio_name
    })), [portfolios]);

    // Deduplicate and filter stock suggestions by ticker or market assignment
    const stockOptions = useMemo(() => {
        const uniqueStocks = new Map<string, { ticker: string; company: string; label: string; country?: string }>();
        const allowedCountries = userMarkets;
        const hasFullAccess = allowedCountries.includes('Global') || allowedCountries.length === 0;

        // Helper to check if ticker matches allowed markets
        const isAllowed = (country?: string) => hasFullAccess || (country && allowedCountries.includes(country));

        // 1. Add suggestions from the template portfolio
        stockSuggestions.forEach(stock => {
            if (stock.ticker && !uniqueStocks.has(stock.ticker) && isAllowed(stock.country_name)) {
                uniqueStocks.set(stock.ticker, {
                    ticker: stock.ticker,
                    company: stock.company_name || '',
                    label: stock.ticker,
                    country: stock.country_name
                });
            }
        });

        // 2. Add existing stocks for the SELECTED portfolio
        const allExistingStocks = (existingStocksData as any)?.pages?.flatMap((page: any) => page.data || []) || [];
        allExistingStocks.forEach((stock: any) => {
            if (stock.ticker && !uniqueStocks.has(stock.ticker)) {
                uniqueStocks.set(stock.ticker, {
                    ticker: stock.ticker,
                    company: stock.company_name || '',
                    label: stock.ticker,
                    country: stock.country_name
                });
            }
        });

        // 3. Add results from the search API
        tickerSearchData.forEach(stock => {
            if (stock.symbol && !uniqueStocks.has(stock.symbol) && isAllowed(stock.country)) {
                uniqueStocks.set(stock.symbol, {
                    ticker: stock.symbol,
                    company: stock.company_name || '',
                    label: stock.symbol,
                    country: stock.country
                });
            }
        });

        return Array.from(uniqueStocks.values());
    }, [stockSuggestions, existingStocksData, tickerSearchData, userMarkets]);

    useEffect(() => {
        if (portfolios.length > 0 && !selectedPortfolioId) {
            setSelectedPortfolioId(portfolios[0].portfolio_id);
        }
    }, [portfolios, selectedPortfolioId]);

    // Update selected stocks when existing stocks data is fetched for the chosen portfolio
    useEffect(() => {
        const allExistingStocks = (existingStocksData as any)?.pages?.flatMap((page: any) => page.data || []) || [];
        if (allExistingStocks.length > 0) {
            const uniqueTickers = Array.from(new Set(allExistingStocks.map((s: any) => s.ticker).filter(Boolean) as string[]));
            // Only update if the database data itself has changed
            if (JSON.stringify(uniqueTickers) !== JSON.stringify(lastSyncedTickers.current)) {
                setSelectedStocks(uniqueTickers);
                lastSyncedTickers.current = uniqueTickers;
            }
        } else if (existingStocksData && allExistingStocks.length === 0) {
            // If the portfolio is empty, reset
            if (lastSyncedTickers.current.length > 0) {
                setSelectedStocks([]);
                lastSyncedTickers.current = [];
            }
        }
    }, [existingStocksData]);

    const handleAddStock = async () => {
        if (selectedPortfolioId) {
            const portfolio = portfolios.find(p => p.portfolio_id === selectedPortfolioId);
            const name = portfolio?.portfolio_name || '';

            // 1. Check which selected stocks are actually new to the WHOLE system (not just this user's portfolio)
            const tickersToCheck = selectedStocks.filter(s => !stockSuggestions.some((suggestion: any) => suggestion.ticker === s));
            let tickersToIngest: string[] = [];

            if (tickersToCheck.length > 0) {
                try {
                    const existenceMap = await checkExist(tickersToCheck);
                    tickersToIngest = tickersToCheck.filter(t => !existenceMap[t]);
                } catch (e) {
                    console.error('Failed to check stock existence', e);
                    // Fallback: assume they might be new if check fails
                    tickersToIngest = tickersToCheck;
                }
            }

            // 2. Trigger ingestion ONLY for truly new tickers
            if (tickersToIngest.length > 0) {
                try {
                    const result = await triggerIngestion({
                        tickers: tickersToIngest,
                        requested_by: userProfile?.email || '',
                        portfolio_id: selectedPortfolioId
                    });
                    onIngestionTriggered?.(result.job_id);
                } catch (e) {
                    console.error('Failed to trigger ingestion', e);
                }
            }

            onAdd(selectedStocks, selectedPortfolioId, name);
            setSelectedStocks([]);
            setError(null);
        }
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setError(null);
            try {
                const tickers = await parseTickersFromCsv(file);
                if (tickers.length > 0) {
                    // Filter out existing ones to avoid confusion, then combine
                    const newUniqueTickers = tickers.filter((t: string) => !selectedStocks.includes(t));

                    if (newUniqueTickers.length > 0) {
                        const allowedCountries = userMarkets;
                        const hasFullAccess = allowedCountries.includes('Global') || allowedCountries.length === 0;

                        if (!hasFullAccess) {
                            const rejectedTickers: string[] = [];
                            const authorizedTickers: string[] = [];

                            newUniqueTickers.forEach(ticker => {
                                // Find stock in suggestions to get its country
                                const stockInfo = stockSuggestions.find(s => s.ticker === ticker);
                                if (stockInfo && stockInfo.country_name && !allowedCountries.includes(stockInfo.country_name)) {
                                    rejectedTickers.push(`${ticker} (${stockInfo.country_name})`);
                                } else {
                                    authorizedTickers.push(ticker);
                                }
                            });

                            if (rejectedTickers.length > 0) {
                                setError(`Market Restriction: The following stocks were skipped because they belong to unauthorized markets: ${rejectedTickers.join(', ')}`);
                                if (authorizedTickers.length > 0) {
                                    setSelectedStocks(prev => [...prev, ...authorizedTickers]);
                                }
                                return;
                            }
                        }

                        setSelectedStocks(prev => [...prev, ...newUniqueTickers]);
                    }
                }
            } catch (e) {
                console.error('Failed to parse CSV:', e);
                setError('Failed to parse CSV file. Please ensure it follows the correct format.');
            }
        }
    };

    return (
        <Modal open={open} onClose={onClose} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Box sx={styles.modalPaper}>
                <Box sx={styles.modalHeader}>
                    <Typography sx={styles.modalTitle}>Add Stocks to Portfolio</Typography>
                    <IconButton onClick={onClose} size="small" sx={{ color: themeColors.textSecondary }}>
                        <Icon path={mdiClose} size={1} />
                    </IconButton>
                </Box>

                <Box sx={styles.modalContent}>
                    <Typography sx={styles.sectionSubtitle}>
                        Select a portfolio and the stocks you want to add.
                    </Typography>

                    <Box sx={styles.section}>
                        <Typography sx={styles.sectionTitle}>Choose Portfolio</Typography>
                        <Autocomplete
                            options={portfolioOptions}
                            getOptionLabel={(option) => option.label}
                            value={portfolioOptions.find(p => p.id === selectedPortfolioId) || null}
                            onChange={(_, newValue) => {
                                setSelectedPortfolioId(newValue ? newValue.id : null);
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    placeholder="Select portfolio..."
                                    variant="outlined"
                                    sx={styles.searchField}
                                />
                            )}
                            renderOption={(props, option) => (
                                <Box component="li" {...props} key={option.id} sx={{ py: 1 }}>
                                    <Typography variant="body2">{option.label}</Typography>
                                </Box>
                            )}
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
                            options={stockOptions}
                            getOptionLabel={(option) => typeof option === 'string' ? option : option.label}
                            isOptionEqualToValue={(option, value) =>
                                (typeof option === 'string' ? option : option.ticker) ===
                                (typeof value === 'string' ? value : value.ticker)
                            }
                            filterOptions={(options, params) => {
                                const { inputValue } = params;
                                return options.filter(option =>
                                    option.ticker.toLowerCase().includes(inputValue.toLowerCase()) ||
                                    option.company.toLowerCase().includes(inputValue.toLowerCase())
                                );
                            }}
                            value={selectedStocks.map(s => stockOptions.find(o => o.ticker === s) || { ticker: s, company: '', label: s })}
                            onInputChange={(_, newValue) => {
                                setSearchQuery(newValue);
                            }}
                            onChange={(_, newValue) => {
                                setError(null);
                                const tickers = newValue.map(v => typeof v === 'string' ? v : v.ticker);

                                // Check for duplicates or market restrictions
                                if (tickers.length > selectedStocks.length) {
                                    const lastAddedValue = newValue[newValue.length - 1];
                                    const ticker = typeof lastAddedValue === 'string' ? lastAddedValue : lastAddedValue.ticker;
                                    const country = typeof lastAddedValue === 'string' ? undefined : lastAddedValue.country;

                                    if (ticker && selectedStocks.includes(ticker)) {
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

                                setSelectedStocks(tickers);
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    placeholder="Search for stocks..."
                                    variant="outlined"
                                    sx={styles.searchField}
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
                        <Typography sx={styles.sectionSubtitle}>Upload bulk stocks in this portfolio.</Typography>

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

                <Box sx={styles.modalFooter}>
                    <Button onClick={onClose} variant="contained" color="fairButton" size="small">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleAddStock}
                        variant="contained"
                        color="primary"
                        size="small"
                        disabled={selectedStocks.length === 0 || !selectedPortfolioId || isPending}
                    >
                        {isPending ? 'Processing...' : 'Add Stocks'}
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default AddStocks;
