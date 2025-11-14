import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { useSectionHeaderStyles } from './Sectionheader.styles';

interface SectionHeaderProps {
  title: string;
  rightComponent?: ReactNode;
  innerHeader?: boolean;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  rightComponent,
  innerHeader = false,
}) => {
  const styles = useSectionHeaderStyles();
  return (
    <Box sx={styles.root}>
      <Box>
        <Typography variant={innerHeader ? 'h4' : 'h3'} color="whiteText">
          {title}
        </Typography>
      </Box>
      <Box>{rightComponent}</Box>
    </Box>
  );
};

export default SectionHeader;
