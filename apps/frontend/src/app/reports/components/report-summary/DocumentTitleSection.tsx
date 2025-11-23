import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiMenu } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { useDocumentTitleSectionStyles } from './DocumentTitleSection.styles';

interface DocumentTitleSectionProps {
  title: string;
  onMenuClick?: () => void;
}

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

