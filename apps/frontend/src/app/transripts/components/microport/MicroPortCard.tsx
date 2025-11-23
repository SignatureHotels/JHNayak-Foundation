import { Box, Typography, useTheme } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { QuarterlyReport } from '../../utils/types';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface MicroPortCardProps {
  report: QuarterlyReport;
  isSelected: boolean;
  onReportSelect: (report: QuarterlyReport) => void;
  quarterColor: string;
}

const useMicroPortCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    reportCard: (isSelected: boolean) => ({
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BG_GREY2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1),
      cursor: 'pointer',
      border: isSelected
        ? `1px solid ${COMPONENT_COLORS.SELECTED_BORDER}`
        : `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      '&:hover': {
        border: `1px solid ${COMPONENT_COLORS.BORDER_HOVER}`,
      },
    }),
    reportContent: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    quarterIcon: (color: string) => ({
      width: theme.spacing(5),
      height: theme.spacing(5),
      borderRadius: '50%',
      backgroundColor: color,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexShrink: 0,
    }),
    quarterText: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight,
      lineHeight: 1,
    },
    reportText: {
      ...commonStyles.flexColumnGap(0.5),
      flex: 1,
    },
    reportTitle: (isSelected: boolean) => ({
      color: isSelected
        ? COMPONENT_COLORS.SELECTED_TEXT
        : COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight,
      lineHeight: 1.5,
    }),
    reportDate: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
      lineHeight: 1.5,
    },
  };
};

const MicroPortCard = ({
  report,
  isSelected,
  onReportSelect,
  quarterColor,
}: MicroPortCardProps) => {
  const styles = useMicroPortCardStyles();

  const handleClick = () => {
    onReportSelect(report);
  };

  return (
    <CardLayout
      variant="black"
      onClick={handleClick}
      sx={styles.reportCard(isSelected)}
    >
      <Box sx={styles.reportContent}>
        <Box sx={styles.quarterIcon(quarterColor)}>
          <Typography sx={styles.quarterText}>{report.quarter}</Typography>
        </Box>
        <Box sx={styles.reportText}>
          <Typography sx={styles.reportTitle(isSelected)}>
            {report.title}
          </Typography>
          <Typography sx={styles.reportDate}>{report.date}</Typography>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default MicroPortCard;

