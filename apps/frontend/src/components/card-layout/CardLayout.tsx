import { Box, useTheme } from '@mui/material';
import {} from '@mui/system/style';
import { useCardLayoutStyles } from './CardLayout.styles';

export interface CardLayoutProps {
  children: React.ReactNode;
  variant?: 'black' | 'grey';
  width?: number;
  marginTop?: number;
  marginBottom?: number;
}

const CardLayout: React.FC<CardLayoutProps> = ({
  children,
  variant = 'black',
  width,
  marginTop,
  marginBottom,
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
      }}
    >
      {children}
    </Box>
  );
};

export default CardLayout;
