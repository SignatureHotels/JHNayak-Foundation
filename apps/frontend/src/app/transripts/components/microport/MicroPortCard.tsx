import { Box, Typography, useTheme } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { QuarterlyReport } from '../../utils/types';
import { ComponentColors } from '../../utils/constants';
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
      ...commonStyles.backgroundColor(ComponentColors.BG_GREY2),
      ...commonStyles.padding(2),
      borderRadius: theme.spacing(1),
      cursor: 'pointer',
      border: isSelected
        ? `1px solid ${ComponentColors.SELECTED_BORDER}`
        : `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      '&:hover': {
        border: `1px solid ${ComponentColors.BORDER_HOVER}`,
      },
    }),
    reportContent: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    quarterIcon: (color: string) => ({
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      backgroundColor: color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }),
    quarterText: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '12px',
      fontWeight: 600,
      lineHeight: 1,
    },
    reportText: {
      ...commonStyles.flexColumnGap(0.5),
      flex: 1,
    },
    reportTitle: (isSelected: boolean) => ({
      color: isSelected
        ? ComponentColors.SELECTED_TEXT
        : ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 500,
      lineHeight: 1.5,
    }),
    reportDate: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '12px',
      fontWeight: 400,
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

