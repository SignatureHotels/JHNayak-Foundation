import { FormEvent, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { useLocation, useNavigate } from 'react-router';
import { useSubscribeNewsletter } from '../../api-hooks/newsletter';
import { useToast } from '../../providers/ToastProvider';
import { useFooterStyles } from './Footer.styles';

const EXPLORE_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Programs', path: '/programs' },
  { label: 'Impact', path: '/impact' },
];

const ENGAGE_LINKS = [
  { label: 'Stories', path: '/stories', highlight: true },
  { label: 'Get Involved', path: '/get-involved', highlight: true },
  { label: 'Contact', path: '/contact', highlight: true },
];

const Footer = () => {
  const styles = useFooterStyles();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const subscribeMutation = useSubscribeNewsletter();
  const [email, setEmail] = useState('');

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return (
      location.pathname === path || location.pathname.startsWith(`${path}/`)
    );
  };

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || subscribeMutation.isPending) return;

    subscribeMutation.mutate(email, {
      onSuccess: (result) => {
        setEmail('');
        showToast(result.message, 'success');
      },
      onError: (err: unknown) => {
        const maybeAxios = err as {
          response?: { data?: { message?: string } };
        };
        showToast(
          maybeAxios.response?.data?.message ??
            'Could not subscribe right now. Please try again.',
          'error'
        );
      },
    });
  };

  return (
    <Box component="footer" sx={styles.root}>
      <Box sx={styles.card}>
        <Box sx={styles.grid}>
          <Box sx={styles.brandColumn}>
            <Typography component="p" sx={styles.brandTitle}>
              JH Nayak Foundation
            </Typography>
            <Typography component="p" sx={styles.brandDescription}>
              Empowering communities through sustainable growth and modern
              philanthropy.
            </Typography>
            <Typography component="p" sx={styles.copyright}>
              © 2024 JH Nayak Foundation. All rights reserved.
            </Typography>
          </Box>

          <Box sx={styles.linkColumn}>
            <Typography component="p" sx={styles.columnHeading}>
              Explore
            </Typography>
            <Box sx={styles.linkList}>
              {EXPLORE_LINKS.map((link) => (
                <Box
                  key={link.path + link.label}
                  component="button"
                  type="button"
                  onClick={() => navigate(link.path)}
                  sx={{
                    ...styles.link,
                    ...(isActive(link.path) ? styles.activeLink : {}),
                  }}
                >
                  {link.label}
                </Box>
              ))}
            </Box>
          </Box>

          <Box sx={styles.linkColumn}>
            <Typography component="p" sx={styles.columnHeading}>
              Engage
            </Typography>
            <Box sx={styles.linkList}>
              {ENGAGE_LINKS.map((link) => (
                <Box
                  key={link.path + link.label}
                  component="button"
                  type="button"
                  onClick={() => navigate(link.path)}
                  sx={{
                    ...styles.link,
                    ...(link.highlight && isActive(link.path)
                      ? styles.activeLink
                      : {}),
                  }}
                >
                  {link.label}
                </Box>
              ))}
            </Box>
          </Box>

          <Box sx={styles.newsletterColumn}>
            <Typography component="p" sx={styles.columnHeading}>
              Stay Updated
            </Typography>
            <Typography component="p" sx={styles.newsletterLabel}>
              Newsletter
            </Typography>
            <Box
              component="form"
              sx={styles.form}
              onSubmit={handleSubscribe}
              noValidate
            >
              <Box
                component="input"
                type="email"
                name="email"
                placeholder="Email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                sx={styles.emailInput}
                aria-label="Email address"
                required
              />
              <Button
                type="submit"
                sx={styles.subscribeButton}
                disabled={subscribeMutation.isPending}
              >
                {subscribeMutation.isPending ? 'Subscribing...' : 'Subscribe'}
              </Button>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Footer;
