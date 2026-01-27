import { useState, MouseEvent } from 'react';
import { Box, Typography, Collapse, IconButton, Popover, Modal, Button } from '@mui/material';
import { Icon } from '@mdi/react';
import { mdiChevronDown, mdiCircleSmall, mdiDotsVertical, mdiDeleteOutline } from '@mdi/js';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { ReportCategory } from '../../utils/types';
import { useReportCategoryCardStyles } from './ReportsCards.styles';
import { useDeleteCompanyReport } from '../../../../api-hooks/reports/useCompanyReports';

interface ReportCategoryCardProps {
  category: ReportCategory;
  onToggle: () => void;
  onSubItemClick: (reportId: string) => void;
  selectedReportId?: string;
}

const ReportCategoryCard = ({
  category,
  onToggle,
  onSubItemClick,
  selectedReportId,
}: ReportCategoryCardProps) => {
  const styles = useReportCategoryCardStyles();
  const { mutate: deleteReport } = useDeleteCompanyReport();

  // Menu state
  const [menuAnchorEl, setMenuAnchorEl] = useState<HTMLElement | null>(null);
  const [reportToDelete, setReportToDelete] = useState<{ id: string; label: string } | null>(null);

  // Modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleMenuOpen = (event: MouseEvent<HTMLElement>, reportId: string, label: string) => {
    event.stopPropagation();
    setMenuAnchorEl(event.currentTarget);
    setReportToDelete({ id: reportId, label });
  };

  const handleMenuClose = (event?: MouseEvent) => {
    if (event) event.stopPropagation();
    setMenuAnchorEl(null);
  };

  const handleDeleteClick = (event: MouseEvent) => {
    event.stopPropagation();
    handleMenuClose();
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (reportToDelete) {
      deleteReport(Number(reportToDelete.id));
    }
    setIsDeleteModalOpen(false);
    setReportToDelete(null);
  };

  return (
    <CardLayout variant="black" sx={{ ...styles.container, ...(category.isActive && styles.activeContainer) }}>
      <Box sx={styles.cardContent} onClick={onToggle}>
        <Box sx={styles.reportItemHeader}>
          <Box sx={styles.getReportIcon(category.iconColor)}>
            <Typography variant="caption" sx={styles.reportIconText}>
              {category.iconInitials}
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ ...styles.reportLabel, ...(category.isActive && styles.activeReportLabel) }}>
            {category.label}
          </Typography>
          <Box sx={styles.getExpandIcon(!!category.isExpanded)}>
            <Icon path={mdiChevronDown} size={0.8} />
          </Box>
        </Box>
      </Box>

      <Collapse in={category.isExpanded} timeout="auto" unmountOnExit>
        <Box sx={styles.subItemsContainer}>
          {category.subItems?.map((item) => (
            <Box
              key={item.id}
              className="sub-item"
              sx={{
                ...styles.subItem,
                ...(selectedReportId === item.id && styles.activeContainer),
              }}
              onClick={() => onSubItemClick(item.id)}
            >
              <Box sx={styles.subItemArrow}>
                <Icon path={mdiCircleSmall} size={0.8} />
              </Box>
              <Typography
                variant="body2"
                sx={{
                  ...styles.subItemLabel,
                  ...(selectedReportId === item.id && { fontWeight: 'bold', color: 'primary.main' }),
                }}
              >
                {item.label}
              </Typography>

              <Box sx={styles.subItemActions}>
                <IconButton
                  size="small"
                  sx={styles.actionButton}
                  onClick={(e) => handleMenuOpen(e, item.id, item.label)}
                >
                  <Icon path={mdiDotsVertical} size={0.8} />
                </IconButton>
              </Box>
            </Box>
          ))}
        </Box>
      </Collapse>

      {/* Actions Menu */}
      <Popover
        open={Boolean(menuAnchorEl)}
        anchorEl={menuAnchorEl}
        onClose={(e: any) => handleMenuClose(e)}
        onClick={(e) => e.stopPropagation()}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: {
            backgroundColor: '#1E1E1E',
            backgroundImage: 'none',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
          }
        }}
      >
        <Box sx={styles.deleteMenuButton} onClick={handleDeleteClick}>
          <Icon path={mdiDeleteOutline} size={0.7} className="delete-icon" />
          <Typography variant="body2">Delete</Typography>
        </Box>
      </Popover>

      {/* Delete Confirmation Modal */}
      <Modal
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        aria-labelledby="delete-report-modal"
      >
        <Box sx={styles.confirmationModal}>
          <Typography variant="h6" sx={styles.modalHeader}>
            Delete report?
          </Typography>
          <Typography variant="body2" sx={styles.modalBody}>
            This will delete <strong>{reportToDelete?.label}</strong>.
          </Typography>
          <Box sx={styles.modalFooter}>
            <Button
              variant="outlined"
              onClick={() => setIsDeleteModalOpen(false)}
              sx={styles.cancelButton}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={confirmDelete}
              sx={styles.deleteButton}
            >
              Delete
            </Button>
          </Box>
        </Box>
      </Modal>
    </CardLayout>
  );
};

export default ReportCategoryCard;
