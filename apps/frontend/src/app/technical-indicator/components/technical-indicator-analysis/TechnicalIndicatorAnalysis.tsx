import { Box, Typography } from '@mui/material';
import { TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useTechnicalIndicatorAnalysisStyles } from './TechnicalIndicatorAnalysis.styles';
import { technicalIndicatorAnalysisRows } from './mockData';

type TechnicalIndicatorAnalysisProps = {
  colorMode: TechnicalIndicatorColorMode;
};

const TechnicalIndicatorAnalysis = ({
  colorMode,
}: TechnicalIndicatorAnalysisProps) => {
  const styles = useTechnicalIndicatorAnalysisStyles(colorMode);

  return (
    <Box sx={styles.container}>
      <Typography sx={styles.title}>Technical Indicator Analysis</Typography>
      <Box sx={styles.card}>
        <Box component="table" sx={styles.table}>
          <thead>
            <tr>
              <Box component="th" sx={styles.headCell}>
                Metric
              </Box>
              <Box component="th" sx={styles.headCell}>
                Value
              </Box>
              <Box component="th" sx={styles.headCell}>
                Interpretation
              </Box>
              <Box component="th" sx={styles.headCell}>
                Status
              </Box>
            </tr>
          </thead>
          <tbody>
            {technicalIndicatorAnalysisRows.map((row) => (
              <tr key={row.metric}>
                <Box component="td" sx={styles.bodyCell}>
                  {row.metric}
                </Box>
                <Box component="td" sx={styles.bodyCell}>
                  {row.value}
                </Box>
                <Box component="td" sx={styles.mutedCell}>
                  {row.interpretation}
                </Box>
                <Box component="td" sx={styles.bodyCell}>
                  <Box sx={styles.statusPill}>{row.status}</Box>
                </Box>
              </tr>
            ))}
          </tbody>
        </Box>
      </Box>
    </Box>
  );
};

export default TechnicalIndicatorAnalysis;
