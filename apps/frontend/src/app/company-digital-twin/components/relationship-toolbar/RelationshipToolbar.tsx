import {
  Box,
  Button,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
} from '@mui/material';
import {
  COMPONENT_LABELS,
  RelationshipFilterOption,
  RelationshipFilterValue,
} from '../../utils/constants';
import { useRelationshipToolbarStyles } from './RelationshipToolbar.styles';

type RelationshipToolbarProps = {
  relationshipFilter: RelationshipFilterValue;
  onRelationshipFilterChange: (value: RelationshipFilterValue) => void;
  filterOptions: RelationshipFilterOption[];
  searchNodes: string;
  onSearchNodesChange: (value: string) => void;
  entityCount: number;
  relationshipCount: number;
  onFitGraph: () => void;
  onResetFocus: () => void;
};

const RelationshipToolbar = ({
  relationshipFilter,
  onRelationshipFilterChange,
  filterOptions,
  searchNodes,
  onSearchNodesChange,
  entityCount,
  relationshipCount,
  onFitGraph,
  onResetFocus,
}: RelationshipToolbarProps) => {
  const styles = useRelationshipToolbarStyles();

  const handleFilterChange = (event: SelectChangeEvent) => {
    onRelationshipFilterChange(event.target.value as RelationshipFilterValue);
  };

  return (
    <Box sx={styles.container}>
      <Box sx={styles.leftGroup}>
        <Box sx={styles.controlGroup}>
          <Select
            value={relationshipFilter}
            onChange={handleFilterChange}
            size="small"
            sx={styles.select}
            MenuProps={{
              PaperProps: { sx: styles.menuPaper },
            }}
          >
            {filterOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </Box>

        <Box sx={styles.controlGroup}>
          <Typography sx={styles.label}>
            {COMPONENT_LABELS.FIND_ENTITY}
          </Typography>
          <TextField
            size="small"
            placeholder={COMPONENT_LABELS.SEARCH_NODES}
            value={searchNodes}
            onChange={(event) => onSearchNodesChange(event.target.value)}
            sx={styles.searchInput}
          />
        </Box>

        <Box sx={styles.actionsGroup}>
          <Button
            variant="outlined"
            sx={styles.actionButton}
            onClick={onFitGraph}
          >
            {COMPONENT_LABELS.FIT_GRAPH}
          </Button>
          <Button
            variant="outlined"
            sx={styles.actionButton}
            onClick={onResetFocus}
          >
            {COMPONENT_LABELS.RESET_FOCUS}
          </Button>
        </Box>
      </Box>

      <Typography sx={styles.stats}>
        {COMPONENT_LABELS.ENTITIES_RELATIONSHIPS(
          entityCount,
          relationshipCount
        )}
      </Typography>
    </Box>
  );
};

export default RelationshipToolbar;
