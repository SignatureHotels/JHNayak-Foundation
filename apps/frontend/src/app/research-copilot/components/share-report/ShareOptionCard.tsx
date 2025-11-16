import { Box, Typography, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { ShareOption } from '../../utils/types';

interface ShareOptionCardProps {
  option: ShareOption;
}

const useShareOptionCardStyles = () => {
  const theme = useTheme();
  return {
    card: {
      display: 'flex',
      gap: theme.spacing(2),
      alignItems: 'center',
      backgroundColor: themeColors.grey1,
      borderRadius: '8px',
      padding: theme.spacing(2),
      cursor: 'pointer',
      border: `1px solid ${themeColors.grey3}`,
      '&:hover': {
        backgroundColor: themeColors.grey2,
      },
    },
    optionText: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(0.5),
    },
  };
};

const ShareOptionCard: React.FC<ShareOptionCardProps> = ({ option }) => {
  const styles = useShareOptionCardStyles();

  return (
    <Box sx={styles.card} onClick={option.onClick}>
      <Icon path={option.icon} size={1.5} color={themeColors.white} />
      <Box sx={styles.optionText}>
        <Typography
          variant="h6"
          sx={{ color: themeColors.white, fontWeight: 600 }}
        >
          {option.title}
        </Typography>
        <Typography
          variant="body2"
          sx={{ color: themeColors.textSecondary }}
        >
          {option.description}
        </Typography>
      </Box>
    </Box>
  );
};

export default ShareOptionCard;

