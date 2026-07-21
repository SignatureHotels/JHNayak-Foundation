import { useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiCompareHorizontal, mdiPlus, mdiViewColumn } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { FilterOptions } from '../../utils/types';
import { useStocksGridStyles } from './StocksGrid.styles';
import FilterStocks from './FilterStocks';

export interface ColumnVisibilityOption {
  colId: string;
  label: string;
  visible: boolean;
}

interface StocksGridHeaderProps {
  activeTab: 'country' | 'watchlist';
  availableSectors: string[];
  columnOptions: ColumnVisibilityOption[];
  filterScopeKey: string;
  onAddStocks: () => void;
  onColumnVisibilityChange: (colId: string, visible: boolean) => void;
  onCompare: () => void;
  onFilterChange: (filters: FilterOptions) => void;
  onTabChange: (tab: 'country' | 'watchlist') => void;
  styles: ReturnType<typeof useStocksGridStyles>;
  title?: string;
}

const StocksGridHeader = ({
  activeTab,
  availableSectors,
  columnOptions,
  filterScopeKey,
  onAddStocks,
  onColumnVisibilityChange,
  onCompare,
  onFilterChange,
  onTabChange,
  styles,
  title,
}: StocksGridHeaderProps) => {
  const [columnsMenuAnchor, setColumnsMenuAnchor] =
    useState<HTMLElement | null>(null);
  const visibleColumnCount = columnOptions.filter((col) => col.visible).length;

  return (
    <Box
      sx={{
        ...styles.headerContainer,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <Box sx={{ display: 'flex', gap: 3 }}>
        <Typography
          variant="h6"
          sx={{
            cursor: 'pointer',
            color:
              activeTab === 'country'
                ? themeColors.lightBlue
                : themeColors.textSecondary,
            position: 'relative',
            '&::after':
              activeTab === 'country'
                ? {
                    content: '""',
                    position: 'absolute',
                    bottom: -8,
                    left: 0,
                    width: '100%',
                    height: 2,
                    backgroundColor: themeColors.lightBlue,
                  }
                : {},
          }}
          onClick={() => onTabChange('country')}
        >
          {title || 'Stocks'}
        </Typography>
      </Box>
      <Box sx={styles.headerActions}>
        <Button
          startIcon={<Icon path={mdiPlus} size={1} />}
          variant="contained"
          color="primary"
          size="small"
          onClick={onAddStocks}
          sx={{ textTransform: 'none' }}
        >
          Add Stocks
        </Button>
        <FilterStocks
          onFilterChange={onFilterChange}
          availableSectors={availableSectors}
          scopeKey={filterScopeKey}
        />
        <Button
          startIcon={<Icon path={mdiViewColumn} size={1} />}
          variant="contained"
          color="fairButton"
          size="small"
          onClick={(event) => setColumnsMenuAnchor(event.currentTarget)}
          sx={{ textTransform: 'none' }}
        >
          Columns
        </Button>
        <Menu
          anchorEl={columnsMenuAnchor}
          open={Boolean(columnsMenuAnchor)}
          onClose={() => setColumnsMenuAnchor(null)}
          PaperProps={{
            sx: {
              bgcolor: 'background.paper',
              minWidth: 220,
            },
          }}
        >
          {columnOptions.map((column) => {
            const isOnlyVisibleColumn =
              column.visible && visibleColumnCount <= 1;
            return (
              <MenuItem
                key={column.colId}
                dense
                disabled={isOnlyVisibleColumn}
                onClick={() =>
                  onColumnVisibilityChange(column.colId, !column.visible)
                }
              >
                <Checkbox
                  checked={column.visible}
                  disabled={isOnlyVisibleColumn}
                  size="small"
                />
                <ListItemText primary={column.label} />
              </MenuItem>
            );
          })}
        </Menu>
        <Button
          startIcon={
            <Icon
              path={mdiCompareHorizontal}
              size={1}
              color={themeColors.textSecondary}
            />
          }
          sx={styles.compareButton}
          variant="contained"
          color="fairButton"
          size="small"
          onClick={onCompare}
        >
          Compare Stocks
        </Button>
      </Box>
    </Box>
  );
};

export default StocksGridHeader;
