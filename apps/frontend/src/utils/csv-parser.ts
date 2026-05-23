/**
 * Parses tickers from a CSV file.
 * Expected format: Serial Number, Ticker, Company Name
 * Fallback: Single column of tickers, or Ticker in second column.
 */
export const parseTickersFromCsv = (file: File): Promise<string[]> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (event) => {
            let text = event.target?.result as string;
            if (!text) {
                resolve([]);
                return;
            }

            // Remove BOM (Byte Order Mark) if present, which can break string matchers
            text = text.replace(/^\uFEFF/, '');

            const lines = text.split(/\r?\n/);
            const tickerSet = new Set<string>();
            const excludedKeywords = new Set([
                'TICKER', 'SYMBOL', 'SYMBOLS', 'COMPANY', 'COMPANY NAME',
                'S.NO', 'S NO', 'SNO', 'SERIAL', 'SERIAL NUMBER', 'SERIAL NO'
            ]);

            // Find the first non-empty line
            let firstDataLineIdx = 0;
            for (let i = 0; i < lines.length; i++) {
                if (lines[i].trim()) {
                    firstDataLineIdx = i;
                    break;
                }
            }

            // Basic header detection on the first non-empty line
            const firstLineLC = lines[firstDataLineIdx]?.toLowerCase() || '';
            const hasHeader =
                firstLineLC.includes('ticker') ||
                firstLineLC.includes('symbol') ||
                firstLineLC.includes('serial') ||
                firstLineLC.includes('company');

            const startLine = hasHeader ? firstDataLineIdx + 1 : firstDataLineIdx;

            for (let i = startLine; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;

                // Handle basic CSV splitting (ignoring complex quoted fields for now)
                const columns = line.split(',').map(col => col.trim().replace(/^["']|["']$/g, ''));

                let ticker = '';
                if (columns.length >= 2) {
                    // Try second column (as per user request: Serial Number, Ticker, Company Name)
                    ticker = columns[1];
                } else if (columns.length === 1) {
                    // Fallback to first column
                    ticker = columns[0];
                }

                // Final safety check: ensuring the parsed ticker isn't actually a header column name
                if (ticker && ticker !== 'null' && ticker !== 'undefined') {
                    const upperTicker = ticker.toUpperCase();
                    if (!excludedKeywords.has(upperTicker)) {
                        tickerSet.add(upperTicker);
                    }
                }
            }

            resolve(Array.from(tickerSet));
        };

        reader.onerror = (error) => {
            console.error('FileReader error:', error);
            reject(new Error('Failed to read CSV file'));
        };

        reader.readAsText(file);
    });
};
