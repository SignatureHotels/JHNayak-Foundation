import { Box, Typography } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { themeColors } from '../../theme/palette';
import { fontFamilies } from '../../assets/styles/commonStyles';

type PlaceholderPageProps = {
  title: string;
  description: string;
};

const PlaceholderPage = ({ title, description }: PlaceholderPageProps) => {
  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 72px)',
        backgroundColor: themeColors.primaryPale,
        py: { xs: 6, md: 10 },
      }}
    >
      <CommonContainer>
        <Typography
          component="h1"
          sx={{
            fontFamily: fontFamilies.headline,
            fontSize: 'clamp(1.75rem, 4vw, 3rem)',
            fontWeight: 600,
            color: themeColors.primary,
            mb: 2,
          }}
        >
          {title}
        </Typography>
        <Typography
          sx={{
            fontFamily: fontFamilies.body,
            fontSize: { xs: '1rem', md: '1.125rem' },
            color: themeColors.neutralMid,
            maxWidth: 560,
          }}
        >
          {description}
        </Typography>
      </CommonContainer>
    </Box>
  );
};

export default PlaceholderPage;
