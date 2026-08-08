import { Box, Typography } from '@mui/material';
import { ABOUT_ORIGIN_STORY_SECTION } from '../../utils/constants';
import type { AboutOriginStorySectionContent } from '../../utils/types';
import { resolveMediaUrl } from '../../../../utils/media-url';
import { useOriginStoryStyles } from './OriginStory.styles';

type OriginStoryProps = {
  content?: AboutOriginStorySectionContent;
};

const OriginStory = ({
  content = ABOUT_ORIGIN_STORY_SECTION,
}: OriginStoryProps) => {
  const styles = useOriginStoryStyles();

  return (
    <Box component="section" sx={styles.section} aria-label="Our origin story">
      <Box sx={styles.container}>
        <Box sx={styles.content}>
          <Typography component="h2" sx={styles.heading}>
            {content.heading}
          </Typography>
          {content.paragraphs.map((paragraph, index) => (
            <Typography key={index} component="p" sx={styles.body}>
              {paragraph}
            </Typography>
          ))}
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

export default OriginStory;
