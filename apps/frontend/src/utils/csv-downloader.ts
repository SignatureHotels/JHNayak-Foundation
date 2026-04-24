/**
 * Utility to convert an array of objects to a CSV string and trigger a browser download.
 */
export const downloadCsv = (data: any[], fileName: string) => {
    if (!data || !data.length) {
        console.error('No data provided for CSV export');
        return;
    }

    // Get headers from the first object
    const headers = Object.keys(data[0]);
    
    // Create CSV content
    const csvRows = [];
    
    // Add header row
    csvRows.push(headers.join(','));
    
    // Add data rows
    for (const row of data) {
        const values = headers.map(header => {
            const val = row[header];
            const result = val === null || val === undefined ? '' : String(val);
            // Escape double quotes and wrap in quotes if contains comma
            const escaped = result.replace(/"/g, '""');
            return escaped.includes(',') || escaped.includes('"') || escaped.includes('\n') 
                ? `"${escaped}"` 
                : escaped;
        });
        csvRows.push(values.join(','));
    }
    
    const csvString = csvRows.join('\n');
    
    // Create blob and trigger download
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${fileName}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

/**
 * Specifically formats stock data for CSV export
 */
export const exportStocksToCsv = (stocks: any[], userName?: string) => {
    const formattedStocks = stocks.map(stock => ({
        'Stock ID': stock.stock_id,
        'Ticker':
            stock.canonical_ticker?.trim() ||
            stock.ticker?.trim() ||
            '',
        'Company Name': stock.company_name,
        'Sector': stock.sector || 'N/A',
        'Country':
            stock.country_name_display?.trim() ||
            stock.country_name?.trim() ||
            '',
        'Local Currency': stock.local_currency,
        'Latest Price (Local)': stock.last_price_local_curr,
        'Latest Price (USD)': stock.last_price_usd,
        'Bookmark Status': stock.action || 'Inactive'
    }));

    const date = new Date().toISOString().split('T')[0];
    const userPrefix = userName ? `${userName.replace(/\s+/g, '_')}_` : '';
    downloadCsv(formattedStocks, `${userPrefix}assigned_market_stocks_${date}`);
};
