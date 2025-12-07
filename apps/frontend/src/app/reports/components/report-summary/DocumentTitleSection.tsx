import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiMenu } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { useDocumentTitleSectionStyles } from './ReportSummary.styles';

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
      <Typography variant="body2" sx={styles.title}>{title}</Typography>
    </Box>
  );
};

export default DocumentTitleSection;

