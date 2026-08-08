import { useEffect, useMemo, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import type {
  ProgramCategory,
  ProgramItem,
  ProgramsCatalogSectionContent,
  ProgramsHeroSectionContent,
} from '@jhnayak-workspace/shared-utility';
import { parseProgramsSections } from '@jhnayak-workspace/shared-utility';
import { useSendNewsletterCampaign } from '../../../../../api-hooks/newsletter';
import { useUpdateProgramsContent } from '../../../../../api-hooks/programs';
import { useToast } from '../../../../../providers/ToastProvider';
import ImageUploadField from '../../image-upload-field';
import { useHomeEditorStyles } from '../home/HomeEditor.styles';
import { useProgramsEditorStyles } from './ProgramsEditor.styles';

type ProgramsEditorProps = {
  pageTitle: string;
  initialSections?: Record<string, unknown>;
};

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const snapshotSections = (
  hero: ProgramsHeroSectionContent,
  catalog: ProgramsCatalogSectionContent
) => JSON.stringify({ hero, catalog });

const getProgramCreatedTime = (program: ProgramItem) => {
  const createdAt = program.createdAt ? Date.parse(program.createdAt) : 0;
  return Number.isNaN(createdAt) ? 0 : createdAt;
};

const sortProgramsByCreatedAtDesc = (programs: ProgramItem[]) =>
  programs
    .map((program, index) => ({ program, index }))
    .sort((left, right) => {
      const createdDiff =
        getProgramCreatedTime(right.program) -
        getProgramCreatedTime(left.program);
      return createdDiff || left.index - right.index;
    })
    .map(({ program }) => program);

const ProgramsEditor = ({
  initialSections,
  pageTitle,
}: ProgramsEditorProps) => {
  const styles = useHomeEditorStyles();
  const tableStyles = useProgramsEditorStyles();
  const { showToast } = useToast();
  const updateMutation = useUpdateProgramsContent();
  const notifyMutation = useSendNewsletterCampaign();

  const parsed = parseProgramsSections(
    initialSections as Record<string, unknown>
  );
  const [hero, setHero] = useState(() => parsed.hero);
  const [catalog, setCatalog] = useState(() => parsed.catalog);
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    () => parsed.catalog.categories[0]?.id ?? ''
  );
  const [notifyingProgramId, setNotifyingProgramId] = useState<string | null>(
    null
  );
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    snapshotSections(parsed.hero, parsed.catalog)
  );

  useEffect(() => {
    const next = parseProgramsSections(
      initialSections as Record<string, unknown>
    );
    setHero(next.hero);
    setCatalog(next.catalog);
    setSelectedCategoryId((current) =>
      next.catalog.categories.some((category) => category.id === current)
        ? current
        : next.catalog.categories[0]?.id ?? ''
    );
    setSavedSnapshot(snapshotSections(next.hero, next.catalog));
  }, [initialSections]);

  const categoryLabelById = useMemo(
    () =>
      catalog.categories.reduce<Record<string, string>>((acc, category) => {
        acc[category.id] = category.label;
        return acc;
      }, {}),
    [catalog.categories]
  );
  const sortedPrograms = useMemo(
    () => sortProgramsByCreatedAtDesc(catalog.programs),
    [catalog.programs]
  );
  const selectedCategory =
    catalog.categories.find((category) => category.id === selectedCategoryId) ??
    catalog.categories[0];
  const selectedPrograms = useMemo(
    () =>
      sortedPrograms.filter(
        (program) => program.categoryId === selectedCategory?.id
      ),
    [selectedCategory?.id, sortedPrograms]
  );
  const categoryCounts = useMemo(
    () =>
      catalog.programs.reduce<Record<string, number>>((acc, program) => {
        acc[program.categoryId] = (acc[program.categoryId] ?? 0) + 1;
        return acc;
      }, {}),
    [catalog.programs]
  );

  const isDirty = useMemo(
    () => snapshotSections(hero, catalog) !== savedSnapshot,
    [hero, catalog, savedSnapshot]
  );

  const handleSave = () => {
    if (!isDirty || updateMutation.isPending) return;

    updateMutation.mutate(
      {
        title: pageTitle,
        sections: {
          hero,
          catalog,
        },
      },
      {
        onSuccess: () => {
          setSavedSnapshot(snapshotSections(hero, catalog));
          showToast('Saved — Programs page will show your updates', 'success');
        },
        onError: (err: unknown) => {
          const maybeAxios = err as {
            response?: { data?: { message?: string } };
          };
          showToast(
            maybeAxios.response?.data?.message ??
              'Failed to save Programs content',
            'error'
          );
        },
      }
    );
  };

  const updateCategory = (index: number, patch: Partial<ProgramCategory>) => {
    setCatalog((prev) => {
      const current = prev.categories[index];
      const nextId =
        patch.label && (!patch.id || patch.id === current.id)
          ? slugify(patch.label) || current.id
          : patch.id ?? current.id;

      return {
        ...prev,
        categories: prev.categories.map((category, i) =>
          i === index ? { ...category, ...patch, id: nextId } : category
        ),
        programs:
          nextId !== current.id
            ? prev.programs.map((program) =>
                program.categoryId === current.id
                  ? { ...program, categoryId: nextId }
                  : program
              )
            : prev.programs,
      };
    });
  };

  const addCategory = () => {
    const id = `category-${Date.now()}`;
    setCatalog((prev) => ({
      ...prev,
      categories: [...prev.categories, { id, label: 'New Category' }],
    }));
    setSelectedCategoryId(id);
  };

  const removeCategory = (index: number) => {
    const category = catalog.categories[index];
    const nextSelectedCategoryId =
      catalog.categories.find((_, i) => i !== index)?.id ?? '';

    setCatalog((prev) => {
      const nextCategories = prev.categories.filter((_, i) => i !== index);
      const fallbackCategoryId = nextCategories[0]?.id ?? '';

      return {
        ...prev,
        categories: nextCategories,
        programs: prev.programs
          .filter(
            (program) =>
              program.categoryId !== category.id || Boolean(fallbackCategoryId)
          )
          .map((program) =>
            program.categoryId === category.id
              ? { ...program, categoryId: fallbackCategoryId }
              : program
          ),
      };
    });

    if (selectedCategoryId === category?.id) {
      setSelectedCategoryId(nextSelectedCategoryId);
    }
  };

  const updateProgram = (id: string, patch: Partial<ProgramItem>) => {
    setCatalog((prev) => ({
      ...prev,
      programs: prev.programs.map((program) =>
        program.id === id ? { ...program, ...patch } : program
      ),
    }));
  };

  const addProgram = (categoryId = selectedCategory?.id ?? '') => {
    const createdAt = new Date().toISOString();
    const id = `program-${Date.now()}`;
    setCatalog((prev) => ({
      ...prev,
      programs: [
        {
          id,
          createdAt,
          categoryId,
          title: 'New Program',
          summary: '',
          location: '',
          impactLabel: '',
          imageSrc: '/assets/our-story.jpg',
          imageAlt: 'Program image',
        },
        ...prev.programs,
      ],
    }));
  };

  const removeProgram = (id: string) => {
    setCatalog((prev) => ({
      ...prev,
      programs: prev.programs.filter((program) => program.id !== id),
    }));
  };

  const notifySubscribers = (program: ProgramItem) => {
    if (notifyMutation.isPending) return;
    setNotifyingProgramId(program.id);
    notifyMutation.mutate(
      { contentType: 'program', itemId: program.id },
      {
        onSuccess: (result) => {
          showToast(result.message, 'success');
          setNotifyingProgramId(null);
        },
        onError: (err: unknown) => {
          const maybeAxios = err as {
            response?: { data?: { message?: string } };
          };
          showToast(
            maybeAxios.response?.data?.message ??
              'Could not notify subscribers',
            'error'
          );
          setNotifyingProgramId(null);
        },
      }
    );
  };

  return (
    <Box sx={{ ...styles.root, maxWidth: 1180 }}>
      <Box sx={styles.stickyBar}>
        <Box>
          <Typography component="h2" sx={styles.title}>
            Edit Programs
          </Typography>
          <Typography sx={styles.subtitle}>
            Manage the Programs page hero, filter categories, and program cards.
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
            Large image banner at the top of the Programs page.
          </Typography>
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Headline</Typography>
          <Box
            component="textarea"
            sx={styles.textarea}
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
          helperText="Upload a wide community photo or keep an existing /assets path."
        />
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Filter Categories</Typography>
          <Typography sx={styles.sectionHint}>
            Categories appear as filter pills and can be assigned to any
            program.
          </Typography>
        </Box>
        <Box sx={styles.row}>
          <Box sx={styles.field}>
            <Typography sx={styles.label}>Eyebrow</Typography>
            <Box
              component="input"
              sx={styles.input}
              value={catalog.eyebrow}
              onChange={(e) =>
                setCatalog((prev) => ({ ...prev, eyebrow: e.target.value }))
              }
            />
          </Box>
          <Box sx={styles.field}>
            <Typography sx={styles.label}>Heading</Typography>
            <Box
              component="input"
              sx={styles.input}
              value={catalog.heading}
              onChange={(e) =>
                setCatalog((prev) => ({ ...prev, heading: e.target.value }))
              }
            />
          </Box>
        </Box>

        <Box sx={tableStyles.categoryGrid}>
          {catalog.categories.map((category, index) => (
            <Box key={category.id} sx={tableStyles.categoryRow}>
              <Box sx={styles.field}>
                <Typography sx={styles.label}>Category label</Typography>
                <Box
                  component="input"
                  sx={styles.input}
                  value={category.label}
                  onChange={(e) =>
                    updateCategory(index, { label: e.target.value })
                  }
                />
              </Box>
              <Button
                sx={styles.dangerButton}
                onClick={() => removeCategory(index)}
                disabled={catalog.categories.length <= 1}
              >
                Delete
              </Button>
            </Box>
          ))}
        </Box>

        <Button sx={styles.secondaryButton} onClick={addCategory}>
          Add category
        </Button>
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={tableStyles.toolbar}>
          <Box sx={styles.sectionHeader}>
            <Typography sx={styles.sectionTitle}>Program Cards</Typography>
            <Typography sx={styles.sectionHint}>
              Choose a category, add cards into it, and edit the public content
              in a readable workspace.
            </Typography>
          </Box>
        </Box>

        <Box sx={tableStyles.programControls}>
          <Box sx={tableStyles.categoryTabs} aria-label="Program category">
            {catalog.categories.map((category) => (
              <Button
                key={category.id}
                sx={{
                  ...tableStyles.categoryTab,
                  ...(selectedCategory?.id === category.id
                    ? tableStyles.categoryTabActive
                    : {}),
                }}
                onClick={() => setSelectedCategoryId(category.id)}
              >
                {category.label}
                <Box component="span" sx={tableStyles.countBadge}>
                  {categoryCounts[category.id] ?? 0}
                </Box>
              </Button>
            ))}
          </Box>

          <Box sx={tableStyles.addPanel}>
            <Box sx={styles.field}>
              <Typography sx={styles.label}>Add into category</Typography>
              <Box
                component="select"
                sx={tableStyles.selectInput}
                value={selectedCategory?.id ?? ''}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
              >
                {catalog.categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </Box>
            </Box>
            <Button
              sx={styles.secondaryButton}
              onClick={() => addProgram()}
              disabled={!selectedCategory}
            >
              Add program
            </Button>
          </Box>
        </Box>

        {selectedCategory ? (
          <Box sx={tableStyles.programScroll}>
            {selectedPrograms.length > 0 ? (
              selectedPrograms.map((program) => (
                <Box key={program.id} sx={tableStyles.programCard}>
                  <Box sx={tableStyles.programCardHeader}>
                    <Box>
                      <Typography sx={tableStyles.programCardEyebrow}>
                        {categoryLabelById[program.categoryId] ?? 'Program'}
                      </Typography>
                      <Typography sx={tableStyles.programCardTitle}>
                        {program.title || 'Untitled program'}
                      </Typography>
                    </Box>
                    <Box sx={tableStyles.headerActions}>
                      <Button
                        sx={styles.secondaryButton}
                        onClick={() => notifySubscribers(program)}
                        disabled={
                          notifyMutation.isPending &&
                          notifyingProgramId === program.id
                        }
                      >
                        {notifyMutation.isPending &&
                        notifyingProgramId === program.id
                          ? 'Sending...'
                          : 'Notify'}
                      </Button>
                      <Button
                        sx={styles.dangerButton}
                        onClick={() => removeProgram(program.id)}
                      >
                        Delete
                      </Button>
                    </Box>
                  </Box>

                  <Box sx={tableStyles.programCardGrid}>
                    <Box sx={tableStyles.programCopy}>
                      <Box sx={tableStyles.twoColumnGrid}>
                        <Box sx={styles.field}>
                          <Typography sx={styles.label}>Category</Typography>
                          <Box
                            component="select"
                            sx={tableStyles.selectInput}
                            value={program.categoryId}
                            onChange={(e) =>
                              updateProgram(program.id, {
                                categoryId: e.target.value,
                              })
                            }
                          >
                            {catalog.categories.map((category) => (
                              <option key={category.id} value={category.id}>
                                {category.label}
                              </option>
                            ))}
                          </Box>
                        </Box>

                        <Box sx={styles.field}>
                          <Typography sx={styles.label}>
                            Program title
                          </Typography>
                          <Box
                            component="input"
                            sx={tableStyles.editorInput}
                            value={program.title}
                            onChange={(e) =>
                              updateProgram(program.id, {
                                title: e.target.value,
                              })
                            }
                          />
                        </Box>
                      </Box>

                      <Box sx={styles.field}>
                        <Typography sx={styles.label}>Summary</Typography>
                        <Box
                          component="textarea"
                          sx={tableStyles.editorTextarea}
                          value={program.summary}
                          onChange={(e) =>
                            updateProgram(program.id, {
                              summary: e.target.value,
                            })
                          }
                        />
                      </Box>

                      <Box sx={tableStyles.twoColumnGrid}>
                        <Box sx={styles.field}>
                          <Typography sx={styles.label}>Location</Typography>
                          <Box
                            component="input"
                            sx={tableStyles.editorInput}
                            value={program.location}
                            placeholder="Location shown on card"
                            onChange={(e) =>
                              updateProgram(program.id, {
                                location: e.target.value,
                              })
                            }
                          />
                        </Box>

                        <Box sx={styles.field}>
                          <Typography sx={styles.label}>
                            Impact label
                          </Typography>
                          <Box
                            component="input"
                            sx={tableStyles.editorInput}
                            value={program.impactLabel}
                            placeholder="Example: 12,000+ Students Reached"
                            onChange={(e) =>
                              updateProgram(program.id, {
                                impactLabel: e.target.value,
                              })
                            }
                          />
                        </Box>
                      </Box>

                      <Box sx={styles.field}>
                        <Typography sx={styles.label}>
                          Image alt text
                        </Typography>
                        <Box
                          component="input"
                          sx={tableStyles.editorInput}
                          value={program.imageAlt}
                          placeholder="Describe the image for accessibility"
                          onChange={(e) =>
                            updateProgram(program.id, {
                              imageAlt: e.target.value,
                            })
                          }
                        />
                      </Box>
                    </Box>

                    <Box sx={tableStyles.programImage}>
                      <ImageUploadField
                        label="Card image"
                        value={program.imageSrc}
                        onChange={(url) =>
                          updateProgram(program.id, { imageSrc: url })
                        }
                      />
                    </Box>
                  </Box>
                </Box>
              ))
            ) : (
              <Box sx={tableStyles.empty}>
                <Typography sx={tableStyles.helper}>
                  No programs in {selectedCategory.label} yet. Add a program to
                  start this category.
                </Typography>
              </Box>
            )}
          </Box>
        ) : (
          <Box sx={tableStyles.empty}>
            <Typography sx={tableStyles.helper}>
              Add a category first, then create programs inside it.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ProgramsEditor;
