import { DialogTitle, IconButton, alpha } from '@mui/material';
import Icon from '@mdi/react';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { ComponentIcons } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';

interface ModalHeaderProps {
  title: string;
  onClose: () => void;
}

const useModalHeaderStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    dialogTitle: {
      backgroundColor: themeColors.black,
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingTop(3),
      ...commonStyles.paddingBottom(2),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    closeButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
    },
  };
};

const ModalHeader = ({ title, onClose }: ModalHeaderProps) => {
  const styles = useModalHeaderStyles();

  return (
    <DialogTitle sx={styles.dialogTitle}>
      <SectionHeader
        title={title}
        innerHeader={true}
        rightComponent={
          <IconButton onClick={onClose} sx={styles.closeButton} size="small">
            <Icon
              path={ComponentIcons.CLOSE}
              size={1}
              color={themeColors.white}
            />
          </IconButton>
        }
      />
    </DialogTitle>
  );
};

export default ModalHeader;
