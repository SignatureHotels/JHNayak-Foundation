/**
 * Parses tickers from a CSV file.
 * Expected format: Serial Number, Ticker, Company Name
 * Fallback: Single column of tickers, or Ticker in second column.
 */
export const parseTickersFromCsv = (file: File): Promise<string[]> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (event) => {
            const text = event.target?.result as string;
            if (!text) {
                resolve([]);
                return;
            }

            const lines = text.split(/\r?\n/);
            const tickerSet = new Set<string>();

            // Basic header detection
            const firstLine = lines[0]?.toLowerCase() || '';
            const hasHeader = 
                firstLine.includes('ticker') || 
                firstLine.includes('symbol') || 
                firstLine.includes('serial') || 
                firstLine.includes('company');
            
            const startLine = hasHeader ? 1 : 0;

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

                if (ticker && ticker !== 'null' && ticker !== 'undefined') {
                    tickerSet.add(ticker.toUpperCase());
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
