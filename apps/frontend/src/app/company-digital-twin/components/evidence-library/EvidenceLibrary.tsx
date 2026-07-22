import { useEffect, useMemo, useState, useRef, ReactElement } from 'react';
import {
  Box,
  Button,
  IconButton,
  Link,
  TextField,
  Typography,
} from '@mui/material';
import Icon from '@mdi/react';
import { useSearchParams } from 'react-router';
import { TwinCompanySuggestedQuestion } from '@ef-workspace/shared-utility';
import { useTwinLatestRun } from '../../../../api-hooks/digital-twin/useTwinLatestRun';
import { useTwinSuggestedQuestions } from '../../../../api-hooks/digital-twin/useTwinSuggestedQuestions';
import {
  useTwinCoPilotSessions,
  useTwinCoPilotSessionHistory,
  useCoPilotAskMutation,
  useDeleteCoPilotSessionMutation,
} from '../../../../api-hooks/digital-twin/useTwinCoPilot';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import {
  resolveSuggestedQuestionLabel,
  resolveSuggestedQuestionQuery,
} from '../../utils/evidenceLibraryModel';
import { useEvidenceLibraryStyles } from './EvidenceLibrary.styles';

export interface CoPilotSource {
  id: string;
  type: string;
  used: boolean;
  title: string;
  url: string | null;
  quote?: string;
  published_at?: string;
  source_key?: string;
  score?: number | null;
  locator?: {
    metric?: {
      concept?: string;
      fiscal_year?: string | number;
      form?: string;
    };
  } | null;
}

type EvidenceLibraryProps = {
  isModalMode?: boolean;
  hasTwinData?: boolean;
  isTwinLoading?: boolean;
  requestedTicker?: string;
  onOpenModal?: () => void;
  onCloseModal?: () => void;
};

const EvidenceLibrary = ({
  isModalMode = false,
  hasTwinData = true,
  isTwinLoading = false,
  requestedTicker,
  onOpenModal,
  onCloseModal,
}: EvidenceLibraryProps) => {
  const styles = useEvidenceLibraryStyles(isModalMode);
  const [searchParams, setSearchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const displayTicker = requestedTicker || ticker;
  const urlSessionId = searchParams.get('sessionId') || '';
  const canUseEvidence = !!ticker && hasTwinData;
  const showTwinLoading = !!ticker && isTwinLoading;
  const showTwinUnavailable = !!ticker && !isTwinLoading && !hasTwinData;

  const [query, setQuery] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [showCategoryPicker, setShowCategoryPicker] = useState(true);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Fetch latest run to confirm ticker is supported (data not directly used in render)
  useTwinLatestRun(ticker, false, { enabled: canUseEvidence });

  const { data: suggestedQuestions = [], isLoading: isLoadingQuestions } =
    useTwinSuggestedQuestions(ticker, { language: 'en', limit: 100 }, false, {
      enabled: canUseEvidence,
    });

  const { data: sessionsData, refetch: refetchSessions } =
    useTwinCoPilotSessions(50, 0, {
      enabled: canUseEvidence,
    });

  const chatHistory = useMemo(() => {
    const sessions = sessionsData?.sessions || [];
    if (!ticker) return [];
    const baseTicker = ticker.split('.')[0]?.trim().toUpperCase() || '';
    return sessions.filter((session) => {
      const sessionBaseTicker =
        session.default_ticker?.split('.')[0]?.trim().toUpperCase() || '';
      return sessionBaseTicker === baseTicker;
    });
  }, [sessionsData, ticker]);

  const activeSessionId = urlSessionId || null;

  const { data: sessionDetails, isLoading: isLoadingHistory } =
    useTwinCoPilotSessionHistory(activeSessionId || '', {
      enabled: canUseEvidence && !!activeSessionId,
    });

  // Handle both { session, messages } and flat { messages } response shapes.
  // Memoised so the array reference is stable across renders (avoids exhaustive-deps warning).
  const safeMessages = useMemo(
    () => sessionDetails?.messages ?? [],
    [sessionDetails]
  );

  // Co-pilot Mutations
  const askMutation = useCoPilotAskMutation();
  const deleteSessionMutation = useDeleteCoPilotSessionMutation();

  const questionsByCategory = useMemo(() => {
    const groups = new Map<string, TwinCompanySuggestedQuestion[]>();
    suggestedQuestions.forEach((question) => {
      const category =
        question.category_label?.trim() ||
        question.category_key?.trim() ||
        'Questions';
      const existing = groups.get(category) || [];
      existing.push(question);
      groups.set(category, existing);
    });
    return [...groups.entries()];
  }, [suggestedQuestions]);

  const prevMessagesLength = useRef(0);

  // Sync scroll to bottom on initial load or when waiting for response
  useEffect(() => {
    const isInitialLoad =
      prevMessagesLength.current === 0 && safeMessages.length > 0;
    prevMessagesLength.current = safeMessages.length;

    if (chatBottomRef.current) {
      if (isInitialLoad || askMutation.isPending) {
        chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [safeMessages, askMutation.isPending]);

  // Reset local states on ticker change
  useEffect(() => {
    setQuery('');
    setExpandedCategory(null);
    setShowCategoryPicker(true);
  }, [ticker]);

  const handleNewChat = () => {
    setQuery('');
    setShowCategoryPicker(true);
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('sessionId');
    setSearchParams(newParams);
  };

  const handleHistorySelect = (sessionId: string) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('sessionId', sessionId);
    setSearchParams(newParams);
    setShowCategoryPicker(false);
  };

  const handleDeleteSession = async (
    e: React.MouseEvent,
    sessionId: string
  ) => {
    e.stopPropagation();
    await deleteSessionMutation.mutateAsync(sessionId);
    if (activeSessionId === sessionId) {
      handleNewChat();
    }
  };

  const runEvidenceQuery = async (searchQuery: string) => {
    if (!canUseEvidence) return;
    setQuery('');
    setShowCategoryPicker(false);

    const isNew = !activeSessionId;

    try {
      const response = await askMutation.mutateAsync({
        ticker,
        question: searchQuery,
        sessionId: activeSessionId,
        newSession: isNew,
      });

      if (isNew && response.session_id) {
        const newParams = new URLSearchParams(searchParams);
        newParams.set('sessionId', response.session_id);
        setSearchParams(newParams);
      }
      refetchSessions();
    } catch (err) {
      console.error('Co-pilot ask failed:', err);
    }
  };

  const handleSearch = () => {
    const trimmed = query.trim();
    if (!trimmed || !canUseEvidence) {
      return;
    }
    runEvidenceQuery(trimmed);
  };

  const handleSuggestionClick = (question: TwinCompanySuggestedQuestion) => {
    const searchQuery = resolveSuggestedQuestionQuery(question);
    if (!searchQuery) {
      return;
    }
    runEvidenceQuery(searchQuery);
  };

  const handleToggleCategory = (category: string) => {
    setExpandedCategory((current) => (current === category ? null : category));
  };

  // Helper: parse **bold** markdown to bold text
  const renderBoldText = (
    text: string,
    keyPrefix: string
  ): (string | ReactElement)[] => {
    const boldRegex = /\*\*(.*?)\*\*/g;
    const parts: (string | ReactElement)[] = [];
    let lastIndex = 0;
    let match;
    let index = 0;

    while ((match = boldRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      parts.push(
        <strong
          key={`${keyPrefix}-b-${index}`}
          style={{ fontWeight: 700, color: '#fff' }}
        >
          {match[1]}
        </strong>
      );
      lastIndex = boldRegex.lastIndex;
      index++;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts;
  };

  // Helper: resolve [sN] citation markers to inline <a> links within a text segment
  // Also applies bold formatting via renderBoldText
  const renderInlineFormatting = (
    text: string,
    sources: CoPilotSource[],
    keyPrefix: string
  ): (string | ReactElement)[] => {
    const citationRegex = /\[s(\d+)\]/g;
    const parts: (string | ReactElement)[] = [];
    let lastIndex = 0;
    let match;

    while ((match = citationRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(
          ...renderBoldText(
            text.substring(lastIndex, match.index),
            `${keyPrefix}-pre-${match.index}`
          )
        );
      }
      const sourceId = `s${match[1]}`;
      const source = sources.find((s) => s.id === sourceId);
      if (source) {
        parts.push(
          <a
            key={`${keyPrefix}-${sourceId}`}
            href={`#source-${sourceId}`}
            style={styles.superscriptLink}
            onClick={(e) => {
              e.preventDefault();
              const element = document.getElementById(`source-${sourceId}`);
              if (element) {
                element.scrollIntoView({
                  behavior: 'smooth',
                  block: 'nearest',
                });
                const originalBg = element.style.backgroundColor;
                element.style.backgroundColor = 'rgba(56, 189, 248, 0.15)';
                setTimeout(() => {
                  element.style.backgroundColor = originalBg;
                }, 2000);
              }
            }}
          >
            [{match[1]}]
          </a>
        );
      } else {
        parts.push(
          ...renderBoldText(match[0], `${keyPrefix}-match-${match.index}`)
        );
      }
      lastIndex = citationRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(
        ...renderBoldText(
          text.substring(lastIndex),
          `${keyPrefix}-post-${lastIndex}`
        )
      );
    }

    return parts;
  };

  // Renders structured answer text:
  // - Splits on \n newlines to preserve line structure
  // - Detects section headers (e.g. "Operating Margin:")
  // - Detects bullet lines starting with "- "
  // - Detects numbered lines starting with "1. "
  // - Resolves [sN] citation markers inline in each line
  const renderAnswerText = (text: string, sources: CoPilotSource[] = []) => {
    if (!text) return [];

    // Normalise: split on actual \n or literal "\n" sequences
    const rawLines = text.replace(/\\n/g, '\n').split('\n');

    return rawLines.map((line, lineIdx) => {
      const trimmed = line.trim();
      if (!trimmed) {
        // Empty line → small vertical spacer
        return <Box key={lineIdx} sx={{ height: '6px' }} />;
      }

      const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('• ');
      const isNumbered = /^\d+\.\s/.test(trimmed);
      // A header: ends with ":" and has no bullet/number prefix and is short-ish
      const isHeader =
        trimmed.endsWith(':') &&
        !isBullet &&
        !isNumbered &&
        trimmed.length < 80;

      const displayText = isBullet
        ? trimmed.slice(2) // strip leading "- "
        : trimmed;

      const inline = renderInlineFormatting(
        displayText,
        sources,
        `line-${lineIdx}`
      );

      if (isHeader) {
        return (
          <Box key={lineIdx} sx={{ mt: lineIdx > 0 ? 1.5 : 0, mb: 0.25 }}>
            <Typography
              variant="body2"
              component="span"
              sx={{ fontWeight: 700, color: '#fff', display: 'block' }}
            >
              {inline}
            </Typography>
          </Box>
        );
      }

      if (isBullet) {
        return (
          <Box
            key={lineIdx}
            sx={{
              display: 'flex',
              gap: '6px',
              alignItems: 'flex-start',
              mb: 0.4,
            }}
          >
            <Typography
              component="span"
              variant="body2"
              sx={{ color: 'rgba(255,255,255,0.5)', flexShrink: 0, mt: '1px' }}
            >
              •
            </Typography>
            <Typography
              component="span"
              variant="body2"
              sx={{ color: '#fff', lineHeight: 1.65 }}
            >
              {inline}
            </Typography>
          </Box>
        );
      }

      if (isNumbered) {
        return (
          <Box key={lineIdx} sx={{ mb: 0.75, mt: lineIdx > 0 ? 0.5 : 0 }}>
            <Typography
              component="span"
              variant="body2"
              sx={{ color: '#fff', lineHeight: 1.65 }}
            >
              {inline}
            </Typography>
          </Box>
        );
      }

      return (
        <Box key={lineIdx} sx={{ mb: 0.25 }}>
          <Typography
            component="span"
            variant="body2"
            sx={{ color: '#fff', lineHeight: 1.65 }}
          >
            {inline}
          </Typography>
        </Box>
      );
    });
  };

  const renderSourceCard = (source: CoPilotSource) => {
    const isMetric = source.type === 'metric';
    const sourceId = source.id || '';

    return (
      <Box key={sourceId} id={`source-${sourceId}`} sx={styles.sourceCard}>
        <Box sx={styles.sourceCardHeader}>
          <Typography variant="caption" sx={styles.sourceCardTitle}>
            [{sourceId.replace('s', '')}] {source.title}
          </Typography>
          {source.score && (
            <Typography variant="caption" sx={styles.sourceCardScore}>
              ({Math.round(source.score * 100)}% match)
            </Typography>
          )}
        </Box>

        {(() => {
          if (!source.quote) return null;
          let quoteText: string | null = source.quote;
          if (quoteText.trim().startsWith('{')) {
            try {
              const parsed = JSON.parse(quoteText);
              quoteText =
                parsed.abstract || parsed.text || parsed.content || null;
            } catch {
              quoteText = null;
            }
          }
          if (!quoteText) return null;
          return (
            <Typography variant="body2" sx={styles.sourceCardQuote}>
              "{quoteText}"
            </Typography>
          );
        })()}

        {isMetric ? (
          <Typography
            variant="caption"
            sx={styles.metricText}
            title={source.quote || source.title}
          >
            <span role="img" aria-label="Metric">
              🔢
            </span>{' '}
            Metric · {source.locator?.metric?.concept || 'SEC'} · FY
            {source.locator?.metric?.fiscal_year || ''} ·{' '}
            {source.locator?.metric?.form || '10-K'} · SEC Company Facts
          </Typography>
        ) : source.url ? (
          <Link
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            sx={styles.sourceCardLink}
          >
            <span role="img" aria-label="Document">
              📄
            </span>{' '}
            Source Document
          </Link>
        ) : (
          <Typography variant="caption" sx={styles.provenanceText}>
            <span role="img" aria-label="Document">
              📄
            </span>{' '}
            Provenance Source (No direct link)
          </Typography>
        )}
      </Box>
    );
  };

  const renderSourcesSection = (sources: CoPilotSource[] = []) => {
    if (!sources || sources.length === 0) return null;

    const usedSources = sources.filter((s) => s.used);
    const unusedSources = sources.filter((s) => !s.used);

    return (
      <Box sx={styles.referencesSection}>
        <Typography variant="subtitle2" sx={styles.referencesTitle}>
          References
        </Typography>

        {usedSources.map(renderSourceCard)}

        {unusedSources.length > 0 && (
          <details style={styles.detailsDropdown}>
            <summary style={styles.detailsSummary}>
              {unusedSources.length} more sources looked at
            </summary>
            <Box sx={{ mt: 1 }}>{unusedSources.map(renderSourceCard)}</Box>
          </details>
        )}
      </Box>
    );
  };

  // Browse mode shows only when there is NO active session and category picker is visible
  const showBrowseMode = !activeSessionId && showCategoryPicker;
  const isWaitingResponse = askMutation.isPending;

  return (
    <Box sx={styles.container}>
      <Box sx={styles.mainWrapper}>
        {/* Sidebar Chat Sessions */}
        <Box sx={styles.sidebarContainer}>
          <Box sx={styles.sidebarHeader}>
            <Typography variant="subtitle2">
              {COMPONENT_LABELS.EVIDENCE_CHAT_HISTORY}
            </Typography>
            <Box
              component="span"
              sx={styles.clearButton}
              onClick={handleNewChat}
            >
              {COMPONENT_LABELS.EVIDENCE_NEW_CHAT}
            </Box>
          </Box>
          <Box sx={styles.sidebarList}>
            {!ticker && (
              <Typography variant="body2" sx={styles.emptyStateText}>
                {COMPONENT_LABELS.EVIDENCE_SELECT_TICKER}
              </Typography>
            )}
            {showTwinLoading && (
              <Typography variant="body2" sx={styles.emptyStateText}>
                {COMPONENT_LABELS.LOADING_TWIN_DATA}
              </Typography>
            )}
            {showTwinUnavailable && (
              <Typography variant="body2" sx={styles.emptyStateText}>
                {COMPONENT_LABELS.EVIDENCE_TWIN_DATA_COMING_SOON(displayTicker)}
              </Typography>
            )}
            {ticker &&
              !showTwinLoading &&
              !showTwinUnavailable &&
              chatHistory.length === 0 && (
                <Typography variant="body2" sx={styles.emptyStateText}>
                  {COMPONENT_LABELS.EVIDENCE_EMPTY_HISTORY}
                </Typography>
              )}
            {chatHistory.map((session) => {
              const isActive = activeSessionId === session.session_id;
              return (
                <Box
                  key={session.session_id}
                  sx={{
                    ...styles.sidebarItem,
                    ...(isActive ? styles.sidebarItemActive : {}),
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                  onClick={() => handleHistorySelect(session.session_id)}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      width: '100%',
                    }}
                  >
                    <Typography variant="body2" sx={styles.sidebarItemText}>
                      {session.title}
                    </Typography>
                    <IconButton
                      size="small"
                      sx={{
                        color: 'rgba(255,255,255,0.3)',
                        p: 0,
                        ml: 1,
                        '&:hover': { color: '#ef4444' },
                      }}
                      onClick={(e) =>
                        handleDeleteSession(e, session.session_id)
                      }
                    >
                      ×
                    </IconButton>
                  </Box>
                  <Typography variant="caption" sx={styles.sidebarItemMeta}>
                    {new Date(session.last_activity_at).toLocaleString(
                      undefined,
                      {
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      }
                    )}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* Chat / Q&A Content Panel */}
        <Box sx={styles.contentWrapper}>
          <Box sx={{ ...styles.header, position: 'relative' }}>
            <Typography variant="h6" sx={styles.headerTitle}>
              {COMPONENT_LABELS.EVIDENCE_LIBRARY}
            </Typography>
            {isModalMode ? (
              <IconButton
                onClick={onCloseModal}
                sx={{
                  position: 'absolute',
                  right: 12,
                  color: 'rgba(255, 255, 255, 0.7)',
                  '&:hover': { color: '#fff' },
                }}
              >
                <Icon path={COMPONENT_ICONS.CLOSE} size={0.9} />
              </IconButton>
            ) : (
              <IconButton
                onClick={onOpenModal}
                sx={{
                  position: 'absolute',
                  right: 12,
                  color: 'rgba(255, 255, 255, 0.7)',
                  '&:hover': { color: '#fff' },
                }}
              >
                <Icon path={COMPONENT_ICONS.FULLSCREEN} size={0.9} />
              </IconButton>
            )}
          </Box>

          <Box sx={styles.resultsContainer}>
            {!ticker && (
              <Box sx={styles.emptyState}>
                <Typography variant="body2" sx={styles.emptyStateText}>
                  {COMPONENT_LABELS.EVIDENCE_SELECT_TICKER}
                </Typography>
              </Box>
            )}

            {showTwinLoading && (
              <Box sx={styles.emptyState}>
                <Typography variant="body2" sx={styles.emptyStateTitle}>
                  {COMPONENT_LABELS.LOADING_TWIN_DATA}
                </Typography>
              </Box>
            )}

            {showTwinUnavailable && (
              <Box sx={styles.emptyState}>
                <Typography variant="body2" sx={styles.emptyStateTitle}>
                  {COMPONENT_LABELS.EVIDENCE_TWIN_DATA_COMING_SOON(
                    displayTicker
                  )}
                </Typography>
                <Typography variant="body2" sx={styles.emptyStateTextCentered}>
                  {COMPONENT_LABELS.EVIDENCE_TWIN_DATA_COMING_SOON_HINT}
                </Typography>
              </Box>
            )}

            {/* Category / Suggestion Questions Browser */}
            {ticker &&
              !showTwinLoading &&
              !showTwinUnavailable &&
              showBrowseMode && (
                <Box sx={styles.emptyState}>
                  <Typography variant="body2" sx={styles.emptyStateText}>
                    {isLoadingQuestions
                      ? COMPONENT_LABELS.EVIDENCE_SEARCHING
                      : COMPONENT_LABELS.EVIDENCE_PICK_CATEGORY}
                  </Typography>
                  <Box sx={styles.categoryPanel}>
                    {questionsByCategory.map(([category, questions]) => {
                      const isExpanded = expandedCategory === category;
                      return (
                        <Box
                          key={category}
                          sx={{
                            ...styles.categoryCard,
                            ...(isExpanded ? styles.categoryCardActive : {}),
                          }}
                        >
                          <Box
                            sx={styles.categoryButton}
                            onClick={() => handleToggleCategory(category)}
                          >
                            <Typography sx={styles.categoryButtonLabel}>
                              {category}
                            </Typography>
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                              }}
                            >
                              <Typography sx={styles.categoryCount}>
                                {questions.length}
                              </Typography>
                              <Icon
                                path={COMPONENT_ICONS.CHEVRON_DOWN}
                                size={0.7}
                                style={{
                                  transform: isExpanded
                                    ? 'rotate(180deg)'
                                    : 'none',
                                  transition: 'transform 150ms ease',
                                }}
                              />
                            </Box>
                          </Box>
                          {isExpanded && (
                            <Box sx={styles.categoryQuestions}>
                              {questions.map((question) => {
                                const label =
                                  resolveSuggestedQuestionLabel(question);
                                if (!label) {
                                  return null;
                                }
                                return (
                                  <Box
                                    key={question.question_id || label}
                                    sx={styles.categoryQuestionItem}
                                    onClick={() =>
                                      handleSuggestionClick(question)
                                    }
                                  >
                                    <Typography
                                      sx={styles.categoryQuestionText}
                                    >
                                      {label}
                                    </Typography>
                                  </Box>
                                );
                              })}
                            </Box>
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              )}

            {/* Chat Thread Messages */}
            {ticker &&
              !showTwinLoading &&
              !showTwinUnavailable &&
              !showBrowseMode && (
                <Box
                  sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}
                >
                  {isLoadingHistory && (
                    <Box sx={styles.emptyState}>
                      <Typography variant="body2" sx={styles.emptyStateText}>
                        Loading conversation…
                      </Typography>
                    </Box>
                  )}

                  {!isLoadingHistory &&
                    activeSessionId &&
                    !safeMessages.length && (
                      <Box sx={styles.emptyState}>
                        <Typography variant="body2" sx={styles.emptyStateText}>
                          No messages in this conversation yet.
                        </Typography>
                      </Box>
                    )}

                  {safeMessages.map((message) => {
                    const isUser = message.role === 'user';
                    const meta = message.answer_meta;
                    const isUnknown = meta?.answer_type === 'unknown';
                    const sources = meta?.sources || [];

                    return (
                      <Box key={message.seq} sx={styles.messageBubble(isUser)}>
                        {/* Display rewritten resolved question if present */}
                        {!isUser && message.resolved_question && (
                          <Typography
                            variant="caption"
                            sx={styles.resolvedQuestionText}
                          >
                            Interpreted as: "{message.resolved_question}"
                          </Typography>
                        )}

                        {isUser ? (
                          <Typography
                            variant="body2"
                            sx={{ color: '#fff', lineHeight: 1.65 }}
                          >
                            {message.content}
                          </Typography>
                        ) : (
                          <Box
                            sx={{ display: 'flex', flexDirection: 'column' }}
                          >
                            {renderAnswerText(message.content || '', sources)}
                          </Box>
                        )}

                        {/* Show References only if not answer_type == unknown */}
                        {!isUser && !isUnknown && renderSourcesSection(sources)}
                      </Box>
                    );
                  })}

                  {/* Inline loading indicator for bot typing */}
                  {isWaitingResponse && (
                    <Box sx={styles.typingBubble}>
                      <Typography variant="caption" sx={styles.typingText}>
                        Thinking…
                      </Typography>
                    </Box>
                  )}
                  <div ref={chatBottomRef} />
                </Box>
              )}
          </Box>

          {/* Question Text Input Footer */}
          <Box sx={styles.inputContainer}>
            <TextField
              size="small"
              fullWidth
              placeholder={COMPONENT_LABELS.EVIDENCE_SEARCH_PLACEHOLDER}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  handleSearch();
                }
              }}
              disabled={!canUseEvidence || isWaitingResponse}
              sx={styles.searchInput}
              InputProps={{
                endAdornment: (
                  <IconButton
                    aria-label={COMPONENT_LABELS.EVIDENCE_SEARCH}
                    onClick={handleSearch}
                    disabled={
                      !canUseEvidence || !query.trim() || isWaitingResponse
                    }
                    edge="end"
                    size="small"
                  >
                    <Icon path={COMPONENT_ICONS.ARROW_RIGHT} size={0.9} />
                  </IconButton>
                ),
              }}
            />
            <Button
              variant="contained"
              sx={styles.searchButton}
              onClick={handleSearch}
              disabled={!canUseEvidence || !query.trim() || isWaitingResponse}
            >
              {COMPONENT_LABELS.EVIDENCE_SEARCH}
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default EvidenceLibrary;
