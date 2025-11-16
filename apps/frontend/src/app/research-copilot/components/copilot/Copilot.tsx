import { Stack } from '@mui/material';
import CopilotHeader from './CopilotHeader';
import CopilotChatArea from './CopilotChatArea';
import CopilotInput from './CopilotInput';

const Copilot = () => {
  return (
    <Stack direction="column" spacing={2} height="100%">
      <CopilotHeader />
      <CopilotChatArea />
      <CopilotInput />
    </Stack>
  );
};

export default Copilot;
