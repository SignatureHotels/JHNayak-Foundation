import { Box } from '@mui/material';
import React, { ReactNode } from 'react';
import { useCommonContainerStyles } from './CommonContainer.styles';

interface CommonContainerProps {
  children: ReactNode;
  paddingTop?: number;
  paddingBottom?: number;
  hFull?: boolean;
  overflowVisible?: boolean;
}

const CommonContainer: React.FC<CommonContainerProps> = ({
  children,
  paddingTop = 0,
  paddingBottom = 0,
  hFull = false,
  overflowVisible = false,
}) => {
  const styles = useCommonContainerStyles();
  return (
    <Box
      component={'div'}
      sx={styles.root(paddingTop, paddingBottom, hFull, overflowVisible)}
    >
      {children}
    </Box>
  );
};

export default CommonContainer;
