import { useEffect, useMemo, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import type {
  ImpactIntroSectionContent,
  ImpactQuoteSectionContent,
} from '@jhnayak-workspace/shared-utility';
import { parseImpactSections } from '@jhnayak-workspace/shared-utility';
import { useUpdateImpactContent } from '../../../../../api-hooks/impact';
import { useToast } from '../../../../../providers/ToastProvider';
import ImageUploadField from '../../image-upload-field';
import { useHomeEditorStyles } from '../home/HomeEditor.styles';

type ImpactEditorProps = {
  pageTitle: string;
  initialSections?: Record<string, unknown>;
};

const snapshotSections = (
  intro: ImpactIntroSectionContent,
  quote: ImpactQuoteSectionContent
) => JSON.stringify({ intro, quote });

const ImpactEditor = ({ initialSections, pageTitle }: ImpactEditorProps) => {
  const styles = useHomeEditorStyles();
  const { showToast } = useToast();
  const updateMutation = useUpdateImpactContent();

  const parsed = parseImpactSections(
    initialSections as Record<string, unknown>
  );
  const [intro, setIntro] = useState<ImpactIntroSectionContent>(
    () => parsed.intro
  );
  const [quote, setQuote] = useState<ImpactQuoteSectionContent>(
    () => parsed.quote
  );
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    snapshotSections(parsed.intro, parsed.quote)
  );

  useEffect(() => {
    const next = parseImpactSections(
      initialSections as Record<string, unknown>
    );
    setIntro(next.intro);
    setQuote(next.quote);
    setSavedSnapshot(snapshotSections(next.intro, next.quote));
  }, [initialSections]);

  const isDirty = useMemo(
    () => snapshotSections(intro, quote) !== savedSnapshot,
    [intro, quote, savedSnapshot]
  );

  const handleSave = () => {
    if (!isDirty || updateMutation.isPending) return;

    updateMutation.mutate(
      {
        title: pageTitle,
        sections: { intro, quote },
      },
      {
        onSuccess: () => {
          setSavedSnapshot(snapshotSections(intro, quote));
          showToast('Saved — impact page will show your updates', 'success');
        },
        onError: (err: unknown) => {
          const maybeAxios = err as {
            response?: { data?: { message?: string } };
          };
          showToast(
            maybeAxios.response?.data?.message ??
              'Failed to save impact content',
            'error'
          );
        },
      }
    );
  };

  return (
    <Box sx={styles.root}>
      <Box sx={styles.stickyBar}>
        <Box>
          <Typography component="h2" sx={styles.title}>
            Edit Impact
          </Typography>
          <Typography sx={styles.subtitle}>
            Update the opening Impact section copy and image shown on the public
            site.
          </Typography>
        </Box>
        <Button
          sx={{
            ...styles.saveButton,
            ...(isDirty ? styles.saveButtonActive : styles.saveButtonIdle),
          }}
          onClick={handleSave}
          disabled={!isDirty || updateMutation.isPending}
        >
          {updateMutation.isPending ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            'Save changes'
          )}
        </Button>
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Intro section</Typography>
          <Typography sx={styles.sectionHint}>
            Large two-column section at the top of the Impact page.
          </Typography>
        </Box>

        <Box sx={styles.field}>
          <Typography sx={styles.label}>Headline</Typography>
          <Box
            component="textarea"
            sx={styles.textarea}
            value={intro.headline}
            onChange={(e) =>
              setIntro((prev) => ({ ...prev, headline: e.target.value }))
            }
          />
        </Box>

        <Box sx={styles.field}>
          <Typography sx={styles.label}>Body</Typography>
          <Box
            component="textarea"
            sx={{ ...styles.textarea, minHeight: 150 }}
            value={intro.body}
            onChange={(e) =>
              setIntro((prev) => ({ ...prev, body: e.target.value }))
            }
          />
        </Box>

        <ImageUploadField
          label="Impact image"
          value={intro.imageSrc}
          onChange={(url) => setIntro((prev) => ({ ...prev, imageSrc: url }))}
          helperText="Upload a landscape image (JPEG/PNG/WebP, max 5MB) or keep an existing /assets path."
        />

        <Box sx={styles.field}>
          <Typography sx={styles.label}>Image alt text</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={intro.imageAlt}
            onChange={(e) =>
              setIntro((prev) => ({ ...prev, imageAlt: e.target.value }))
            }
          />
        </Box>
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Quote band</Typography>
          <Typography sx={styles.sectionHint}>
            Text shown inside the dark green colored band.
          </Typography>
        </Box>

        <Box sx={styles.field}>
          <Typography sx={styles.label}>Quote</Typography>
          <Box
            component="textarea"
            sx={{ ...styles.textarea, minHeight: 120 }}
            value={quote.quote}
            onChange={(e) =>
              setQuote((prev) => ({ ...prev, quote: e.target.value }))
            }
          />
        </Box>

        <Box sx={styles.field}>
          <Typography sx={styles.label}>Attribution</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={quote.attribution}
            onChange={(e) =>
              setQuote((prev) => ({
                ...prev,
                attribution: e.target.value,
              }))
            }
          />
        </Box>
      </Box>
    </Box>
  );
};

export default ImpactEditor;
