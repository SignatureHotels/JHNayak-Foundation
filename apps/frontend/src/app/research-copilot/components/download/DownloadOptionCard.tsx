import { Box, Typography, useTheme, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { ShareOption } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface DownloadOptionCardProps {
  option: ShareOption;
}

const useDownloadOptionCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    card: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(1),
      ...commonStyles.padding(2),
      cursor: 'pointer',
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey2),
      },
    },
    optionText: {
      flex: 1,
      ...commonStyles.flexColumnGap(0.5),
    },
    titleText: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight,
    },
    descriptionText: {
      color: themeColors.textSecondary,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    iconColor: themeColors.white,
  };
};

const DownloadOptionCard: React.FC<DownloadOptionCardProps> = ({ option }) => {
  const styles = useDownloadOptionCardStyles();

  return (
    <Box sx={styles.card} onClick={option.onClick}>
      <Icon path={option.icon} size={1.5} color={styles.iconColor} />
      <Box sx={styles.optionText}>
        <Typography variant="h6" sx={styles.titleText}>
          {option.title}
        </Typography>
        <Typography variant="body2" sx={styles.descriptionText}>
          {option.description}
        </Typography>
      </Box>
    </Box>
  );
};

export default DownloadOptionCard;
