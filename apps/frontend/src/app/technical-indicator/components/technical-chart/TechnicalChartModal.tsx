import { ReactNode } from 'react';
import { Dialog, DialogContent } from '@mui/material';
import { useTechnicalChartStyles } from './TechnicalChart.styles';

type TechnicalChartModalProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

const TechnicalChartModal = ({
  open,
  onClose,
  children,
}: TechnicalChartModalProps) => {
  const styles = useTechnicalChartStyles();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{ sx: styles.modalPaper }}
    >
      <DialogContent sx={styles.modalContent}>{children}</DialogContent>
    </Dialog>
  );
};

export default TechnicalChartModal;
