import { useState } from 'react';
import { mdiPlus } from '@mdi/js';
import { SearchField } from '../../../../components/search-field';
import { themeColors } from '../../../../theme/palette';

const CopilotInput = () => {
  const [inputValue, setInputValue] = useState('');

  const handleSend = () => {
    if (inputValue.trim()) {
      // Handle send action
      console.log('Sending:', inputValue);
      setInputValue('');
    }
  };

  return (
    <SearchField
      placeholder="Type here"
      value={inputValue}
      onChange={setInputValue}
      leftIcon={mdiPlus}
      onRightIconClick={handleSend}
      leftIconColor={themeColors.white}
      rightIconColor={themeColors.white}
      placeholderColor={themeColors.white}
      sx={{
        border: `1px solid ${themeColors.white}`,
        backgroundColor: 'transparent',
        marginBottom: 3,
        '& .MuiInputBase-input': {
          color: themeColors.white,
        },
      }}
    />
  );
};

export default CopilotInput;
