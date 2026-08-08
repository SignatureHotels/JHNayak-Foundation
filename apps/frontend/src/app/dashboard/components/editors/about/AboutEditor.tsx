import { useEffect, useMemo, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import type {
  AboutHeroSectionContent,
  AboutMissionVisionSectionContent,
  AboutOriginStorySectionContent,
  AboutTrusteeMember,
  AboutTrusteesSectionContent,
} from '@jhnayak-workspace/shared-utility';
import { parseAboutSections } from '@jhnayak-workspace/shared-utility';
import { useUpdateAboutContent } from '../../../../../api-hooks/about';
import { useToast } from '../../../../../providers/ToastProvider';
import ImageUploadField from '../../image-upload-field';
import { useHomeEditorStyles } from '../home/HomeEditor.styles';

type AboutEditorProps = {
  pageTitle: string;
  initialSections?: Record<string, unknown>;
};

const snapshotSections = (
  hero: AboutHeroSectionContent,
  originStory: AboutOriginStorySectionContent,
  missionVision: AboutMissionVisionSectionContent,
  trustees: AboutTrusteesSectionContent
) =>
  JSON.stringify({
    hero,
    origin_story: originStory,
    mission_vision: missionVision,
    trustees,
  });

const AboutEditor = ({ initialSections, pageTitle }: AboutEditorProps) => {
  const styles = useHomeEditorStyles();
  const { showToast } = useToast();
  const updateMutation = useUpdateAboutContent();

  const parsed = parseAboutSections(initialSections as Record<string, unknown>);
  const [hero, setHero] = useState(() => parsed.hero);
  const [originStory, setOriginStory] = useState(() => parsed.origin_story);
  const [missionVision, setMissionVision] = useState(
    () => parsed.mission_vision
  );
  const [trustees, setTrustees] = useState(() => parsed.trustees);
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    snapshotSections(
      parsed.hero,
      parsed.origin_story,
      parsed.mission_vision,
      parsed.trustees
    )
  );

  useEffect(() => {
    const next = parseAboutSections(initialSections as Record<string, unknown>);
    setHero(next.hero);
    setOriginStory(next.origin_story);
    setMissionVision(next.mission_vision);
    setTrustees(next.trustees);
    setSavedSnapshot(
      snapshotSections(
        next.hero,
        next.origin_story,
        next.mission_vision,
        next.trustees
      )
    );
  }, [initialSections]);

  const isDirty = useMemo(
    () =>
      snapshotSections(hero, originStory, missionVision, trustees) !==
      savedSnapshot,
    [hero, originStory, missionVision, trustees, savedSnapshot]
  );

  const handleSave = () => {
    if (!isDirty || updateMutation.isPending) return;

    updateMutation.mutate(
      {
        title: pageTitle,
        sections: {
          hero,
          origin_story: originStory,
          mission_vision: missionVision,
          trustees,
        },
      },
      {
        onSuccess: () => {
          setSavedSnapshot(
            snapshotSections(hero, originStory, missionVision, trustees)
          );
          showToast('Saved — About page will show your updates', 'success');
        },
        onError: (err: unknown) => {
          const maybeAxios = err as {
            response?: { data?: { message?: string } };
          };
          showToast(
            maybeAxios.response?.data?.message ??
              'Failed to save About content',
            'error'
          );
        },
      }
    );
  };

  const updateParagraph = (index: number, value: string) => {
    setOriginStory((prev) => ({
      ...prev,
      paragraphs: prev.paragraphs.map((p, i) => (i === index ? value : p)),
    }));
  };

  const updateCard = (
    index: number,
    patch: Partial<AboutMissionVisionSectionContent['cards'][number]>
  ) => {
    setMissionVision((prev) => ({
      cards: prev.cards.map((card, i) =>
        i === index ? { ...card, ...patch } : card
      ),
    }));
  };

  const updateTrustee = (index: number, patch: Partial<AboutTrusteeMember>) => {
    setTrustees((prev) => ({
      ...prev,
      members: prev.members.map((member, i) =>
        i === index ? { ...member, ...patch } : member
      ),
    }));
  };

  const addTrustee = () => {
    const id = `trustee-${Date.now()}`;
    setTrustees((prev) => ({
      ...prev,
      members: [
        ...prev.members,
        {
          id,
          name: '',
          role: 'trustee',
          title: 'Board Trustee',
          bio: '',
          imageSrc: '/assets/profile-placeholder.png',
          imageAlt: 'Portrait of trustee',
        },
      ],
    }));
  };

  const removeTrustee = (index: number) => {
    setTrustees((prev) => ({
      ...prev,
      members: prev.members.filter((_, i) => i !== index),
    }));
  };

  return (
    <Box sx={styles.root}>
      <Box sx={styles.stickyBar}>
        <Box>
          <Typography component="h2" sx={styles.title}>
            Edit About
          </Typography>
          <Typography sx={styles.subtitle}>
            Update About page copy and images. Changes appear on the public site
            after you save.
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
          <Typography sx={styles.sectionTitle}>Hero</Typography>
          <Typography sx={styles.sectionHint}>
            Banner at the top of the About page.
          </Typography>
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Headline</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={hero.headline}
            onChange={(e) =>
              setHero((prev) => ({ ...prev, headline: e.target.value }))
            }
          />
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Tagline</Typography>
          <Box
            component="textarea"
            sx={styles.textarea}
            value={hero.tagline}
            onChange={(e) =>
              setHero((prev) => ({ ...prev, tagline: e.target.value }))
            }
          />
        </Box>
        <ImageUploadField
          label="Background image"
          value={hero.backgroundImage}
          onChange={(url) =>
            setHero((prev) => ({ ...prev, backgroundImage: url }))
          }
          helperText="Upload a wide photo or keep an existing /assets path."
        />
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Our Origin Story</Typography>
          <Typography sx={styles.sectionHint}>
            Two-column story block with supporting image.
          </Typography>
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Heading</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={originStory.heading}
            onChange={(e) =>
              setOriginStory((prev) => ({ ...prev, heading: e.target.value }))
            }
          />
        </Box>
        {originStory.paragraphs.map((paragraph, index) => (
          <Box key={index} sx={styles.field}>
            <Typography sx={styles.label}>Paragraph {index + 1}</Typography>
            <Box
              component="textarea"
              sx={{ ...styles.textarea, minHeight: 120 }}
              value={paragraph}
              onChange={(e) => updateParagraph(index, e.target.value)}
            />
          </Box>
        ))}
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Image alt text</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={originStory.imageAlt}
            onChange={(e) =>
              setOriginStory((prev) => ({ ...prev, imageAlt: e.target.value }))
            }
          />
        </Box>
        <ImageUploadField
          label="Story image"
          value={originStory.imageSrc}
          onChange={(url) =>
            setOriginStory((prev) => ({ ...prev, imageSrc: url }))
          }
        />
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Mission & Vision</Typography>
          <Typography sx={styles.sectionHint}>
            Two cards shown below the origin story.
          </Typography>
        </Box>
        {missionVision.cards.map((card, index) => (
          <Box key={card.id} sx={styles.ctaBlock}>
            <Typography sx={styles.ctaCaption}>{card.title}</Typography>
            <Box sx={styles.field}>
              <Typography sx={styles.label}>Title</Typography>
              <Box
                component="input"
                sx={styles.input}
                value={card.title}
                onChange={(e) => updateCard(index, { title: e.target.value })}
              />
            </Box>
            <Box sx={styles.field}>
              <Typography sx={styles.label}>Body</Typography>
              <Box
                component="textarea"
                sx={{ ...styles.textarea, minHeight: 120 }}
                value={card.body}
                onChange={(e) => updateCard(index, { body: e.target.value })}
              />
            </Box>
          </Box>
        ))}
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Founder & Trustees</Typography>
          <Typography sx={styles.sectionHint}>
            Leadership section shown below Mission & Vision.
          </Typography>
        </Box>

        <Box sx={styles.row}>
          <Box sx={styles.field}>
            <Typography sx={styles.label}>Eyebrow</Typography>
            <Box
              component="input"
              sx={styles.input}
              value={trustees.eyebrow}
              onChange={(e) =>
                setTrustees((prev) => ({ ...prev, eyebrow: e.target.value }))
              }
            />
          </Box>
          <Box sx={styles.field}>
            <Typography sx={styles.label}>Heading</Typography>
            <Box
              component="input"
              sx={styles.input}
              value={trustees.heading}
              onChange={(e) =>
                setTrustees((prev) => ({ ...prev, heading: e.target.value }))
              }
            />
          </Box>
        </Box>

        <Box sx={styles.field}>
          <Typography sx={styles.label}>Subheading</Typography>
          <Box
            component="textarea"
            sx={styles.textarea}
            value={trustees.subheading}
            onChange={(e) =>
              setTrustees((prev) => ({ ...prev, subheading: e.target.value }))
            }
          />
        </Box>

        {trustees.members.map((member, index) => (
          <Box key={member.id} sx={styles.ctaBlock}>
            <Typography sx={styles.ctaCaption}>
              {member.name || `Trustee ${index + 1}`}
            </Typography>

            <Box sx={styles.row}>
              <Box sx={styles.field}>
                <Typography sx={styles.label}>Name</Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  value={member.name}
                  onChange={(e) =>
                    updateTrustee(index, { name: e.target.value })
                  }
                />
              </Box>
              <Box sx={styles.field}>
                <Typography sx={styles.label}>Role</Typography>
                <Box
                  component="select"
                  sx={styles.input}
                  value={member.role}
                  onChange={(e) =>
                    updateTrustee(index, {
                      role: e.target.value as AboutTrusteeMember['role'],
                    })
                  }
                >
                  <option value="founder">Founder</option>
                  <option value="trustee">Trustee</option>
                </Box>
              </Box>
            </Box>

            <Box sx={styles.field}>
              <Typography sx={styles.label}>Title</Typography>
              <Box
                component="input"
                sx={styles.input}
                value={member.title}
                onChange={(e) =>
                  updateTrustee(index, { title: e.target.value })
                }
              />
            </Box>

            <Box sx={styles.field}>
              <Typography sx={styles.label}>Bio</Typography>
              <Box
                component="textarea"
                sx={{ ...styles.textarea, minHeight: 120 }}
                value={member.bio}
                onChange={(e) => updateTrustee(index, { bio: e.target.value })}
              />
            </Box>

            <Box sx={styles.field}>
              <Typography sx={styles.label}>Image alt text</Typography>
              <Box
                component="input"
                sx={styles.input}
                value={member.imageAlt}
                onChange={(e) =>
                  updateTrustee(index, { imageAlt: e.target.value })
                }
              />
            </Box>

            <ImageUploadField
              label="Profile image"
              value={member.imageSrc}
              onChange={(url) => updateTrustee(index, { imageSrc: url })}
              helperText="Square or portrait photo for this leadership profile."
            />

            <Button
              sx={styles.dangerButton}
              onClick={() => removeTrustee(index)}
              disabled={trustees.members.length <= 1}
            >
              Remove
            </Button>
          </Box>
        ))}

        <Button sx={styles.secondaryButton} onClick={addTrustee}>
          Add trustee
        </Button>
      </Box>
    </Box>
  );
};

export default AboutEditor;
