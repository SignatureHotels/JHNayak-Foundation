import { Box, Typography } from '@mui/material';
import { ABOUT_HERO_SECTION } from '../../utils/constants';
import type { AboutHeroSectionContent } from '../../utils/types';
import { resolveMediaUrl } from '../../../../utils/media-url';
import { useAboutHeroStyles } from './AboutHero.styles';

type AboutHeroProps = {
  content?: AboutHeroSectionContent;
};

const AboutHero = ({ content = ABOUT_HERO_SECTION }: AboutHeroProps) => {
  const styles = useAboutHeroStyles(resolveMediaUrl(content.backgroundImage));

  return (
    <Box component="section" sx={styles.root} aria-label="About hero">
      <Box sx={styles.content}>
        <Typography component="h1" sx={styles.headline}>
          {content.headline}
        </Typography>
        <Typography component="p" sx={styles.tagline}>
          {content.tagline}
        </Typography>
      </Box>
    </Box>
  );
};

export default AboutHero;
