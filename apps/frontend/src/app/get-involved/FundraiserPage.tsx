import { FormEvent, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import Icon from '@mdi/react';
import {
  mdiArrowLeft,
  mdiArrowRight,
  mdiCloudUploadOutline,
  mdiHeadset,
  mdiLightbulbOnOutline,
  mdiRocketLaunchOutline,
} from '@mdi/js';
import { isAxiosError } from 'axios';
import { useNavigate } from 'react-router';
import type { CreateFundraiserCampaignRequest } from '@jhnayak-workspace/shared-utility';
import { useCreateFundraiserCampaign } from '../../api-hooks/fundraisers';
import { useToast } from '../../providers/ToastProvider';
import { themeColors } from '../../theme/palette';
import { useFundraiserPageStyles } from './FundraiserPage.styles';

const tips = [
  {
    title: 'Tell a Personal Story',
    text: "Connect your personal journey to the foundation's mission. Authenticity drives donations.",
  },
  {
    title: 'Set a Realistic Goal',
    text: 'Start achievable. You can always increase your goal once you gain momentum.',
  },
  {
    title: 'Use High-Quality Images',
    text: 'Campaigns with compelling cover photos raise significantly more funds.',
  },
];

const FundraiserPage = () => {
  const styles = useFundraiserPageStyles();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const createCampaignMutation = useCreateFundraiserCampaign();
  const [campaignTitle, setCampaignTitle] = useState('');
  const [goalAmount, setGoalAmount] = useState('50000');
  const [targetDate, setTargetDate] = useState('');
  const [description, setDescription] = useState('');
  const [imageName, setImageName] = useState('');

  const submitCampaign = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload: CreateFundraiserCampaignRequest = {
      campaignTitle,
      goalAmount: Number(goalAmount),
      targetDate,
      description,
      imageName,
    };

    createCampaignMutation.mutate(payload, {
      onSuccess: () => {
        showToast(
          'Campaign request received. Our team will help you launch it.',
          'success'
        );
        setCampaignTitle('');
        setGoalAmount('50000');
        setTargetDate('');
        setDescription('');
        setImageName('');
      },
      onError: (error) => {
        const message = isAxiosError(error)
          ? error.response?.data?.message
          : undefined;
        showToast(message ?? 'Could not submit campaign request.', 'error');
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

        <Typography component="h1" sx={styles.heading}>
          Setup Your Campaign
        </Typography>
        <Typography component="p" sx={styles.subheading}>
          Fill out the details below to launch your initiative.
        </Typography>

        <Box sx={styles.grid}>
          <Box component="form" sx={styles.formCard} onSubmit={submitCampaign}>
            <Box sx={styles.formGrid}>
              <Box sx={styles.fullField}>
                <Typography component="label" sx={styles.label}>
                  Campaign Title
                </Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  placeholder="e.g., Education for All 2024"
                  value={campaignTitle}
                  onChange={(event) => setCampaignTitle(event.target.value)}
                  required
                />
              </Box>

              <Box>
                <Typography component="label" sx={styles.label}>
                  Goal Amount (₹)
                </Typography>
                <Box sx={styles.amountWrap}>
                  <Typography sx={styles.rupee}>₹</Typography>
                  <Box
                    component="input"
                    sx={styles.amountInput}
                    inputMode="numeric"
                    value={goalAmount}
                    onChange={(event) => setGoalAmount(event.target.value)}
                    required
                  />
                </Box>
              </Box>

              <Box>
                <Typography component="label" sx={styles.label}>
                  Target Date
                </Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  type="date"
                  value={targetDate}
                  onChange={(event) => setTargetDate(event.target.value)}
                  required
                />
              </Box>

              <Box sx={styles.fullField}>
                <Typography component="label" sx={styles.label}>
                  Your Story / Description
                </Typography>
                <Box
                  component="textarea"
                  sx={styles.textarea}
                  placeholder="Share why this cause is important to you..."
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  required
                />
              </Box>

              <Box sx={styles.fullField}>
                <Typography component="label" sx={styles.label}>
                  Campaign Image
                </Typography>
                <Box component="label" sx={styles.uploadBox}>
                  <Box>
                    <Icon
                      path={mdiCloudUploadOutline}
                      size={1.7}
                      color={themeColors.primaryLighter}
                    />
                    <Typography sx={styles.uploadTitle}>
                      {imageName ||
                        'Drag and drop an image, or click to browse'}
                    </Typography>
                    <Typography sx={styles.uploadHint}>
                      Recommended size: 1200 x 800px
                    </Typography>
                  </Box>
                  <Box
                    component="input"
                    sx={styles.hiddenFile}
                    type="file"
                    accept="image/*"
                    onChange={(event) =>
                      setImageName(event.target.files?.[0]?.name ?? '')
                    }
                  />
                </Box>
              </Box>
            </Box>

            <Box sx={styles.divider} />
            <Button
              type="submit"
              sx={styles.submitButton}
              startIcon={
                createCampaignMutation.isPending ? undefined : (
                  <Icon path={mdiRocketLaunchOutline} size={0.78} />
                )
              }
              disabled={createCampaignMutation.isPending}
            >
              {createCampaignMutation.isPending ? (
                <CircularProgress size={22} color="inherit" />
              ) : (
                'Launch Campaign'
              )}
            </Button>
          </Box>

          <Box sx={styles.sideColumn}>
            <Box sx={styles.tipsCard}>
              <Typography component="h2" sx={styles.tipsHeading}>
                <Icon
                  path={mdiLightbulbOnOutline}
                  size={1}
                  color={themeColors.secondary}
                />
                Tips for Success
              </Typography>
              {tips.map((tip, index) => (
                <Box key={tip.title} sx={styles.tipItem}>
                  <Box sx={styles.tipNumber}>{index + 1}</Box>
                  <Box>
                    <Typography sx={styles.tipTitle}>{tip.title}</Typography>
                    <Typography sx={styles.tipText}>{tip.text}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>

            <Box sx={styles.assistCard}>
              <Typography sx={styles.assistTitle}>
                <Icon
                  path={mdiHeadset}
                  size={0.82}
                  color={themeColors.primary}
                />
                Need Assistance?
              </Typography>
              <Typography sx={styles.assistText}>
                Our support team is ready to help you optimize your campaign.
              </Typography>
              <Button
                sx={styles.assistLink}
                endIcon={<Icon path={mdiArrowRight} size={0.75} />}
                onClick={() => navigate('/contact')}
              >
                Contact Support
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default FundraiserPage;
