import { Button, Stack } from '@mui/material';
import LastTimeIndicator from './LastTimeIndicator';
import { Filter } from 'iconsax-reactjs';

const SectionHeaderComponent = () => {
  return (
    <Stack direction="row" gap={2}>
      <LastTimeIndicator />
      <Button
        startIcon={<Filter size={16} color="#FFFFFF" />}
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
