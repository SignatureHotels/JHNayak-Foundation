import Icon from '@mdi/react';
import { Box, Typography } from '@mui/material';
import { TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useEvidenceStyles } from './Evidence.styles';
import { evidenceCards } from './mockData';

type EvidenceProps = {
  colorMode: TechnicalIndicatorColorMode;
};

const Evidence = ({ colorMode }: EvidenceProps) => {
  const styles = useEvidenceStyles(colorMode);

  return (
    <Box sx={styles.container}>
      <Typography sx={styles.title}>Evidence At A Glance</Typography>
      <Box sx={styles.cardsGrid}>
        {evidenceCards.map((card) => (
          <Box key={card.title} sx={styles.card}>
            <Box sx={styles.cardHeader}>
              <Box sx={styles.iconWrap}>
                <Icon path={card.icon} size={0.86} />
              </Box>
              <Typography sx={styles.cardTitle}>{card.title}</Typography>
            </Box>
            <Box sx={styles.rows}>
              {card.rows.map((row, index) => (
                <Box
                  key={`${card.title}-${row.label}`}
                  sx={styles.row(index === card.rows.length - 1)}
                >
                  <Typography sx={styles.rowLabel}>{row.label}</Typography>
                  <Typography sx={styles.rowValue}>{row.value}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default Evidence;
