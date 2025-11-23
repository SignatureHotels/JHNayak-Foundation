import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { ShareOption } from '../../utils/types';
import { useShareOptionCardStyles } from './ShareOptionCard.styles';

interface ShareOptionCardProps {
  option: ShareOption;
}

const ShareOptionCard: React.FC<ShareOptionCardProps> = ({ option }) => {
  const styles = useShareOptionCardStyles();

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

export default ShareOptionCard;

