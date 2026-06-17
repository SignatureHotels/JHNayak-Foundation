import { Box, Typography } from '@mui/material';
import { TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useCompositeSignalIntelligenceStyles } from './CompositeSignalIntelligence.styles';
import { compositeSignalCards } from './mockData';

type CompositeSignalIntelligenceProps = {
  colorMode: TechnicalIndicatorColorMode;
};

const CompositeSignalIntelligence = ({
  colorMode,
}: CompositeSignalIntelligenceProps) => {
  const styles = useCompositeSignalIntelligenceStyles(colorMode);

  return (
    <Box sx={styles.container}>
      <Typography sx={styles.title}>Composite Signal Intelligence</Typography>
      <Box sx={styles.cardsGrid}>
        {compositeSignalCards.map((card, index) => (
          <Box key={`${card.title}-${index}`} sx={styles.card}>
            <Box sx={styles.cardTop}>
              <Box sx={styles.signalGroup}>
                <Typography sx={styles.cardTitle}>{card.title}</Typography>
                <Box sx={styles.statusPill(card.status)}>{card.status}</Box>
              </Box>
              <Box sx={styles.confidenceGroup}>
                <Typography sx={styles.confidenceLabel}>Confidence</Typography>
                <Typography sx={styles.confidenceValue}>
                  {card.confidence}%
                </Typography>
              </Box>
            </Box>

            <Box sx={styles.rows}>
              {card.rows.map((row) => (
                <Box key={`${card.title}-${index}-${row.label}`} sx={styles.row}>
                  <Typography sx={styles.rowLabel}>{row.label}</Typography>
                  <Typography sx={styles.rowValue}>{row.value}</Typography>
                </Box>
              ))}
            </Box>

            <Box sx={styles.evidenceBlock}>
              <Typography sx={styles.evidenceLabel}>Evidence</Typography>
              <Box component="ul" sx={styles.evidenceList}>
                {card.evidence.map((item) => (
                  <Box
                    key={`${card.title}-${index}-${item}`}
                    component="li"
                    sx={styles.evidenceItem}
                  >
                    <Box sx={styles.checkIcon}>✓</Box>
                    <span>{item}</span>
                  </Box>
                ))}
              </Box>
            </Box>

            <Box sx={styles.interpretationBox}>
              <Typography sx={styles.interpretationLabel}>
                Interpretation
              </Typography>
              <Typography sx={styles.interpretationText}>
                {card.interpretation}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default CompositeSignalIntelligence;
