import { Box, Typography, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { mdiMenu } from '@mdi/js';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

interface DocumentTitleSectionProps {
  title: string;
  onMenuClick?: () => void;
}

const useDocumentTitleSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
    },
    menuIcon: {
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.8,
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      lineHeight: 1.5,
    },
  };
};

const DocumentTitleSection = ({
  title,
  onMenuClick,
}: DocumentTitleSectionProps) => {
  const styles = useDocumentTitleSectionStyles();

  return (
    <Box sx={styles.container}>
      <Box sx={styles.menuIcon} onClick={onMenuClick}>
        <Icon path={mdiMenu} size={1.2} color={themeColors.white} />
      </Box>
      <Typography sx={styles.title}>{title}</Typography>
    </Box>
  );
};

export default DocumentTitleSection;

