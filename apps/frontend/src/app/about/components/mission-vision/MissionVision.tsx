import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiEyeOutline, mdiTarget } from '@mdi/js';
import { ABOUT_MISSION_VISION_SECTION } from '../../utils/constants';
import type {
  AboutMissionVisionCard,
  AboutMissionVisionSectionContent,
} from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import { useMissionVisionStyles } from './MissionVision.styles';

type MissionVisionProps = {
  content?: AboutMissionVisionSectionContent;
};

const iconPath = (icon: AboutMissionVisionCard['icon']) =>
  icon === 'eye' ? mdiEyeOutline : mdiTarget;

const MissionVision = ({
  content = ABOUT_MISSION_VISION_SECTION,
}: MissionVisionProps) => {
  const styles = useMissionVisionStyles();

  return (
    <Box
      component="section"
      sx={styles.section}
      aria-label="Mission and vision"
    >
      <Box sx={styles.container}>
        {content.cards.map((card) => {
          const isDark = card.variant === 'dark';

          return (
            <Box
              key={card.id}
              sx={isDark ? styles.cardDark : styles.cardLight}
            >
              <Box sx={isDark ? styles.iconWrapDark : styles.iconWrapLight}>
                <Icon
                  path={iconPath(card.icon)}
                  size={1}
                  color={isDark ? themeColors.white : themeColors.primary}
                />
              </Box>
              <Typography
                component="h3"
                sx={isDark ? styles.titleDark : styles.titleLight}
              >
                {card.title}
              </Typography>
              <Typography
                component="p"
                sx={isDark ? styles.bodyDark : styles.bodyLight}
              >
                {card.body}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default MissionVision;
