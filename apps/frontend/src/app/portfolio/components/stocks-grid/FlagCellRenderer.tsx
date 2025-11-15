import { Box, useTheme, lighten, Typography } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import Icon from '@mdi/react';
import { FlagIconMap, Flags } from '../../utils/constants';
import { ICellRendererParams } from 'ag-grid-community';

interface FlagCellRendererProps extends ICellRendererParams {
  value: Flags;
}

const useFlagCellRendererStyles = () => {
  const theme = useTheme();
  return {
    root: {
      display: 'flex',
      alignItems: 'center',
      height: '100%',
    },
    flagChip: {
      backgroundColor: themeColors.warningLight,
      borderRadius: theme.spacing(0.6),
      border: `0.2px solid ${themeColors.warning}`,
      //   padding: theme.spacing(1),
      color: theme.palette.common.white,
      minWidth: 160,
      height: 30,
      maxWidth: 260,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing(1),
      paddingX: theme.spacing(1),
    },
    textOverflow: {
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
  };
};

const FlagCellRenderer = ({ value }: FlagCellRendererProps) => {
  const styles = useFlagCellRendererStyles();
  return (
    <Box sx={styles.root}>
      <Box sx={styles.flagChip}>
        <Icon path={FlagIconMap[value]} size={1} color={themeColors.white} />
        <Typography
          variant="body1"
          color={themeColors.white}
          sx={styles.textOverflow}
        >
          {value}
        </Typography>
      </Box>
    </Box>
  );
};

export default FlagCellRenderer;
