import { Components, CssVarsTheme, Theme, alpha } from '@mui/material';
import { themeColors } from '../palette';

declare module '@mui/material/Chip' {
  interface ChipPropsColorOverrides {
    greyChip: true;
    gainChip: true;
    neutralChip: true;
    lossChip: true;
    flagChip: true;
  }
}

export const muiChip: Components<
  Omit<Theme, 'palette' | 'components'> & CssVarsTheme
>['MuiChip'] = {
  variants: [
    {
      props: {
        color: 'gainChip',
        variant: 'outlined',
      },
      style: {
        backgroundColor: alpha(themeColors.gainFill, 0.2),
        borderColor: alpha(themeColors.gainColor, 0.3),
        borderWidth: '1px',
      },
    },
    {
      props: {
        color: 'neutralChip',
        variant: 'outlined',
      },
      style: {
        backgroundColor: alpha(themeColors.neutralFill, 0.2),
        borderColor: alpha(themeColors.neutralFill, 0.3),
        borderWidth: '1px',
      },
    },
    {
      props: {
        color: 'lossChip',
        variant: 'outlined',
      },
      style: {
        backgroundColor: alpha(themeColors.lossFill, 0.2),
        borderColor: alpha(themeColors.lossFill, 0.3),
        borderWidth: '1px',
      },
    },
    {
      props: {
        color: 'flagChip',
        variant: 'outlined',
      },
      style: {
        backgroundColor: alpha(themeColors.flagFill, 0.2),
        borderColor: alpha(themeColors.flagFill, 0.3),
        borderWidth: '1px',
      },
    },
  ],
};
