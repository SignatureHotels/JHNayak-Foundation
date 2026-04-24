import { useState } from 'react';
import { Button, CircularProgress } from '@mui/material';
import { useApiClient } from '../../providers/ApiClientProvider';
import { getUserStocksDetails } from '../../api/portfolio/portfolio';
import { exportStocksToCsv } from '../../utils/csv-downloader';
import { useProfile } from '../../api-hooks/auth/useAuth';
import { useProfileSettingsStyles } from './ProfileSettings.styles';

const Export = () => {
    const apiClient = useApiClient();
    const styles = useProfileSettingsStyles();
    const { data: user } = useProfile();
    const [isExporting, setIsExporting] = useState(false);

    const handleExport = async () => {
        try {
            setIsExporting(true);
            // Fetch a large limit to cover all assigned stocks
            // Fetching Global view ensures we get all stocks across assigned markets
            const response = await getUserStocksDetails(
                apiClient,
                'Global',
                undefined,
                2000,
                0
            );

            if (response && response.data && response.data.length > 0) {
                const fullName = user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : '';
                exportStocksToCsv(response.data, fullName);
            } else {
                alert('No stocks found to export.');
            }
        } catch (error) {
            console.error('Export failed:', error);
            alert('Failed to export stocks. Please try again.');
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <Button
            variant="outlined"
            sx={styles.exportButton}
            onClick={handleExport}
            disabled={isExporting}
            startIcon={isExporting ? <CircularProgress size={16} color="inherit" /> : null}
        >
            {isExporting ? 'Exporting...' : 'Export Stocks (CSV)'}
        </Button>
    );
};

export default Export;
