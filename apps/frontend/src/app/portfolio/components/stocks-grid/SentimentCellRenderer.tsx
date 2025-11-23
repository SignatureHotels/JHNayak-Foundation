import { ICellRendererParams } from 'ag-grid-community';
import { Typography, useTheme, Box } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { StockData } from '../../utils/types';
import { formatAmount } from '../../../../utils';

interface SentimentCellRendererProps extends ICellRendererParams<StockData> {
  value: number;
}

const useSentimentCellRendererStyles = (useGreen: boolean) => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
    },
    sentimentBadge: {
      backgroundColor: 'transparent',
      color: useGreen ? themeColors.gainColor : themeColors.neutralFill,
      ...commonStyles.paddingX(1),
      ...commonStyles.paddingY(0.5),
      ...commonStyles.borderRadius(0.5),
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: theme.typography.button.fontWeight,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      border: `1px solid ${useGreen ? themeColors.gainColor : themeColors.neutralFill}`,
    },
  };
};

const SentimentCellRenderer = ({ value }: SentimentCellRendererProps) => {
  const theme = useTheme();
  const sentimentValue = value || 0;
  
  // Color logic based on image:
  // Green: negative values, very small positive (< 0.05), and large positive (>= 0.35)
  // Blue: medium positive values (0.05 to 0.35)
  const useGreen = sentimentValue < 0 || 
                   (sentimentValue > 0 && sentimentValue < 0.05) ||
                   sentimentValue >= 0.35;
  
  const formattedValue = formatAmount(sentimentValue, 2);
  const displayValue = sentimentValue >= 0 ? `+${formattedValue}` : formattedValue;
  
  const styles = useSentimentCellRendererStyles(useGreen);

  const typographyStyles = {
    fontWeight: theme.typography.button.fontWeight,
    fontSize: theme.typography.body2.fontSize,
    fontFamily: theme.typography.fontFamily,
    color: 'inherit',
  };

  return (
    <Box sx={styles.root}>
      <Box sx={styles.sentimentBadge}>
        <Typography variant="body2" sx={typographyStyles}>
      {displayValue}
        </Typography>
      </Box>
    </Box>
  );
};

export default SentimentCellRenderer;
