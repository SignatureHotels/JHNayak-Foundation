import { Box } from '@mui/material';
import { parseProgramsSections } from '@jhnayak-workspace/shared-utility';
import { useProgramsContent } from '../../api-hooks/programs';
import { ProgramsHero, ProgramsList } from './components';
import { useProgramsPageStyles } from './ProgramsPage.styles';

const ProgramsPage = () => {
  const styles = useProgramsPageStyles();
  const { data } = useProgramsContent();
  const { hero, catalog } = parseProgramsSections(data?.sections);

  return (
    <Box component="main" sx={styles.main}>
      <ProgramsHero content={hero} />
      <Box sx={styles.contentBand}>
        <ProgramsList content={catalog} />
      </Box>
    </Box>
  );
};

export default ProgramsPage;
