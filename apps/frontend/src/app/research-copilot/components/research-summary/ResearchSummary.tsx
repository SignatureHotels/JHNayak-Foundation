import { lazy, Suspense, useState, useMemo } from 'react';
import { Box, Typography, IconButton, Button, FormControl, Select, MenuItem, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { LoadingFallbackComponents } from '../../../../components';
import Icon from '@mdi/react';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
} from '../../utils/constants';
import { useResearchSummaryStyles } from './ResearchSummary.styles';
import { formatCurrency } from '../../../../utils';
import { PortfolioExecutiveSummaryJSON, StockInsightsAiSummaryJSON, ChatMessage } from '@ef-workspace/shared-utility';

// Lazy load GrowthChart (at the bottom of the component)
const GrowthChart = lazy(() => import('./GrowthChart'));
// Lazy load ShareReport
const ShareReport = lazy(() => import('../share-report/ShareReport'));

import { format } from 'date-fns';
import { useStockReportPdf } from '../../../../api-hooks/research-copilot/useStockReportPdf';

interface ResearchSummaryProps {
  mode: 'global' | 'stock';
  stockId: number;
  executiveSummary?: any; // Can be CompanyExecutiveSummary, PortfolioExecutiveSummaryJSON or StockInsightsAiSummaryJSON
  onExpand?: () => void;
  isExpanded?: boolean;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  // New props for Share/Download
  messages?: ChatMessage[];
  onDownload?: () => void;
  // New props for Portfolio Selector
  portfolios?: any[];
  activePortfolioId?: number;
  onPortfolioChange?: (id: number) => void;
}

const ResearchSummary = ({
  mode,
  stockId,
  executiveSummary,
  onExpand,
  isExpanded,
  onZoomIn,
  onZoomOut,
  messages = [],
  onDownload,
  portfolios,
  activePortfolioId,
  onPortfolioChange,
}: ResearchSummaryProps) => {
  const styles = useResearchSummaryStyles();
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [viewMode] = useState<'text' | 'pdf'>(mode === 'stock' ? 'pdf' : 'text');

  // Helper to determine if we have the structured JSON (Portfolio or Stock)
  const structuredSummary = executiveSummary as (PortfolioExecutiveSummaryJSON | StockInsightsAiSummaryJSON);
  const isStructuredJson = !!structuredSummary?.sections;

  // Fallback for older narrative summaries
  const stockDisplaySummary = !isStructuredJson && executiveSummary ? {
    id: executiveSummary.summary_id,
    description: executiveSummary.narrative,
    metrics: [
      { label: 'Total revenue', value: formatCurrency(executiveSummary.total_revenue || 0) },
      { label: 'Gross profit', value: formatCurrency(executiveSummary.gross_profit || 0) },
      { label: 'Operating income', value: formatCurrency(executiveSummary.operating_income || 0) },
      { label: 'Net income (profit after tax)', value: formatCurrency(executiveSummary.net_income || 0) },
    ]
  } : null;

  const todayStr = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);

  const { pdfUrl, isLoading: isPdfLoading } = useStockReportPdf(
    mode === 'stock' ? stockId : undefined,
    todayStr
  );

  const handleDownload = () => {
    if (mode === 'stock' && pdfUrl) {
      window.open(pdfUrl, '_blank');
    } else if (onDownload) {
      onDownload();
    }
  };

  return (
    <Box sx={styles.root}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        {/* Left Side: Portfolio Selector (Global Mode only) */}
        <Box>
          {mode === 'global' && portfolios && portfolios.length > 1 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>

              <FormControl size="small" variant="outlined" sx={{ minWidth: 160 }}>
                <Select
                  value={activePortfolioId || ''}
                  onChange={(e) => onPortfolioChange?.(Number(e.target.value))}
                  sx={{
                    color: themeColors.white,
                    height: 32,
                    fontSize: '0.8125rem',
                    '.MuiOutlinedInput-notchedOutline': {
                      borderColor: alpha(themeColors.white, 0.12),
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: alpha(themeColors.white, 0.3),
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: themeColors.lightBlue,
                    },
                  }}
                >
                  {portfolios.map((p) => (
                    <MenuItem key={p.portfolio_id} value={p.portfolio_id} sx={{ fontSize: '0.8125rem' }}>
                      {p.portfolio_name || p.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          )}
        </Box>

        {/* Right Side: Actions */}
        <Box sx={{ ...styles.iconGroup, mb: 0 }}>
          {/* View Mode Toggle for Stock */}

          {/* Moved Share and Download Buttons Here */}
          <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
            <Typography
              variant="body2"
              sx={styles.shareText}
              onClick={() => setShareModalOpen(true)}
            >
              Share Report
            </Typography>
            <Button
              variant="contained"
              sx={styles.downloadButton}
              onClick={handleDownload}
            >
              Download Report
            </Button>
          </Box>

          <IconButton size="small" sx={styles.iconButton} onClick={onZoomIn}>
            <Icon
              path={COMPONENT_ICONS.ZOOM_IN}
              size={16}
              color={styles.iconColor}
            />
          </IconButton>
          <IconButton size="small" sx={styles.iconButton} onClick={onZoomOut}>
            <Icon
              path={COMPONENT_ICONS.ZOOM_OUT}
              size={16}
              color={styles.iconColor}
            />
          </IconButton>
          <IconButton
            size="small"
            sx={styles.iconButton}
            onClick={() => {
              if (isStructuredJson) {
                const text = (structuredSummary.sections as any[])
                  .map(s => {
                    const content = [
                      s.section,
                      s.summary,
                      s.business_description,
                      s.competitive_positioning,
                      s.analyst_view,
                      s.industry_environment,
                      s.macro_considerations,
                      s.revenue_analysis,
                      s.profitability,
                      s.cash_flow,
                      s.valuation_analysis,
                      s.valuation_framework,
                      s.price_trend,
                      s.primary_risk,
                      s.conclusion
                    ].filter(Boolean).join('\n');
                    return content;
                  })
                  .join('\n\n');
                navigator.clipboard.writeText(text);
              } else if (stockDisplaySummary?.description) {
                navigator.clipboard.writeText(stockDisplaySummary.description);
              }
            }}
          >
            <Icon
              path={COMPONENT_ICONS.COPY}
              size={16}
              color={styles.iconColor}
            />
          </IconButton>
        </Box>
      </Box>

      {/* <Box sx={styles.header}>
        <Typography variant="h5" sx={styles.headerTitle}>
          {isStructuredJson
            ? ((structuredSummary as any).portfolio_name || (structuredSummary as any).company_name)
            : stockDisplaySummary?.id}. {COMPONENT_LABELS.EXECUTIVE_SUMMARY}
        </Typography>
      </Box> */}

      <Box sx={styles.content}>
        {viewMode === 'pdf' ? (
          <Box sx={styles.pdfContainer}>
            {isPdfLoading ? (
              <LoadingFallbackComponents minHeight="100%" />
            ) : pdfUrl ? (
              <iframe
                src={`${pdfUrl}#pagemode=none`}
                style={styles.pdfIframe as any}
                title="Stock Research Report"
              />
            ) : (
              <Box sx={{ p: 4, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <Typography variant="body1" sx={{ color: themeColors.white, opacity: 0.9 }}>
                  Research generation in progress.
                </Typography>
                <Typography variant="body2" sx={{ color: themeColors.textSecondary }}>
                  Your report will be available soon.
                </Typography>
              </Box>
            )}
          </Box>
        ) : (
          <>
            {isStructuredJson ? (
              <Box sx={styles.executiveSummary}>
                {(structuredSummary.sections as any[]).map((section, sIdx) => (
                  <Box key={sIdx} sx={{ mb: 3 }}>
                    <Typography variant="body1" sx={[styles.summaryText, { textTransform: 'uppercase', fontWeight: 600 }]}>
                      {section.section}
                    </Typography>

                    {/* Render diverse fields based on section type */}
                    {[
                      section.summary,
                      section.business_description,
                      section.competitive_positioning,
                      section.analyst_view,
                      section.industry_environment,
                      section.macro_considerations,
                      section.revenue_analysis,
                      section.profitability,
                      section.cash_flow,
                      section.valuation_analysis,
                      section.valuation_framework,
                      section.what_is_priced_in,
                      section.catalysts,
                      section.price_trend,
                      section.technical_levels,
                      section.market_signals,
                      section.upcoming_events,
                      section.key_catalysts,
                      section.primary_risk,
                      section.secondary_risks,
                      section.bull_scenario,
                      section.base_scenario,
                      section.bear_scenario,
                      section.business_quality,
                      section.financial_health,
                      section.momentum,
                      section.valuation,
                      section.conclusion
                    ].filter(Boolean).map((text, tIdx) => (
                      <Typography key={tIdx} variant="body2" sx={[styles.paragraph, tIdx > 0 && { mt: 1 }]}>
                        {text}
                      </Typography>
                    ))}

                    {section.metrics && Object.keys(section.metrics).length > 0 && (
                      <Box component="ul" sx={styles.list}>
                        {Object.entries(section.metrics).map(([label, value], mIdx) => (
                          <li key={mIdx}>
                            <Typography variant="body2" sx={styles.listItemText}>
                              {label.replace(/_/g, ' ')}: {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                            </Typography>
                          </li>
                        ))}
                      </Box>
                    )}

                    {section.ratios_summary && (
                      <Box sx={{ mt: 1, ml: 2 }}>
                        {Object.entries(section.ratios_summary).map(([category, ratios]: [string, any], rIdx) => (
                          <Box key={rIdx} sx={{ mb: 1 }}>
                            <Typography variant="caption" sx={{ fontWeight: 600, color: 'primary.main' }}>
                              {category}
                            </Typography>
                            <Box component="ul" sx={[styles.list, { mt: 0 }]}>
                              {Object.entries(ratios).map(([rLabel, rValue], rlIdx) => (
                                <li key={rlIdx}>
                                  <Typography variant="body2" sx={styles.listItemText}>
                                    {rLabel}: {String(rValue)}
                                  </Typography>
                                </li>
                              ))}
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    )}

                    {section.interpretation && (
                      <Typography variant="body2" sx={[styles.paragraph, { fontStyle: 'italic', opacity: 0.8, mt: 1 }]}>
                        Interpretation: {section.interpretation}
                      </Typography>
                    )}
                    {section.section_summary && (
                      <Typography variant="body2" sx={[styles.paragraph, { fontWeight: 500, mt: 1 }]}>
                        {section.section_summary}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            ) : stockDisplaySummary ? (
              <Box sx={styles.executiveSummary}>
                <Typography variant="body1" sx={styles.summaryText}>
                  {COMPONENT_LABELS.EXECUTIVE_SUMMARY}
                </Typography>
                <Box component="ul" sx={styles.list}>
                  {stockDisplaySummary.metrics.map((metric, index) => (
                    <li key={index}>
                      <Typography variant="body2" sx={styles.listItemText}>
                        {metric.label}: {metric.value}
                      </Typography>
                    </li>
                  ))}
                </Box>
                <Typography variant="body2" sx={styles.paragraph}>
                  {stockDisplaySummary.description}
                </Typography>
              </Box>
            ) : (
              <Box sx={{ p: 4, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <Typography variant="body1" sx={{ color: themeColors.white, opacity: 0.9 }}>
                  Research generation in progress.
                </Typography>
                <Typography variant="body2" sx={{ color: themeColors.textSecondary }}>
                  Your report will be available soon.
                </Typography>
              </Box>
            )}

            {mode === 'stock' && (
              <Suspense
                fallback={<LoadingFallbackComponents minHeight="200px" />}
              >
                <GrowthChart
                  stockId={stockId}
                  mode={mode}
                  revenueGrowth={(executiveSummary as StockInsightsAiSummaryJSON)?.revenue_growth}
                />
              </Suspense>
            )}
          </>
        )}
      </Box>
      {
        shareModalOpen && (
          <Suspense fallback={<LoadingFallbackComponents />}>
            <ShareReport
              open={shareModalOpen}
              onClose={() => setShareModalOpen(false)}
              messages={messages}
              executiveSummary={executiveSummary}
              stockId={stockId}
              mode={mode}
            />
          </Suspense>
        )
      }
    </Box >
  );
};

export default ResearchSummary;
