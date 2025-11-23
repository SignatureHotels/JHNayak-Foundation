import { Box, Stack, useTheme } from '@mui/material';
import CardLayout from '../../../components/card-layout/CardLayout';
import { Typography } from '@mui/material';
import { useCommonStyles } from '../../../assets/styles/commonStyles';
import { ReactNode } from 'react';

export interface PortfolioCardProps {
  titleVariant?: 'positive' | 'negative' | 'neutral';
  title: string;
  titleSubtext?: ReactNode;
  content: ReactNode;
}

const usePortfolioCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyBetween,
    },
    content: {
      ...commonStyles.paddingTop(2),
    },
    titleText: {
      fontWeight: theme.typography.h3.fontWeight || 400,
      fontSize: theme.typography.h3.fontSize,
      fontFamily: theme.typography.fontFamily,
    },
    contentText: {
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight,
    },
    subtextText: {
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
  };
};

const PortfolioCard = ({
  titleVariant = 'neutral',
  title,
  titleSubtext,
  content,
}: PortfolioCardProps) => {
  const styles = usePortfolioCardStyles();
  const titleColor =
    titleVariant === 'positive'
      ? 'greenText'
      : titleVariant === 'negative'
      ? 'redText'
      : 'whiteText';

  return (
    <CardLayout variant="black">
      <Box>
        <Stack direction="row" sx={styles.headerStack}>
          <Typography variant="h3" sx={styles.titleText} color={titleColor}>
            {title}
          </Typography>
          {titleSubtext && typeof titleSubtext === 'string' ? (
            <Typography
              variant="body2"
              sx={styles.subtextText}
              color="whiteText"
            >
              {titleSubtext}
            </Typography>
          ) : (
            titleSubtext
          )}
        </Stack>
        <Box sx={styles.content}>
          {typeof content === 'string' ? (
            <Typography
              variant="body1"
              sx={styles.contentText}
              color="whiteText"
            >
              {content}
            </Typography>
          ) : (
            content
          )}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default PortfolioCard;
