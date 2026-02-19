import { useState, useEffect } from 'react';
import { useApiClient } from '../../providers/ApiClientProvider';
import { getStockReportPdf } from '../../api/research-copilot';

export const useStockReportPdf = (stockId: number | undefined, date: string) => {
    const apiClient = useApiClient();
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!stockId || !date) {
            setPdfUrl(null);
            return;
        }

        let isMounted = true;
        let objectUrl: string | null = null;

        const fetchPdf = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const blob = await getStockReportPdf(apiClient, stockId, date);
                if (isMounted) {
                    objectUrl = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
                    setPdfUrl(objectUrl);
                }
            } catch (err) {
                if (isMounted) {
                    setError(err instanceof Error ? err : new Error('Failed to fetch PDF'));
                    console.error('Error fetching PDF:', err);
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        fetchPdf();

        return () => {
            isMounted = false;
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [apiClient, stockId, date]);

    return { pdfUrl, isLoading, error };
};
