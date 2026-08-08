import { Box, Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import { OUR_STORY_SECTION } from '../../utils/constants';
import type { OurStorySectionContent } from '../../utils/types';
import { resolveMediaUrl } from '../../../../utils/media-url';
import { useOurStoryStyles } from './OurStory.styles';

type OurStoryProps = {
  content?: OurStorySectionContent;
};

const OurStory = ({ content = OUR_STORY_SECTION }: OurStoryProps) => {
  const styles = useOurStoryStyles();
  const navigate = useNavigate();

  return (
    <Box component="section" sx={styles.section} aria-label="Our story">
      <Box sx={styles.container}>
        <Box sx={styles.content}>
          <Typography component="p" sx={styles.eyebrow}>
            {content.eyebrow}
          </Typography>

          <Typography component="h2" sx={styles.heading}>
            {content.heading}
          </Typography>

          <Typography component="p" sx={styles.body}>
            {content.body}
          </Typography>

          <Typography component="blockquote" sx={styles.quote}>
            {content.quote}
          </Typography>

          <Button sx={styles.cta} onClick={() => navigate(content.ctaPath)}>
            {content.ctaLabel}
          </Button>
        </Box>

        <Box sx={styles.media}>
          <Box
            component="img"
            src={resolveMediaUrl(content.imageSrc)}
            alt={content.imageAlt}
            sx={styles.image}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default OurStory;
