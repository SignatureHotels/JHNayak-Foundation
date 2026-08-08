import { FormEvent, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Typography,
} from '@mui/material';
import Icon from '@mdi/react';
import {
  mdiEmail,
  mdiMapMarker,
  mdiMapMarkerOutline,
  mdiPhone,
  mdiShareVariantOutline,
  mdiWhatsapp,
  mdiWeb,
} from '@mdi/js';
import { isAxiosError } from 'axios';
import type { CreateContactMessageRequest } from '@jhnayak-workspace/shared-utility';
import { useCreateContactMessage } from '../../api-hooks/contact';
import { useToast } from '../../providers/ToastProvider';
import { resolveMediaUrl } from '../../utils/media-url';
import { useContactPageStyles } from './ContactPage.styles';

const OFFICE_ADDRESS = [
  '123 Foundation Way, Sector 4',
  'Mumbai, Maharashtra 400001',
  'India',
];
const PHONE = '+91 98765 43210';
const EMAIL = 'hello@jhnayakfoundation.org';

const ContactPage = () => {
  const styles = useContactPageStyles();
  const { showToast } = useToast();
  const createMessageMutation = useCreateContactMessage();
  const [form, setForm] = useState<CreateContactMessageRequest>({
    fullName: '',
    email: '',
    subject: '',
    message: '',
  });

  const setField = <Key extends keyof CreateContactMessageRequest>(
    key: Key,
    value: CreateContactMessageRequest[Key]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const submitMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    createMessageMutation.mutate(form, {
      onSuccess: () => {
        showToast(
          'Message sent. Our team will respond within 24 hours.',
          'success'
        );
        setForm({ fullName: '', email: '', subject: '', message: '' });
      },
      onError: (error) => {
        const message = isAxiosError(error)
          ? error.response?.data?.message
          : undefined;
        showToast(message ?? 'Could not send your message.', 'error');
      },
    });
  };

  return (
    <Box component="main" sx={styles.main}>
      <Box sx={styles.shell}>
        <Box sx={styles.hero}>
          <Typography component="h1" sx={styles.title}>
            Get in Touch
          </Typography>
          <Typography component="p" sx={styles.intro}>
            We'd love to hear from you. Whether you have a question about our
            programs, want to volunteer, or are interested in partnering with
            us, our team is ready to connect.
          </Typography>
        </Box>

        <Box sx={styles.contentGrid}>
          <Box component="form" sx={styles.formCard} onSubmit={submitMessage}>
            <Typography component="h2" sx={styles.sectionTitle}>
              Send us a Message
            </Typography>
            <Box sx={styles.formGrid}>
              <Box>
                <Typography component="label" sx={styles.label}>
                  Full Name
                </Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  placeholder="Jane Doe"
                  value={form.fullName}
                  onChange={(event) => setField('fullName', event.target.value)}
                  required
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
                  required
                />
              </Box>
              <Box sx={styles.fullField}>
                <Typography component="label" sx={styles.label}>
                  Subject
                </Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  placeholder="How can we help?"
                  value={form.subject}
                  onChange={(event) => setField('subject', event.target.value)}
                  required
                />
              </Box>
              <Box sx={styles.fullField}>
                <Typography component="label" sx={styles.label}>
                  Message
                </Typography>
                <Box
                  component="textarea"
                  sx={styles.textarea}
                  placeholder="Your message here..."
                  value={form.message}
                  onChange={(event) => setField('message', event.target.value)}
                  required
                />
              </Box>
            </Box>
            <Button
              type="submit"
              sx={styles.submitButton}
              disabled={createMessageMutation.isPending}
            >
              {createMessageMutation.isPending ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                'Send Message'
              )}
            </Button>
          </Box>

          <Box sx={styles.infoPanel}>
            <Typography component="h2" sx={styles.sectionTitle}>
              Contact Information
            </Typography>
            <Typography sx={styles.infoIntro}>
              Reach out to us directly through any of these channels. We aim to
              respond within 24 hours.
            </Typography>
            <Box sx={styles.infoList}>
              <Box sx={styles.infoItem}>
                <Box sx={styles.infoIcon}>
                  <Icon path={mdiMapMarker} size={0.88} />
                </Box>
                <Box>
                  <Typography sx={styles.infoLabel}>Our Office</Typography>
                  <Typography sx={styles.infoText}>
                    {OFFICE_ADDRESS.map((line) => (
                      <span key={line}>
                        {line}
                        <br />
                      </span>
                    ))}
                  </Typography>
                </Box>
              </Box>
              <Box sx={styles.infoItem}>
                <Box sx={styles.infoIcon}>
                  <Icon path={mdiPhone} size={0.88} />
                </Box>
                <Box>
                  <Typography sx={styles.infoLabel}>Phone</Typography>
                  <Typography sx={styles.infoText}>{PHONE}</Typography>
                </Box>
              </Box>
              <Box sx={styles.infoItem}>
                <Box sx={styles.infoIcon}>
                  <Icon path={mdiEmail} size={0.88} />
                </Box>
                <Box>
                  <Typography sx={styles.infoLabel}>Email</Typography>
                  <Typography sx={styles.infoText}>{EMAIL}</Typography>
                </Box>
              </Box>
            </Box>

            <Box sx={styles.infoDivider} />
            <Button
              sx={styles.whatsappButton}
              startIcon={<Icon path={mdiWhatsapp} size={0.9} />}
            >
              Chat on WhatsApp
            </Button>
            <Box sx={styles.socialRow}>
              <IconButton sx={styles.socialButton} aria-label="Share">
                <Icon path={mdiShareVariantOutline} size={0.82} />
              </IconButton>
              <IconButton sx={styles.socialButton} aria-label="Website">
                <Icon path={mdiWeb} size={0.82} />
              </IconButton>
            </Box>
          </Box>
        </Box>

        <Box sx={styles.mapWrap}>
          <Box
            component="img"
            src={resolveMediaUrl('/assets/hero-home.jpg')}
            alt="JH Nayak Foundation office surroundings"
            sx={styles.mapImage}
          />
          <Button
            sx={styles.mapButton}
            startIcon={<Icon path={mdiMapMarkerOutline} size={0.8} />}
          >
            Get Directions
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default ContactPage;
