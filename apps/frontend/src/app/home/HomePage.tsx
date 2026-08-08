import { Box } from '@mui/material';
import { parseHomeSections } from '@jhnayak-workspace/shared-utility';
import { useHomeContent } from '../../api-hooks/home';
import { Countings, Hero, OurStory } from './components';
import { useHomePageStyles } from './HomePage.styles';

const HomePage = () => {
  const styles = useHomePageStyles();
  const { data } = useHomeContent();
  const {
    hero,
    countings,
    our_story: ourStory,
  } = parseHomeSections(data?.sections);

  return (
    <Box component="main" sx={styles.main}>
      <Hero content={hero} />
      <Box sx={styles.patternedBand}>
        <Countings content={countings} />
        <OurStory content={ourStory} />
      </Box>
    </Box>
  );
};

export default HomePage;
