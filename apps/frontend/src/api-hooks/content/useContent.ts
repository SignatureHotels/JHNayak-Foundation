import { useMutation } from '@tanstack/react-query';
import { uploadContentImage } from '../../api/content';

export const useUploadContentImage = () => {
  return useMutation({
    mutationFn: uploadContentImage,
  });
};
