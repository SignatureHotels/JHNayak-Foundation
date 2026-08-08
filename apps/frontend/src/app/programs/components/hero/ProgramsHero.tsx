import { Box, Typography } from '@mui/material';
import { resolveMediaUrl } from '../../../../utils/media-url';
import { PROGRAMS_HERO_SECTION } from '../../utils/constants';
import type { ProgramsHeroSectionContent } from '../../utils/types';
import { useProgramsHeroStyles } from './ProgramsHero.styles';

type ProgramsHeroProps = {
  content?: ProgramsHeroSectionContent;
};

const ProgramsHero = ({
  content = PROGRAMS_HERO_SECTION,
}: ProgramsHeroProps) => {
  const styles = useProgramsHeroStyles(
    resolveMediaUrl(content.backgroundImage)
  );

  return (
    <Box component="section" sx={styles.root} aria-label="Programs hero">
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

export default ProgramsHero;
