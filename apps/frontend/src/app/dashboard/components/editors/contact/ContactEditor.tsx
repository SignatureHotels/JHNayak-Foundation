import { useEffect, useMemo, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import {
  parseContactSections,
  type ContactPageSections,
} from '@jhnayak-workspace/shared-utility';
import { useUpdateContactContent } from '../../../../../api-hooks/contact';
import { useToast } from '../../../../../providers/ToastProvider';
import ImageUploadField from '../../image-upload-field';
import { useHomeEditorStyles } from '../home/HomeEditor.styles';

type ContactEditorProps = {
  pageTitle: string;
  initialSections?: Record<string, unknown>;
};

const snapshot = (sections: ContactPageSections) => JSON.stringify(sections);

const ContactEditor = ({ pageTitle, initialSections }: ContactEditorProps) => {
  const styles = useHomeEditorStyles();
  const { showToast } = useToast();
  const updateMutation = useUpdateContactContent();
  const [sections, setSections] = useState(() =>
    parseContactSections(initialSections)
  );
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    snapshot(parseContactSections(initialSections))
  );

  useEffect(() => {
    const next = parseContactSections(initialSections);
    setSections(next);
    setSavedSnapshot(snapshot(next));
  }, [initialSections]);

  const isDirty = useMemo(
    () => snapshot(sections) !== savedSnapshot,
    [savedSnapshot, sections]
  );

  const updateHero = (key: 'heading' | 'intro', value: string) => {
    setSections((previous) => ({
      ...previous,
      hero: { ...previous.hero, [key]: value },
    }));
  };

  const updateDetails = (
    key: Exclude<keyof ContactPageSections['details'], 'addressLines'>,
    value: string
  ) => {
    setSections((previous) => ({
      ...previous,
      details: { ...previous.details, [key]: value },
    }));
  };

  const save = () => {
    if (!isDirty || updateMutation.isPending) return;
    updateMutation.mutate(
      { title: pageTitle, sections },
      {
        onSuccess: () => {
          setSavedSnapshot(snapshot(sections));
          showToast('Saved — Contact page will show your updates', 'success');
        },
        onError: (error: unknown) => {
          const message = (error as { response?: { data?: { message?: string } } })
            .response?.data?.message;
          showToast(message ?? 'Failed to save Contact content', 'error');
        },
      }
    );
  };

  return (
    <Box sx={styles.root}>
      <Box sx={styles.stickyBar}>
        <Box>
          <Typography component="h2" sx={styles.title}>Edit Contact</Typography>
          <Typography sx={styles.subtitle}>
            Manage public contact details, links, and the map image.
          </Typography>
        </Box>
        <Button
          sx={{
            ...styles.saveButton,
            ...(isDirty ? styles.saveButtonActive : styles.saveButtonIdle),
          }}
          onClick={save}
          disabled={!isDirty || updateMutation.isPending}
        >
          {updateMutation.isPending ? <CircularProgress size={20} color="inherit" /> : 'Save changes'}
        </Button>
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Hero</Typography>
          <Typography sx={styles.sectionHint}>Page heading and introduction.</Typography>
        </Box>
        <Field label="Heading" value={sections.hero.heading} onChange={(value) => updateHero('heading', value)} />
        <Field label="Introduction" multiline value={sections.hero.intro} onChange={(value) => updateHero('intro', value)} />
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Contact details</Typography>
          <Typography sx={styles.sectionHint}>Address, telephone number, and email address shown to visitors.</Typography>
        </Box>
        <Field label="Section heading" value={sections.details.heading} onChange={(value) => updateDetails('heading', value)} />
        <Field label="Section introduction" multiline value={sections.details.intro} onChange={(value) => updateDetails('intro', value)} />
        <Field
          label="Office address (one line per row)"
          multiline
          value={sections.details.addressLines.join('\n')}
          onChange={(value) => setSections((previous) => ({
            ...previous,
            details: {
              ...previous.details,
              addressLines: value.split('\n').map((line) => line.trim()).filter(Boolean),
            },
          }))}
        />
        <Field label="Phone" value={sections.details.phone} onChange={(value) => updateDetails('phone', value)} />
        <Field label="Email" value={sections.details.email} onChange={(value) => updateDetails('email', value)} />
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Links and map</Typography>
          <Typography sx={styles.sectionHint}>Leave a link blank to hide its action on the public page.</Typography>
        </Box>
        <Field label="WhatsApp URL" value={sections.details.whatsappUrl} onChange={(value) => updateDetails('whatsappUrl', value)} />
        <Field label="Website URL" value={sections.details.websiteUrl} onChange={(value) => updateDetails('websiteUrl', value)} />
        <Field label="Share URL" value={sections.details.shareUrl} onChange={(value) => updateDetails('shareUrl', value)} />
        <Field label="Directions URL" value={sections.details.directionsUrl} onChange={(value) => updateDetails('directionsUrl', value)} />
        <ImageUploadField label="Map image" value={sections.details.mapImageSrc} onChange={(value) => updateDetails('mapImageSrc', value)} />
        <Field label="Map image alt text" value={sections.details.mapImageAlt} onChange={(value) => updateDetails('mapImageAlt', value)} />
      </Box>
    </Box>
  );
};

const Field = ({ label, value, onChange, multiline = false }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) => {
  const styles = useHomeEditorStyles();
  return (
    <Box sx={styles.field}>
      <Typography sx={styles.label}>{label}</Typography>
      <Box component={multiline ? 'textarea' : 'input'} sx={multiline ? styles.textarea : styles.input} value={value} onChange={(event) => onChange(event.target.value)} />
    </Box>
  );
};

export default ContactEditor;
