import { Box, useTheme, Typography } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import Icon from '@mdi/react';
import { FlagIconMap, Flags } from '../../utils/constants';
import { ICellRendererParams } from 'ag-grid-community';

interface FlagCellRendererProps extends ICellRendererParams {
  value: Flags;
}

const useFlagCellRendererStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
    },
    flagChip: {
      backgroundColor: 'transparent',
      border: `1px solid ${themeColors.flagFill}`,
      color: themeColors.flagFill,
      ...commonStyles.borderRadius(0.5),
      minWidth: 160,
      maxWidth: 260,
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(0.5),
    },
    textOverflow: {
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
  };
};

const FlagCellRenderer = ({ value }: FlagCellRendererProps) => {
  const theme = useTheme();
  const styles = useFlagCellRendererStyles();
  
  const typographyStyles = {
    fontWeight: theme.typography.button.fontWeight,
    fontSize: theme.typography.body2.fontSize,
    fontFamily: theme.typography.fontFamily,
    color: themeColors.flagFill,
    ...styles.textOverflow,
  };

  const iconColor = themeColors.flagFill;
  
  if (!value) {
    return <Box sx={styles.root} />;
  }

  return (
    <Box sx={styles.root}>
      <Box sx={styles.flagChip}>
        <Icon path={FlagIconMap[value]} size={1} color={iconColor} />
        <Typography variant="body2" sx={typographyStyles}>
          {value}
        </Typography>
      </Box>
    </Box>
  );
};

export default FlagCellRenderer;
