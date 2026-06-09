import { Box, Typography } from '@mui/material';
import { aiTechnicalOutlookMockData } from '../../mock-data';
import { themeColors } from '../../../../theme/palette';
import { useAiTechnicalOutlookStyles } from './AiTechnicalOutlook.styles';

const AiTechnicalOutlook = () => {
  const styles = useAiTechnicalOutlookStyles();
  const outlook = aiTechnicalOutlookMockData;

  return (
    <Box sx={styles.card}>
      <Typography sx={styles.title}>{outlook.title}</Typography>

      <Box sx={styles.confidenceHeader}>
        <Typography sx={styles.label}>Confidence Level</Typography>
        <Typography sx={styles.confidenceValue}>
          {outlook.confidence}%
        </Typography>
      </Box>
      <Box sx={styles.progressTrack}>
        <Box sx={styles.progressFill(outlook.confidence)} />
      </Box>

      <Box sx={styles.section}>
        <Box sx={styles.sectionHeader}>
          <Box sx={styles.sectionIcon(themeColors.green)}>UP</Box>
          <Typography sx={styles.label}>{outlook.biasTitle}</Typography>
        </Box>
        <Typography sx={styles.bodyText}>{outlook.biasDescription}</Typography>
      </Box>

      <Box sx={styles.section}>
        <Box sx={styles.sectionHeader}>
          <Box sx={styles.sectionIcon('#00DDF2')}>O</Box>
          <Typography sx={styles.label}>Key Drivers</Typography>
        </Box>
        <Box component="ul" sx={styles.list}>
          {outlook.keyDrivers.map((driver) => (
            <Box component="li" key={driver} sx={styles.listItem}>
              <Box sx={styles.bullet} />
              <span>{driver}</span>
            </Box>
          ))}
        </Box>
      </Box>

      <Box sx={styles.section}>
        <Box sx={styles.sectionHeader}>
          <Box sx={styles.sectionIcon(themeColors.warning)}>!</Box>
          <Typography sx={styles.label}>Risk Vectors</Typography>
        </Box>
        <Box component="ul" sx={styles.list}>
          {outlook.riskVectors.map((risk) => (
            <Box component="li" key={risk} sx={styles.listItem}>
              <Box sx={styles.bullet} />
              <span>{risk}</span>
            </Box>
          ))}
        </Box>
      </Box>

      <Box sx={styles.divider} />

      <Box sx={styles.actionBox}>
        <Typography sx={styles.actionTitle}>Recommended Action</Typography>
        <Typography sx={styles.actionText}>
          <Box component="span" sx={styles.actionWord}>
            {outlook.recommendedAction.action}
          </Box>{' '}
          {outlook.recommendedAction.description}
        </Typography>
      </Box>
    </Box>
  );
};

export default AiTechnicalOutlook;
