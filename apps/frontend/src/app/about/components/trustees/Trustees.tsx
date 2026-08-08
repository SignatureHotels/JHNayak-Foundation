import { Box, Typography } from '@mui/material';
import { ABOUT_TRUSTEES_SECTION } from '../../utils/constants';
import type {
  AboutTrusteeMember,
  AboutTrusteesSectionContent,
} from '../../utils/types';
import { resolveMediaUrl } from '../../../../utils/media-url';
import { useTrusteesStyles } from './Trustees.styles';

type TrusteesProps = {
  content?: AboutTrusteesSectionContent;
};

const roleLabel = (role: AboutTrusteeMember['role']) =>
  role === 'founder' ? 'Founder' : 'Trustee';

const Trustees = ({ content = ABOUT_TRUSTEES_SECTION }: TrusteesProps) => {
  const styles = useTrusteesStyles();
  const founder = content.members.find((m) => m.role === 'founder');
  const trustees = content.members.filter((m) => m.role === 'trustee');

  return (
    <Box component="section" sx={styles.section} aria-label="Founder and trustees">
      <Box sx={styles.container}>
        <Box sx={styles.header}>
          <Typography component="p" sx={styles.eyebrow}>
            {content.eyebrow}
          </Typography>
          <Typography component="h2" sx={styles.heading}>
            {content.heading}
          </Typography>
          {content.subheading ? (
            <Typography component="p" sx={styles.subheading}>
              {content.subheading}
            </Typography>
          ) : null}
        </Box>

        {founder ? (
          <Box sx={styles.founderWrap}>
            <Box sx={styles.founderCard}>
              <Box sx={styles.founderMedia}>
                <Box
                  component="span"
                  sx={styles.founderBadge}
                  aria-hidden
                >
                  {roleLabel(founder.role)}
                </Box>
                <Box
                  component="img"
                  src={resolveMediaUrl(founder.imageSrc)}
                  alt={founder.imageAlt}
                  sx={styles.founderImage}
                />
              </Box>
              <Box sx={styles.founderContent}>
                <Typography component="h3" sx={styles.founderName}>
                  {founder.name}
                </Typography>
                <Typography component="p" sx={styles.founderTitle}>
                  {founder.title}
                </Typography>
                <Typography component="p" sx={styles.founderBio}>
                  {founder.bio}
                </Typography>
              </Box>
            </Box>
          </Box>
        ) : null}

        {trustees.length > 0 ? (
          <Box sx={styles.trusteesGrid}>
            {trustees.map((trustee) => (
              <Box key={trustee.id} sx={styles.trusteeCard}>
                <Box sx={styles.trusteeMedia}>
                  <Box component="span" sx={styles.trusteeBadge} aria-hidden>
                    {roleLabel(trustee.role)}
                  </Box>
                  <Box
                    component="img"
                    src={resolveMediaUrl(trustee.imageSrc)}
                    alt={trustee.imageAlt}
                    sx={styles.trusteeImage}
                  />
                </Box>
                <Box sx={styles.trusteeContent}>
                  <Typography component="h3" sx={styles.trusteeName}>
                    {trustee.name}
                  </Typography>
                  <Typography component="p" sx={styles.trusteeTitle}>
                    {trustee.title}
                  </Typography>
                  <Typography component="p" sx={styles.trusteeBio}>
                    {trustee.bio}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        ) : null}
      </Box>
    </Box>
  );
};

export default Trustees;
