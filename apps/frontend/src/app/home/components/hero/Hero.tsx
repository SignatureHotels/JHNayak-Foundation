import { useEffect, useMemo, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import { HERO_SECTION } from '../../utils/constants';
import type { HeroCta, HeroSectionContent, HeroSlide } from '../../utils/types';
import { resolveMediaUrl } from '../../../../utils/media-url';
import { useHeroStyles } from './Hero.styles';

type HeroProps = {
  content?: HeroSectionContent;
};

const Hero = ({ content = HERO_SECTION }: HeroProps) => {
  const styles = useHeroStyles();
  const navigate = useNavigate();
  const slides = useMemo<HeroSlide[]>(
    () =>
      content.slides?.length
        ? content.slides
        : [
            {
              id: 'home-hero-fallback',
              headline: content.headline,
              mediaType: 'image',
              mediaSrc: content.backgroundImage,
              mediaAlt: 'JH Nayak Foundation community work',
              durationMs: 6500,
              ctas: content.ctas,
            },
          ],
    [content]
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = slides[activeIndex] ?? slides[0];

  useEffect(() => {
    setActiveIndex(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return undefined;

    const timeout = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, activeSlide.durationMs);

    return () => window.clearTimeout(timeout);
  }, [activeSlide.durationMs, slides.length]);

  const getCtaStyles = (variant: HeroCta['variant']) =>
    variant === 'primary' ? styles.primaryCta : styles.secondaryCta;

  return (
    <Box component="section" sx={styles.root} aria-label="Hero">
      {slides.map((slide, index) => (
        <Box
          key={slide.id}
          sx={{
            ...styles.mediaFrame,
            ...(index === activeIndex ? styles.mediaFrameActive : {}),
          }}
          aria-hidden={index !== activeIndex}
        >
          {slide.mediaType === 'video' ? (
            <Box
              component="video"
              src={resolveMediaUrl(slide.mediaSrc)}
              poster={
                slide.posterSrc ? resolveMediaUrl(slide.posterSrc) : undefined
              }
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              sx={styles.media}
            />
          ) : (
            <Box
              component="img"
              src={resolveMediaUrl(slide.mediaSrc)}
              alt={slide.mediaAlt}
              sx={styles.media}
            />
          )}
        </Box>
      ))}

      <Box sx={styles.content}>
        <Typography component="h1" sx={styles.headline}>
          {activeSlide.headline}
        </Typography>

        <Box sx={styles.ctaRow}>
          {activeSlide.ctas.map((cta) => (
            <Button
              key={cta.id}
              sx={getCtaStyles(cta.variant)}
              onClick={() => navigate(cta.path)}
            >
              {cta.label}
            </Button>
          ))}
        </Box>
      </Box>

      {slides.length > 1 ? (
        <Box sx={styles.slideControls} aria-label="Hero slides">
          {slides.map((slide, index) => (
            <Button
              key={slide.id}
              sx={{
                ...styles.slideDot,
                ...(index === activeIndex ? styles.slideDotActive : {}),
              }}
              aria-label={`Show hero slide ${index + 1}`}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </Box>
      ) : null}
    </Box>
  );
};

export default Hero;
