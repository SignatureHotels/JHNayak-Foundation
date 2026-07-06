import {
  Box,
  Typography,
  useTheme,
  Tooltip,
  Select,
  MenuItem,
  SelectChangeEvent,
  alpha,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiTrendingDown, mdiTrendingUp, mdiDeleteOutline } from '@mdi/js';
import { ICellRendererParams } from 'ag-grid-community';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import {
  formatAmount,
  getPercentDisplayDecimals,
  resolveDayChangePctWithYfinanceFallback,
} from '../../../../utils';
import { resolveFmpListingTicker } from '../../utils/equityMarketSession';
import {
  useCellRendererStyles,
  getTooltipPopperStyles,
  getSentimentTypographyStyles,
  getFlagTypographyStyles,
  getTooltipStyles,
  getTooltipArrowStyles,
} from './StocksGrid.styles';
import { useUpdatePortfolioStockPriority } from '../../../../api-hooks/portfolio/useUpdatePortfolioStockPriority';
import { useUpdatePortfolioStockAction } from '../../../../api-hooks/portfolio/useUpdatePortfolioStockAction';
import { themeColors } from '../../../../theme/palette';

const VOLUME_LEVELS = {
  Low: 'Low',
  Medium: 'Med',
  High: 'High',
} as const;

/**
 * Converts volume_30d number to 'Low' | 'Medium' | 'High'
 * Used for display formatting only
 */
const getVolumeLevel = (
  volume: number | null | undefined
): 'Low' | 'Medium' | 'High' => {
  if (volume === null || volume === undefined) {
    return 'Low';
  }
  // Adjust these thresholds based on your data distribution
  if (volume < 1000000) {
    return 'Low';
  } else if (volume < 10000000) {
    return 'Medium';
  } else {
    return 'High';
  }
};

type CellRendererType =
  | 'price'
  | 'sentiment'
  | 'flag'
  | 'checkbox'
  | 'volume'
  | 'action'
  | 'priority';

interface CellRendererProps
  extends ICellRendererParams<PortfolioStocksDetails> {
  cellType: CellRendererType;
  viewMode?: 'market' | 'portfolio';
  isAdmin?: boolean;
}

const CellRenderer = ({
  cellType,
  value,
  node,
  api,
  data,
  viewMode,
  isAdmin,
  context,
}: CellRendererProps) => {
  const theme = useTheme();

  // Override value if we have a sentiment reason
  let displayValueForProcessing = value;
  let rawSentimentReasons = data?.sentiment_reasons as
    | string
    | { flag_keyword?: string; keywords?: string[] }
    | null
    | undefined;

  if (typeof rawSentimentReasons === 'string') {
    try {
      rawSentimentReasons = JSON.parse(rawSentimentReasons);
    } catch (e) {
      console.error('Failed to parse sentiment_reasons', e);
      rawSentimentReasons = null;
    }
  }

  const sentimentReasons =
    rawSentimentReasons && typeof rawSentimentReasons === 'object'
      ? rawSentimentReasons
      : null;

  // Logic for Flag cell
  if (cellType === 'flag') {
    if (sentimentReasons?.flag_keyword) {
      displayValueForProcessing = sentimentReasons.flag_keyword;
    } else if (
      sentimentReasons?.keywords &&
      sentimentReasons.keywords.length > 0
    ) {
      displayValueForProcessing = sentimentReasons.keywords[0];
    } else {
      displayValueForProcessing = data?.flag_type || '';
    }
  }

  // Logic for Volume cell
  // Only use raw volume data, remove flag-based overrides
  if (cellType === 'volume') {
    if (data?.flag_description && data?.flag_type === 'Volume Spike') {
      displayValueForProcessing = data.flag_description;
    } else if (data?.volume_30d) {
      displayValueForProcessing = data.volume_30d;
    }
  }

  // Calculate all necessary values upfront to avoid conditional hook calls
  const isSelected =
    cellType === 'checkbox' ? node?.isSelected() || false : false;

  const rawDbDayPct =
    cellType === 'price'
      ? resolveDayChangePctWithYfinanceFallback(
          typeof value === 'string' ? parseFloat(value) : (value as number),
          data?.yfinance_close_price_change_pct,
          data?.last_price_local_curr ?? data?.last_price_usd,
          data?.yfinance_closing_price
        )
      : 0;
  // Match ingest listing ticker for FMP response keys (see StocksGrid viewport symbols)
  const tickerKeyForLive =
    cellType === 'price' ? resolveFmpListingTicker(data ?? {}) : '';
  const gridCtx = context as
    | {
      gridLiveDayPctByTicker?: Record<string, number>;
      pollIntraday?: boolean;
      activeSortBy?: string;
    }
    | undefined;
  // Keep server-sorted "Day" ordering stable: when sorted by Day column, display DB value
  // with yfinance fallback instead of live override to avoid visible order/value mismatch.
  // For all other sorts, use live Day only while the relevant market session is open.
  const shouldUseLiveDay = gridCtx?.activeSortBy !== 'day_price_change_pct';
  const liveDayPctFromFmp =
    cellType === 'price' && tickerKeyForLive
      ? gridCtx?.gridLiveDayPctByTicker?.[tickerKeyForLive]
      : undefined;
  // Show realtime Day only while market session polling is active.
  // Outside session, use DB day_price_change_pct with yfinance fallback.
  const priceValue =
    cellType !== 'price'
      ? 0
      : shouldUseLiveDay &&
        liveDayPctFromFmp !== undefined &&
        Number.isFinite(liveDayPctFromFmp)
        ? liveDayPctFromFmp
        : rawDbDayPct;

  const isPositive = cellType === 'price' ? priceValue > 0 : false;
  const isNegative = cellType === 'price' ? priceValue < 0 : false;
  const isNeutral = cellType === 'price' ? priceValue === 0 : false;
  const sentimentValue = cellType === 'sentiment' ? (value as number) ?? 0 : 0;

  // For volume, use flag_description if available (e.g. "High", "Medium", "Low")
  // Otherwise fallback to volume_30d calculation
  // We use our overridden `displayValueForProcessing` here which might have been set in the override block
  // But wait, displayValueForProcessing was set from volume_30d. Let's fix the logic flow.

  // Logic for Volume cell
  if (cellType === 'volume') {
    if (data?.flag_description) {
      // Use the flag description directly (Medium, High, Low)
      displayValueForProcessing = data.flag_description;
    } else if (data?.volume_30d) {
      displayValueForProcessing = data.volume_30d;
    }
  }

  const volumeValue =
    cellType === 'volume'
      ? typeof displayValueForProcessing === 'string'
        ? displayValueForProcessing
        : getVolumeLevel(displayValueForProcessing as number | null | undefined)
      : 'Low';

  // Call hooks at the top level
  const checkboxStyles = useCellRendererStyles('checkbox', { isSelected }) as {
    root: Record<string, unknown>;
    checkboxBox: Record<string, unknown>;
    checkmark: Record<string, unknown>;
  };
  const priceStyles = useCellRendererStyles('price', { isPositive }) as {
    root: Record<string, unknown>;
    iconColor: string;
    textColor: 'greenText' | 'redText';
  };
  const sentimentStyles = useCellRendererStyles('sentiment', {
    sentimentValue: cellType === 'sentiment' ? sentimentValue : 0,
  }) as {
    root: Record<string, unknown>;
    sentimentBadge: Record<string, unknown>;
  };
  const flagStyles = useCellRendererStyles('flag') as {
    root: Record<string, unknown>;
    flagChip: Record<string, unknown>;
    textOverflow: Record<string, unknown>;
  };
  const volumeStyles = useCellRendererStyles('volume', {
    value: volumeValue,
  }) as {
    root: Record<string, unknown>;
    text: Record<string, unknown>;
  };
  const priorityStyles = useCellRendererStyles('priority') as {
    root: Record<string, unknown>;
  };
  const { mutate: updatePriority } = useUpdatePortfolioStockPriority();
  const { mutate: updateAction } = useUpdatePortfolioStockAction();
  const { isAdmin: contextIsAdmin } = api?.getGridOption('context') || {};
  const effectiveIsAdmin = isAdmin ?? contextIsAdmin;
  const isPlaceholderRow = !data || !data.stock_id;

  if (cellType === 'action') {
    // console.log('CellRenderer Action Debug:', { effectiveIsAdmin, isAdmin, contextIsAdmin, ticker: data?.ticker });
  }

  if (cellType === 'checkbox') {
    if (isPlaceholderRow) {
      return null;
    }
    const handleClick = () => {
      if (node) {
        node.setSelected(!isSelected);
        if (api) {
          api.refreshCells({ rowNodes: [node] });
        }
      }
    };

    return (
      <Box sx={checkboxStyles.root} onClick={handleClick}>
        <Box sx={checkboxStyles.checkboxBox}>
          <Box sx={checkboxStyles.checkmark} />
        </Box>
      </Box>
    );
  }

  if (cellType === 'price') {
    if (isPlaceholderRow) {
      return <Box sx={priceStyles.root} />;
    }
    // Value is a percentage (e.g. 3.94 => 3.94%). May come from DB or from grid context
    // `gridLiveDayPctByTicker` (FMP-backed, same as Insights / global search) when present.
    // Ensure priceValue is a valid number
    const numValue =
      typeof priceValue === 'number' && !isNaN(priceValue) ? priceValue : 0;
    const yfinanceClose = data?.yfinance_closing_price;
    const yfinanceChange = data?.yfinance_close_price_change;
    const dbPriceForYfinance =
      data?.last_price_local_curr ?? data?.last_price_usd ?? null;
    const percentDecimals = getPercentDisplayDecimals(
      yfinanceClose ?? dbPriceForYfinance
    );
    const formattedValue = `${numValue >= 0 ? '+' : ''}${numValue.toFixed(percentDecimals)}%`;
    const showYfinanceTooltip =
      yfinanceClose !== null &&
      yfinanceClose !== undefined &&
      Number.isFinite(Number(yfinanceClose)) &&
      Number(yfinanceClose) > 0;
    const yfinanceDecimals = showYfinanceTooltip ? 5 : 2;

    const priceContent = (
      <Box sx={priceStyles.root}>
        {!isNeutral && (
          <Icon
            path={isPositive ? mdiTrendingUp : mdiTrendingDown}
            size={1}
            color={isPositive ? priceStyles.iconColor : '#FF5252'}
          />
        )}
        <Typography
          variant="body1"
          color={
            isPositive
              ? priceStyles.textColor
              : isNegative
                ? '#FF5252'
                : themeColors.white
          }
        >
          {formattedValue}
        </Typography>
      </Box>
    );

    if (!showYfinanceTooltip) {
      return priceContent;
    }

    return (
      <Tooltip
        arrow
        placement="top"
        title={
          <Box>
            <Typography variant="caption" display="block">
              YFinance close: {data?.local_currency || ''}{' '}
              {formatAmount(Number(yfinanceClose), yfinanceDecimals)}
            </Typography>
            {yfinanceChange !== null && yfinanceChange !== undefined && (
              <Typography variant="caption" display="block">
                YFinance change: {Number(yfinanceChange) >= 0 ? '+' : ''}
                {formatAmount(Number(yfinanceChange), yfinanceDecimals)}
              </Typography>
            )}
          </Box>
        }
        slotProps={{
          tooltip: {
            sx: getTooltipStyles(theme) as any,
          },
          arrow: {
            sx: getTooltipArrowStyles(),
          },
        }}
      >
        {priceContent}
      </Tooltip>
    );
  }

  if (cellType === 'sentiment') {
    if (isPlaceholderRow) {
      return <Box sx={sentimentStyles.root} />;
    }
    const formattedValue = formatAmount(sentimentValue, 2);
    const displayValue =
      sentimentValue >= 0 ? `+${formattedValue}` : formattedValue;

    return (
      <Box sx={sentimentStyles.root}>
        <Box sx={sentimentStyles.sentimentBadge}>
          <Typography
            variant="body2"
            component="span"
            sx={getSentimentTypographyStyles()}
          >
            {displayValue}
          </Typography>
        </Box>
      </Box>
    );
  }

  if (cellType === 'flag') {
    if (isPlaceholderRow) {
      return <Box sx={flagStyles.root} />;
    }
    // Current displayed flag
    const flagValue = displayValueForProcessing as string;

    // Get all unique flags for tooltip from sentiment reasons
    const keywords = sentimentReasons?.keywords || [];
    const tooltipContent =
      keywords.length > 0 ? keywords.join(', ') : flagValue || '';

    if (!flagValue) {
      return <Box sx={flagStyles.root} />;
    }

    return (
      <Box sx={flagStyles.root}>
        <Tooltip
          title={tooltipContent}
          arrow
          placement="top"
          PopperProps={{
            modifiers: [
              {
                name: 'preventOverflow',
                enabled: true,
                options: {
                  boundary: 'clippingParents',
                  padding: 8,
                },
              },
              {
                name: 'flip',
                enabled: true,
                options: {
                  fallbackPlacements: [
                    'top-start',
                    'top-end',
                    'bottom',
                    'bottom-start',
                  ],
                },
              },
              {
                name: 'offset',
                enabled: true,
                options: {
                  offset: [0, 8],
                },
              },
            ],
            ...getTooltipPopperStyles(),
          }}
          slotProps={{
            tooltip: {
              sx: getTooltipStyles(theme) as any,
            },
            arrow: {
              sx: getTooltipArrowStyles(),
            },
          }}
        >
          <Box sx={flagStyles.flagChip}>
            <Typography
              variant="body2"
              component="span"
              sx={getFlagTypographyStyles(
                flagStyles.textOverflow as Record<string, unknown>
              )}
            >
              {flagValue}
            </Typography>
          </Box>
        </Tooltip>
      </Box>
    );
  }

  if (cellType === 'volume') {
    if (isPlaceholderRow) {
      return <Box sx={volumeStyles.root} />;
    }
    return (
      <Box sx={volumeStyles.root}>
        <Typography variant="body1" sx={volumeStyles.text}>
          {VOLUME_LEVELS[volumeValue as keyof typeof VOLUME_LEVELS] ||
            volumeValue}
        </Typography>
      </Box>
    );
  }

  if (cellType === 'priority') {
    if (isPlaceholderRow) {
      return null;
    }
    const priority = data?.priority ?? 0;
    const isGlobal = viewMode === 'market';

    const handlePriorityChange = (event: SelectChangeEvent<number>) => {
      const nextPriority = Number(event.target.value);
      if (!data?.stock_id) return;

      // Instant optimistic update: directly mutate the node data and redraw the row.
      if (node && node.data) {
        node.data = { ...node.data, priority: nextPriority };
        if (api) {
          api.redrawRows({ rowNodes: [node] });
        }
      }

      const gridContext = context || api?.getGridOption('context');

      updatePriority(
        {
          portfolioId: data.portfolio_id || 0,
          stockId: data.stock_id,
          request: { priority: nextPriority },
          isGlobal,
        },
        {
          onSuccess: () => {
            // Defer until after mutation settles so list refetch sees updated DB + cache invalidation.
            queueMicrotask(() => {
              gridContext?.refreshGrid?.();
            });
          },
        }
      );
    };

    return (
      <Box sx={{ ...priorityStyles.root, width: '100%', px: 1 }}>
        <Select
          value={priority}
          onChange={handlePriorityChange}
          size="small"
          onClick={(e) => e.stopPropagation()} // Prevent row selection
          sx={{
            height: 30,
            width: '100%',
            backgroundColor: 'transparent',
            color: themeColors.white,
            fontSize: '0.8rem',
            '& .MuiOutlinedInput-notchedOutline': {
              border: 'none',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              border: 'none',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              border: 'none',
            },
            '& .MuiSelect-select': {
              padding: '4px 8px',
              display: 'flex',
              alignItems: 'center',
              color:
                priority === 1
                  ? themeColors.warning
                  : priority === 2
                    ? themeColors.flagFill
                    : priority === 3
                      ? themeColors.lightBlue
                      : themeColors.textSecondary,
              fontWeight: priority > 0 ? 600 : 400,
            },
            '& .MuiSvgIcon-root': {
              color: themeColors.textSecondary,
              right: 0,
            },
          }}
          MenuProps={{
            PaperProps: {
              sx: {
                backgroundColor: themeColors.black,
                border: `1px solid ${themeColors.grey3}`,
                '& .MuiMenuItem-root': {
                  fontSize: '0.8rem',
                  color: themeColors.white,
                  '&:hover': {
                    backgroundColor: alpha(themeColors.lightBlue, 0.1),
                  },
                  '&.Mui-selected': {
                    backgroundColor: alpha(themeColors.lightBlue, 0.2),
                    '&:hover': {
                      backgroundColor: alpha(themeColors.lightBlue, 0.3),
                    },
                  },
                },
              },
            },
          }}
        >
          <MenuItem value={0}>Neutral</MenuItem>
          <MenuItem value={1} sx={{ color: themeColors.warning }}>
            Low
          </MenuItem>
          <MenuItem value={2} sx={{ color: themeColors.flagFill }}>
            Medium
          </MenuItem>
          <MenuItem value={3} sx={{ color: themeColors.lightBlue }}>
            High
          </MenuItem>
        </Select>
      </Box>
    );
  }

  if (cellType === 'action') {
    if (isPlaceholderRow) {
      return null;
    }
    const isGlobal = viewMode === 'market';

    /* Bookmark toggle — temporarily disabled
    const actionValue = (data?.action || '').toString().trim().toLowerCase();
    const isBookmarked = actionValue === 'active' || actionValue === 'bookmarked';

    const handleBookmarkToggle = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!data?.stock_id) return;

      const nextAction = isBookmarked ? 'Inactive' : 'Active';
      const gridContext = context || api?.getGridOption('context');
      const portfolioId = data.portfolio_id || gridContext?.activePortfolioId || 0;

      if (node && node.data) {
        node.data = { ...node.data, action: nextAction };
        if (api) {
          api.redrawRows({ rowNodes: [node] });
        }
      }

      updateAction({
        portfolioId,
        stockId: data.stock_id,
        request: { action: nextAction },
        isGlobal,
        stock: data
      }, {
        onSuccess: () => {
          queueMicrotask(() => {
            gridContext?.refreshGrid?.();
          });
        }
      });
    };
    */

    const handleDelete = (e: React.MouseEvent) => {
      e.stopPropagation();

      // If Global mode, we trigger the bulk delete via the mutation directly
      // or using the same confirmation modal if available in context.
      // The user specially asked for "bulk update" for delete too.
      // To be safe and consistent, let's trigger the context onDeleteStock if exists,
      // but we need to ensure the parent handles global delete.

      const context = api.getGridOption('context');
      if (context?.onDeleteStock) {
        context.onDeleteStock(data, isGlobal); // Pass isGlobal to callback
      } else if (isGlobal && data?.stock_id) {
        // Fallback for global delete if no context provided
        updateAction({
          portfolioId: data.portfolio_id || 0,
          stockId: data.stock_id,
          request: { action: 'Delete' },
          isGlobal,
        });
      }
    };

    return (
      <Box
        sx={{
          display: 'flex',
          gap: 1,
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
        }}
      >
        {/* Bookmark control — temporarily disabled
        <Tooltip title={isBookmarked ? "Remove Bookmark" : "Bookmark"}>
          <Box
            sx={{
              cursor: 'pointer',
              color: isBookmarked ? themeColors.lightBlue : themeColors.textSecondary,
              '&:hover': { color: themeColors.lightBlue }
            }}
            onClick={handleBookmarkToggle}
          >
            <Icon path={isBookmarked ? mdiBookmark : mdiBookmarkOutline} size={0.8} />
          </Box>
        </Tooltip>
        */}
        {effectiveIsAdmin && (
          <Tooltip title="Delete">
            <Box
              sx={{
                cursor: 'pointer',
                color: themeColors.textSecondary,
                '&:hover': { color: '#FF5252' },
              }}
              onClick={handleDelete}
            >
              <Icon path={mdiDeleteOutline} size={0.8} />
            </Box>
          </Tooltip>
        )}
      </Box>
    );
  }

  return null;
};

export default CellRenderer;
