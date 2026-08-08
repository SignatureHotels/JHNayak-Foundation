import { useEffect, useMemo, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import type { DonationPaymentDetails, UpdateDonationPaymentDetailsRequest } from '@jhnayak-workspace/shared-utility';
import { useUpdateDonationPaymentDetails } from '../../../../../api-hooks/donations';
import { useToast } from '../../../../../providers/ToastProvider';
import ImageUploadField from '../../image-upload-field';
import { useHomeEditorStyles } from '../home/HomeEditor.styles';

const DonationEditor = ({ details }: { details: DonationPaymentDetails }) => {
  const styles = useHomeEditorStyles(); const { showToast } = useToast(); const saveMutation = useUpdateDonationPaymentDetails();
  const toForm = (value: DonationPaymentDetails): UpdateDonationPaymentDetailsRequest => { const { updatedAt: _updatedAt, ...form } = value; return form; };
  const [form, setForm] = useState(() => toForm(details)); const [saved, setSaved] = useState(() => JSON.stringify(toForm(details)));
  useEffect(() => { const next = toForm(details); setForm(next); setSaved(JSON.stringify(next)); }, [details]);
  const dirty = useMemo(() => JSON.stringify(form) !== saved, [form, saved]);
  const field = (key: keyof UpdateDonationPaymentDetailsRequest, label: string, multiline = false) => <Box sx={styles.field} key={key}><Typography sx={styles.label}>{label}</Typography><Box component={multiline ? 'textarea' : 'input'} sx={multiline ? styles.textarea : styles.input} value={form[key]} onChange={(event) => setForm((prev) => ({ ...prev, [key]: event.target.value }))} /></Box>;
  return <Box sx={styles.root}><Box sx={styles.stickyBar}><Box><Typography component="h2" sx={styles.title}>Edit Donation Payment Details</Typography><Typography sx={styles.subtitle}>Update the QR-code and bank-transfer instructions shown to donors.</Typography></Box><Button sx={{ ...styles.saveButton, ...(dirty ? styles.saveButtonActive : styles.saveButtonIdle) }} disabled={!dirty || saveMutation.isPending} onClick={() => saveMutation.mutate(form, { onSuccess: (data) => { const next = toForm(data); setForm(next); setSaved(JSON.stringify(next)); showToast('Donation payment details saved', 'success'); }, onError: () => showToast('Could not save donation payment details', 'error') })}>{saveMutation.isPending ? <CircularProgress size={20} color="inherit" /> : 'Save changes'}</Button></Box><Box sx={styles.sectionCard}><Box sx={styles.sectionHeader}><Typography sx={styles.sectionTitle}>Bank details</Typography><Typography sx={styles.sectionHint}>These required details appear under the Bank Details tab.</Typography></Box>{field('accountHolderName', 'Account holder name')}{field('bankName', 'Bank name')}{field('accountNumber', 'Account number')}{field('accountType', 'Account type')}{field('ifscCode', 'IFSC code')}{field('branchName', 'Branch name')}{field('upiId', 'UPI ID')}</Box><Box sx={styles.sectionCard}><Box sx={styles.sectionHeader}><Typography sx={styles.sectionTitle}>QR code</Typography><Typography sx={styles.sectionHint}>Upload the payment QR image and enter an optional donor note.</Typography></Box><ImageUploadField label="QR code image" value={form.qrImageUrl} onChange={(qrImageUrl) => setForm((prev) => ({ ...prev, qrImageUrl }))} />{field('paymentNote', 'Payment note', true)}</Box></Box>;
};
export default DonationEditor;
