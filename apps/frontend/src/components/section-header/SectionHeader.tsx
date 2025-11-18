import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { useSectionHeaderStyles } from './Sectionheader.styles';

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
  );
};

export default SectionHeader;
