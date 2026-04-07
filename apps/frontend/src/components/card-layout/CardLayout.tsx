import React, { forwardRef } from 'react';
import { Box, useTheme, SxProps, Theme } from '@mui/material';
import { useCardLayoutStyles } from './CardLayout.styles';
import { FadeWrapper } from '../fade-wrapper';

export interface CardLayoutProps {
  children: React.ReactNode;
  variant?: 'black' | 'grey';
  width?: number;
  marginTop?: number;
  marginBottom?: number;
  height?: string | number;
  sx?: SxProps<Theme>;
  onClick?: () => void;
}

const CardLayout = forwardRef<HTMLDivElement, CardLayoutProps>(({
  children,
  variant = 'black',
  width,
  marginTop,
  marginBottom,
  height,
  sx,
  onClick,
}, ref) => {
  const styles = useCardLayoutStyles(variant, width, {
    marginTop,
    marginBottom,
  });
  const theme = useTheme();
  const sxStyles = {
    ...styles.root,
    ...(marginTop && { marginTop: theme.spacing(marginTop) }),
    ...(marginBottom && { marginBottom: theme.spacing(marginBottom) }),
    ...(height && {
      height: typeof height === 'number' ? theme.spacing(height) : height,
    }),
    ...sx,
  } as SxProps<Theme>;

  return (
    <Box ref={ref} onClick={onClick} sx={sxStyles}>
      <FadeWrapper height={height}>{children}</FadeWrapper>
    </Box>
  );
});

CardLayout.displayName = 'CardLayout';

export default CardLayout;
