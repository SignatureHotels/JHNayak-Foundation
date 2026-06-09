import { Box, IconButton, Menu, MenuItem, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiDotsVertical } from '@mdi/js';
import { useState } from 'react';
import type { MouseEvent } from 'react';
import { CardLayout } from '../../../../components/card-layout';
import { DocumentViewMode, QuarterlyReportGroup } from '../../utils/types';
import { useMicroPortCardStyles } from './MicroPort.styles';

interface MicroPortCardProps {
  group: QuarterlyReportGroup;
  isSelected: boolean;
  onGroupSelect: (group: QuarterlyReportGroup) => void;
  onDocumentSummarySelect: (group: QuarterlyReportGroup) => void;
  onDocumentPdfSelect: (group: QuarterlyReportGroup) => void;
  documentViewMode: DocumentViewMode;
  quarterColor: string;
}

const MicroPortCard = ({
  group,
  isSelected,
  onGroupSelect,
  onDocumentSummarySelect,
  onDocumentPdfSelect,
  documentViewMode,
  quarterColor,
}: MicroPortCardProps) => {
  const styles = useMicroPortCardStyles();
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const isMenuOpen = Boolean(menuAnchorEl);

  const handleClick = () => {
    onGroupSelect(group);
  };

  const handleMenuOpen = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setMenuAnchorEl(event.currentTarget);
  };

  const handleSummaryClick = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    if (isDocument) {
      onDocumentSummarySelect(group);
    } else {
      onGroupSelect(group);
    }
    setMenuAnchorEl(null);
  };

  const handlePdfClick = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    onDocumentPdfSelect(group);
    setMenuAnchorEl(null);
  };

  // Determine the display title. 
  // If the group contains exactly one report and it's a DOCUMENT type, use its actual title.
  const isDocument = group.reports.length === 1 && group.reports[0].transcript_type?.toUpperCase() === 'DOCUMENT';
  const title = isDocument
    ? group.reports[0].title
    : `Q${group.quarter.replace('Q', '')} ${group.year} Earnings`;

  return (
    <CardLayout
      variant="black"
      onClick={handleClick}
      sx={styles.getReportCard(isSelected)}
    >
      <Box sx={styles.reportContent}>
        <Box sx={styles.getQuarterIcon(quarterColor)}>
          <Typography sx={styles.quarterText}>{group.quarter}</Typography>
        </Box>
        <Box sx={styles.reportText}>
          <Typography sx={styles.getReportTitle(isSelected)}>
            {title}
          </Typography>
          <Typography sx={styles.reportDate}>{group.date}</Typography>
        </Box>
        {isDocument && (
          <Box sx={styles.cardActions}>
            <IconButton
              size="small"
              aria-label="Open document actions"
              aria-controls={isMenuOpen ? `transcript-card-menu-${group.id}` : undefined}
              aria-haspopup="menu"
              aria-expanded={isMenuOpen ? 'true' : undefined}
              onClick={handleMenuOpen}
              sx={styles.menuButton}
            >
              <Icon path={mdiDotsVertical} size={0.8} />
            </IconButton>
            <Menu
              id={`transcript-card-menu-${group.id}`}
              anchorEl={menuAnchorEl}
              open={isMenuOpen}
              onClose={() => setMenuAnchorEl(null)}
              onClick={(event) => event.stopPropagation()}
              slotProps={{
                paper: {
                  sx: styles.menuPaper,
                },
              }}
            >
              <MenuItem
                onClick={handleSummaryClick}
                selected={isSelected && documentViewMode === 'summary'}
                sx={styles.menuItem}
              >
                Summary
              </MenuItem>
              <MenuItem
                onClick={handlePdfClick}
                selected={isSelected && documentViewMode === 'pdf'}
                sx={styles.menuItem}
              >
                PDF
              </MenuItem>
            </Menu>
          </Box>
        )}
      </Box>
    </CardLayout>
  );
};

export default MicroPortCard;
