import { Button, Stack } from '@mui/material';
import LastTimeIndicator from './LastTimeIndicator';
import { mdiFilterOutline } from '@mdi/js';
import Icon from '@mdi/react';

const SectionHeaderComponent = () => {
  return (
    <Stack direction="row" gap={2}>
      <LastTimeIndicator />
      <Button
        startIcon={<Icon path={mdiFilterOutline} size={1} color="#FFFFFF" />}
        variant="text"
        color="fairButton"
        size="small"
      >
        Filter
      </Button>
    </Stack>
  );
};

export default SectionHeaderComponent;
