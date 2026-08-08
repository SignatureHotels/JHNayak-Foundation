import { Box } from '@mui/material';
import { parseAboutSections } from '@jhnayak-workspace/shared-utility';
import { useAboutContent } from '../../api-hooks/about';
import { AboutHero, MissionVision, OriginStory, Trustees } from './components';
import { useAboutPageStyles } from './AboutPage.styles';

const AboutPage = () => {
  const styles = useAboutPageStyles();
  const { data } = useAboutContent();
  const {
    hero,
    origin_story: originStory,
    mission_vision: missionVision,
    trustees,
  } = parseAboutSections(data?.sections);

  return (
    <Box component="main" sx={styles.main}>
      <AboutHero content={hero} />
      <Box sx={styles.patternedBand}>
        <OriginStory content={originStory} />
        <MissionVision content={missionVision} />
        <Trustees content={trustees} />
      </Box>
    </Box>
  );
};

export default AboutPage;
