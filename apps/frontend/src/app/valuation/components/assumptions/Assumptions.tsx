import { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  useTheme,
  InputAdornment,
  alpha,
} from '@mui/material';
import Icon from '@mdi/react';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import {
  COMPONENT_COLORS,
  COMPONENT_LABELS,
  COMPONENT_ICONS,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { assumptionsData } from '../../mock-data/assumptions';
import { AssumptionField, ReadOnlyMetric } from '../../utils/types';
import { formatCurrency, formatPercentage } from '../../../../utils';

const useAssumptionsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.padding(3),
      display: 'flex',
      flexDirection: 'column',
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h4.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h4.fontWeight,
      lineHeight: 1.25,
      ...commonStyles.mb(3),
    },
    readOnlyMetricsContainer: {
      ...commonStyles.flexRowGap(4),
      ...commonStyles.mb(4),
    },
    readOnlyMetric: {
      ...commonStyles.flexColumnGap(0.5),
    },
    readOnlyLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      lineHeight: 1.5,
    },
    readOnlyValue: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight,
      lineHeight: 1.5,
    },
    assumptionsContainer: {
      ...commonStyles.flexColumnGap(3),
    },
    assumptionField: {
      ...commonStyles.flexColumnGap(1),
    },
    labelContainer: {
      ...commonStyles.flexColumnGap(0.25),
    },
    label: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      lineHeight: 1.5,
    },
    subLabel: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
      lineHeight: 1.5,
    },
    description: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
      lineHeight: 1.5,
    },
    textField: {
      flex: 1,
      '& .MuiOutlinedInput-root': {
        backgroundColor: themeColors.grey1,
        ...commonStyles.borderRadius(0.75),
        '& fieldset': {
          borderColor: alpha(themeColors.white, 0.1),
        },
        '&:hover fieldset': {
          borderColor: alpha(themeColors.white, 0.2),
        },
        '&.Mui-focused fieldset': {
          borderColor: alpha(themeColors.white, 0.3),
        },
      },
      '& .MuiInputBase-input': {
        color: themeColors.white,
        fontSize: theme.typography.body2.fontSize,
        fontFamily: theme.typography.fontFamily,
        ...commonStyles.paddingY(1.25),
        ...commonStyles.paddingX(1.5),
        '&::placeholder': {
          color: alpha(themeColors.white, 0.5),
          opacity: 1,
        },
      },
    },
    currencyPrefix: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      ...commonStyles.mr(0.5),
    },
    validationIndicator: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    checkIcon: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    percentageSymbol: {
      color: COMPONENT_COLORS.PRICE_POSITIVE,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
  };
};

const Assumptions = () => {
  const styles = useAssumptionsStyles();
  const [assumptions, setAssumptions] = useState<AssumptionField[]>(
    assumptionsData.assumptions
  );

  const handleChange = (index: number, value: string) => {
    const updated = [...assumptions];
    updated[index] = { ...updated[index], value };
    setAssumptions(updated);
  };

  const formatValue = (field: AssumptionField, value: string): string => {
    // Remove all non-numeric characters except decimal point
    return value.replace(/[^0-9.]/g, '');
  };

  const formatDisplayValue = (
    field: AssumptionField,
    value: string
  ): string => {
    if (!value || value === '') {
      return '';
    }

    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
      return value;
    }

    switch (field.type) {
      case 'currency':
        return formatCurrency(numValue, 2).replace('$', '');
      case 'percentage':
        return formatPercentage(numValue, 2).replace('%', '');
      case 'number':
        return numValue.toString();
      default:
        return value;
    }
  };

  return (
    <CardLayout variant="grey" sx={styles.container}>
      <Typography sx={styles.title}>{COMPONENT_LABELS.ASSUMPTIONS}</Typography>

      {/* Read-only metrics */}
      <Box sx={styles.readOnlyMetricsContainer}>
        {assumptionsData.readOnlyMetrics.map(
          (metric: ReadOnlyMetric, index: number) => (
            <Box key={index} sx={styles.readOnlyMetric}>
              <Typography sx={styles.readOnlyLabel}>{metric.label}</Typography>
              <Typography sx={styles.readOnlyValue}>{metric.value}</Typography>
            </Box>
          )
        )}
      </Box>

      {/* Editable assumptions */}
      <Box sx={styles.assumptionsContainer}>
        {assumptions.map((field, index) => (
          <Box key={index} sx={styles.assumptionField}>
            <Box sx={styles.labelContainer}>
              <Typography sx={styles.label}>{field.label}</Typography>
              {field.subLabel && (
                <Typography sx={styles.subLabel}>{field.subLabel}</Typography>
              )}
              {field.description && (
                <Typography sx={styles.description}>
                  {field.description}
                </Typography>
              )}
            </Box>
            <TextField
              fullWidth
              value={formatDisplayValue(field, field.value)}
              onChange={(e) => {
                const formatted = formatValue(field, e.target.value);
                handleChange(index, formatted);
              }}
              sx={styles.textField}
              placeholder=""
              slotProps={{
                input: {
                  startAdornment:
                    field.type === 'currency' ? (
                      <InputAdornment position="start">
                        <Typography sx={styles.currencyPrefix}>$</Typography>
                      </InputAdornment>
                    ) : null,
                  endAdornment: field.showValidation ? (
                    <InputAdornment position="end">
                      <Box sx={styles.validationIndicator}>
                        <Box sx={styles.checkIcon}>
                          <Icon
                            path={COMPONENT_ICONS.CHECK}
                            size={1}
                            color={COMPONENT_COLORS.PRICE_POSITIVE}
                          />
                        </Box>
                        <Typography sx={styles.percentageSymbol}>%</Typography>
                      </Box>
                    </InputAdornment>
                  ) : null,
                },
              }}
            />
          </Box>
        ))}
      </Box>
    </CardLayout>
  );
};

export default Assumptions;
