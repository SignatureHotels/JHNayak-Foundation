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
  CircularProgress,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiClose, mdiFileDocumentOutline } from '@mdi/js';

import SectionHeader from '../../../../components/section-header/SectionHeader';
import { themeColors } from '../../../../theme/palette';
import { useNewPortfolioModalStyles } from './NewPortfolioModal.styles';
import { useGlobalWatchlist } from '../../../../api-hooks/portfolio/useGlobalWatchlist';
import { useCreatePortfolio } from '../../../../api-hooks/portfolio/useCreatePortfolio';
import { useTickerSearch } from '../../../../api-hooks/portfolio/useTickerSearch';
import { useCheckStocksExist } from '../../../../api-hooks/portfolio/useCheckStocksExist';
import { useUserMarkets } from '../../../../api-hooks/users/useUserMarkets';
import { useProfile } from '../../../../api-hooks/auth/useAuth';
import { IngestionTriggerResponse } from '@ef-workspace/shared-utility';
import { parseTickersFromCsv } from '../../../../utils/csv-parser';
import { formatStockOptionLabel } from '../../utils/formatStockOptionLabel';
import { AddedStockSummary } from '../add-stocks/ExistingStockNtification';
import { useApiClient } from '../../../../providers/ApiClientProvider';
import {
  resolveCsvTickersForImport,
  type CsvResolvedStockRow,
} from '../../utils/resolveCsvTickersWithSearch';
import {
  countryLabelFromRow,
  hasFullMarketAccess,
  isCountryAllowedForUserMarkets,
  marketDenialMessageForCountry,
  normalizeTickerKey,
  skipClientMarketFilterWhileAssignmentsLoading,
} from '../../utils/portfolioHoldingsMatch';

interface NewPortfolioModalProps {
  open: boolean;
  onClose: () => void;
  onIngestionTriggered?: (
    response: IngestionTriggerResponse,
    existingMetadata?: AddedStockSummary[]
  ) => void;
}

const NewPortfolioModal = ({
  open,
  onClose,
  onIngestionTriggered,
}: NewPortfolioModalProps) => {
  const [portfolioName, setPortfolioName] = useState('');
  const [selectedStocks, setSelectedStocks] = useState<
    {
      ticker: string;
      canonicalTicker: string;
      catalogId?: string | null;
      companyName?: string;
      marketName?: string;
    }[]
  >([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [csvInfoMessage, setCsvInfoMessage] = useState<string | null>(null);
  const [marketAccessNotice, setMarketAccessNotice] = useState<string | null>(
    null
  );
  const [isCsvResolving, setIsCsvResolving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const styles = useNewPortfolioModalStyles();
  const apiClient = useApiClient();
  const { data: userProfile } = useProfile();
  const { data: userMarketsResponse, isSuccess: userMarketsQuerySuccess } =
    useUserMarkets(userProfile?.user_id ?? null);
  const userMarkets = userMarketsResponse?.markets || [];

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  const { data: stockSuggestions = [] } = useGlobalWatchlist(
    userProfile?.user_id || 0,
    undefined
  );

  const { data: tickerSearchData = [] } = useTickerSearch(
    debouncedSearchQuery,
    400,
    0,
    {
      enabled: !!debouncedSearchQuery && userMarketsQuerySuccess,
    }
  );

  const options = useMemo(() => {
    const uniqueStocks = new Map<
      string,
      {
        ticker: string;
        canonicalTicker: string;
        catalogId?: string | null;
        company: string;
        label: string;
        country?: string;
      }
    >();
    const skipClientFilter =
      skipClientMarketFilterWhileAssignmentsLoading(userMarketsQuerySuccess);
    const isAllowed = (country?: string) =>
      skipClientFilter ||
      isCountryAllowedForUserMarkets(country, userMarkets);

    stockSuggestions.forEach((stock) => {
      const displayTicker = stock.canonical_ticker || stock.ticker;
      if (
        displayTicker &&
        !uniqueStocks.has(displayTicker) &&
        isAllowed(stock.country_name_display || stock.country_name)
      ) {
        uniqueStocks.set(displayTicker, {
          ticker: stock.ticker || '',
          canonicalTicker: displayTicker,
          catalogId: null,
          company: stock.company_name || '',
          label: formatStockOptionLabel(displayTicker, stock.company_name),
          country: stock.country_name_display || stock.country_name || '',
        });
      }
    });

    tickerSearchData.forEach((stock) => {
      const displayTicker =
        stock.canonical_ticker || stock.ticker || stock.symbol || '';
      const countryLabel = countryLabelFromRow(stock);
      if (
        displayTicker &&
        !uniqueStocks.has(displayTicker) &&
        isAllowed(countryLabel)
      ) {
        uniqueStocks.set(displayTicker, {
          ticker: stock.ticker || stock.symbol || '',
          canonicalTicker: displayTicker,
          catalogId: stock.catalog_id || null,
          company: stock.company_name || '',
          label: formatStockOptionLabel(displayTicker, stock.company_name),
          country: countryLabel || '',
        });
      }
    });

    return Array.from(uniqueStocks.values());
  }, [
    stockSuggestions,
    tickerSearchData,
    userMarkets,
    userMarketsQuerySuccess,
  ]);

  /** Same idea as Add/Edit: ticker search can resolve a symbol the dropdown hides (market filter). */
  const typedTickerMarketDeniedHint = useMemo(() => {
    if (hasFullMarketAccess(userMarkets)) return null;
    const qTrim = debouncedSearchQuery.trim();
    if (!qTrim || tickerSearchData.length === 0) return null;
    const qn = normalizeTickerKey(qTrim);
    const strongMatches = tickerSearchData.filter((stock) => {
      const displayTicker =
        stock.canonical_ticker || stock.ticker || stock.symbol || '';
      const dt = normalizeTickerKey(displayTicker);
      const rt = normalizeTickerKey(stock.ticker || stock.symbol || '');
      return dt === qn || rt === qn;
    });
    for (const stock of strongMatches) {
      const denied = marketDenialMessageForCountry(
        userMarkets,
        countryLabelFromRow(stock)
      );
      if (denied) return denied;
    }
    return null;
  }, [debouncedSearchQuery, tickerSearchData, userMarkets]);

  const { mutate: createPortfolio, isPending: isCreating } = useCreatePortfolio();
  const { mutateAsync: checkExist, isPending: isCheckingExist } =
    useCheckStocksExist();

  const isProcessing = isCreating || isCheckingExist;

  const handleCreate = async () => {
    if (!portfolioName || isCsvResolving) return;

    try {
      createPortfolio(
        {
          name: portfolioName,
          tickers: selectedStocks.map((s) => s.ticker),
          catalog_ids: selectedStocks.map((s) => s.catalogId!).filter(Boolean),
          canonical_tickers: selectedStocks
            .map((s) => s.canonicalTicker)
            .filter(Boolean),
        },
        {
          onSuccess: async (data: { portfolio_id?: number; jobs?: unknown[] }) => {
            const metadata: AddedStockSummary[] = selectedStocks.map((s) => ({
              ticker: s.canonicalTicker,
              companyName: s.companyName || s.canonicalTicker,
              marketName: s.marketName || 'Global',
              status: 'Added' as const,
            }));

            if (onIngestionTriggered) {
              onIngestionTriggered(
                { jobs: data.jobs || [] } as IngestionTriggerResponse,
                metadata
              );
            }

            setPortfolioName('');
            setSelectedStocks([]);
            onClose();
          },
        }
      );
    } catch (err) {
      console.error('Portfolio creation failed', err);
    }
  };

  const handleCancel = () => {
    setPortfolioName('');
    setSelectedStocks([]);
    setError(null);
    setCsvInfoMessage(null);
    setMarketAccessNotice(null);
    onClose();
  };

  useEffect(() => {
    if (!open) {
      setError(null);
      setCsvInfoMessage(null);
      setMarketAccessNotice(null);
      setSearchQuery('');
      setDebouncedSearchQuery('');
      setIsCsvResolving(false);
    }
  }, [open]);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    const resetFileInput = () => {
      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    if (file) {
      setError(null);
      setCsvInfoMessage(null);
      setMarketAccessNotice(null);
      try {
        const tickers = await parseTickersFromCsv(file);
        if (tickers.length === 0) {
          resetFileInput();
          return;
        }

        const norm = (x: string) => normalizeTickerKey(x);

        const notYetSelected = tickers.filter(
          (t: string) =>
            !selectedStocks.some(
              (s) =>
                norm(s.ticker) === norm(t) ||
                norm(s.canonicalTicker) === norm(t)
            )
        );

        const alreadySelected = tickers.filter((t: string) =>
          selectedStocks.some(
            (s) =>
              norm(s.ticker) === norm(t) || norm(s.canonicalTicker) === norm(t)
          )
        );

        const infoParts: string[] = [];
        if (alreadySelected.length > 0) {
          infoParts.push(
            `Skipped ${alreadySelected.length} ticker(s) already in your selection: ${alreadySelected.join(
              ', '
            )}.`
          );
        }

        const newUniqueTickers = notYetSelected;
        if (newUniqueTickers.length === 0) {
          if (infoParts.length > 0) {
            setCsvInfoMessage(infoParts.join(' '));
          } else {
            setCsvInfoMessage(
              'All tickers from the CSV were already selected.'
            );
          }
          resetFileInput();
          return;
        }

        if (!apiClient) {
          setError(
            'Application client is not ready. Refresh the page and try your CSV again.'
          );
          resetFileInput();
          return;
        }

        setIsCsvResolving(true);
        try {
          const { resolved, notFound } = await resolveCsvTickersForImport(
            apiClient,
            newUniqueTickers,
            stockSuggestions
          );

          let toAdd: CsvResolvedStockRow[] = resolved;

          if (!hasFullMarketAccess(userMarkets)) {
            const allowed: CsvResolvedStockRow[] = [];
            const marketRejected: string[] = [];
            for (const r of resolved) {
              const m = (r.marketName || '').trim();
              if (isCountryAllowedForUserMarkets(m || undefined, userMarkets)) {
                allowed.push(r);
              } else {
                marketRejected.push(
                  formatStockOptionLabel(
                    r.canonicalTicker,
                    r.companyName || r.canonicalTicker
                  ) + (m ? ` — ${m}` : '')
                );
              }
            }
            toAdd = allowed;
            if (marketRejected.length > 0) {
              setMarketAccessNotice(
                `You don't have access to add ${marketRejected.length} of these (market): ${marketRejected.join(
                  ', '
                )}.`
              );
            }
          }

          const parts = [...infoParts];
          if (notFound.length > 0) {
            parts.push(
              `Not in ticker search (no match / unavailable): ${notFound.join(
                ', '
              )}. Those rows were not added.`
            );
          }
          if (parts.length > 0) {
            setCsvInfoMessage(parts.join(' '));
          } else {
            setCsvInfoMessage(null);
          }

          if (toAdd.length > 0) {
            setSelectedStocks((prev) => {
              const keys = new Set(
                prev.map((p) => normalizeTickerKey(p.canonicalTicker))
              );
              const out = [...prev];
              for (const r of toAdd) {
                const k = normalizeTickerKey(r.canonicalTicker);
                if (keys.has(k)) {
                  continue;
                }
                keys.add(k);
                out.push({
                  ticker: r.ticker,
                  canonicalTicker: r.canonicalTicker,
                  catalogId: r.catalogId,
                  companyName: r.companyName,
                  marketName: r.marketName,
                });
              }
              return out;
            });
          }
        } catch (e) {
          console.error('CSV ticker lookup failed:', e);
          setError(
            'Could not look up tickers for this CSV. Check your network and try again.'
          );
        } finally {
          setIsCsvResolving(false);
          resetFileInput();
        }
      } catch (e) {
        console.error('Failed to parse CSV:', e);
        setError(
          'Failed to parse CSV file. Please ensure it follows the correct format.'
        );
        resetFileInput();
      }
    }
  };

  return (
    <Dialog
      open={open}
      onClose={(_, reason) => {
        if (isProcessing || isCsvResolving) return;
        onClose();
      }}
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
            <IconButton
              onClick={onClose}
              disabled={isProcessing || isCsvResolving}
              sx={styles.closeButton}
              size="small"
            >
              <Icon path={mdiClose} size={1} color={themeColors.white} />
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
              disabled={isProcessing || isCsvResolving}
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
              disabled={isProcessing || isCsvResolving}
              renderTags={() => null}
              options={options}
              getOptionLabel={(option) =>
                typeof option === 'string' ? option : option.label
              }
              filterOptions={(opts, params) => {
                const { inputValue } = params;
                return opts.filter(
                  (option) =>
                    option.canonicalTicker
                      .toLowerCase()
                      .includes(inputValue.toLowerCase()) ||
                    option.company
                      .toLowerCase()
                      .includes(inputValue.toLowerCase())
                );
              }}
              value={selectedStocks.map((s) =>
                options.find((o) => o.canonicalTicker === s.canonicalTicker) || {
                  ticker: s.ticker,
                  canonicalTicker: s.canonicalTicker,
                  catalogId: s.catalogId,
                  company: s.companyName || '',
                  label: formatStockOptionLabel(
                    s.canonicalTicker,
                    s.companyName
                  ),
                  country: s.marketName || '',
                }
              )}
              onInputChange={(_, newValue, reason) => {
                if (reason === 'input' || reason === 'clear') {
                  setSearchQuery(newValue);
                }
              }}
              onChange={(_, newValue) => {
                setError(null);
                setCsvInfoMessage(null);
                setMarketAccessNotice(null);
                const items = newValue.map((v) => {
                  if (typeof v === 'string') {
                    const t = v.trim();
                    return {
                      ticker: t,
                      canonicalTicker: t,
                      companyName: '',
                      marketName: '',
                    };
                  }
                  return {
                    ticker: v.ticker,
                    canonicalTicker: v.canonicalTicker,
                    catalogId: v.catalogId,
                    companyName: v.company,
                    marketName: v.country || '',
                  };
                });

                if (items.length > selectedStocks.length) {
                  const start = selectedStocks.length;
                  const nt = (x: string) => normalizeTickerKey(x);
                  const priorKeys = new Set<string>();
                  selectedStocks.forEach((s) => {
                    const c = nt(s.canonicalTicker);
                    const t = nt(s.ticker);
                    if (c) priorKeys.add(c);
                    if (t) priorKeys.add(t);
                  });

                  for (let j = start; j < items.length; j++) {
                    const newVal = newValue[j];
                    const ticker =
                      typeof newVal === 'string'
                        ? newVal.trim()
                        : newVal.ticker;
                    const canonicalTicker =
                      typeof newVal === 'string'
                        ? newVal.trim()
                        : newVal.canonicalTicker;
                    const country =
                      typeof newVal === 'string'
                        ? undefined
                        : newVal.country || undefined;

                    if (!canonicalTicker && !ticker) continue;

                    const cKey = nt(canonicalTicker || ticker);
                    const tKey = nt(ticker);

                    const inPrior =
                      priorKeys.has(cKey) ||
                      (tKey && tKey !== cKey && priorKeys.has(tKey));

                    if (canonicalTicker && inPrior) {
                      setError(
                        'This symbol is already selected (duplicate).'
                      );
                      return;
                    }

                    if (!hasFullMarketAccess(userMarkets)) {
                      const effectiveCountry = country?.trim() || undefined;
                      if (
                        effectiveCountry &&
                        !isCountryAllowedForUserMarkets(
                          effectiveCountry,
                          userMarkets
                        )
                      ) {
                        setError(
                          `You don't have access to add stocks from this market (${effectiveCountry}).`
                        );
                        return;
                      }
                      if (!effectiveCountry) {
                        const nk = normalizeTickerKey(
                          canonicalTicker || ticker
                        );
                        const fromWatch = stockSuggestions.find(
                          (s) =>
                            normalizeTickerKey(s.ticker || '') === nk ||
                            normalizeTickerKey(s.canonical_ticker || '') === nk
                        );
                        const fromSearch = tickerSearchData.find((s) => {
                          const displayTicker =
                            s.canonical_ticker || s.ticker || s.symbol || '';
                          const rt = s.ticker || s.symbol || '';
                          return (
                            normalizeTickerKey(displayTicker) === nk ||
                            normalizeTickerKey(rt || '') === nk
                          );
                        });

                        let resolvedCountry: string | undefined;
                        if (fromWatch) {
                          resolvedCountry =
                            fromWatch.country_name_display ||
                            fromWatch.country_name ||
                            undefined;
                          const disp =
                            fromWatch.canonical_ticker ||
                            fromWatch.ticker ||
                            nk;
                          items[j] = {
                            ticker: fromWatch.ticker || ticker,
                            canonicalTicker: disp,
                            catalogId: null,
                            companyName: fromWatch.company_name || '',
                            marketName: resolvedCountry || '',
                          };
                        } else if (fromSearch) {
                          resolvedCountry =
                            fromSearch.country_name_display ||
                            fromSearch.country_name ||
                            fromSearch.country ||
                            undefined;
                          const disp =
                            fromSearch.canonical_ticker ||
                            fromSearch.ticker ||
                            fromSearch.symbol ||
                            nk;
                          items[j] = {
                            ticker:
                              fromSearch.ticker || fromSearch.symbol || ticker,
                            canonicalTicker: disp,
                            catalogId: fromSearch.catalog_id || null,
                            companyName: fromSearch.company_name || '',
                            marketName: resolvedCountry || '',
                          };
                        }

                        if (!resolvedCountry) {
                          setError(
                            "You don't have access to add this stock. Select a symbol from the search suggestions so your market access can be verified."
                          );
                          return;
                        }
                        if (
                          !isCountryAllowedForUserMarkets(
                            resolvedCountry,
                            userMarkets
                          )
                        ) {
                          setError(
                            `You don't have access to add stocks from this market (${resolvedCountry}).`
                          );
                          return;
                        }
                      }
                    }

                    priorKeys.add(cKey);
                    if (tKey && tKey !== cKey) priorKeys.add(tKey);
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
                <Box
                  component="li"
                  {...props}
                  key={option.catalogId || option.canonicalTicker}
                  sx={{ py: 1 }}
                >
                  <Typography variant="body2" sx={{ fontWeight: '500' }}>
                    {option.label}
                  </Typography>
                </Box>
              )}
            />
            {typedTickerMarketDeniedHint &&
              !error &&
              !marketAccessNotice && (
                <Alert severity="error" sx={{ ...styles.errorAlert, mt: 1 }}>
                  {typedTickerMarketDeniedHint}
                </Alert>
              )}
            <Box sx={styles.chipContainer}>
              {selectedStocks.map((stock) => {
                const isNewIngestion = !stockSuggestions.some(
                  (s) =>
                    (s.canonical_ticker || s.ticker) === stock.canonicalTicker
                );
                return (
                  <Chip
                    key={stock.canonicalTicker}
                    label={formatStockOptionLabel(
                      stock.canonicalTicker,
                      stock.companyName
                    )}
                    onDelete={() => {
                      setSelectedStocks((prev) =>
                        prev.filter(
                          (t) => t.canonicalTicker !== stock.canonicalTicker
                        )
                      );
                    }}
                    sx={isNewIngestion ? styles.newStockChip : styles.stockChip}
                  />
                );
              })}
            </Box>
            {csvInfoMessage && (
              <Alert
                severity="info"
                sx={styles.errorAlert}
                onClose={() => setCsvInfoMessage(null)}
              >
                {csvInfoMessage}
              </Alert>
            )}
            {marketAccessNotice && (
              <Alert
                severity="warning"
                sx={styles.errorAlert}
                onClose={() => setMarketAccessNotice(null)}
              >
                {marketAccessNotice}
              </Alert>
            )}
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
            <Typography sx={styles.sectionSubtitle}>
              Upload bulk stocks in this Portfolio.
            </Typography>
            {isCsvResolving && (
              <Alert
                severity="info"
                sx={{ ...styles.errorAlert, mb: 1 }}
                icon={<CircularProgress size={20} color="inherit" />}
              >
                Looking up each ticker in the search directory. This can take a
                few seconds…
              </Alert>
            )}

            <input
              type="file"
              accept=".csv"
              hidden
              ref={fileInputRef}
              onChange={handleFileUpload}
            />

            <Box
              sx={{
                ...styles.uploadZone,
                opacity: isProcessing || isCsvResolving ? 0.55 : 1,
                pointerEvents:
                  isProcessing || isCsvResolving ? 'none' : 'auto',
              }}
              onClick={() => {
                if (!isProcessing && !isCsvResolving) {
                  fileInputRef.current?.click();
                }
              }}
            >
              <Icon
                path={mdiFileDocumentOutline}
                size={1.5}
                style={styles.uploadIcon}
              />
              <Typography sx={styles.uploadText}>
                Link or drag and drop
              </Typography>
              <Typography sx={styles.uploadSubtext}>CSV File</Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={styles.dialogActions}>
        <Button
          onClick={handleCancel}
          disabled={isProcessing || isCsvResolving}
          sx={styles.cancelButton}
        >
          Cancel
        </Button>
        <Button
          onClick={handleCreate}
          variant="contained"
          disabled={
            !portfolioName || isProcessing || isCsvResolving
          }
          startIcon={
            isProcessing || isCsvResolving ? (
              <CircularProgress size={14} color="inherit" />
            ) : undefined
          }
          sx={styles.createButton}
        >
          {isCsvResolving
            ? 'Looking up tickers…'
            : isProcessing
              ? 'Processing...'
              : 'Create Portfolio'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default NewPortfolioModal;
