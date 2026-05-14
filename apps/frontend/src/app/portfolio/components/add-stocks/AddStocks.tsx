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
  CircularProgress,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiClose, mdiFileDocumentOutline } from '@mdi/js';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useAddStocksStyles } from './AddStocks.style';
import { themeColors } from '../../../../theme/palette';

import { useGlobalWatchlist } from '../../../../api-hooks/portfolio/useGlobalWatchlist';
import { useUserPortfolios } from '../../../../api-hooks/portfolio/useUserPortfolios';
import { useTickerSearch } from '../../../../api-hooks/portfolio/useTickerSearch';
import { useUserMarkets } from '../../../../api-hooks/users/useUserMarkets';
import { useProfile } from '../../../../api-hooks/auth/useAuth';
import {
  usePortfolioHoldingsIdentifiers,
  usePortfolioSoftDeletedHoldingsIdentifiers,
} from '../../../../api-hooks/portfolio/usePortfolioHoldingsIdentifiers';
import { IngestionTriggerResponse } from '@ef-workspace/shared-utility';
import { parseTickersFromCsv } from '../../../../utils/csv-parser';
import { formatStockOptionLabel } from '../../utils/formatStockOptionLabel';
import {
  buildPortfolioSymbolSet,
  countryLabelFromRow,
  hasFullMarketAccess,
  isCountryAllowedForUserMarkets,
  isResolvedRowAlreadyInPortfolio,
  marketDenialMessageForCountry,
  normalizeTickerKey,
  resolveCountryForTickerKey,
  selectedStocksOverlapSymbolSet,
  csvSoftDeletedRestoreSummary,
  skipClientMarketFilterWhileAssignmentsLoading,
} from '../../utils/portfolioHoldingsMatch';
import { AddedStockSummary } from './ExistingStockNtification';
import { useApiClient } from '../../../../providers/ApiClientProvider';
import {
  resolveCsvTickersForImport,
  type CsvResolvedStockRow,
} from '../../utils/resolveCsvTickersWithSearch';

interface AddStocksProps {
  open: boolean;
  onClose: () => void;
  /** True while add-stocks API call is in flight (show processing on primary action). */
  isSubmitting?: boolean;
  onAdd: (
    stocks: string[],
    portfolioId: number,
    name: string,
    catalog_ids?: string[],
    canonical_tickers?: string[],
    metadata?: AddedStockSummary[]
  ) => void;
  onIngestionTriggered?: (
    response: IngestionTriggerResponse,
    existingMetadata?: AddedStockSummary[]
  ) => void;
}

const AddStocks = ({
  open,
  onClose,
  isSubmitting = false,
  onAdd,
  onIngestionTriggered,
}: AddStocksProps) => {
  const theme = useTheme();
  const styles = useAddStocksStyles(theme);
  const [selectedStocks, setSelectedStocks] = useState<
    {
      ticker: string;
      canonicalTicker: string;
      catalogId?: string | null;
      companyName?: string;
      marketName?: string;
    }[]
  >([]);
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<number | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [csvInfoMessage, setCsvInfoMessage] = useState<string | null>(null);
  const [marketAccessNotice, setMarketAccessNotice] = useState<string | null>(
    null
  );
  const [isCsvResolving, setIsCsvResolving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const apiClient = useApiClient();
  const { data: userProfile } = useProfile();
  const { data: userMarketsResponse, isSuccess: userMarketsQuerySuccess } =
    useUserMarkets(userProfile?.user_id ?? null);
  const userMarkets = userMarketsResponse?.markets || [];

  const {
    data: holdingsRows = [],
    isLoading: isHoldingsLoading,
    isError: isHoldingsError,
  } = usePortfolioHoldingsIdentifiers(selectedPortfolioId, open);

  const {
    data: softDeletedRows = [],
    isLoading: isSoftDeletedLoading,
    isError: isSoftDeletedError,
  } = usePortfolioSoftDeletedHoldingsIdentifiers(
    selectedPortfolioId,
    open && !!selectedPortfolioId
  );

  const portfolioSymbolSet = useMemo(
    () => buildPortfolioSymbolSet(holdingsRows),
    [holdingsRows]
  );

  const softDeletedSymbolSet = useMemo(
    () => buildPortfolioSymbolSet(softDeletedRows),
    [softDeletedRows]
  );

  const holdingsReady = !isHoldingsLoading && !isHoldingsError;
  const softDeletedIdentifiersReady =
    !isSoftDeletedLoading && !isSoftDeletedError;

  const softDeletedRestoreMessage =
    'This stock was removed from this portfolio. You can add it again.';

  const showSoftDeletedRestoreHint = useMemo(
    () =>
      softDeletedIdentifiersReady &&
      selectedStocks.length > 0 &&
      selectedStocksOverlapSymbolSet(selectedStocks, softDeletedSymbolSet),
    [softDeletedIdentifiersReady, selectedStocks, softDeletedSymbolSet]
  );

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  // Fetch user portfolios
  const { data: portfolios = [] } = useUserPortfolios(
    userProfile?.user_id || 0
  );

  // Use the global watchlist for suggestions to show all unique stocks from all of the user's portfolios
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

  const softDeletedTypingHint = useMemo(() => {
    if (!softDeletedIdentifiersReady || softDeletedSymbolSet.size === 0) {
      return false;
    }
    if (showSoftDeletedRestoreHint) return false;

    const matchesDeleted = (raw: string) => {
      const qn = normalizeTickerKey(raw.trim());
      return !!qn && softDeletedSymbolSet.has(qn);
    };

    if (matchesDeleted(searchQuery) || matchesDeleted(debouncedSearchQuery)) {
      return true;
    }

    const qTrim = debouncedSearchQuery.trim();
    if (!qTrim || tickerSearchData.length === 0) return false;
    const qn = normalizeTickerKey(qTrim);

    const strongMatches = tickerSearchData.filter((stock) => {
      const displayTicker =
        stock.canonical_ticker || stock.ticker || stock.symbol || '';
      const dt = normalizeTickerKey(displayTicker);
      const rt = normalizeTickerKey(stock.ticker || stock.symbol || '');
      return dt === qn || rt === qn;
    });

    return strongMatches.some((stock) =>
      isResolvedRowAlreadyInPortfolio(
        stock.ticker || stock.symbol || '',
        stock.canonical_ticker || stock.ticker || stock.symbol || '',
        softDeletedSymbolSet
      )
    );
  }, [
    softDeletedIdentifiersReady,
    softDeletedSymbolSet,
    showSoftDeletedRestoreHint,
    searchQuery,
    debouncedSearchQuery,
    tickerSearchData,
  ]);

  const showSoftDeletedInfoBanner =
    showSoftDeletedRestoreHint || softDeletedTypingHint;

  const portfolioOptions = useMemo(
    () =>
      portfolios.map((p) => ({
        id: p.portfolio_id,
        label: p.portfolio_name,
      })),
    [portfolios]
  );

  // Deduplicate and filter stock suggestions by ticker or market assignment
  const stockOptions = useMemo(() => {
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

    // 1. Global watchlist — exclude symbols already in this portfolio (ingest_db)
    stockSuggestions.forEach((stock) => {
      const displayTicker = stock.canonical_ticker || stock.ticker || '';
      if (
        displayTicker &&
        !uniqueStocks.has(displayTicker) &&
        !isResolvedRowAlreadyInPortfolio(
          stock.ticker || '',
          stock.canonical_ticker || stock.ticker || '',
          portfolioSymbolSet
        ) &&
        isAllowed(stock.country_name_display || stock.country_name)
      ) {
        uniqueStocks.set(displayTicker, {
          ticker: stock.ticker || '',
          canonicalTicker: displayTicker,
          catalogId: null, // Global suggestions don't have catalog_id yet in this view
          company: stock.company_name || '',
          label: formatStockOptionLabel(displayTicker, stock.company_name),
          country: stock.country_name_display || stock.country_name || '',
        });
      }
    });

    // 2. Search API — exclude portfolio holdings
    tickerSearchData.forEach((stock) => {
      const displayTicker =
        stock.canonical_ticker || stock.ticker || stock.symbol || '';
      const rawTicker = stock.ticker || stock.symbol || '';
      const countryLabel = countryLabelFromRow(stock);
      if (
        displayTicker &&
        !uniqueStocks.has(displayTicker) &&
        !isResolvedRowAlreadyInPortfolio(
          rawTicker,
          stock.canonical_ticker || displayTicker,
          portfolioSymbolSet
        ) &&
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
    portfolioSymbolSet,
  ]);

  /** Shown under the search field when the query matches a holding that is hidden from the dropdown. */
  const alreadyInPortfolioSearchHint = useMemo(() => {
    if (!holdingsReady) return null;
    const instantKey = normalizeTickerKey(searchQuery.trim());
    if (
      instantKey &&
      isResolvedRowAlreadyInPortfolio(
        instantKey,
        instantKey,
        portfolioSymbolSet
      )
    ) {
      const denied = marketDenialMessageForCountry(
        userMarkets,
        resolveCountryForTickerKey(
          instantKey,
          stockSuggestions,
          tickerSearchData
        )
      );
      if (denied) return denied;
      return 'This stock is already in this portfolio.';
    }

    const qTrim = debouncedSearchQuery.trim();
    if (!qTrim) return null;
    const qn = normalizeTickerKey(qTrim);

    // Run ticker-search branch before `portfolioSymbolSet.has(qn)` so we resolve country
    // (e.g. South Korea) and show market denial instead of a misleading duplicate message.
    if (tickerSearchData.length > 0) {
      const strongMatches = tickerSearchData.filter((stock) => {
        const displayTicker =
          stock.canonical_ticker || stock.ticker || stock.symbol || '';
        const dt = normalizeTickerKey(displayTicker);
        const rt = normalizeTickerKey(stock.ticker || stock.symbol || '');
        return dt === qn || rt === qn;
      });

      if (strongMatches.length > 0) {
        const heldStrong = strongMatches.filter((stock) =>
          isResolvedRowAlreadyInPortfolio(
            stock.ticker || stock.symbol || '',
            stock.canonical_ticker || stock.ticker || stock.symbol || '',
            portfolioSymbolSet
          )
        );

        if (heldStrong.length > 0) {
          const canonicalKey = (stock: (typeof strongMatches)[number]) =>
            normalizeTickerKey(
              stock.canonical_ticker || stock.ticker || stock.symbol || ''
            );

          const anyHeldStrongVisible = heldStrong.some((stock) =>
            stockOptions.some(
              (o) =>
                normalizeTickerKey(o.canonicalTicker) === canonicalKey(stock)
            )
          );

          if (!anyHeldStrongVisible) {
            for (const stock of heldStrong) {
              const denied = marketDenialMessageForCountry(
                userMarkets,
                countryLabelFromRow(stock)
              );
              if (denied) return denied;
            }
            return 'This stock is already in this portfolio.';
          }
        }
      }
    }

    if (isResolvedRowAlreadyInPortfolio(qn, qn, portfolioSymbolSet)) {
      const denied = marketDenialMessageForCountry(
        userMarkets,
        resolveCountryForTickerKey(qn, stockSuggestions, tickerSearchData)
      );
      if (denied) return denied;
      return 'This stock is already in this portfolio.';
    }

    return null;
  }, [
    holdingsReady,
    searchQuery,
    debouncedSearchQuery,
    portfolioSymbolSet,
    tickerSearchData,
    stockOptions,
    userMarkets,
    stockSuggestions,
  ]);

  useEffect(() => {
    if (portfolios.length > 0 && !selectedPortfolioId) {
      setSelectedPortfolioId(portfolios[0].portfolio_id);
    }
  }, [portfolios, selectedPortfolioId]);

  useEffect(() => {
    if (!open) {
      setSelectedStocks([]);
      setCsvInfoMessage(null);
      setError(null);
      setMarketAccessNotice(null);
      setSearchQuery('');
      setDebouncedSearchQuery('');
      setIsCsvResolving(false);
    }
  }, [open]);

  const handleAddStock = async () => {
    if (isSubmitting || isCsvResolving) return;
    if (selectedPortfolioId) {
      if (!holdingsReady) {
        setError(
          'Portfolio holdings are still loading. Please wait a moment and try again.'
        );
        return;
      }

      const portfolio = portfolios.find(
        (p) => p.portfolio_id === selectedPortfolioId
      );
      const name = portfolio?.portfolio_name || '';

      const duplicates = selectedStocks.filter((s) =>
        isResolvedRowAlreadyInPortfolio(
          s.ticker,
          s.canonicalTicker,
          portfolioSymbolSet
        )
      );

      if (duplicates.length > 0) {
        const labels = duplicates.map((s) =>
          formatStockOptionLabel(s.canonicalTicker, s.companyName)
        );
        setError(
          `The following stock(s) are already in this portfolio: ${labels.join(
            ', '
          )}. Remove them to continue.`
        );
        return;
      }

      let newStocks = selectedStocks;

      if (!hasFullMarketAccess(userMarkets)) {
        const droppedLabels: string[] = [];
        newStocks = selectedStocks.filter((s) => {
          const fromSelection = (s.marketName || '').trim();
          if (
            isCountryAllowedForUserMarkets(
              fromSelection || undefined,
              userMarkets
            )
          ) {
            return true;
          }
          const nk = normalizeTickerKey(s.canonicalTicker);
          const row = stockSuggestions.find(
            (w) =>
              normalizeTickerKey(w.canonical_ticker || '') === nk ||
              normalizeTickerKey(w.ticker || '') === nk
          );
          const c = row?.country_name_display || row?.country_name;
          const ok = isCountryAllowedForUserMarkets(c, userMarkets);
          if (!ok) {
            droppedLabels.push(
              formatStockOptionLabel(s.canonicalTicker, s.companyName)
            );
          }
          return ok;
        });
        if (droppedLabels.length > 0) {
          setMarketAccessNotice(
            `You don't have access to add ${
              droppedLabels.length
            } stock(s). They were removed from your selection: ${droppedLabels.join(
              ', '
            )}.`
          );
          setSelectedStocks(newStocks);
        }
      }

      if (newStocks.length === 0) {
        setError(
          'Select at least one stock you are allowed to add for your markets.'
        );
        return;
      }

      // Call onAdd with the identifiers and metadata
      const metadata: AddedStockSummary[] = newStocks.map((s) => ({
        ticker: s.canonicalTicker,
        companyName: s.companyName || s.canonicalTicker,
        marketName: s.marketName || 'Global',
        status: 'Added' as const,
      }));

      const catalogIds = newStocks
        .map((s) => s.catalogId)
        .filter((id): id is string => !!id);

      onAdd(
        newStocks.map((s) => s.ticker),
        selectedPortfolioId,
        name,
        catalogIds,
        newStocks.map((s) => s.canonicalTicker).filter(Boolean),
        metadata
      );
      setError(null);
      setCsvInfoMessage(null);
      setMarketAccessNotice(null);
    }
  };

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
        if (!holdingsReady) {
          setError(
            'Portfolio holdings are still loading. Please wait, then upload your CSV again.'
          );
          resetFileInput();
          return;
        }

        const tickers = await parseTickersFromCsv(file);
        if (tickers.length === 0) {
          resetFileInput();
          return;
        }

        const norm = (x: string) => normalizeTickerKey(x);

        const alreadyInPortfolio = tickers.filter((t: string) =>
          portfolioSymbolSet.has(norm(t))
        );

        const notInPortfolio = tickers.filter(
          (t: string) => !portfolioSymbolSet.has(norm(t))
        );

        const alreadySelected = notInPortfolio.filter((t: string) =>
          selectedStocks.some(
            (s) =>
              norm(s.ticker) === norm(t) || norm(s.canonicalTicker) === norm(t)
          )
        );

        const newUniqueTickers = notInPortfolio.filter(
          (t: string) =>
            !selectedStocks.some(
              (s) =>
                norm(s.ticker) === norm(t) ||
                norm(s.canonicalTicker) === norm(t)
            )
        );

        const infoParts: string[] = [];
        if (alreadyInPortfolio.length > 0) {
          infoParts.push(
            `Removed ${
              alreadyInPortfolio.length
            } ticker(s) already in this portfolio: ${alreadyInPortfolio.join(
              ', '
            )}.`
          );
        }
        if (alreadySelected.length > 0) {
          infoParts.push(
            `Skipped ${
              alreadySelected.length
            } ticker(s) already in your selection: ${alreadySelected.join(
              ', '
            )}.`
          );
        }

        const flushCsvMessages = (softHintTickers: string[] | null) => {
          const parts = [...infoParts];
          if (
            softHintTickers &&
            softHintTickers.length > 0 &&
            softDeletedIdentifiersReady &&
            softDeletedSymbolSet.size > 0
          ) {
            const soft = csvSoftDeletedRestoreSummary(
              softHintTickers,
              softDeletedSymbolSet
            );
            if (soft) parts.push(soft);
          }
          if (parts.length > 0) {
            setCsvInfoMessage(parts.join(' '));
          }
        };

        if (newUniqueTickers.length === 0) {
          flushCsvMessages(null);
          if (
            tickers.length > 0 &&
            alreadyInPortfolio.length + alreadySelected.length ===
              tickers.length
          ) {
            setCsvInfoMessage(
              (prev) =>
                prev ||
                'All tickers from the CSV were already in this portfolio or already selected.'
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
        setError(null);
        setMarketAccessNotice(null);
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

          const alreadyHeldFromCsv: string[] = [];
          const toAddFresh: CsvResolvedStockRow[] = [];
          for (const r of toAdd) {
            if (
              isResolvedRowAlreadyInPortfolio(
                r.ticker,
                r.canonicalTicker,
                portfolioSymbolSet
              )
            ) {
              alreadyHeldFromCsv.push(
                formatStockOptionLabel(
                  r.canonicalTicker,
                  r.companyName || r.canonicalTicker
                )
              );
            } else {
              toAddFresh.push(r);
            }
          }
          toAdd = toAddFresh;

          const parts = [...infoParts];
          if (alreadyHeldFromCsv.length > 0) {
            parts.push(
              `Skipped ${
                alreadyHeldFromCsv.length
              } already in this portfolio: ${alreadyHeldFromCsv.join(', ')}.`
            );
          }
          if (notFound.length > 0) {
            parts.push(
              `Not in ticker search (no match / unavailable): ${notFound.join(
                ', '
              )}. Those rows were not added.`
            );
          }
          if (
            toAdd.length > 0 &&
            softDeletedIdentifiersReady &&
            softDeletedSymbolSet.size > 0
          ) {
            const soft = csvSoftDeletedRestoreSummary(
              toAdd.map((r) => r.canonicalTicker),
              softDeletedSymbolSet
            );
            if (soft) {
              parts.push(soft);
            }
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
    <Modal
      open={open}
      onClose={(_, reason) => {
        if (isSubmitting || isCsvResolving) return;
        onClose();
      }}
      disableEscapeKeyDown={isSubmitting || isCsvResolving}
      sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <Box sx={styles.modalPaper}>
        <Box sx={styles.modalHeader}>
          <Typography sx={styles.modalTitle}>
            Add Stocks to Portfolio
          </Typography>
          <IconButton
            onClick={onClose}
            size="small"
            disabled={isSubmitting || isCsvResolving}
            sx={{ color: themeColors.textSecondary }}
            aria-label="Close"
          >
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
              disabled={isSubmitting || isCsvResolving}
              options={portfolioOptions}
              getOptionLabel={(option) => option.label}
              value={
                portfolioOptions.find((p) => p.id === selectedPortfolioId) ||
                null
              }
              onChange={(_, newValue) => {
                const nextId = newValue ? newValue.id : null;
                if (nextId !== selectedPortfolioId) {
                  setSelectedStocks([]);
                  setError(null);
                  setCsvInfoMessage(null);
                  setMarketAccessNotice(null);
                  setSearchQuery('');
                  setDebouncedSearchQuery('');
                }
                setSelectedPortfolioId(nextId);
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

            {isHoldingsLoading && (
              <Typography
                variant="body2"
                sx={{ mb: 1, color: themeColors.textSecondary }}
              >
                Loading portfolio holdings…
              </Typography>
            )}
            {isHoldingsError && (
              <Alert severity="error" sx={styles.errorAlert}>
                Could not load portfolio holdings. Try again or refresh the
                page.
              </Alert>
            )}

            <Autocomplete
              multiple
              freeSolo
              disabled={isSubmitting || isCsvResolving}
              renderTags={() => null}
              options={holdingsReady ? stockOptions : []}
              getOptionLabel={(option) =>
                typeof option === 'string' ? option : option.label
              }
              isOptionEqualToValue={(option, value) =>
                (typeof option === 'string'
                  ? option
                  : option.canonicalTicker) ===
                (typeof value === 'string' ? value : value.canonicalTicker)
              }
              filterOptions={(options, params) => {
                const { inputValue } = params;
                return options.filter(
                  (option) =>
                    option.canonicalTicker
                      .toLowerCase()
                      .includes(inputValue.toLowerCase()) ||
                    option.company
                      .toLowerCase()
                      .includes(inputValue.toLowerCase())
                );
              }}
              value={selectedStocks.map(
                (s) =>
                  stockOptions.find(
                    (o) => o.canonicalTicker === s.canonicalTicker
                  ) || {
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

                    const inPortfolio = isResolvedRowAlreadyInPortfolio(
                      ticker,
                      canonicalTicker,
                      portfolioSymbolSet
                    );
                    const inPrior =
                      priorKeys.has(cKey) ||
                      (tKey && tKey !== cKey && priorKeys.has(tKey));

                    if (canonicalTicker && inPrior) {
                      setError(
                        'This stock is already in this portfolio (or already selected).'
                      );
                      return;
                    }

                    if (canonicalTicker && inPortfolio) {
                      const resolvedCountry =
                        country?.trim() ||
                        resolveCountryForTickerKey(
                          cKey,
                          stockSuggestions,
                          tickerSearchData
                        );
                      const denied = marketDenialMessageForCountry(
                        userMarkets,
                        resolvedCountry
                      );
                      if (denied) {
                        setError(denied);
                        return;
                      }
                      setError(
                        'This stock is already in this portfolio (or already selected).'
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
                  sx={styles.searchField}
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
            {alreadyInPortfolioSearchHint && !error && !marketAccessNotice && (
              <Alert severity="info" sx={{ ...styles.errorAlert, mt: 1 }}>
                {alreadyInPortfolioSearchHint}
              </Alert>
            )}
            <Box sx={styles.chipContainer}>
              {selectedStocks.map((stock) => {
                if (
                  isResolvedRowAlreadyInPortfolio(
                    stock.ticker,
                    stock.canonicalTicker,
                    portfolioSymbolSet
                  )
                ) {
                  return null;
                }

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
            {showSoftDeletedInfoBanner && (
              <Alert severity="info" sx={{ ...styles.errorAlert, mt: 1 }}>
                {softDeletedRestoreMessage}
              </Alert>
            )}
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
              Upload bulk stocks in this portfolio.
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
                opacity: isSubmitting || isCsvResolving ? 0.55 : 1,
                pointerEvents: isSubmitting || isCsvResolving ? 'none' : 'auto',
              }}
              onClick={() => {
                if (!isSubmitting && !isCsvResolving) {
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

        <Box sx={styles.modalFooter}>
          <Button
            onClick={onClose}
            variant="contained"
            color="fairButton"
            size="small"
            disabled={isSubmitting || isCsvResolving}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAddStock}
            variant="contained"
            color="primary"
            size="small"
            disabled={
              isSubmitting ||
              isCsvResolving ||
              selectedStocks.length === 0 ||
              !selectedPortfolioId ||
              !holdingsReady
            }
            startIcon={
              isSubmitting || isCsvResolving ? (
                <CircularProgress size={14} color="inherit" />
              ) : undefined
            }
          >
            {!holdingsReady
              ? 'Loading…'
              : isCsvResolving
                ? 'Looking up tickers…'
                : isSubmitting
                  ? 'Processing…'
                  : 'Add Stocks'}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default AddStocks;
