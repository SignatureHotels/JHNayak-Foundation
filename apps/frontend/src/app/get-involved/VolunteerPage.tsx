import { FormEvent, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import Icon from '@mdi/react';
import {
  mdiArrowLeft,
  mdiArrowRight,
  mdiCheck,
  mdiHandHeartOutline,
  mdiHeart,
  mdiLeaf,
  mdiMedicalBag,
  mdiPencilOutline,
  mdiSchoolOutline,
  mdiTools,
} from '@mdi/js';
import { isAxiosError } from 'axios';
import { useNavigate } from 'react-router';
import type { CreateVolunteerApplicationRequest } from '@jhnayak-workspace/shared-utility';
import { useCreateVolunteerApplication } from '../../api-hooks/volunteers';
import { useToast } from '../../providers/ToastProvider';
import { resolveMediaUrl } from '../../utils/media-url';
import { themeColors } from '../../theme/palette';
import { useVolunteerPageStyles } from './VolunteerPage.styles';

const interestOptions = [
  { label: 'Education', icon: mdiSchoolOutline },
  { label: 'Healthcare', icon: mdiMedicalBag },
  { label: 'Environment', icon: mdiLeaf },
];

const skillOptions = [
  'Teaching',
  'Content Writing',
  'Photography',
  'Social Media',
  'Field Work',
];

const VolunteerPage = () => {
  const styles = useVolunteerPageStyles();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const createVolunteerMutation = useCreateVolunteerApplication();
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<CreateVolunteerApplicationRequest>({
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    currentCity: '',
    interests: [],
    skills: [],
    motivation: '',
  });

  const setField = <Key extends keyof CreateVolunteerApplicationRequest>(
    key: Key,
    value: CreateVolunteerApplicationRequest[Key]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleListValue = (key: 'interests' | 'skills', value: string) => {
    setForm((prev) => {
      const exists = prev[key].includes(value);
      return {
        ...prev,
        [key]: exists
          ? prev[key].filter((item) => item !== value)
          : [...prev[key], value],
      };
    });
  };

  const validateStep = () => {
    if (step === 1) {
      return Boolean(
        form.fullName.trim() &&
          form.email.trim() &&
          form.phone.trim() &&
          form.dateOfBirth &&
          form.currentCity.trim()
      );
    }
    if (step === 2) {
      return (
        form.interests.length > 0 &&
        form.skills.length > 0 &&
        form.motivation.trim().length >= 10
      );
    }
    return true;
  };

  const nextStep = () => {
    if (!validateStep()) {
      showToast(
        'Please complete the required details before continuing.',
        'warning'
      );
      return;
    }
    setStep((current) => Math.min(3, current + 1));
  };

  const submitApplication = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    createVolunteerMutation.mutate(form, {
      onSuccess: () => {
        setSubmitted(true);
      },
      onError: (error) => {
        const message = isAxiosError(error)
          ? error.response?.data?.message
          : undefined;
        showToast(
          message ?? 'Could not submit volunteer application.',
          'error'
        );
      },
    });
  };

  if (submitted) {
    return (
      <Box component="main" sx={styles.thankMain}>
        <Box sx={styles.thankCard}>
          <Box sx={styles.thankImageWrap}>
            <Box
              component="img"
              src={resolveMediaUrl('/assets/our-story.jpg')}
              alt="Volunteer team in a community garden"
              sx={styles.thankImage}
            />
            <Box sx={styles.thankFade} />
          </Box>
          <Box sx={styles.thankIcon}>
            <Icon
              path={mdiHandHeartOutline}
              size={1.6}
              color={themeColors.primary}
            />
          </Box>
          <Box sx={styles.thankContent}>
            <Typography component="h1" sx={styles.thankTitle}>
              Thank You
            </Typography>
            <Typography component="p" sx={styles.thankBody}>
              Your application has been received. Our team will review it and
              get back to you within 3-5 business days. We appreciate your
              willingness to contribute to our mission of nurtured growth.
            </Typography>
            <Button sx={styles.primaryButton} onClick={() => navigate('/')}>
              Back to Home
            </Button>
          </Box>
        </Box>
      </Box>
    );
  }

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

        {step === 1 ? (
          <Box sx={styles.introGrid}>
            <Box sx={styles.card}>
              <Typography component="h1" sx={styles.title}>
                Join the Movement
              </Typography>
              <Typography component="p" sx={styles.subtitle}>
                Your journey to making a lasting impact starts here. Let's begin
                with some basic details.
              </Typography>
              <Typography component="div" sx={styles.stepHeader}>
                <span>Step 1 of 3</span>
                <span>Personal Info</span>
              </Typography>
              <Box sx={styles.progressTrack}>
                <Box sx={{ ...styles.progressBar, width: '33%' }} />
              </Box>

              <Box sx={styles.formGrid}>
                <Box sx={styles.fullField}>
                  <Typography component="label" sx={styles.label}>
                    Full Name
                  </Typography>
                  <Box
                    component="input"
                    sx={styles.input}
                    placeholder="Jane Doe"
                    value={form.fullName}
                    onChange={(event) =>
                      setField('fullName', event.target.value)
                    }
                  />
                </Box>
                <Box>
                  <Typography component="label" sx={styles.label}>
                    Email Address
                  </Typography>
                  <Box
                    component="input"
                    sx={styles.input}
                    type="email"
                    placeholder="jane@example.com"
                    value={form.email}
                    onChange={(event) => setField('email', event.target.value)}
                  />
                </Box>
                <Box>
                  <Typography component="label" sx={styles.label}>
                    Phone Number
                  </Typography>
                  <Box
                    component="input"
                    sx={styles.input}
                    placeholder="(555) 123-4567"
                    value={form.phone}
                    onChange={(event) => setField('phone', event.target.value)}
                  />
                </Box>
                <Box>
                  <Typography component="label" sx={styles.label}>
                    Date of Birth
                  </Typography>
                  <Box
                    component="input"
                    sx={styles.input}
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(event) =>
                      setField('dateOfBirth', event.target.value)
                    }
                  />
                </Box>
                <Box>
                  <Typography component="label" sx={styles.label}>
                    Current City
                  </Typography>
                  <Box
                    component="input"
                    sx={styles.input}
                    placeholder="e.g. Mumbai, India"
                    value={form.currentCity}
                    onChange={(event) =>
                      setField('currentCity', event.target.value)
                    }
                  />
                </Box>
              </Box>
              <Box sx={styles.divider} />
              <Box sx={styles.footerRow}>
                <span />
                <Button
                  sx={styles.primaryButton}
                  endIcon={<Icon path={mdiArrowRight} size={0.82} />}
                  onClick={nextStep}
                >
                  Continue to Step 2
                </Button>
              </Box>
            </Box>

            <Box sx={styles.imagePanel}>
              <Box
                component="img"
                src={resolveMediaUrl('/assets/our-story.jpg')}
                alt="Volunteers working in a community garden"
                sx={styles.image}
              />
              <Box sx={styles.quoteCard}>
                <Typography component="blockquote" sx={styles.quote}>
                  "The strength of our community is measured by the roots we
                  plant today."
                </Typography>
                <Typography sx={styles.quoteBy}>
                  — Heritage Impact Core Value
                </Typography>
              </Box>
            </Box>
          </Box>
        ) : (
          <Box sx={styles.wideWrap}>
            <Typography component="div" sx={styles.stepHeader}>
              <span>Step {step} of 3</span>
              <span>{step === 2 ? 'Interests & Skills' : 'Review'}</span>
            </Typography>
            <Box sx={styles.progressTrack}>
              <Box
                sx={{
                  ...styles.progressBar,
                  width: step === 2 ? '66%' : '100%',
                }}
              />
            </Box>

            <Typography component="h1" sx={styles.stepTitle}>
              {step === 2 ? 'How can you help?' : 'Review your application'}
            </Typography>
            <Typography component="p" sx={styles.stepBody}>
              {step === 2
                ? "Tell us what you're passionate about and the skills you bring to our community."
                : 'Make sure everything looks right before submitting your volunteer application.'}
            </Typography>

            <Box component="form" sx={styles.card} onSubmit={submitApplication}>
              {step === 2 ? (
                <>
                  <Typography component="h2" sx={styles.sectionTitle}>
                    <Icon
                      path={mdiHeart}
                      size={0.9}
                      color={themeColors.primary}
                    />
                    Areas of Interest
                  </Typography>
                  <Typography sx={styles.sectionHelp}>
                    Select the causes you are most passionate about.
                  </Typography>
                  <Box sx={styles.choiceGrid}>
                    {interestOptions.map((interest) => {
                      const selected = form.interests.includes(interest.label);
                      return (
                        <Button
                          key={interest.label}
                          type="button"
                          sx={{
                            ...styles.choiceButton,
                            ...(selected ? styles.selected : {}),
                          }}
                          startIcon={<Icon path={interest.icon} size={0.8} />}
                          onClick={() =>
                            toggleListValue('interests', interest.label)
                          }
                        >
                          {interest.label}
                        </Button>
                      );
                    })}
                  </Box>

                  <Box sx={styles.divider} />

                  <Typography component="h2" sx={styles.sectionTitle}>
                    <Icon
                      path={mdiTools}
                      size={0.9}
                      color={themeColors.primary}
                    />
                    Your Skills
                  </Typography>
                  <Typography sx={styles.sectionHelp}>
                    Select the skills you can contribute to our projects.
                  </Typography>
                  <Box sx={styles.pillRow}>
                    {skillOptions.map((skill) => {
                      const selected = form.skills.includes(skill);
                      return (
                        <Button
                          key={skill}
                          type="button"
                          sx={{
                            ...styles.skillButton,
                            ...(selected ? styles.selected : {}),
                          }}
                          onClick={() => toggleListValue('skills', skill)}
                        >
                          {skill}
                        </Button>
                      );
                    })}
                  </Box>

                  <Box sx={styles.divider} />

                  <Typography component="h2" sx={styles.sectionTitle}>
                    <Icon
                      path={mdiPencilOutline}
                      size={0.9}
                      color={themeColors.primary}
                    />
                    Your Motivation
                  </Typography>
                  <Typography component="label" sx={styles.label}>
                    Why do you want to volunteer with us?
                  </Typography>
                  <Box
                    component="textarea"
                    sx={styles.textarea}
                    placeholder="Share your story and why our mission resonates with you..."
                    value={form.motivation}
                    onChange={(event) =>
                      setField('motivation', event.target.value)
                    }
                  />

                  <Box sx={styles.footerRow}>
                    <Button
                      type="button"
                      sx={styles.outlineButton}
                      onClick={() => setStep(1)}
                    >
                      Back to Step 1
                    </Button>
                    <Button
                      type="button"
                      sx={styles.primaryButton}
                      endIcon={<Icon path={mdiArrowRight} size={0.82} />}
                      onClick={nextStep}
                    >
                      Continue to Step 3
                    </Button>
                  </Box>
                </>
              ) : (
                <>
                  <Box sx={styles.reviewList}>
                    {[
                      ['Full name', form.fullName],
                      ['Email', form.email],
                      ['Phone', form.phone],
                      ['Date of birth', form.dateOfBirth],
                      ['Current city', form.currentCity],
                      ['Interests', form.interests.join(', ')],
                      ['Skills', form.skills.join(', ')],
                      ['Motivation', form.motivation],
                    ].map(([label, value]) => (
                      <Box key={label} sx={styles.reviewItem}>
                        <Typography sx={styles.reviewLabel}>{label}</Typography>
                        <Typography sx={styles.reviewText}>{value}</Typography>
                      </Box>
                    ))}
                  </Box>
                  <Box sx={styles.footerRow}>
                    <Button
                      type="button"
                      sx={styles.outlineButton}
                      onClick={() => setStep(2)}
                    >
                      Back to Step 2
                    </Button>
                    <Button
                      type="submit"
                      sx={styles.primaryButton}
                      startIcon={
                        createVolunteerMutation.isPending ? undefined : (
                          <Icon path={mdiCheck} size={0.85} />
                        )
                      }
                      disabled={createVolunteerMutation.isPending}
                    >
                      {createVolunteerMutation.isPending ? (
                        <CircularProgress size={22} color="inherit" />
                      ) : (
                        'Submit Application'
                      )}
                    </Button>
                  </Box>
                </>
              )}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default VolunteerPage;
