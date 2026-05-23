import { AxiosInstance } from 'axios';

/**
 * Checks via backend HeadObject whether the transcript PDF exists in S3.
 */
export async function checkTranscriptDocumentExists(
  apiClient: AxiosInstance,
  documentPath: string
): Promise<boolean> {
  const { data } = await apiClient.get<{ exists: boolean }>(
    '/transcripts/document-exists',
    { params: { path: documentPath } }
  );
  return data.exists;
}
