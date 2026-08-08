import { Box, Typography } from '@mui/material';
import { COUNTINGS_SECTION } from '../../utils/constants';
import type { CountingsSectionContent } from '../../utils/types';
import { useCountingsStyles } from './Countings.styles';

type CountingsProps = {
  content?: CountingsSectionContent;
};

const Countings = ({ content = COUNTINGS_SECTION }: CountingsProps) => {
  const styles = useCountingsStyles();

  return (
    <Box component="section" sx={styles.section} aria-label="Impact statistics">
      <Box sx={styles.card}>
        <Box sx={styles.grid}>
          {content.items.map((item) => (
            <Box key={item.id} sx={styles.item}>
              <Typography component="p" sx={styles.value}>
                {item.value}
              </Typography>
              <Typography component="p" sx={styles.label}>
                {item.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

export default Countings;
