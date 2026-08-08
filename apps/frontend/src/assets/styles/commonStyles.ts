import { useTheme } from '@mui/material';

/** Brand typography from the JH Nayak Foundation design system */
export const fontFamilies = {
  headline: '"EB Garamond", Georgia, serif',
  body: '"Hanken Grotesk", "Helvetica Neue", Arial, sans-serif',
  label: '"Hanken Grotesk", "Helvetica Neue", Arial, sans-serif',
};

export const useCommonStyles = () => {
  const theme = useTheme();
  return {
    fontHeadline: {
      fontFamily: fontFamilies.headline,
    },
    fontBody: {
      fontFamily: fontFamilies.body,
    },
    fontLabel: {
      fontFamily: fontFamilies.label,
    },
    flexRowGap: (gap: number) => ({
      display: 'flex',
      gap: theme.spacing(gap),
    }),
    flexColumnGap: (gap: number) => ({
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(gap),
    }),
    flexJustifyBetween: {
      justifyContent: 'space-between',
    },
    flexJustifyCenter: {
      justifyContent: 'center',
    },
    flexAlignCenter: {
      alignItems: 'center',
    },
    flexAlignEnd: {
      alignItems: 'flex-end',
    },
    flexAlignStart: {
      alignItems: 'flex-start',
    },
    mb: (marginBottom: number) => ({
      marginBottom: theme.spacing(marginBottom),
    }),
    mt: (marginTop: number) => ({
      marginTop: theme.spacing(marginTop),
    }),
    mx: (marginX: number) => ({
      marginLeft: theme.spacing(marginX),
      marginRight: theme.spacing(marginX),
    }),
    my: (marginY: number) => ({
      marginTop: theme.spacing(marginY),
      marginBottom: theme.spacing(marginY),
    }),
    ml: (marginLeft: number) => ({
      marginLeft: theme.spacing(marginLeft),
    }),
    mr: (marginRight: number) => ({
      marginRight: theme.spacing(marginRight),
    }),

    padding: (padding: number) => ({
      padding: theme.spacing(padding),
    }),
    paddingX: (paddingX: number) => ({
      paddingLeft: theme.spacing(paddingX),
      paddingRight: theme.spacing(paddingX),
    }),
    paddingY: (paddingY: number) => ({
      paddingTop: theme.spacing(paddingY),
      paddingBottom: theme.spacing(paddingY),
    }),
    paddingTop: (paddingTop: number) => ({
      paddingTop: theme.spacing(paddingTop),
    }),
    paddingBottom: (paddingBottom: number) => ({
      paddingBottom: theme.spacing(paddingBottom),
    }),
    paddingLeft: (paddingLeft: number) => ({
      paddingLeft: theme.spacing(paddingLeft),
    }),
    paddingRight: (paddingRight: number) => ({
      paddingRight: theme.spacing(paddingRight),
    }),
    backgroundColor: (color: string) => ({
      backgroundColor: color,
    }),
    borderRadius: (radius?: number) => ({
      borderRadius: radius !== undefined ? theme.spacing(radius) : theme.shape.borderRadius,
    }),
  };
};
