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
import { useEditPortfolioStyles } from './EditPortfolio.style';
import { themeColors } from '../../../../theme/palette';
import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useGlobalWatchlist } from '../../../../api-hooks/portfolio/useGlobalWatchlist';
import { useTickerSearch } from '../../../../api-hooks/portfolio/useTickerSearch';
import { useTriggerIngestion } from '../../../../api-hooks/portfolio/useTriggerIngestion';
import { useCheckStocksExist } from '../../../../api-hooks/portfolio/useCheckStocksExist';
import { useUserMarkets } from '../../../../api-hooks/users/useUserMarkets';
import { useProfile } from '../../../../api-hooks/auth/useAuth';
import {
    IngestionTriggerResponse,
    UserPortfolio
} from '@ef-workspace/shared-utility';
import { parseTickersFromCsv } from '../../../../utils/csv-parser';

interface EditPortfolioProps {
    open: boolean;
    onClose: () => void;
    portfolio: UserPortfolio | null;
    onSave: (id: number, name: string, stocks: string[]) => void;
    onIngestionTriggered?: (response: IngestionTriggerResponse) => void;
}

const EditPortfolio = ({ open, onClose, portfolio, onSave, onIngestionTriggered }: EditPortfolioProps) => {
    const theme = useTheme();
    const styles = useEditPortfolioStyles(theme);
    const [portfolioName, setPortfolioName] = useState('');
    const [selectedStocks, setSelectedStocks] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const lastSyncedTickers = useRef<string[]>([]);
    const { mutateAsync: triggerIngestion, isPending: isIngesting } = useTriggerIngestion();
    const { mutateAsync: checkExist, isPending: isCheckingExist } = useCheckStocksExist();
    const { data: userProfile } = useProfile();
    const { data: userMarketsResponse } = useUserMarkets(userProfile?.user_id || 0);
    const userMarkets = userMarketsResponse?.markets || [];

    const isProcessing = isIngesting || isCheckingExist;

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
        }, 500);

        return () => {
            clearTimeout(handler);
        };
    }, [searchQuery]);

    // Use the global watchlist for suggestions to show all unique stocks from all of the user's portfolios
    const { data: stockSuggestions = [] } = useGlobalWatchlist(userProfile?.user_id || 0, undefined);

    const { data: tickerSearchData = [] } = useTickerSearch(debouncedSearchQuery, 400, 0, {
        enabled: !!debouncedSearchQuery,
    });

    // Fetch existing stocks for the current portfolio - fetch a large amount to ensure we don't accidentally delete un-fetched ones
    const { data: existingStocksData } = usePortfolioStocksDetails(portfolio?.portfolio_id || 0, 1000, {
        enabled: !!portfolio?.portfolio_id,
    });

    const options = useMemo(() => {
        const uniqueStocks = new Map<string, { ticker: string; company: string; label: string; country?: string }>();
        const allowedCountries = userMarkets;
        const hasFullAccess = allowedCountries.includes('Global') || allowedCountries.length === 0;

        // Helper to check if ticker matches allowed markets
        const isAllowed = (country?: string) => hasFullAccess || (country && allowedCountries.includes(country));

        // 1. Suggestions from the default/users portfolio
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

        // 2. Existing stocks in THIS portfolio (critical for visibility)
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

        // 3. Search results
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
        if (portfolio) {
            setPortfolioName(portfolio.portfolio_name);
            setError(null);
            // reset selected stocks when changing portfolio to prevent showing PREVIOUS portfolio's stocks
            setSelectedStocks([]);
        }
    }, [portfolio]);

    // Update selected stocks when existing stocks data is fetched
    useEffect(() => {
        const allExistingStocks = (existingStocksData as any)?.pages?.flatMap((page: any) => page.data || []) || [];
        if (allExistingStocks.length > 0) {
            const newTickers = allExistingStocks.map((s: any) => s.ticker || '').filter(Boolean);
            // Only update if the database data itself has changed (not just our local selection)
            if (JSON.stringify(newTickers) !== JSON.stringify(lastSyncedTickers.current)) {
                setSelectedStocks(newTickers);
                lastSyncedTickers.current = newTickers;
            }
        } else if (existingStocksData && allExistingStocks.length === 0 && lastSyncedTickers.current.length > 0) {
            // Handle case where portfolio is emptied in DB
            setSelectedStocks([]);
            lastSyncedTickers.current = [];
        }
    }, [existingStocksData]);

    const handleSave = async () => {
        if (portfolio) {
            // 1. Check which selected stocks are truly new to the whole system
            const internalSymbols = new Set(stockSuggestions.map((s: any) => s.ticker).filter(Boolean));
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

            // 2. Trigger ingestion ONLY for truly new tickers
            if (tickersToIngest.length > 0) {
                try {
                    const result = await triggerIngestion({
                        tickers: tickersToIngest,
                        requested_by: userProfile?.email || '',
                        portfolio_id: portfolio.portfolio_id
                    });
                    onIngestionTriggered?.(result);
                } catch (e) {
                    console.error('Failed to trigger ingestion', e);
                }
            }

            onSave(portfolio.portfolio_id, portfolioName, selectedStocks);
        }
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setError(null);
            try {
                const tickers = await parseTickersFromCsv(file);
                if (tickers.length > 0) {
                    // Filter out existing ones and combine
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
                    <Typography sx={styles.modalTitle}>Edit Portfolio</Typography>
                    <IconButton onClick={onClose} size="small" sx={{ color: themeColors.textSecondary }}>
                        <Icon path={mdiClose} size={1} />
                    </IconButton>
                </Box>

                <Box sx={styles.modalContent}>
                    <Typography sx={styles.sectionSubtitle}>
                        Enter a portfolio name and select the stocks you want to add.
                    </Typography>

                    <Box sx={styles.section}>
                        <Typography sx={styles.sectionTitle}>Portfolio Name</Typography>
                        <TextField
                            value={portfolioName}
                            onChange={(e) => setPortfolioName(e.target.value)}
                            placeholder="e.g. Portfolio 1"
                            variant="outlined"
                            sx={styles.inputField}
                        />
                    </Box>

                    <Box sx={styles.section}>
                        <Box sx={styles.sectionHeader}>
                            <Typography sx={styles.sectionTitle}>Added Stocks</Typography>
                        </Box>

                        <Autocomplete
                            multiple
                            freeSolo
                            renderTags={() => null}
                            options={options}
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
                            value={selectedStocks.map(s => options.find(o => o.ticker === s) || { ticker: s, company: '', label: s })}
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
                                    placeholder="Search to add new stocks..."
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

                <Box sx={styles.modalFooter}>
                    <Button onClick={onClose} variant="contained" color="fairButton" size="small">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        variant="contained"
                        color="primary"
                        size="small"
                        disabled={!portfolioName || isProcessing}
                        sx={{ color: themeColors.white, backgroundColor: themeColors.lightBlue }}
                    >
                        {isProcessing ? 'Processing...' : 'SAVE'}
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default EditPortfolio;
