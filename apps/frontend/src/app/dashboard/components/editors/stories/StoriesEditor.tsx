import { useEffect, useMemo, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import type {
  StoriesCatalogSectionContent,
  StoriesHeroSectionContent,
  StoriesNewsletterSectionContent,
  StoryCategory,
  StoryItem,
} from '@jhnayak-workspace/shared-utility';
import { parseStoriesSections } from '@jhnayak-workspace/shared-utility';
import { useSendNewsletterCampaign } from '../../../../../api-hooks/newsletter';
import { useUpdateStoriesContent } from '../../../../../api-hooks/stories';
import { useToast } from '../../../../../providers/ToastProvider';
import ImageUploadField from '../../image-upload-field';
import { useHomeEditorStyles } from '../home/HomeEditor.styles';
import { useStoriesEditorStyles } from './StoriesEditor.styles';

type StoriesEditorProps = {
  pageTitle: string;
  initialSections?: Record<string, unknown>;
};

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const getCreatedTime = (story: StoryItem) => {
  const createdAt = story.createdAt ? Date.parse(story.createdAt) : 0;
  return Number.isNaN(createdAt) ? 0 : createdAt;
};

const sortStoriesByCreatedAtDesc = (stories: StoryItem[]) =>
  stories
    .map((story, index) => ({ story, index }))
    .sort((left, right) => {
      const featuredDiff =
        Number(Boolean(right.story.featured)) -
        Number(Boolean(left.story.featured));
      const createdDiff =
        getCreatedTime(right.story) - getCreatedTime(left.story);
      return featuredDiff || createdDiff || left.index - right.index;
    })
    .map(({ story }) => story);

const snapshotSections = (
  hero: StoriesHeroSectionContent,
  catalog: StoriesCatalogSectionContent,
  newsletter: StoriesNewsletterSectionContent
) => JSON.stringify({ hero, catalog, newsletter });

const StoriesEditor = ({ initialSections, pageTitle }: StoriesEditorProps) => {
  const styles = useHomeEditorStyles();
  const storyStyles = useStoriesEditorStyles();
  const { showToast } = useToast();
  const updateMutation = useUpdateStoriesContent();
  const notifyMutation = useSendNewsletterCampaign();

  const parsed = parseStoriesSections(
    initialSections as Record<string, unknown>
  );
  const [hero, setHero] = useState(() => parsed.hero);
  const [catalog, setCatalog] = useState(() => parsed.catalog);
  const [newsletter, setNewsletter] = useState(() => parsed.newsletter);
  const [selectedCategoryId, setSelectedCategoryId] = useState(
    () => parsed.catalog.categories[0]?.id ?? ''
  );
  const [notifyingStoryId, setNotifyingStoryId] = useState<string | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    snapshotSections(parsed.hero, parsed.catalog, parsed.newsletter)
  );

  useEffect(() => {
    const next = parseStoriesSections(
      initialSections as Record<string, unknown>
    );
    setHero(next.hero);
    setCatalog(next.catalog);
    setNewsletter(next.newsletter);
    setSelectedCategoryId((current) =>
      next.catalog.categories.some((category) => category.id === current)
        ? current
        : next.catalog.categories[0]?.id ?? ''
    );
    setSavedSnapshot(
      snapshotSections(next.hero, next.catalog, next.newsletter)
    );
  }, [initialSections]);

  const categoryLabelById = useMemo(
    () =>
      catalog.categories.reduce<Record<string, string>>((acc, category) => {
        acc[category.id] = category.label;
        return acc;
      }, {}),
    [catalog.categories]
  );
  const sortedStories = useMemo(
    () => sortStoriesByCreatedAtDesc(catalog.stories),
    [catalog.stories]
  );
  const selectedCategory =
    catalog.categories.find((category) => category.id === selectedCategoryId) ??
    catalog.categories[0];
  const selectedStories = useMemo(
    () =>
      sortedStories.filter(
        (story) => story.categoryId === selectedCategory?.id
      ),
    [selectedCategory?.id, sortedStories]
  );
  const categoryCounts = useMemo(
    () =>
      catalog.stories.reduce<Record<string, number>>((acc, story) => {
        acc[story.categoryId] = (acc[story.categoryId] ?? 0) + 1;
        return acc;
      }, {}),
    [catalog.stories]
  );

  const isDirty = useMemo(
    () => snapshotSections(hero, catalog, newsletter) !== savedSnapshot,
    [catalog, hero, newsletter, savedSnapshot]
  );

  const handleSave = () => {
    if (!isDirty || updateMutation.isPending) return;

    updateMutation.mutate(
      {
        title: pageTitle,
        sections: {
          hero,
          catalog,
          newsletter,
        },
      },
      {
        onSuccess: () => {
          setSavedSnapshot(snapshotSections(hero, catalog, newsletter));
          showToast('Saved — Stories page will show your updates', 'success');
        },
        onError: (err: unknown) => {
          const maybeAxios = err as {
            response?: { data?: { message?: string } };
          };
          showToast(
            maybeAxios.response?.data?.message ??
              'Failed to save Stories content',
            'error'
          );
        },
      }
    );
  };

  const updateCategory = (index: number, patch: Partial<StoryCategory>) => {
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
        stories:
          nextId !== current.id
            ? prev.stories.map((story) =>
                story.categoryId === current.id
                  ? { ...story, categoryId: nextId }
                  : story
              )
            : prev.stories,
      };
    });

    if (selectedCategoryId === catalog.categories[index]?.id && patch.label) {
      setSelectedCategoryId(slugify(patch.label));
    }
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
        stories: prev.stories
          .filter(
            (story) =>
              story.categoryId !== category.id || Boolean(fallbackCategoryId)
          )
          .map((story) =>
            story.categoryId === category.id
              ? { ...story, categoryId: fallbackCategoryId }
              : story
          ),
      };
    });

    if (selectedCategoryId === category?.id) {
      setSelectedCategoryId(nextSelectedCategoryId);
    }
  };

  const updateStory = (id: string, patch: Partial<StoryItem>) => {
    setCatalog((prev) => ({
      ...prev,
      stories: prev.stories.map((story) =>
        story.id === id ? { ...story, ...patch } : story
      ),
    }));
  };

  const addStory = (categoryId = selectedCategory?.id ?? '') => {
    const createdAt = new Date().toISOString();
    const id = `story-${Date.now()}`;
    setCatalog((prev) => ({
      ...prev,
      stories: [
        {
          id,
          createdAt,
          categoryId,
          title: 'New Story',
          excerpt: '',
          location: '',
          imageSrc: '/assets/our-story.jpg',
          imageAlt: 'Story image',
          featured: false,
        },
        ...prev.stories,
      ],
    }));
  };

  const removeStory = (id: string) => {
    setCatalog((prev) => ({
      ...prev,
      stories: prev.stories.filter((story) => story.id !== id),
    }));
  };

  const notifySubscribers = (story: StoryItem) => {
    if (notifyMutation.isPending) return;
    setNotifyingStoryId(story.id);
    notifyMutation.mutate(
      { contentType: 'story', itemId: story.id },
      {
        onSuccess: (result) => {
          showToast(result.message, 'success');
          setNotifyingStoryId(null);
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
          setNotifyingStoryId(null);
        },
      }
    );
  };

  return (
    <Box sx={{ ...styles.root, ...storyStyles.editorRoot }}>
      <Box sx={styles.stickyBar}>
        <Box>
          <Typography component="h2" sx={styles.title}>
            Edit Stories
          </Typography>
          <Typography sx={styles.subtitle}>
            Manage story page copy, filters, featured stories, and story cards.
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
            Main headline and supporting text above the story filters.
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
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Story Categories</Typography>
          <Typography sx={styles.sectionHint}>
            Categories appear as filter pills and can be assigned to stories.
          </Typography>
        </Box>
        <Box sx={storyStyles.categoryGrid}>
          {catalog.categories.map((category, index) => (
            <Box key={category.id} sx={storyStyles.categoryRow}>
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
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Story Cards</Typography>
          <Typography sx={styles.sectionHint}>
            Choose a category, add stories into it, and edit the content in a
            readable workspace.
          </Typography>
        </Box>

        <Box sx={storyStyles.controls}>
          <Box sx={storyStyles.tabs} aria-label="Story category">
            {catalog.categories.map((category) => (
              <Button
                key={category.id}
                sx={{
                  ...storyStyles.tab,
                  ...(selectedCategory?.id === category.id
                    ? storyStyles.tabActive
                    : {}),
                }}
                onClick={() => setSelectedCategoryId(category.id)}
              >
                {category.label}
                <Box component="span" sx={storyStyles.countBadge}>
                  {categoryCounts[category.id] ?? 0}
                </Box>
              </Button>
            ))}
          </Box>

          <Box sx={storyStyles.addPanel}>
            <Box sx={styles.field}>
              <Typography sx={styles.label}>Add into category</Typography>
              <Box
                component="select"
                sx={storyStyles.selectInput}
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
              onClick={() => addStory()}
              disabled={!selectedCategory}
            >
              Add story
            </Button>
          </Box>
        </Box>

        {selectedCategory ? (
          <Box sx={storyStyles.storyScroll}>
            {selectedStories.length > 0 ? (
              selectedStories.map((story) => (
                <Box key={story.id} sx={storyStyles.storyCard}>
                  <Box sx={storyStyles.storyCardHeader}>
                    <Box>
                      <Typography sx={storyStyles.storyCardEyebrow}>
                        {categoryLabelById[story.categoryId] ?? 'Story'}
                      </Typography>
                      <Typography sx={storyStyles.storyCardTitle}>
                        {story.title || 'Untitled story'}
                      </Typography>
                    </Box>
                    <Box sx={storyStyles.headerActions}>
                      <Button
                        sx={styles.secondaryButton}
                        onClick={() => notifySubscribers(story)}
                        disabled={
                          notifyMutation.isPending &&
                          notifyingStoryId === story.id
                        }
                      >
                        {notifyMutation.isPending &&
                        notifyingStoryId === story.id
                          ? 'Sending...'
                          : 'Notify'}
                      </Button>
                      <Button
                        sx={styles.dangerButton}
                        onClick={() => removeStory(story.id)}
                      >
                        Delete
                      </Button>
                    </Box>
                  </Box>

                  <Box sx={storyStyles.storyCardGrid}>
                    <Box sx={storyStyles.storyCopy}>
                      <Box sx={storyStyles.twoColumnGrid}>
                        <Box sx={styles.field}>
                          <Typography sx={styles.label}>Category</Typography>
                          <Box
                            component="select"
                            sx={storyStyles.selectInput}
                            value={story.categoryId}
                            onChange={(e) =>
                              updateStory(story.id, {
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
                          <Typography sx={styles.label}>Story title</Typography>
                          <Box
                            component="input"
                            sx={storyStyles.editorInput}
                            value={story.title}
                            onChange={(e) =>
                              updateStory(story.id, { title: e.target.value })
                            }
                          />
                        </Box>
                      </Box>

                      <Box sx={styles.field}>
                        <Typography sx={styles.label}>Excerpt</Typography>
                        <Box
                          component="textarea"
                          sx={storyStyles.editorTextarea}
                          value={story.excerpt}
                          onChange={(e) =>
                            updateStory(story.id, { excerpt: e.target.value })
                          }
                        />
                      </Box>

                      <Box sx={storyStyles.twoColumnGrid}>
                        <Box sx={styles.field}>
                          <Typography sx={styles.label}>Location</Typography>
                          <Box
                            component="input"
                            sx={storyStyles.editorInput}
                            value={story.location}
                            placeholder="Odisha, India"
                            onChange={(e) =>
                              updateStory(story.id, {
                                location: e.target.value,
                              })
                            }
                          />
                        </Box>

                        <Box sx={styles.field}>
                          <Typography sx={styles.label}>
                            Image alt text
                          </Typography>
                          <Box
                            component="input"
                            sx={storyStyles.editorInput}
                            value={story.imageAlt}
                            placeholder="Describe the image"
                            onChange={(e) =>
                              updateStory(story.id, {
                                imageAlt: e.target.value,
                              })
                            }
                          />
                        </Box>
                      </Box>

                      <Box component="label" sx={storyStyles.featuredToggle}>
                        <Box
                          component="input"
                          type="checkbox"
                          checked={Boolean(story.featured)}
                          onChange={(e) =>
                            updateStory(story.id, {
                              featured: e.target.checked,
                            })
                          }
                        />
                        Featured story
                      </Box>
                    </Box>

                    <Box sx={storyStyles.storyImage}>
                      <ImageUploadField
                        label="Story image"
                        value={story.imageSrc}
                        onChange={(url) =>
                          updateStory(story.id, { imageSrc: url })
                        }
                      />
                    </Box>
                  </Box>
                </Box>
              ))
            ) : (
              <Box sx={storyStyles.empty}>
                <Typography sx={storyStyles.helper}>
                  No stories in {selectedCategory.label} yet. Add a story to
                  start this category.
                </Typography>
              </Box>
            )}
          </Box>
        ) : (
          <Box sx={storyStyles.empty}>
            <Typography sx={storyStyles.helper}>
              Add a category first, then create stories inside it.
            </Typography>
          </Box>
        )}
      </Box>

      <Box sx={styles.sectionCard}>
        <Box sx={styles.sectionHeader}>
          <Typography sx={styles.sectionTitle}>Newsletter Band</Typography>
          <Typography sx={styles.sectionHint}>
            Bottom subscription callout on the Stories page.
          </Typography>
        </Box>
        <Box sx={storyStyles.twoColumnGrid}>
          <Box sx={styles.field}>
            <Typography sx={styles.label}>Heading</Typography>
            <Box
              component="input"
              sx={styles.input}
              value={newsletter.heading}
              onChange={(e) =>
                setNewsletter((prev) => ({
                  ...prev,
                  heading: e.target.value,
                }))
              }
            />
          </Box>
          <Box sx={styles.field}>
            <Typography sx={styles.label}>Button label</Typography>
            <Box
              component="input"
              sx={styles.input}
              value={newsletter.buttonLabel}
              onChange={(e) =>
                setNewsletter((prev) => ({
                  ...prev,
                  buttonLabel: e.target.value,
                }))
              }
            />
          </Box>
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Body</Typography>
          <Box
            component="textarea"
            sx={styles.textarea}
            value={newsletter.body}
            onChange={(e) =>
              setNewsletter((prev) => ({ ...prev, body: e.target.value }))
            }
          />
        </Box>
        <Box sx={styles.field}>
          <Typography sx={styles.label}>Email placeholder</Typography>
          <Box
            component="input"
            sx={styles.input}
            value={newsletter.placeholder}
            onChange={(e) =>
              setNewsletter((prev) => ({
                ...prev,
                placeholder: e.target.value,
              }))
            }
          />
        </Box>
      </Box>
    </Box>
  );
};

export default StoriesEditor;
