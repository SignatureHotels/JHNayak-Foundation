import { useState, useEffect } from 'react';
import { Box, Typography, TextField, InputAdornment, Button } from '@mui/material';
import Icon from '@mdi/react';
import CardLayout from '../../../../components/card-layout/CardLayout';
import {
  COMPONENT_COLORS,
  COMPONENT_LABELS,
  COMPONENT_ICONS,
} from '../../utils/constants';
import { AssumptionField, AssumptionsData, ReadOnlyMetric } from '../../utils/types';
import {
  formatCurrency,
  formatPercentage,
  getCurrencySymbol,
} from '../../../../utils';
import { useAssumptionsStyles } from './Assumptions.styles';

interface AssumptionsProps {
  data: AssumptionsData;
  onAssumptionChange: (index: number, value: string) => void;
  onCalculate: () => void;
  currencyCode?: string;
}

const Assumptions = ({
  data,
  onAssumptionChange,
  onCalculate,
  currencyCode,
}: AssumptionsProps) => {
  const styles = useAssumptionsStyles();

  // Remove local state validation since parent will control it or we validate on render

  const handleChange = (index: number, value: string) => {
    onAssumptionChange(index, value);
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
        return formatCurrency(numValue, 2, currencyCode).replace(getCurrencySymbol(currencyCode), '');
      case 'percentage':
        return formatPercentage(numValue, 2).replace('%', '');
      case 'number':
        return numValue.toString();
      default:
        return value;
    }
  };

  const symbol = getCurrencySymbol(currencyCode);

  return (
    <CardLayout variant="grey" sx={styles.container}>
      <Typography variant="h4" sx={styles.title}>{COMPONENT_LABELS.ASSUMPTIONS}</Typography>

      {/* Read-only metrics */}
      <Box sx={styles.readOnlyMetricsContainer}>
        {data.readOnlyMetrics.map(
          (metric: ReadOnlyMetric, index: number) => (
            <Box key={index} sx={styles.readOnlyMetric}>
              <Typography variant="body2" sx={styles.readOnlyLabel}>{metric.label}</Typography>
              <Typography variant="body1" sx={styles.readOnlyValue}>{metric.value}</Typography>
            </Box>
          )
        )}
      </Box>

      {/* Editable assumptions */}
      <Box sx={styles.assumptionsContainer}>
        {data.assumptions.map((field, index) => (
          <Box key={index} sx={styles.assumptionField}>
            <Box sx={styles.labelContainer}>
              <Typography variant="body2" sx={styles.label}>{field.label}</Typography>
              {field.subLabel && (
                <Typography variant="caption" sx={styles.subLabel}>{field.subLabel}</Typography>
              )}
              {field.description && (
                <Typography variant="caption" sx={styles.description}>
                  {field.description}
                </Typography>
              )}
            </Box>
            {
              field.isReadOnly ? (
                <Box sx={styles.readOnlyCard}>
                  <Typography variant="body1" sx={styles.readOnlyCardValue}>
                    {field.type === 'currency' && symbol}{field.value}
                  </Typography>
                </Box>
              ) : (
                <TextField
                  fullWidth
                  value={field.value}
                  onChange={(e) => {
                    const formatted = formatValue(field, e.target.value);
                    handleChange(index, formatted);
                  }}
                  sx={styles.textField}
                  placeholder={field.placeholder || ''}
                  slotProps={{
                    input: {
                      startAdornment:
                        field.type === 'currency' ? (
                          <InputAdornment position="start">
                            <Typography variant="body2" sx={styles.currencyPrefix}>{symbol}</Typography>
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
                            {field.type === 'percentage' && (
                              <Typography variant="body2" sx={styles.percentageSymbol}>%</Typography>
                            )}
                          </Box>
                        </InputAdornment>
                      ) : null,
                    },
                  }}
                />
              )}
          </Box>
        ))}

        <Button
          variant="contained"
          onClick={onCalculate}
          sx={styles.calculateButton}
        >
          CALCULATE
        </Button>
      </Box>
    </CardLayout >
  );
};

export default Assumptions;
