import { useMemo, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiMapMarkerOutline } from '@mdi/js';
import { parseStoriesSections } from '@jhnayak-workspace/shared-utility';
import { useSubscribeNewsletter } from '../../api-hooks/newsletter';
import { useStoriesContent } from '../../api-hooks/stories';
import { useToast } from '../../providers/ToastProvider';
import { resolveMediaUrl } from '../../utils/media-url';
import { useStoriesPageStyles } from './StoriesPage.styles';

const INITIAL_VISIBLE_STORIES = 5;

const getCreatedTime = (value?: string) => {
  const createdAt = value ? Date.parse(value) : 0;
  return Number.isNaN(createdAt) ? 0 : createdAt;
};

const StoriesPage = () => {
  const styles = useStoriesPageStyles();
  const { showToast } = useToast();
  const { data } = useStoriesContent();
  const subscribeMutation = useSubscribeNewsletter();
  const { hero, catalog, newsletter } = parseStoriesSections(data?.sections);
  const [activeCategory, setActiveCategory] = useState('all');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_STORIES);
  const [email, setEmail] = useState('');

  const categoryLabelById = useMemo(
    () =>
      catalog.categories.reduce<Record<string, string>>((acc, category) => {
        acc[category.id] = category.label;
        return acc;
      }, {}),
    [catalog.categories]
  );

  const filteredStories = useMemo(() => {
    return catalog.stories
      .filter(
        (story) =>
          activeCategory === 'all' || story.categoryId === activeCategory
      )
      .map((story, index) => ({ story, index }))
      .sort((left, right) => {
        const featuredDiff =
          Number(Boolean(right.story.featured)) -
          Number(Boolean(left.story.featured));
        const createdDiff =
          getCreatedTime(right.story.createdAt) -
          getCreatedTime(left.story.createdAt);
        return featuredDiff || createdDiff || left.index - right.index;
      })
      .map(({ story }) => story);
  }, [activeCategory, catalog.stories]);

  const visibleStories = filteredStories.slice(0, visibleCount);
  const [featuredStory, ...secondaryStories] = visibleStories;
  const hasMoreStories = visibleCount < filteredStories.length;

  const handleFilter = (categoryId: string) => {
    setActiveCategory(categoryId);
    setVisibleCount(INITIAL_VISIBLE_STORIES);
  };

  const handleSubscribe = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || subscribeMutation.isPending) return;

    subscribeMutation.mutate(email, {
      onSuccess: (result) => {
        setEmail('');
        showToast(result.message, 'success');
      },
      onError: (err: unknown) => {
        const maybeAxios = err as {
          response?: { data?: { message?: string } };
        };
        showToast(
          maybeAxios.response?.data?.message ??
            'Could not subscribe right now. Please try again.',
          'error'
        );
      },
    });
  };

  return (
    <Box component="main" sx={styles.main}>
      <Box component="section" sx={styles.hero} aria-label="Stories intro">
        <Box sx={styles.heroInner}>
          <Typography component="h1" sx={styles.headline}>
            {hero.headline}
          </Typography>
          <Typography component="p" sx={styles.tagline}>
            {hero.tagline}
          </Typography>
        </Box>

        <Box sx={styles.filters} aria-label="Filter stories by category">
          <Button
            sx={{
              ...styles.chip,
              ...(activeCategory === 'all' ? styles.chipActive : {}),
            }}
            onClick={() => handleFilter('all')}
          >
            All Stories
          </Button>
          {catalog.categories.map((category) => (
            <Button
              key={category.id}
              sx={{
                ...styles.chip,
                ...(activeCategory === category.id ? styles.chipActive : {}),
              }}
              onClick={() => handleFilter(category.id)}
            >
              {category.label}
            </Button>
          ))}
        </Box>
      </Box>

      <Box component="section" sx={styles.storiesSection} aria-label="Stories">
        <Box sx={styles.storiesInner}>
          {featuredStory ? (
            <Box sx={styles.featuredCard}>
              <Box
                component="img"
                src={resolveMediaUrl(featuredStory.imageSrc)}
                alt={featuredStory.imageAlt}
                sx={styles.featuredImage}
              />
              <Box sx={styles.featuredBody}>
                <Box component="span" sx={styles.badge}>
                  {categoryLabelById[featuredStory.categoryId] ?? 'Story'}
                </Box>
                <Typography component="h2" sx={styles.storyTitle}>
                  {featuredStory.title}
                </Typography>
                <Typography component="p" sx={styles.storyExcerpt}>
                  {featuredStory.excerpt}
                </Typography>
                <Typography component="p" sx={styles.location}>
                  <Icon path={mdiMapMarkerOutline} size={0.8} />
                  {featuredStory.location}
                </Typography>
              </Box>
            </Box>
          ) : (
            <Box sx={styles.empty}>No stories in this category yet.</Box>
          )}

          {secondaryStories.length > 0 ? (
            <Box sx={styles.grid}>
              {secondaryStories.map((story, index) => (
                <Box
                  key={story.id}
                  sx={{
                    ...styles.storyCard,
                    ...(index % 3 === 1 ? styles.storyCardReverse : {}),
                  }}
                >
                  <Box className="story-card-media">
                    <Box
                      component="img"
                      src={resolveMediaUrl(story.imageSrc)}
                      alt={story.imageAlt}
                      sx={styles.cardImage}
                    />
                  </Box>
                  <Box sx={styles.cardBody}>
                    <Box
                      component="span"
                      sx={{
                        ...styles.badge,
                        ...(index % 3 === 0 ? styles.badgeAlt : {}),
                        ...(index % 3 === 1 ? styles.badgeWarm : {}),
                        ...(index % 3 === 2 ? styles.badgeRose : {}),
                      }}
                    >
                      {categoryLabelById[story.categoryId] ?? 'Story'}
                    </Box>
                    <Typography component="h3" sx={styles.cardTitle}>
                      {story.title}
                    </Typography>
                    <Typography component="p" sx={styles.storyExcerpt}>
                      {story.excerpt}
                    </Typography>
                    <Typography component="p" sx={styles.location}>
                      <Icon path={mdiMapMarkerOutline} size={0.8} />
                      {story.location}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          ) : null}

          {hasMoreStories ? (
            <Box sx={styles.loadMoreWrap}>
              <Button
                sx={styles.loadMoreButton}
                onClick={() => setVisibleCount((count) => count + 4)}
              >
                Load More Stories
              </Button>
            </Box>
          ) : null}
        </Box>
      </Box>

      <Box
        component="section"
        sx={styles.newsletter}
        aria-label="Stories newsletter"
      >
        <Box sx={styles.newsletterInner}>
          <Typography component="h2" sx={styles.newsletterTitle}>
            {newsletter.heading}
          </Typography>
          <Typography component="p" sx={styles.newsletterBody}>
            {newsletter.body}
          </Typography>
          <Box
            component="form"
            sx={styles.newsletterForm}
            onSubmit={handleSubscribe}
          >
            <Box
              component="input"
              type="email"
              sx={styles.newsletterInput}
              placeholder={newsletter.placeholder}
              aria-label={newsletter.placeholder}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <Button
              type="submit"
              sx={styles.subscribeButton}
              disabled={subscribeMutation.isPending}
            >
              {subscribeMutation.isPending
                ? 'Subscribing...'
                : newsletter.buttonLabel}
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default StoriesPage;
