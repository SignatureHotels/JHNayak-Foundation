import { Box, Typography } from '@mui/material';
import { parseImpactSections } from '@jhnayak-workspace/shared-utility';
import { useImpactContent } from '../../api-hooks/impact';
import { resolveMediaUrl } from '../../utils/media-url';
import { useImpactPageStyles } from './ImpactPage.styles';

const ImpactPage = () => {
  const styles = useImpactPageStyles();
  const { data } = useImpactContent();
  const { intro, quote } = parseImpactSections(data?.sections);

  return (
    <Box component="main" sx={styles.main}>
      <Box component="section" sx={styles.intro} aria-label="Impact overview">
        <Box sx={styles.introContainer}>
          <Box sx={styles.copy}>
            <Typography component="h1" sx={styles.headline}>
              {intro.headline}
            </Typography>
            <Typography component="p" sx={styles.body}>
              {intro.body}
            </Typography>
          </Box>
          <Box sx={styles.media}>
            <Box
              component="img"
              src={resolveMediaUrl(intro.imageSrc)}
              alt={intro.imageAlt}
              sx={styles.image}
            />
          </Box>
        </Box>
      </Box>
      <Box component="section" sx={styles.quoteBand} aria-label="Impact quote">
        <Box sx={styles.quoteContainer}>
          <Typography component="blockquote" sx={styles.quoteText}>
            {quote.quote}
          </Typography>
          <Typography component="p" sx={styles.quoteAttribution}>
            {quote.attribution}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default ImpactPage;
