import type { MouseEvent } from 'react';
import { Box, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useEarningsHeaderStyles } from './EarningsHeader.styles';

interface EarningsHeaderProps {
  scope: 'ef' | 'all';
  onScopeChange: (scope: 'ef' | 'all') => void;
}

const EarningsHeader = ({ scope, onScopeChange }: EarningsHeaderProps) => {
  const styles = useEarningsHeaderStyles();
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-1);
  };

  const handleScopeChange = (
    _event: MouseEvent<HTMLElement>,
    nextScope: 'ef' | 'all' | null
  ) => {
    if (nextScope) {
      onScopeChange(nextScope);
    }
  };

  return (
    <Box sx={styles.container}>
      <Box sx={styles.leftSection} onClick={handleBack}>
        <Box sx={styles.backIcon}>
          <Icon
            path={COMPONENT_ICONS.ARROW_LEFT}
            size={1}
            color={themeColors.white}
          />
        </Box>
        <Typography variant="h5" sx={styles.title}>
          {COMPONENT_LABELS.EARNINGS}
        </Typography>
      </Box>
      <Box sx={styles.rightSection}>
        <ToggleButtonGroup
          value={scope}
          exclusive
          onChange={handleScopeChange}
          sx={styles.scopeToggleGroup}
          aria-label="earnings stock scope"
        >
          <ToggleButton value="ef" sx={styles.scopeToggleButton}>
            EF Stocks
          </ToggleButton>
          <ToggleButton value="all" sx={styles.scopeToggleButton}>
            All Stocks
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>
    </Box>
  );
};

export default EarningsHeader;
