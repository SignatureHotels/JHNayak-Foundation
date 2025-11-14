import { Box, useTheme } from '@mui/material';
import {} from '@mui/system/style';
import { useCardLayoutStyles } from './CardLayout.styles';

export interface CardLayoutProps {
  children: React.ReactNode;
  variant?: 'black' | 'grey';
  width?: number;
  marginTop?: number;
  marginBottom?: number;
  height?: string | number;
}

const CardLayout: React.FC<CardLayoutProps> = ({
  children,
  variant = 'black',
  width,
  marginTop,
  marginBottom,
  height,
}) => {
  const styles = useCardLayoutStyles(variant, width, {
    marginTop,
    marginBottom,
  });
  const theme = useTheme();
  return (
    <Box
      sx={{
        ...styles.root,
        marginTop: marginTop ? theme.spacing(marginTop) : 0,
        marginBottom: marginBottom ? theme.spacing(marginBottom) : 0,
        height: height
          ? typeof height === 'number'
            ? theme.spacing(height)
            : height
          : 'auto',
      }}
    >
      {children}
    </Box>
  );
};

export default CardLayout;
