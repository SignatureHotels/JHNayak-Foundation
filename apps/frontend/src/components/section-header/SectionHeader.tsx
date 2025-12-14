import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { useSectionHeaderStyles } from './Sectionheader.styles';
import { FadeWrapper } from '../fade-wrapper';

interface SectionHeaderProps {
  title?: string | ReactNode;
  leftComponent?: ReactNode;
  rightComponent?: ReactNode;
  innerHeader?: boolean;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  leftComponent,
  rightComponent,
  innerHeader = false,
}) => {
  const styles = useSectionHeaderStyles();
  return (
    <FadeWrapper>
      <Box sx={styles.root}>
        <Box>
          {leftComponent ? (
            leftComponent
          ) : title ? (
            typeof title === 'string' ? (
              <Typography variant={innerHeader ? 'h4' : 'h3'} color="whiteText">
                {title}
              </Typography>
            ) : (
              title
            )
          ) : null}
        </Box>
        <Box>{rightComponent}</Box>
      </Box>
    </FadeWrapper>
  );
};

export default SectionHeader;
