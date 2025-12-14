import { Box, Fade } from '@mui/material';
import React from 'react';

type FadeWrapperProps = {
  isVisible?: boolean;
  children: React.ReactNode;
  timeout?: number;
  height?: number | string;
};

const FadeWrapper: React.FC<FadeWrapperProps> = ({
  isVisible = true,
  children,
  timeout = 750,
  height,
}) => {
  return (
    <Fade
      in={isVisible}
      unmountOnExit
      mountOnEnter
      timeout={timeout}
      style={{ width: '100%', height }}
    >
      <Box width="100%">{isVisible ? children : null}</Box>
    </Fade>
  );
};

export default FadeWrapper;
