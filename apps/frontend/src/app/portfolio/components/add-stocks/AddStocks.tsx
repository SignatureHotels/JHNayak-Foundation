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
  classifyCsvTickerMarketAccess,
  countryLabelFromRow,
  hasFullMarketAccess,
  isCountryAllowedForUserMarkets,
  isHeldInPortfolio,
  marketDenialMessageForCountry,
  normalizeTickerKey,
  resolveCountryForTickerKey,
  selectedStocksOverlapSymbolSet,
  csvSoftDeletedRestoreSummary,
} from '../../utils/portfolioHoldingsMatch';
import { AddedStockSummary } from './ExistingStockNtification';

interface AddStocksProps {
  open: boolean;
  onClose: () => void;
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
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: userProfile } = useProfile();
  const { data: userMarketsResponse } = useUserMarkets(
    userProfile?.user_id || 0
  );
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
      enabled: !!debouncedSearchQuery,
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
      isHeldInPortfolio(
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
    const isAllowed = (country?: string) =>
      isCountryAllowedForUserMarkets(country, userMarkets);

    // 1. Global watchlist — exclude symbols already in this portfolio (ingest_db)
    stockSuggestions.forEach((stock) => {
      const displayTicker = stock.canonical_ticker || stock.ticker || '';
      if (
        displayTicker &&
        !uniqueStocks.has(displayTicker) &&
        !isHeldInPortfolio(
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
      if (
        displayTicker &&
        !uniqueStocks.has(displayTicker) &&
        !isHeldInPortfolio(
          rawTicker,
          stock.canonical_ticker || displayTicker,
          portfolioSymbolSet
        ) &&
        isAllowed((stock.country_name || stock.country) ?? undefined)
      ) {
        uniqueStocks.set(displayTicker, {
          ticker: stock.ticker || stock.symbol || '',
          canonicalTicker: displayTicker,
          catalogId: stock.catalog_id || null,
          company: stock.company_name || '',
          label: formatStockOptionLabel(displayTicker, stock.company_name),
          country: stock.country_name || stock.country || '',
        });
      }
    });

    return Array.from(uniqueStocks.values());
  }, [stockSuggestions, tickerSearchData, userMarkets, portfolioSymbolSet]);

  /** Shown under the search field when the query matches a holding that is hidden from the dropdown. */
  const alreadyInPortfolioSearchHint = useMemo(() => {
    if (!holdingsReady) return null;
    const instantKey = normalizeTickerKey(searchQuery.trim());
    if (instantKey && portfolioSymbolSet.has(instantKey)) {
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
          isHeldInPortfolio(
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

    if (portfolioSymbolSet.has(qn)) {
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
      setCsvInfoMessage(null);
      setError(null);
      setMarketAccessNotice(null);
      setSearchQuery('');
      setDebouncedSearchQuery('');
    }
  }, [open]);

  const handleAddStock = async () => {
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
        isHeldInPortfolio(s.ticker, s.canonicalTicker, portfolioSymbolSet)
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
      setSelectedStocks([]);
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

        if (!hasFullMarketAccess(userMarkets)) {
          const rejectedMarket: string[] = [];
          const unverified: string[] = [];
          const authorizedTickers: string[] = [];

          for (const ticker of newUniqueTickers) {
            const cls = classifyCsvTickerMarketAccess(
              ticker,
              userMarkets,
              stockSuggestions
            );
            if (cls.kind === 'authorized') {
              authorizedTickers.push(ticker);
            } else if (cls.kind === 'rejected_market') {
              rejectedMarket.push(`${ticker} (${cls.countryLabel})`);
            } else {
              unverified.push(ticker);
            }
          }

          const noticeParts: string[] = [];
          if (rejectedMarket.length > 0) {
            noticeParts.push(
              `You don't have access to add ${
                rejectedMarket.length
              } stock(s). They were removed from your import: ${rejectedMarket.join(
                ', '
              )}.`
            );
          }
          if (unverified.length > 0) {
            noticeParts.push(
              `${
                unverified.length
              } ticker(s) were not on your watchlist, so market access could not be verified and they were skipped: ${unverified.join(
                ', '
              )}.`
            );
          }
          if (noticeParts.length > 0) {
            setMarketAccessNotice(noticeParts.join(' '));
            setError(null);
          }

          if (authorizedTickers.length === 0) {
            resetFileInput();
            return;
          }

          flushCsvMessages(authorizedTickers);

          setSelectedStocks((prev) => [
            ...prev,
            ...authorizedTickers.map((t) => {
              const info = stockSuggestions.find(
                (s) =>
                  normalizeTickerKey(s.ticker || '') ===
                    normalizeTickerKey(t) ||
                  normalizeTickerKey(s.canonical_ticker || '') ===
                    normalizeTickerKey(t)
              );
              const c = info?.canonical_ticker || t;
              return {
                ticker: info?.ticker || t,
                canonicalTicker: c,
                catalogId: info?.catalog_id ?? null,
                companyName: info?.company_name || '',
                marketName:
                  info?.country_name_display || info?.country_name || '',
              };
            }),
          ]);
          resetFileInput();
          return;
        }

        flushCsvMessages(newUniqueTickers);

        setSelectedStocks((prev) => [
          ...prev,
          ...newUniqueTickers.map((t) => {
            const info = stockSuggestions.find(
              (s) =>
                normalizeTickerKey(s.ticker || '') === normalizeTickerKey(t) ||
                normalizeTickerKey(s.canonical_ticker || '') ===
                  normalizeTickerKey(t)
            );
            return {
              ticker: info?.ticker || t,
              canonicalTicker: info?.canonical_ticker || t,
              catalogId: info?.catalog_id || null,
              companyName: info?.company_name || '',
              marketName:
                info?.country_name_display || info?.country_name || '',
            };
          }),
        ]);
        resetFileInput();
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
      onClose={onClose}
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
            sx={{ color: themeColors.textSecondary }}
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

                    const inPortfolio = isHeldInPortfolio(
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
                  isHeldInPortfolio(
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

            <input
              type="file"
              accept=".csv"
              hidden
              ref={fileInputRef}
              onChange={handleFileUpload}
            />

            <Box
              sx={styles.uploadZone}
              onClick={() => fileInputRef.current?.click()}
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
          >
            Cancel
          </Button>
          <Button
            onClick={handleAddStock}
            variant="contained"
            color="primary"
            size="small"
            disabled={
              selectedStocks.length === 0 ||
              !selectedPortfolioId ||
              !holdingsReady
            }
          >
            {!holdingsReady ? 'Loading…' : 'Add Stocks'}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default AddStocks;
