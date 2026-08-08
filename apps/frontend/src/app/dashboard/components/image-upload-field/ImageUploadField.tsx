import { useRef, useState } from 'react';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiImageOutline, mdiUpload, mdiVideoOutline } from '@mdi/js';
import { useUploadContentImage } from '../../../../api-hooks/content';
import { useToast } from '../../../../providers/ToastProvider';
import { resolveMediaUrl } from '../../../../utils/media-url';
import { themeColors } from '../../../../theme/palette';
import { useImageUploadFieldStyles } from './ImageUploadField.styles';

type ImageUploadFieldProps = {
  label: string;
  value: string;
  onChange: (url: string) => void;
  helperText?: string;
  accept?: string;
  mediaKind?: 'image' | 'video';
  uploadButtonLabel?: string;
  pasteLabel?: string;
  placeholder?: string;
};

const ImageUploadField = ({
  label,
  value,
  onChange,
  helperText,
  accept = 'image/jpeg,image/png,image/webp,image/gif',
  mediaKind = 'image',
  uploadButtonLabel,
  pasteLabel,
  placeholder,
}: ImageUploadFieldProps) => {
  const styles = useImageUploadFieldStyles();
  const inputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();
  const uploadMutation = useUploadContentImage();
  const [dragging, setDragging] = useState(false);

  const previewSrc = resolveMediaUrl(value);
  const isVideo = mediaKind === 'video';
  const emptyIcon = isVideo ? mdiVideoOutline : mdiImageOutline;
  const readableKind = isVideo ? 'video' : 'image';

  const uploadFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith(`${mediaKind}/`)) {
      showToast(`Please choose a ${readableKind} file`, 'error');
      return;
    }
    try {
      const result = await uploadMutation.mutateAsync(file);
      onChange(result.url);
      showToast(
        `${
          readableKind.charAt(0).toUpperCase() + readableKind.slice(1)
        } uploaded. Click Save changes to publish it on the site.`,
        'success'
      );
    } catch (err: unknown) {
      const maybeAxios = err as { response?: { data?: { message?: string } } };
      showToast(
        maybeAxios.response?.data?.message ?? `${readableKind} upload failed`,
        'error'
      );
    }
  };

  return (
    <Box sx={styles.root}>
      <Typography sx={styles.label}>{label}</Typography>
      {helperText ? (
        <Typography sx={styles.helper}>{helperText}</Typography>
      ) : null}

      <Box
        sx={{
          ...styles.dropzone,
          ...(dragging ? styles.dropzoneActive : {}),
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void uploadFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        {previewSrc ? (
          isVideo ? (
            <Box
              component="video"
              src={previewSrc}
              muted
              loop
              playsInline
              controls
              sx={styles.preview}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <Box
              component="img"
              src={previewSrc}
              alt=""
              sx={styles.preview}
              onClick={(e) => e.stopPropagation()}
            />
          )
        ) : (
          <Box sx={styles.emptyState}>
            <Icon
              path={emptyIcon}
              size={1.4}
              color={themeColors.neutralLight}
            />
            <Typography sx={styles.emptyText}>
              Drop a {readableKind} here or click to upload
            </Typography>
          </Box>
        )}

        <Box sx={styles.actions} onClick={(e) => e.stopPropagation()}>
          <Button
            sx={styles.uploadButton}
            startIcon={
              uploadMutation.isPending ? (
                <CircularProgress size={14} color="inherit" />
              ) : (
                <Icon path={mdiUpload} size={0.7} />
              )
            }
            disabled={uploadMutation.isPending}
            onClick={() => inputRef.current?.click()}
          >
            {uploadMutation.isPending
              ? 'Uploading…'
              : uploadButtonLabel ?? `Upload ${readableKind}`}
          </Button>
        </Box>
      </Box>

      <Box
        component="input"
        ref={inputRef}
        type="file"
        accept={accept}
        sx={{ display: 'none' }}
        onChange={(e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          void uploadFile(file);
          (e.target as HTMLInputElement).value = '';
        }}
      />

      <Box sx={styles.urlRow}>
        <Typography sx={styles.urlLabel}>
          {pasteLabel ?? `Or paste ${readableKind} path / URL`}
        </Typography>
        <Box
          component="input"
          sx={styles.urlInput}
          value={value}
          placeholder={placeholder ?? '/assets/hero-home.jpg or /uploads/...'}
          onChange={(e) => onChange(e.target.value)}
        />
      </Box>
    </Box>
  );
};

export default ImageUploadField;
