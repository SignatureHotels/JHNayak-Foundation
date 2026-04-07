import { useState, useRef, useEffect } from 'react';
import { TextField, Box, CircularProgress } from '@mui/material';
import { ICellRendererParams } from 'ag-grid-community';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import { useUpdatePortfolioStockQuantity } from '../../../../api-hooks/portfolio/useUpdatePortfolioStockQuantity';
import { useUserPortfolios } from '../../../../api-hooks/portfolio/useUserPortfolios';
import { useProfile } from '../../../../api-hooks/auth/useAuth';
import { formatNumber } from '../../../../utils';
import { useStocksGridStyles } from './StocksGrid.styles';

const EditableQuantityCell = (
  params: ICellRendererParams<PortfolioStocksDetails>
) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState<string>(
    params.value != null ? String(Number(params.value)) : ''
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const styles = useStocksGridStyles();
  const updateMutation = useUpdatePortfolioStockQuantity();
  const { data: userProfile } = useProfile();
  const { data: portfolios = [] } = useUserPortfolios(userProfile?.user_id || 0);

  // Focus input when entering edit mode
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleDoubleClick = () => {
    if (portfolios.length === 0) {
      params.context.onNoPortfolio?.();
      return;
    }

    if (!params.data?.portfolio_id || !params.data?.stock_id) {
      return;
    }
    setIsEditing(true);
    // Sanitize value for editing (removes trailing zeros like 16.0000 -> 16)
    setEditValue(params.value != null ? String(Number(params.value)) : '');
  };

  const handleBlur = () => {
    // User requested "enter then only query should call".
    // So on blur, we cancel/reset instead of saving.
    setIsEditing(false);
    setEditValue(params.value != null ? String(Number(params.value)) : '');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // Only save on Enter
      handleSave();
      // Blur the input to exit edit mode (handleBlur will fire but we handle logic there)
      e.currentTarget.blur();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditValue(params.value != null ? String(Number(params.value)) : '');
    }
  };

  const handleSave = () => {
    if (!params.data?.portfolio_id || !params.data?.stock_id) {
      setIsEditing(false);
      return;
    }

    const newQuantity = parseFloat(editValue);

    // Validate the input
    if (isNaN(newQuantity) || newQuantity < 0) {
      // Reset to original value if invalid
      setEditValue(params.value != null ? String(params.value) : '');
      setIsEditing(false);
      return;
    }

    // Only update if value changed
    if (newQuantity === params.value) {
      setIsEditing(false);
      return;
    }

    // Call the mutation using portfolio_id + stock_id as composite key
    updateMutation.mutate(
      {
        portfolioId: params.data.portfolio_id,
        stockId: params.data.stock_id,
        updateRequest: { quantity: newQuantity },
      },
      {
        onSuccess: () => {
          setIsEditing(false);
          // The query invalidation will automatically refresh the grid
        },
        onError: (error: unknown) => {
          console.error('Failed to update quantity:', error);

          // Extract error message for better user feedback
          let errorMessage = 'Failed to update quantity. Please try again.';

          // ... error handling ...
          if (error && typeof error === 'object') {
            // ... existing error logic ...
            if (
              'response' in error &&
              error.response &&
              typeof error.response === 'object'
            ) {
              // ...
            }
          }

          // Reset to original value on error
          setEditValue(params.value != null ? String(Number(params.value)) : '');
          setIsEditing(false);
        },
      }
    );
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow empty string, numbers, and decimal point
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setEditValue(value);
    }
  };

  if (isEditing) {
    return (
      <Box sx={styles.editableQuantityContainer}>
        <TextField
          inputRef={inputRef}
          value={editValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          size="small"
          variant="outlined"
          disabled={updateMutation.isPending}
          sx={styles.editableQuantityInput}
        />
        {updateMutation.isPending && (
          <CircularProgress size={16} sx={styles.editableQuantityLoader} />
        )}
      </Box>
    );
  }

  return (
    <Box
      sx={styles.editableQuantityDisplay}
      onDoubleClick={handleDoubleClick}
      title="Double-click to edit"
    >
      {params.value != null ? formatNumber(params.value) : ''}
    </Box>
  );
};

export default EditableQuantityCell;
