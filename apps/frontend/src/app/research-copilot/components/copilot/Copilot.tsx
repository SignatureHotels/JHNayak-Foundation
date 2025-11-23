import { Stack } from '@mui/material';
import CopilotHeader from './CopilotHeader';
import CopilotChatArea from './CopilotChatArea';
import CopilotInput from './CopilotInput';
import { useCopilotStyles } from './Copilot.styles';

const Copilot = () => {
  const styles = useCopilotStyles();
  return (
    <Stack direction="column" sx={styles.container}>
      <CopilotHeader />
      <CopilotChatArea />
      <CopilotInput />
    </Stack>
  );
};

export default Copilot;
