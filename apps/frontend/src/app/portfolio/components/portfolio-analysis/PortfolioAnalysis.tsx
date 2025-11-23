import { Box, Grid, Typography, useTheme } from '@mui/material';
import PortfolioAnalysisCard from './PortfolioAnalysisCard';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { mdiCircleMedium } from '@mdi/js';

const Qualities =
  "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.";
const Risks = `Contrary to popular belief, Lorem Ipsum is not simply random text. It has roots in a piece of classical Latin literature from 45 BC, making it over 2000 years old. Richard McClintock, a Latin professor at Hampden-Sydney College in Virginia, looked up one of the more obscure Latin words, consectetur, from a Lorem Ipsum passage, and going through the cites of the word in classical literature, discovered the undoubtable source. Lorem Ipsum comes from sections 1.10.32 and 1.10.33 of "de Finibus Bonorum et Malorum" (The Extremes of Good and Evil) by Cicero, written in 45 BC.`;

const usePortfolioAnalysisStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardLayout: {
      ...commonStyles.mt(3),
    },
    updatedText: {
      ...commonStyles.flexRowGap(0.1),
      ...commonStyles.flexAlignCenter,
    },
    iconColor: themeColors.green,
    gridContainer: {
      ...commonStyles.paddingTop(3),
    },
  };
};

const PortfolioAnalysis = () => {
  const styles = usePortfolioAnalysisStyles();

  return (
    <CardLayout variant="grey" sx={styles.cardLayout}>
      <SectionHeader
        title="Portfolio Analysis"
        innerHeader
        rightComponent={
          <Typography variant="body2" color="greenText" sx={styles.updatedText}>
            <Icon path={mdiCircleMedium} size={1} color={styles.iconColor} />
            Updated 12Hr ago
          </Typography>
        }
      />
      <Grid container spacing={2} sx={styles.gridContainer}>
        <Grid size={{ xs: 12, md: 12, lg: 6, xl: 6 }}>
          <PortfolioAnalysisCard title="Qualities" content={Qualities} />
        </Grid>
        <Grid size={{ xs: 12, md: 12, lg: 6, xl: 6 }}>
          <PortfolioAnalysisCard title="Risks" content={Risks} />
        </Grid>
      </Grid>
    </CardLayout>
  );
};

export default PortfolioAnalysis;
