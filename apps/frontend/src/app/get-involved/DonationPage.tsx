import { FormEvent, useMemo, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import Icon from '@mdi/react';
import {
  mdiArrowLeft,
  mdiChartPie,
  mdiLockOutline,
  mdiReceiptTextOutline,
  mdiSchoolOutline,
  mdiShieldCheckOutline,
} from '@mdi/js';
import { isAxiosError } from 'axios';
import { useNavigate } from 'react-router';
import type {
  CreateDonationRequest,
  DonationFrequency,
} from '@jhnayak-workspace/shared-utility';
import { useCreateDonation } from '../../api-hooks/donations';
import { useToast } from '../../providers/ToastProvider';
import { resolveMediaUrl } from '../../utils/media-url';
import { themeColors } from '../../theme/palette';
import { useDonationPageStyles } from './DonationPage.styles';

const presetAmounts = [500, 1000, 2500, 5000];

const impactCopy: Record<number, string> = {
  500: 'Supports learning materials and classroom essentials for a child.',
  1000: 'Provides complete school kits for 2 children for an entire academic year.',
  2500: 'Helps fund field support, mentorship, and follow-up for one family.',
  5000: 'Strengthens a full community program day with supplies and logistics.',
};

const DonationPage = () => {
  const styles = useDonationPageStyles();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const createDonationMutation = useCreateDonation();
  const [frequency, setFrequency] = useState<DonationFrequency>('monthly');
  const [selectedAmount, setSelectedAmount] = useState(1000);
  const [customAmount, setCustomAmount] = useState('');
  const [designation, setDesignation] = useState('Area of Greatest Need');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [panNumber, setPanNumber] = useState('');

  const amount = useMemo(() => {
    const custom = Number(customAmount);
    return customAmount && Number.isFinite(custom) && custom > 0
      ? Math.round(custom)
      : selectedAmount;
  }, [customAmount, selectedAmount]);

  const submitDonation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload: CreateDonationRequest = {
      frequency,
      amount,
      designation,
      firstName,
      lastName,
      email,
      panNumber,
    };

    createDonationMutation.mutate(payload, {
      onSuccess: () => {
        showToast(
          'Donation details saved. Payment step can continue next.',
          'success'
        );
        setFirstName('');
        setLastName('');
        setEmail('');
        setPanNumber('');
      },
      onError: (error) => {
        const message = isAxiosError(error)
          ? error.response?.data?.message
          : undefined;
        showToast(message ?? 'Could not save donation details.', 'error');
      },
    });
  };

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
          <Box component="form" sx={styles.formCard} onSubmit={submitDonation}>
            <Typography component="h1" sx={styles.title}>
              Support Our Mission
            </Typography>
            <Typography component="p" sx={styles.subtitle}>
              Your contribution helps us create lasting change in communities
              across India.
            </Typography>

            <Box sx={styles.segmented}>
              {(['monthly', 'one-time'] as DonationFrequency[]).map((item) => (
                <Button
                  key={item}
                  type="button"
                  sx={{
                    ...styles.segmentButton,
                    ...(frequency === item
                      ? styles.selectedChoice
                      : styles.unselectedChoice),
                  }}
                  onClick={() => setFrequency(item)}
                >
                  {item === 'monthly' ? 'Monthly' : 'One-Time'}
                </Button>
              ))}
            </Box>

            <Box sx={styles.amountGrid}>
              {presetAmounts.map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  sx={{
                    ...styles.amountButton,
                    ...(amount === preset && !customAmount
                      ? styles.selectedChoice
                      : styles.unselectedChoice),
                  }}
                  onClick={() => {
                    setSelectedAmount(preset);
                    setCustomAmount('');
                  }}
                >
                  ₹{preset}
                </Button>
              ))}
              <Box sx={styles.customAmount}>
                <Typography sx={styles.rupee}>₹</Typography>
                <Box
                  component="input"
                  sx={styles.customInput}
                  inputMode="numeric"
                  min="1"
                  placeholder="Custom Amount"
                  value={customAmount}
                  onChange={(event) => setCustomAmount(event.target.value)}
                />
              </Box>
            </Box>

            <Typography component="label" sx={styles.label}>
              Direct my donation to
            </Typography>
            <Box
              component="select"
              sx={styles.select}
              value={designation}
              onChange={(event) => setDesignation(event.target.value)}
            >
              <option>Area of Greatest Need</option>
              <option>Education</option>
              <option>Healthcare</option>
              <option>Women Empowerment</option>
              <option>Youth Development</option>
              <option>Rural Development</option>
              <option>Environment</option>
            </Box>

            <Box sx={styles.formGrid}>
              <Box sx={styles.field}>
                <Typography component="label" sx={styles.label}>
                  First name *
                </Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  required
                />
              </Box>
              <Box sx={styles.field}>
                <Typography component="label" sx={styles.label}>
                  Last name *
                </Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  required
                />
              </Box>
              <Box sx={styles.fullField}>
                <Typography component="label" sx={styles.label}>
                  Email address *
                </Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </Box>
              <Box sx={styles.fullField}>
                <Typography component="label" sx={styles.label}>
                  PAN number (for 80G receipt) *
                </Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  placeholder="ABCDE1234F"
                  value={panNumber}
                  onChange={(event) =>
                    setPanNumber(event.target.value.toUpperCase())
                  }
                  required
                />
                <Typography component="p" sx={styles.helper}>
                  Required for tax exemption benefits in India.
                </Typography>
              </Box>
            </Box>

            <Button
              type="submit"
              sx={styles.submitButton}
              startIcon={
                createDonationMutation.isPending ? undefined : (
                  <Icon path={mdiLockOutline} size={0.85} />
                )
              }
              disabled={createDonationMutation.isPending}
            >
              {createDonationMutation.isPending ? (
                <CircularProgress size={22} color="inherit" />
              ) : (
                'Complete Donation (Secure)'
              )}
            </Button>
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
