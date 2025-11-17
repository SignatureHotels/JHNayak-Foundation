import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';

export const useActiveChartBoxStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '339px',
      height: '401px',
      backgroundColor: ComponentColors.BG_BLACK,
      minHeight: 0,
    },
    header: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: theme.spacing(1.5, 2),
      borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    headerLeft: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    headerTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    headerRight: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    commentsCount: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '12px',
      fontWeight: 400,
    },
    separator: {
      width: '1px',
      height: '12px',
      backgroundColor: ComponentColors.BORDER_DEFAULT,
    },
    contentContainer: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      // Hide scrollbar
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
    },
    postContainer: {
      display: 'flex',
      flexDirection: 'column',
      padding: theme.spacing(1.5, 2),
      gap: theme.spacing(1),
    },
    userInfo: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
      width: '100%',
    },
    avatar: {
      width: '32px',
      height: '32px',
      backgroundColor: ComponentColors.BG_GREY1,
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 500,
      flexShrink: 0,
    },
    userDetails: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      minWidth: 0,
    },
    username: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '13px',
      fontWeight: 600,
      lineHeight: 1.4,
    },
    timestamp: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '12px',
      fontWeight: 400,
      lineHeight: 1.4,
      marginLeft: 'auto',
    },
    postContent: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(0.5),
      paddingLeft: theme.spacing(5), // Align with username (avatar 32px + gap 8px = 40px, then small gap)
      marginTop: theme.spacing(0.5),
    },
    headline: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '13px',
      fontWeight: 400,
      lineHeight: 1.4,
    },
    source: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '11px',
      fontWeight: 400,
      lineHeight: 1.4,
      marginTop: theme.spacing(0.25),
    },
    engagementContainer: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1.5),
      paddingLeft: theme.spacing(5), // Align with headline
      marginTop: theme.spacing(0.5),
    },
    voteContainer: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(0.25),
    },
    upvoteCount: {
      color: themeColors.green,
      fontSize: '12px',
      fontWeight: 400,
    },
    downvoteCount: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '12px',
      fontWeight: 400,
    },
    separatorLine: {
      width: 'calc(100% - 32px)',
      height: '1px',
      backgroundColor: ComponentColors.BORDER_DEFAULT,
      marginLeft: theme.spacing(5),
      marginRight: theme.spacing(2),
    },
  };
};

