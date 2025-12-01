import React, { forwardRef, useMemo } from 'react';
import { AgGridReact, AgGridReactProps } from 'ag-grid-react';
import {
  ModuleRegistry,
  AllCommunityModule,
  themeMaterial,
  colorSchemeDark,
} from 'ag-grid-community';
import { useTheme, alpha } from '@mui/material';
import { themeColors } from '../../theme/palette';
import { Box, SxProps, Theme } from '@mui/material';
import { useCommonGridStyles } from './CommonGrid.styles';

// Register AG Grid modules
ModuleRegistry.registerModules([AllCommunityModule]);

export interface CommonGridProps<TData = unknown>
  extends Omit<AgGridReactProps<TData>, 'theme'> {
  /**
   * Custom theme parameters to override defaults
   */
  themeParams?: {
    textColor?: string;
    headerTextColor?: string;
    backgroundColor?: string;
    borderWidth?: number;
    headerFontSize?: number;
    fontSize?: number;
    fontFamily?: string;
    headerRowBorder?: { width: number; color: string };
    headerColumnBorder?: { width: number; color: string };
    rowHoverColor?: string;
    rowBorder?: { width: number };
    cellHorizontalPadding?: number;
  };
  /**
   * Custom container styles
   */
  containerSx?: SxProps<Theme>;
  /**
   * Custom AG Grid container style
   */
  gridContainerStyle?: React.CSSProperties;
  /**
   * Custom CSS styles to inject
   */
  customStyles?: string;
  /**
   * Grid height (default: 500px)
   */
  height?: number | string;
}

function CommonGridInner<TData = unknown>(
  {
    themeParams,
    containerSx,
    gridContainerStyle,
    customStyles,
    height = 500,
    rowHeight = 56,
    headerHeight = 48,
    ...gridProps
  }: CommonGridProps<TData>,
  ref: React.Ref<AgGridReact<TData>>
) {
  const theme = useTheme();
  const styles = useCommonGridStyles();

  // Calculate default font sizes
  const headerFontSize =
    themeParams?.headerFontSize ??
    (typeof theme.typography.body2.fontSize === 'string'
      ? parseInt(theme.typography.body2.fontSize, 10)
      : 14);
  const bodyFontSize =
    themeParams?.fontSize ??
    (typeof theme.typography.body1.fontSize === 'string'
      ? parseInt(theme.typography.body1.fontSize, 10)
      : 16);

  // Create AG Grid theme with custom parameters
  const myTheme = useMemo(
    () =>
      themeMaterial.withPart(colorSchemeDark).withParams({
        textColor: themeParams?.textColor ?? themeColors.white,
        headerTextColor: themeParams?.headerTextColor ?? themeColors.white,
        backgroundColor: themeParams?.backgroundColor ?? themeColors.grey1,
        borderWidth: themeParams?.borderWidth ?? 0,
        headerFontSize: headerFontSize,
        fontSize: bodyFontSize,
        fontFamily:
          themeParams?.fontFamily ??
          theme.typography.fontFamily ??
          'Golos Text, sans-serif',
        headerRowBorder: themeParams?.headerRowBorder ?? {
          width: 1,
          color: alpha(themeColors.white, 0.1),
        },
        headerColumnBorder: themeParams?.headerColumnBorder ?? {
          width: 1,
          color: alpha(themeColors.white, 0.1),
        },
        rowHoverColor: themeParams?.rowHoverColor ?? themeColors.grey2,
        rowBorder: themeParams?.rowBorder ?? { width: 0 },
        cellHorizontalPadding: themeParams?.cellHorizontalPadding ?? 0,
      }),
    [themeParams, headerFontSize, bodyFontSize, theme]
  );

  // Calculate grid container style
  const finalGridContainerStyle = useMemo(() => {
    if (gridContainerStyle) {
      return gridContainerStyle;
    }
    const heightValue = typeof height === 'number' ? `${height}px` : height;
    return {
      height: heightValue,
      width: '100%',
    };
  }, [gridContainerStyle, height]);

  const containerStyles: SxProps<Theme> = containerSx
    ? ([styles.gridContainer, containerSx] as SxProps<Theme>)
    : styles.gridContainer;

  return (
    <Box sx={containerStyles}>
      {customStyles && <style>{customStyles}</style>}
      <AgGridReact<TData>
        ref={ref}
        {...gridProps}
        rowHeight={rowHeight}
        headerHeight={headerHeight}
        containerStyle={finalGridContainerStyle}
        theme={myTheme}
      />
    </Box>
  );
}

const CommonGrid = forwardRef(CommonGridInner) as <TData = unknown>(
  props: CommonGridProps<TData> & { ref?: React.Ref<AgGridReact<TData>> }
) => React.ReactElement;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(CommonGrid as any).displayName = 'CommonGrid';

export default CommonGrid;
