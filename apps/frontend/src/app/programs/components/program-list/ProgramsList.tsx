import { useMemo, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiAccountGroupOutline, mdiMapMarkerOutline } from '@mdi/js';
import { resolveMediaUrl } from '../../../../utils/media-url';
import { PROGRAMS_CATALOG_SECTION } from '../../utils/constants';
import type { ProgramsCatalogSectionContent } from '../../utils/types';
import { useProgramsListStyles } from './ProgramsList.styles';

type ProgramsListProps = {
  content?: ProgramsCatalogSectionContent;
};

const getProgramCreatedTime = (
  program: ProgramsCatalogSectionContent['programs'][number]
) => {
  const createdAt = program.createdAt ? Date.parse(program.createdAt) : 0;
  return Number.isNaN(createdAt) ? 0 : createdAt;
};

const sortProgramsByCreatedAtDesc = (
  programs: ProgramsCatalogSectionContent['programs']
) =>
  programs
    .map((program, index) => ({ program, index }))
    .sort((left, right) => {
      const createdDiff =
        getProgramCreatedTime(right.program) -
        getProgramCreatedTime(left.program);
      return createdDiff || left.index - right.index;
    })
    .map(({ program }) => program);

const ProgramsList = ({
  content = PROGRAMS_CATALOG_SECTION,
}: ProgramsListProps) => {
  const styles = useProgramsListStyles();
  const [activeCategory, setActiveCategory] = useState('all');

  const categoryLabelById = useMemo(
    () =>
      content.categories.reduce<Record<string, string>>((acc, category) => {
        acc[category.id] = category.label;
        return acc;
      }, {}),
    [content.categories]
  );

  const sortedPrograms = useMemo(
    () => sortProgramsByCreatedAtDesc(content.programs),
    [content.programs]
  );
  const filteredPrograms =
    activeCategory === 'all'
      ? sortedPrograms
      : sortedPrograms.filter(
          (program) => program.categoryId === activeCategory
        );
  const shouldScrollGrid =
    activeCategory === 'all' && filteredPrograms.length > 9;

  return (
    <Box component="section" sx={styles.section} aria-label="Program catalog">
      <Box sx={styles.container}>
        <Box sx={styles.filterRow}>
          <Box sx={styles.headingWrap}>
            <Typography component="p" sx={styles.eyebrow}>
              {content.eyebrow}
            </Typography>
            <Typography component="h2" sx={styles.heading}>
              {content.heading}
            </Typography>
          </Box>

          <Box sx={styles.chips} aria-label="Filter programs by category">
            <Button
              sx={{
                ...styles.chip,
                ...(activeCategory === 'all' ? styles.chipActive : {}),
              }}
              onClick={() => setActiveCategory('all')}
            >
              All
            </Button>
            {content.categories.map((category) => (
              <Button
                key={category.id}
                sx={{
                  ...styles.chip,
                  ...(activeCategory === category.id ? styles.chipActive : {}),
                }}
                onClick={() => setActiveCategory(category.id)}
              >
                {category.label}
              </Button>
            ))}
          </Box>
        </Box>

        {filteredPrograms.length > 0 ? (
          <Box
            sx={{
              ...styles.grid,
              ...(shouldScrollGrid ? styles.scrollFrame : {}),
            }}
          >
            {filteredPrograms.map((program) => (
              <Box key={program.id} sx={styles.card}>
                <Box sx={styles.media}>
                  <Box
                    component="img"
                    src={resolveMediaUrl(program.imageSrc)}
                    alt={program.imageAlt}
                    sx={styles.image}
                  />
                  <Box component="span" sx={styles.badge}>
                    {categoryLabelById[program.categoryId] ?? 'Program'}
                  </Box>
                </Box>
                <Box sx={styles.body}>
                  <Typography component="h3" sx={styles.title}>
                    {program.title}
                  </Typography>
                  <Typography component="p" sx={styles.summary}>
                    {program.summary}
                  </Typography>
                  <Box sx={styles.meta}>
                    <Typography component="p" sx={styles.metaText}>
                      <Icon path={mdiMapMarkerOutline} size={0.8} />
                      {program.location}
                    </Typography>
                    <Typography component="p" sx={styles.metaText}>
                      <Icon path={mdiAccountGroupOutline} size={0.8} />
                      {program.impactLabel}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        ) : (
          <Box sx={styles.empty}>No programs in this category yet.</Box>
        )}
      </Box>
    </Box>
  );
};

export default ProgramsList;
