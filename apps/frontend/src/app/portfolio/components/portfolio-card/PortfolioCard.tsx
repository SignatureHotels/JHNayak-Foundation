import { Box, Stack } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { Typography } from '@mui/material';
import { ReactNode } from 'react';
import { usePortfolioCardStyles } from './PortfolioCard.styles';

export interface PortfolioCardProps {
  titleVariant?: 'positive' | 'negative' | 'neutral';
  title: string;
  titleSubtext?: ReactNode;
  content: ReactNode;
}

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
