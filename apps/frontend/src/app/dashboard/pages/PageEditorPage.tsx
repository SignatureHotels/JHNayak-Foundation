import { Box, CircularProgress, Typography } from '@mui/material';
import { Navigate, useParams } from 'react-router';
import { getCmsPage, isCmsPageSlug } from '@jhnayak-workspace/shared-utility';
import { useAboutContent } from '../../../api-hooks/about';
import { useGetInvolvedContent } from '../../../api-hooks/get-involved';
import { useHomeContent } from '../../../api-hooks/home';
import { useImpactContent } from '../../../api-hooks/impact';
import { useProgramsContent } from '../../../api-hooks/programs';
import { useStoriesContent } from '../../../api-hooks/stories';
import { ComingSoonEditor, getEditablePageEditor } from '../components/editors';
import { usePageEditorStyles } from './PageEditorPage.styles';

const PageEditorPage = () => {
  const styles = usePageEditorStyles();
  const { slug = '' } = useParams<{ slug: string }>();
  const validSlug = isCmsPageSlug(slug);
  const pageMeta = validSlug ? getCmsPage(slug) : undefined;
  const Editor = validSlug ? getEditablePageEditor(slug) : null;
  const shouldLoad = validSlug && Boolean(Editor);

  const homeQuery = useHomeContent({ enabled: shouldLoad && slug === 'home' });
  const aboutQuery = useAboutContent({
    enabled: shouldLoad && slug === 'about',
  });
  const programsQuery = useProgramsContent({
    enabled: shouldLoad && slug === 'programs',
  });
  const impactQuery = useImpactContent({
    enabled: shouldLoad && slug === 'impact',
  });
  const storiesQuery = useStoriesContent({
    enabled: shouldLoad && slug === 'stories',
  });
  const getInvolvedQuery = useGetInvolvedContent({
    enabled: shouldLoad && slug === 'get-involved',
  });

  const activeQuery =
    slug === 'about'
      ? aboutQuery
      : slug === 'programs'
      ? programsQuery
      : slug === 'impact'
      ? impactQuery
      : slug === 'stories'
      ? storiesQuery
      : slug === 'get-involved'
      ? getInvolvedQuery
      : homeQuery;
  const { data, isLoading, isError } = activeQuery;

  if (!validSlug || !pageMeta) {
    return <Navigate to="/dashboard/pages/home" replace />;
  }

  if (!Editor) {
    return <ComingSoonEditor page={pageMeta} />;
  }

  if (isLoading) {
    return (
      <Box sx={styles.loading}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (isError || !data) {
    return (
      <Box sx={styles.panel}>
        <Typography sx={styles.title}>Could not load page content</Typography>
        <Typography sx={styles.body}>
          Check that the backend is running and migrations have been applied.
        </Typography>
      </Box>
    );
  }

  return (
    <Editor
      pageTitle={data.title || pageMeta.title}
      initialSections={data.sections}
    />
  );
};

export default PageEditorPage;
