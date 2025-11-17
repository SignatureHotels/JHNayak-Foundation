import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';

export const useSectionHeaderStyles = () => {
  const theme = useTheme();

  return {
    leftSection: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
      cursor: 'pointer',
      flexShrink: 0,
      '&:hover': {
        opacity: 0.8,
      },
    },
    backIcon: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      '& svg': {
        color: ComponentColors.TEXT_WHITE,
      },
    },
    title: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '20px',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    rightSection: {
      display: 'flex',
      alignItems: 'center',
      minWidth: '300px',
      maxWidth: '400px',
      flexShrink: 0,
      justifyContent: 'flex-end',
    },
  };
};

