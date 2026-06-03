import {
  Autocomplete,
  Box,
  Button,
  InputAdornment,
  TextField,
  Typography,
  alpha,
} from '@mui/material';
import { useNavigate } from 'react-router';
import Icon from '@mdi/react';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { NewsFilters } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import { useNewsHeaderStyles } from './NewsHeader.styles';

interface NewsHeaderProps {
  filters: NewsFilters;
  stockOptions: PortfolioStocksDetails[];
  selectedStock: PortfolioStocksDetails | null;
  onFiltersChange: (updates: Partial<NewsFilters>) => void;
  onSelectedStockChange: (stock: PortfolioStocksDetails | null) => void;
  onClear: () => void;
}

const NewsHeader = ({
  filters,
  stockOptions,
  selectedStock,
  onFiltersChange,
  onSelectedStockChange,
  onClear,
}: NewsHeaderProps) => {
  const styles = useNewsHeaderStyles();
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <Box sx={styles.container}>
      <Box sx={styles.titleRow}>
        <Box sx={styles.leftSection} onClick={handleBack}>
          <Box sx={styles.backIcon}>
            <Icon
              path={COMPONENT_ICONS.ARROW_LEFT}
              size={1}
              color={themeColors.white}
            />
          </Box>
          <Typography variant="h5" sx={styles.title}>
            {COMPONENT_LABELS.NEWS}
          </Typography>
        </Box>
        <Box sx={styles.rightSection} />
      </Box>
      <Box sx={styles.filtersRow}>
        <Autocomplete
          options={stockOptions}
          value={selectedStock}
          inputValue={filters.stockSearch}
          onChange={(_event, value) => onSelectedStockChange(value)}
          onInputChange={(_event, value, reason) => {
            if (reason === 'input' || reason === 'clear') {
              onFiltersChange({ stockSearch: value });
            }
            if (reason === 'clear') {
              onSelectedStockChange(null);
            }
          }}
          getOptionLabel={(option) =>
            `${option.ticker || ''} - ${option.company_name || ''}`.trim()
          }
          isOptionEqualToValue={(option, value) =>
            option.stock_id === value.stock_id
          }
          sx={{ ...styles.textField, ...styles.stockSearchField }}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder={COMPONENT_LABELS.SEARCH_STOCK}
              size="small"
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <>
                    <InputAdornment position="start">
                      <Icon
                        path={COMPONENT_ICONS.MAGNIFY}
                        size={0.8}
                        color={alpha(themeColors.white, 0.55)}
                      />
                    </InputAdornment>
                    {params.InputProps.startAdornment}
                  </>
                ),
              }}
            />
          )}
          slotProps={{
            paper: {
              sx: styles.autocompletePaper,
            },
          }}
        />
        <TextField
          type="date"
          label={COMPONENT_LABELS.FROM}
          value={filters.fromDate}
          onChange={(event) => onFiltersChange({ fromDate: event.target.value })}
          InputLabelProps={{ shrink: true }}
          size="small"
          sx={styles.textField}
        />
        <TextField
          type="date"
          label={COMPONENT_LABELS.TO}
          value={filters.toDate}
          onChange={(event) => onFiltersChange({ toDate: event.target.value })}
          InputLabelProps={{ shrink: true }}
          size="small"
          sx={styles.textField}
        />
        <TextField
          value={filters.newsSearch}
          onChange={(event) =>
            onFiltersChange({ newsSearch: event.target.value })
          }
          placeholder={COMPONENT_LABELS.SEARCH_NEWS}
          size="small"
          sx={{ ...styles.textField, ...styles.newsSearchField }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Icon
                  path={COMPONENT_ICONS.MAGNIFY}
                  size={0.8}
                  color={alpha(themeColors.white, 0.55)}
                />
              </InputAdornment>
            ),
          }}
        />
        <Button onClick={onClear} sx={styles.clearButton} variant="outlined">
          {COMPONENT_LABELS.CLEAR}
        </Button>
      </Box>
    </Box>
  );
};

export default NewsHeader;
