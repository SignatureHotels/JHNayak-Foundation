import { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import Icon from '@mdi/react';
import {
  mdiBullhornOutline,
  mdiClockOutline,
  mdiHandshakeOutline,
  mdiPlus,
} from '@mdi/js';
import {
  parseGetInvolvedSections,
  type ContributionItem,
} from '@jhnayak-workspace/shared-utility';
import { useNavigate } from 'react-router';
import { useGetInvolvedContent } from '../../api-hooks/get-involved';
import { resolveMediaUrl } from '../../utils/media-url';
import { useGetInvolvedPageStyles } from './GetInvolvedPage.styles';

const iconById: Record<ContributionItem['icon'], string> = {
  clock: mdiClockOutline,
  handshake: mdiHandshakeOutline,
  bullhorn: mdiBullhornOutline,
};

const GetInvolvedPage = () => {
  const styles = useGetInvolvedPageStyles();
  const navigate = useNavigate();
  const { data } = useGetInvolvedContent();
  const { hero, contributions, voices, faq, contact } =
    parseGetInvolvedSections(data?.sections);
  const [openFaqId, setOpenFaqId] = useState(faq.items[0]?.id ?? '');

  return (
    <Box component="main" sx={styles.main}>
      <Box component="section" sx={styles.hero} aria-label="Get involved intro">
        <Box sx={styles.heroInner}>
          <Box sx={styles.heroCopy}>
            <Typography component="h1" sx={styles.heroTitle}>
              {hero.headline}
            </Typography>
            <Typography component="p" sx={styles.heroBody}>
              {hero.body}
            </Typography>
          </Box>
          <Box
            component="img"
            src={resolveMediaUrl(hero.imageSrc)}
            alt={hero.imageAlt}
            sx={styles.heroImage}
          />
        </Box>
      </Box>

      <Box
        component="section"
        sx={styles.contributeSection}
        aria-label="Contribution options"
      >
        <Box sx={styles.container}>
          <Typography component="h2" sx={styles.sectionTitle}>
            {contributions.heading}
          </Typography>

          <Box sx={styles.contributionGrid}>
            {contributions.items.map((card) => (
              <Box key={card.id} sx={styles.contributionCard}>
                <Box
                  component="img"
                  src={resolveMediaUrl(card.imageSrc)}
                  alt={card.imageAlt}
                  sx={styles.contributionImage}
                />
                <Box sx={styles.contributionBody}>
                  <Typography component="h3" sx={styles.contributionTitle}>
                    {card.title}
                  </Typography>
                  <Typography component="p" sx={styles.contributionText}>
                    {card.body}
                  </Typography>
                  <Typography component="p" sx={styles.commitment}>
                    <Icon
                      path={iconById[card.icon] ?? mdiClockOutline}
                      size={0.82}
                      color="#1B4332"
                    />
                    {card.commitment}
                  </Typography>
                  <Button
                    sx={{
                      ...styles.cardButton,
                      ...(card.primary
                        ? styles.primaryButton
                        : styles.outlineButton),
                    }}
                    onClick={() => {
                      if (card.id === 'donate') {
                        navigate('/get-involved/donate');
                      }
                      if (card.id === 'volunteer') {
                        navigate('/get-involved/volunteer');
                      }
                      if (card.id === 'fundraiser') {
                        navigate('/get-involved/fundraiser');
                      }
                    }}
                  >
                    {card.buttonLabel}
                  </Button>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      <Box
        component="section"
        sx={styles.voicesSection}
        aria-label="Volunteer voices"
      >
        <Box sx={styles.voicesGrid}>
          <Box>
            <Typography component="h2" sx={styles.sectionHeadingLeft}>
              {voices.heading}
            </Typography>
            <Typography component="p" sx={styles.sectionBody}>
              {voices.body}
            </Typography>
          </Box>
          <Box sx={styles.quoteCard}>
            <Box sx={styles.quoteMark} aria-hidden>
              “
            </Box>
            <Typography component="blockquote" sx={styles.quoteText}>
              {voices.quote}
            </Typography>
            <Box sx={styles.authorRow}>
              <Box
                component="img"
                src={resolveMediaUrl(voices.authorImageSrc)}
                alt={voices.authorImageAlt}
                sx={styles.authorImage}
              />
              <Box>
                <Typography sx={styles.authorName}>
                  {voices.authorName}
                </Typography>
                <Typography sx={styles.authorRole}>
                  {voices.authorRole}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      <Box component="section" sx={styles.faqSection} aria-label="FAQ">
        <Box sx={styles.container}>
          <Typography component="h2" sx={styles.sectionTitle}>
            {faq.heading}
          </Typography>
          <Box sx={styles.faqList}>
            {faq.items.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <Box key={item.id} sx={styles.faqItem}>
                  <Button
                    sx={styles.faqButton}
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                  >
                    {item.question}
                    <Icon path={mdiPlus} size={0.85} />
                  </Button>
                  {isOpen ? (
                    <Typography component="p" sx={styles.faqAnswer}>
                      {item.answer}
                    </Typography>
                  ) : null}
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>

      <Box
        component="section"
        sx={styles.contactSection}
        aria-label="Contact us"
      >
        <Box sx={styles.contactInner}>
          <Typography component="h2" sx={styles.sectionTitle}>
            {contact.heading}
          </Typography>
          <Typography component="p" sx={styles.sectionBody}>
            {contact.body}
          </Typography>
          <Button
            sx={styles.contactButton}
            onClick={() => navigate('/contact')}
          >
            {contact.buttonLabel}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default GetInvolvedPage;
