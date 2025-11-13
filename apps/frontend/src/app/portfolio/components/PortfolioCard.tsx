import { Box, Stack, useTheme } from '@mui/material';
import CardLayout from '../../../components/card-layout/CardLayout';
import { Typography } from '@mui/material';
import { ReactNode } from 'react';

export interface PortfolioCardProps {
  titleVariant?: 'positive' | 'negative' | 'neutral';
  title: string;
  titleSubtext?: ReactNode;
  content: ReactNode;
}

const usePortfolioCardStyles = () => {
  const theme = useTheme();
  return {
    content: {
      paddingTop: theme.spacing(2),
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
        <Stack
          direction="row"
          gap={1}
          alignItems="center"
          justifyContent="space-between"
        >
          <Typography variant="h3" fontWeight={400} color={titleColor}>
            {title}
          </Typography>
          {titleSubtext && typeof titleSubtext === 'string' ? (
            <Typography variant="body2" color={'whiteText'}>
              {titleSubtext}
            </Typography>
          ) : (
            titleSubtext
          )}
        </Stack>
        <Box sx={styles.content}>
          {typeof content === 'string' ? (
            <Typography variant="body1" color={'whiteText'}>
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
