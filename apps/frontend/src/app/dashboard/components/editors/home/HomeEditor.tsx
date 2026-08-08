import { useEffect, useMemo, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import type {
  CountingsSectionContent,
  HeroCtaVariant,
  HeroSectionContent,
  HeroSlide,
  OurStorySectionContent,
} from '@jhnayak-workspace/shared-utility';
import {
  HERO_SECTION_DEFAULT,
  parseHomeSections,
} from '@jhnayak-workspace/shared-utility';
import { useUpdateHomeContent } from '../../../../../api-hooks/home';
import { useToast } from '../../../../../providers/ToastProvider';
import ImageUploadField from '../../image-upload-field';
import { useHomeEditorStyles } from './HomeEditor.styles';

type HomeEditorProps = {
  pageTitle: string;
  initialSections?: Record<string, unknown>;
};

const snapshotSections = (
  hero: HeroSectionContent,
  countings: CountingsSectionContent,
  ourStory: OurStorySectionContent
) => JSON.stringify({ hero, countings, our_story: ourStory });

const normalizeHeroForSave = (hero: HeroSectionContent): HeroSectionContent => {
  const firstSlide = hero.slides[0] ?? HERO_SECTION_DEFAULT.slides[0];
  return {
    ...hero,
    headline: firstSlide.headline,
    backgroundImage: firstSlide.mediaSrc,
    ctas: firstSlide.ctas,
  };
};

const createHeroSlide = (): HeroSlide => ({
  id: `home-hero-${Date.now()}`,
  headline: 'New homepage hero message',
  mediaType: 'image',
  mediaSrc: '/assets/hero-home.jpg',
  mediaAlt: 'JH Nayak Foundation community work',
  durationMs: 6500,
  ctas: HERO_SECTION_DEFAULT.ctas.map((cta) => ({ ...cta })),
});

const HomeEditor = ({ initialSections, pageTitle }: HomeEditorProps) => {
  const styles = useHomeEditorStyles();
  const { showToast } = useToast();
  const updateMutation = useUpdateHomeContent();

  const parsed = parseHomeSections(initialSections as Record<string, unknown>);
  const [hero, setHero] = useState<HeroSectionContent>(() => parsed.hero);
  const [countings, setCountings] = useState<CountingsSectionContent>(
    () => parsed.countings
  );
  const [ourStory, setOurStory] = useState<OurStorySectionContent>(
    () => parsed.our_story
  );
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    snapshotSections(parsed.hero, parsed.countings, parsed.our_story)
  );

  useEffect(() => {
    const next = parseHomeSections(initialSections as Record<string, unknown>);
    setHero(next.hero);
    setCountings(next.countings);
    setOurStory(next.our_story);
    setSavedSnapshot(
      snapshotSections(next.hero, next.countings, next.our_story)
    );
  }, [initialSections]);

  const isDirty = useMemo(
    () => snapshotSections(hero, countings, ourStory) !== savedSnapshot,
    [hero, countings, ourStory, savedSnapshot]
  );

  const handleSave = () => {
    if (!isDirty || updateMutation.isPending) return;

    const nextHero = normalizeHeroForSave(hero);

    updateMutation.mutate(
      {
        title: pageTitle,
        sections: {
          hero: nextHero,
          countings,
          our_story: ourStory,
        },
      },
      {
        onSuccess: () => {
          setHero(nextHero);
          setSavedSnapshot(snapshotSections(nextHero, countings, ourStory));
          showToast('Saved — homepage will show your updates', 'success');
        },
        onError: (err: unknown) => {
          const maybeAxios = err as {
            response?: { data?: { message?: string } };
          };
          showToast(
            maybeAxios.response?.data?.message ?? 'Failed to save home content',
            'error'
          );
        },
      }
    );
  };

  const updateSlide = (slideId: string, patch: Partial<HeroSlide>) => {
    setHero((prev) => ({
      ...prev,
      slides: prev.slides.map((slide) =>
        slide.id === slideId ? { ...slide, ...patch } : slide
      ),
    }));
  };

  const updateSlideCta = (
    slideId: string,
    index: number,
    patch: Partial<HeroSlide['ctas'][number]>
  ) => {
    setHero((prev) => ({
      ...prev,
      slides: prev.slides.map((slide) =>
        slide.id === slideId
          ? {
              ...slide,
              ctas: slide.ctas.map((cta, i) =>
                i === index ? { ...cta, ...patch } : cta
              ),
            }
          : slide
      ),
    }));
  };

  const addSlide = () => {
    setHero((prev) => ({
      ...prev,
      slides: [createHeroSlide(), ...prev.slides],
    }));
  };

  const removeSlide = (slideId: string) => {
    setHero((prev) => ({
      ...prev,
      slides: prev.slides.filter((slide) => slide.id !== slideId),
    }));
  };

  const updateCounting = (
    index: number,
    patch: Partial<CountingsSectionContent['items'][number]>
  ) => {
    setCountings((prev) => ({
      items: prev.items.map((item, i) =>
        i === index ? { ...item, ...patch } : item
      ),
    }));
  };

  const addCounting = () => {
    const id = `stat-${Date.now()}`;
    setCountings((prev) => ({
      items: [...prev.items, { id, value: '', label: '' }],
    }));
  };

  const removeCounting = (index: number) => {
    setCountings((prev) => ({
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  return (
    <Box sx={styles.root}>
      <Box sx={styles.stickyBar}>
        <Box>
          <Typography component="h2" sx={styles.title}>
            Edit Home
          </Typography>
          <Typography sx={styles.subtitle}>
            Update homepage copy and images. Upload files are stored on the
            server and shown on the public site after you save.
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
          <Box>
            <Typography sx={styles.sectionTitle}>Hero slides</Typography>
            <Typography sx={styles.sectionHint}>
              Add images or muted autoplay videos for the homepage banner. The
              first slide appears first.
            </Typography>
          </Box>
          <Button sx={styles.secondaryButton} onClick={addSlide}>
            Add slide
          </Button>
        </Box>

        <Box sx={styles.slideList}>
          {hero.slides.map((slide, slideIndex) => (
            <Box key={slide.id} sx={styles.slideCard}>
              <Box sx={styles.slideHeader}>
                <Box>
                  <Typography sx={styles.slideTitle}>
                    Slide {slideIndex + 1}
                  </Typography>
                  <Typography sx={styles.slideMeta}>
                    {slide.mediaType === 'video'
                      ? 'Autoplay video background'
                      : 'Image background'}
                  </Typography>
                </Box>
                <Button
                  sx={styles.dangerButton}
                  onClick={() => removeSlide(slide.id)}
                  disabled={hero.slides.length <= 1}
                >
                  Delete
                </Button>
              </Box>

              <Box sx={styles.field}>
                <Typography sx={styles.label}>Headline</Typography>
                <Box
                  component="textarea"
                  sx={styles.textarea}
                  value={slide.headline}
                  onChange={(e) =>
                    updateSlide(slide.id, { headline: e.target.value })
                  }
                />
              </Box>

              <Box sx={styles.row}>
                <Box sx={styles.field}>
                  <Typography sx={styles.label}>Media type</Typography>
                  <Box
                    component="select"
                    sx={styles.input}
                    value={slide.mediaType}
                    onChange={(e) =>
                      updateSlide(slide.id, {
                        mediaType: e.target.value as HeroSlide['mediaType'],
                      })
                    }
                  >
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                  </Box>
                </Box>
                <Box sx={styles.field}>
                  <Typography sx={styles.label}>Slide duration</Typography>
                  <Box
                    component="input"
                    type="number"
                    min={3000}
                    step={500}
                    sx={styles.input}
                    value={slide.durationMs}
                    onChange={(e) =>
                      updateSlide(slide.id, {
                        durationMs: Number(e.target.value) || 6500,
                      })
                    }
                  />
                </Box>
              </Box>

              <ImageUploadField
                label={
                  slide.mediaType === 'video' ? 'Hero video' : 'Hero image'
                }
                value={slide.mediaSrc}
                onChange={(url) => updateSlide(slide.id, { mediaSrc: url })}
                helperText={
                  slide.mediaType === 'video'
                    ? 'Upload MP4/WebM/OGG up to 50MB. Videos autoplay muted on the homepage.'
                    : 'Upload a wide hero photo or keep an existing /assets path.'
                }
                mediaKind={slide.mediaType}
                accept={
                  slide.mediaType === 'video'
                    ? 'video/mp4,video/webm,video/ogg'
                    : undefined
                }
                placeholder={
                  slide.mediaType === 'video'
                    ? '/uploads/home-hero.mp4 or https://...'
                    : undefined
                }
              />

              <Box sx={styles.field}>
                <Typography sx={styles.label}>Media alt text</Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  value={slide.mediaAlt}
                  onChange={(e) =>
                    updateSlide(slide.id, { mediaAlt: e.target.value })
                  }
                />
              </Box>

              {slide.mediaType === 'video' ? (
                <ImageUploadField
                  label="Video poster image"
                  value={slide.posterSrc ?? ''}
                  onChange={(url) => updateSlide(slide.id, { posterSrc: url })}
                  helperText="Optional fallback image shown while the video loads."
                  placeholder="/assets/hero-home.jpg or /uploads/..."
                />
              ) : null}

              <Box sx={styles.ctaGrid}>
                {slide.ctas.map((cta, ctaIndex) => (
                  <Box key={cta.id} sx={styles.ctaBlock}>
                    <Typography sx={styles.ctaCaption}>
                      Button {ctaIndex + 1}
                    </Typography>
                    <Box sx={styles.field}>
                      <Typography sx={styles.label}>Label</Typography>
                      <Box
                        component="input"
                        sx={styles.input}
                        value={cta.label}
                        onChange={(e) =>
                          updateSlideCta(slide.id, ctaIndex, {
                            label: e.target.value,
                          })
                        }
                      />
                    </Box>
                    <Box sx={styles.field}>
                      <Typography sx={styles.label}>Link path</Typography>
                      <Box
                        component="input"
                        sx={styles.input}
                        value={cta.path}
                        onChange={(e) =>
                          updateSlideCta(slide.id, ctaIndex, {
                            path: e.target.value,
                          })
                        }
                      />
                    </Box>
                    <Box sx={styles.field}>
                      <Typography sx={styles.label}>Button style</Typography>
                      <Box
                        component="select"
                        sx={styles.input}
                        value={cta.variant}
                        onChange={(e) =>
                          updateSlideCta(slide.id, ctaIndex, {
                            variant: e.target.value as HeroCtaVariant,
                          })
                        }
                      >
                        <option value="primary">Primary</option>
                        <option value="secondary">Secondary</option>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Impact stats</Typography>
          <Typography sx={styles.sectionHint}>
            Numbers shown in the band under the hero.
          </Typography>
        </Box>

        <Box sx={styles.countingTable}>
          {countings.items.map((item, index) => (
            <Box key={item.id} sx={styles.countingRow}>
              <Box sx={styles.field}>
                <Typography sx={styles.label}>Value</Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  value={item.value}
                  onChange={(e) =>
                    updateCounting(index, { value: e.target.value })
                  }
                />
              </Box>
              <Box sx={styles.field}>
                <Typography sx={styles.label}>Label</Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  value={item.label}
                  onChange={(e) =>
                    updateCounting(index, { label: e.target.value })
                  }
                />
              </Box>
              <Button
                sx={styles.dangerButton}
                onClick={() => removeCounting(index)}
                disabled={countings.items.length <= 1}
              >
                Remove
              </Button>
            </Box>
          ))}
        </Box>
        <Button sx={styles.secondaryButton} onClick={addCounting}>
          Add statistic
        </Button>
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Our Story</Typography>
          <Typography sx={styles.sectionHint}>
            Story block with supporting image on the homepage.
          </Typography>
        </Box>

        <Box sx={styles.row}>
          <Box sx={styles.field}>
            <Typography sx={styles.label}>Eyebrow</Typography>
            <Box
              component="input"
              sx={styles.input}
              value={ourStory.eyebrow}
              onChange={(e) =>
                setOurStory((prev) => ({ ...prev, eyebrow: e.target.value }))
              }
            />
          </Box>
          <Box sx={styles.field}>
            <Typography sx={styles.label}>CTA label</Typography>
            <Box
              component="input"
              sx={styles.input}
              value={ourStory.ctaLabel}
              onChange={(e) =>
                setOurStory((prev) => ({ ...prev, ctaLabel: e.target.value }))
              }
            />
          </Box>
        </Box>

        <Box sx={styles.field}>
          <Typography sx={styles.label}>Heading</Typography>
          <Box
            component="textarea"
            sx={styles.textarea}
            value={ourStory.heading}
            onChange={(e) =>
              setOurStory((prev) => ({ ...prev, heading: e.target.value }))
            }
          />
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Body</Typography>
          <Box
            component="textarea"
            sx={{ ...styles.textarea, minHeight: 140 }}
            value={ourStory.body}
            onChange={(e) =>
              setOurStory((prev) => ({ ...prev, body: e.target.value }))
            }
          />
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Quote</Typography>
          <Box
            component="textarea"
            sx={styles.textarea}
            value={ourStory.quote}
            onChange={(e) =>
              setOurStory((prev) => ({ ...prev, quote: e.target.value }))
            }
          />
        </Box>

        <Box sx={styles.field}>
          <Typography sx={styles.label}>Image alt text</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={ourStory.imageAlt}
            onChange={(e) =>
              setOurStory((prev) => ({ ...prev, imageAlt: e.target.value }))
            }
          />
        </Box>

        <ImageUploadField
          label="Story image"
          value={ourStory.imageSrc}
          onChange={(url) =>
            setOurStory((prev) => ({ ...prev, imageSrc: url }))
          }
          helperText="Portrait or landscape photo for the Our Story section."
        />
      </Box>
    </Box>
  );
};

export default HomeEditor;
