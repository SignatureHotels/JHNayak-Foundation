import apiClient from '../../utils/api-client';

export interface ShareReportPayload {
    to: string;
    subject: string;
    message: string;
    htmlBody?: string;
    file?: File | Blob;
}

export const shareReportViaEmail = async (payload: ShareReportPayload) => {
    const formData = new FormData();
    formData.append('to', payload.to);
    formData.append('subject', payload.subject);
    formData.append('message', payload.message);
    if (payload.htmlBody) {
        formData.append('htmlBody', payload.htmlBody);
    }
    if (payload.file) {
        // Explicitly set filename 'ResearchReport.pdf' to avoid 'blob' issue
        formData.append('file', payload.file, 'ResearchReport.pdf');
    }

    const response = await apiClient.post('/api/mail/share-report', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};
