import { Box, Typography, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { mdiMenu } from '@mdi/js';
import { ComponentColors } from '../../utils/constants';

interface DocumentTitleSectionProps {
  title: string;
  onMenuClick?: () => void;
}

const useDocumentTitleSectionStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1.5),
      flexShrink: 0,
    },
    menuIcon: {
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.8,
      },
      '& svg': {
        color: ComponentColors.TEXT_WHITE,
      },
    },
    title: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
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
        <Icon path={mdiMenu} size={1.2} color={ComponentColors.TEXT_WHITE} />
      </Box>
      <Typography sx={styles.title}>{title}</Typography>
    </Box>
  );
};

export default DocumentTitleSection;

