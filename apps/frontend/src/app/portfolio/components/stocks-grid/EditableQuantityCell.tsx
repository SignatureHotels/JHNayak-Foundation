import { useState, useRef, useEffect } from 'react';
import { TextField, Box, CircularProgress } from '@mui/material';
import { ICellRendererParams } from 'ag-grid-community';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import { useUpdatePortfolioStockQuantity } from '../../../../api-hooks/portfolio/useUpdatePortfolioStockQuantity';
import { formatNumber } from '../../../../utils';
import { useStocksGridStyles } from './StocksGrid.styles';

const EditableQuantityCell = (
  params: ICellRendererParams<PortfolioStocksDetails>
) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState<string>(
    params.value != null ? String(params.value) : ''
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const styles = useStocksGridStyles();
  const updateMutation = useUpdatePortfolioStockQuantity();

  // Focus input when entering edit mode
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleDoubleClick = () => {
    if (!params.data?.portfolio_id || !params.data?.stock_id) {
      return;
    }
    setIsEditing(true);
    setEditValue(params.value != null ? String(params.value) : '');
  };

  const handleBlur = () => {
    handleSave();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditValue(params.value != null ? String(params.value) : '');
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
          let errorStatus: number | undefined;
          let errorData: unknown;

          if (error && typeof error === 'object') {
            if (
              'response' in error &&
              error.response &&
              typeof error.response === 'object'
            ) {
              const response = error.response as {
                data?: { message?: string };
                status?: number;
              };
              errorMessage = response.data?.message || errorMessage;
              errorStatus = response.status;
              errorData = response.data;
            } else if (
              'message' in error &&
              typeof error.message === 'string'
            ) {
              errorMessage = error.message;
            }
          }

          console.error('Error details:', {
            message: errorMessage,
            status: errorStatus,
            data: errorData,
          });

          // Reset to original value on error
          setEditValue(params.value != null ? String(params.value) : '');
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
          inputProps={{
            style: {
              padding: '4px 8px',
              fontSize: '14px',
              textAlign: 'right',
            },
          }}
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
