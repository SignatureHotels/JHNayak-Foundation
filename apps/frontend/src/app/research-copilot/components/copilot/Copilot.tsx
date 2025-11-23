import { Stack } from '@mui/material';
import CopilotHeader from './CopilotHeader';
import CopilotChatArea from './CopilotChatArea';
import CopilotInput from './CopilotInput';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useCopilotStyles = () => {
  const commonStyles = useCommonStyles();
  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      height: '100%',
    },
  };
};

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
