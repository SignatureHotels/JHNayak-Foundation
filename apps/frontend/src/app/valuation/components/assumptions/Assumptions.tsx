import { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  useTheme,
  InputAdornment,
} from '@mui/material';
import Icon from '@mdi/react';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import {
  ComponentColors,
  ComponentLabels,
  ComponentIcons,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { assumptionsData } from '../../mock-data/assumptions';
import { AssumptionField, ReadOnlyMetric } from '../../utils/types';

const useAssumptionsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      borderRadius: theme.spacing(1),
      padding: theme.spacing(3),
    },
    title: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '20px',
      fontWeight: 600,
      lineHeight: 1.25,
      marginBottom: theme.spacing(3),
    },
    readOnlyMetricsContainer: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(4),
      marginBottom: theme.spacing(4),
    },
    readOnlyMetric: {
      ...commonStyles.flexColumnGap(0.5),
    },
    readOnlyLabel: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    readOnlyValue: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '16px',
      fontWeight: 400,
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
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    subLabel: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '12px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    description: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '12px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    textField: {
      flex: 1,
      '& .MuiOutlinedInput-root': {
        backgroundColor: themeColors.grey1,
        borderRadius: theme.spacing(0.75),
        '& fieldset': {
          borderColor: ComponentColors.BORDER_DEFAULT,
        },
        '&:hover fieldset': {
          borderColor: 'rgba(255, 255, 255, 0.2)',
        },
        '&.Mui-focused fieldset': {
          borderColor: 'rgba(255, 255, 255, 0.3)',
        },
      },
      '& .MuiInputBase-input': {
        color: ComponentColors.TEXT_WHITE,
        fontSize: '14px',
        padding: theme.spacing(1.25, 1.5),
        '&::placeholder': {
          color: 'rgba(255, 255, 255, 0.5)',
          opacity: 1,
        },
      },
    },
    currencyPrefix: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      marginRight: theme.spacing(0.5),
    },
    validationIndicator: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(0.5),
    },
    checkIcon: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    percentageSymbol: {
      color: ComponentColors.PRICE_POSITIVE,
      fontSize: '14px',
      fontWeight: 400,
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
    if (field.type === 'currency') {
      return value.replace(/[^0-9.]/g, '');
    }
    return value.replace(/[^0-9.]/g, '');
  };

  const formatDisplayValue = (
    field: AssumptionField,
    value: string
  ): string => {
    return value;
  };

  return (
    <CardLayout variant="grey" sx={styles.container}>
      <Typography sx={styles.title}>{ComponentLabels.ASSUMPTIONS}</Typography>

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
                            path={ComponentIcons.CHECK}
                            size={1}
                            color={ComponentColors.PRICE_POSITIVE}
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
