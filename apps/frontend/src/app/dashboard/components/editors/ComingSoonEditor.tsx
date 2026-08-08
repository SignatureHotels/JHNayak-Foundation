import { Box, Typography } from '@mui/material';
import type { CmsPageDefinition } from '@jhnayak-workspace/shared-utility';
import { fontFamilies } from '@jhnayak-workspace/frontend/assets/styles/commonStyles';
import { themeColors } from '@jhnayak-workspace/frontend/theme/palette';

type ComingSoonEditorProps = {
  page: CmsPageDefinition;
};

const ComingSoonEditor = ({ page }: ComingSoonEditorProps) => (
  <Box sx={{ maxWidth: 640 }}>
    <Typography
      sx={{
        fontFamily: fontFamilies.headline,
        fontWeight: 600,
        fontSize: '1.5rem',
        color: themeColors.primary,
        mb: 1,
      }}
    >
      {page.title}
    </Typography>
    <Typography
      sx={{
        fontFamily: fontFamilies.body,
        fontSize: '0.9375rem',
        color: themeColors.neutralMid,
        lineHeight: 1.6,
      }}
    >
      Coming soon — this page will be editable in a later phase. For now, manage
      Home content from the sidebar.
    </Typography>
  </Box>
);

export default ComingSoonEditor;
