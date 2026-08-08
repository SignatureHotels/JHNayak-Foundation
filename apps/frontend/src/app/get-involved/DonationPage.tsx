import { useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import Icon from '@mdi/react';
import {
  mdiArrowLeft,
  mdiChartPie,
  mdiReceiptTextOutline,
  mdiSchoolOutline,
  mdiShieldCheckOutline,
} from '@mdi/js';
import { useNavigate } from 'react-router';
import type { DonationFrequency } from '@jhnayak-workspace/shared-utility';
import { useDonationPaymentDetails } from '../../api-hooks/donations';
import { resolveMediaUrl } from '../../utils/media-url';
import { themeColors } from '../../theme/palette';
import { useDonationPageStyles } from './DonationPage.styles';


const impactCopy: Record<number, string> = {
  500: 'Supports learning materials and classroom essentials for a child.',
  1000: 'Provides complete school kits for 2 children for an entire academic year.',
  2500: 'Helps fund field support, mentorship, and follow-up for one family.',
  5000: 'Strengthens a full community program day with supplies and logistics.',
};

const DonationPage = () => {
  const styles = useDonationPageStyles();
  const navigate = useNavigate();
  const paymentDetailsQuery = useDonationPaymentDetails();
  const [paymentTab, setPaymentTab] = useState<'qr' | 'bank'>('qr');
  const [frequency, setFrequency] = useState<DonationFrequency>('monthly');
  const [selectedAmount, setSelectedAmount] = useState(1000);
  const amount = selectedAmount;

  return (
    <Box component="main" sx={styles.main}>
      <Box sx={styles.shell}>
        <Button
          sx={styles.backButton}
          startIcon={<Icon path={mdiArrowLeft} size={0.82} />}
          onClick={() => navigate('/get-involved')}
        >
          Back
        </Button>

        <Box sx={styles.grid}>
          <Box sx={styles.formCard}>
            <Typography component="h1" sx={styles.title}>
              Support Our Mission
            </Typography>
            <Typography component="p" sx={styles.subtitle}>
              Your contribution helps us create lasting change in communities
              across India.
            </Typography>

            

            
            <Box sx={{ ...styles.paymentCard, mt: 1 }}>
              <Typography sx={styles.paymentTitle}>Payment Details</Typography>
              <Box sx={styles.paymentTabs}>
                <Button onClick={() => setPaymentTab('qr')} sx={{ ...styles.paymentTab, ...(paymentTab === 'qr' ? styles.paymentTabActive : {}) }}>QR Code</Button>
                <Button onClick={() => setPaymentTab('bank')} sx={{ ...styles.paymentTab, ...(paymentTab === 'bank' ? styles.paymentTabActive : {}) }}>Bank Details</Button>
              </Box>
              {paymentDetailsQuery.isLoading ? <CircularProgress size={24} /> : paymentDetailsQuery.data ? paymentTab === 'qr' ? <Box sx={styles.qrPanel}>{paymentDetailsQuery.data.qrImageUrl ? <Box component="img" src={resolveMediaUrl(paymentDetailsQuery.data.qrImageUrl)} alt="Donation payment QR code" sx={styles.qrImage} /> : <Typography sx={styles.paymentMessage}>QR code will be available shortly.</Typography>}<Typography sx={styles.holderName}>{paymentDetailsQuery.data.accountHolderName}</Typography>{paymentDetailsQuery.data.upiId ? <Typography sx={styles.paymentMessage}>UPI: {paymentDetailsQuery.data.upiId}</Typography> : null}</Box> : <Box sx={styles.bankGrid}>{[["Account holder", paymentDetailsQuery.data.accountHolderName], ["Bank", paymentDetailsQuery.data.bankName], ["Account number", paymentDetailsQuery.data.accountNumber], ["Account type", paymentDetailsQuery.data.accountType], ["IFSC code", paymentDetailsQuery.data.ifscCode], ["Branch", paymentDetailsQuery.data.branchName]].map(([label, value]) => <Box key={label}><Typography sx={styles.bankLabel}>{label}</Typography><Typography sx={styles.bankValue}>{value}</Typography></Box>)}</Box> : <Typography sx={styles.paymentMessage}>Payment details are currently unavailable.</Typography>}
              {paymentDetailsQuery.data?.paymentNote ? <Typography sx={styles.paymentNote}>{paymentDetailsQuery.data.paymentNote}</Typography> : null}
            </Box>
          </Box>

          <Box sx={styles.sideColumn}>
            <Box sx={styles.impactCard}>
              <Box sx={styles.impactImageWrap}>
                <Box
                  component="img"
                  src={resolveMediaUrl('/assets/hero-home.jpg')}
                  alt="Students in a classroom"
                  sx={styles.impactImage}
                />
                <Typography sx={styles.impactImageTitle}>
                  Your Impact
                </Typography>
              </Box>
              <Box sx={styles.impactBody}>
                <Box sx={styles.impactIcon}>
                  <Icon
                    path={mdiSchoolOutline}
                    size={1}
                    color={themeColors.primaryLighter}
                  />
                </Box>
                <Box>
                  <Typography sx={styles.impactAmount}>₹{amount}</Typography>
                  <Typography sx={styles.impactText}>
                    {impactCopy[amount] ??
                      'Supports the foundation’s most urgent field priorities.'}
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Box sx={styles.trustCard}>
              <Typography sx={styles.trustTitle}>
                Trust & Transparency
              </Typography>
              <Typography sx={styles.trustItem}>
                <Icon
                  path={mdiReceiptTextOutline}
                  size={0.92}
                  color={themeColors.secondary}
                />
                Donations are 50% tax-exempt under Section 80G.
              </Typography>
              <Typography sx={styles.trustItem}>
                <Icon
                  path={mdiShieldCheckOutline}
                  size={0.92}
                  color={themeColors.secondary}
                />
                256-bit encrypted secure transaction.
              </Typography>
              <Typography sx={styles.trustItem}>
                <Icon
                  path={mdiChartPie}
                  size={0.92}
                  color={themeColors.secondary}
                />
                92% of funds go directly to programs.
              </Typography>
            </Box>
          </Box>

        </Box>
      </Box>
    </Box>
  );
};

export default DonationPage;
