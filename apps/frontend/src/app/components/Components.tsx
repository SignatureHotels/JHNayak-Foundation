import { Box, Chip, Grid, Typography, Button } from '@mui/material';
import { useComponentsStyles } from './useComponentsStyles';

const Components = () => {
  const styles = useComponentsStyles();
  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <Box sx={styles.chipsContainer}>
          <Typography variant="h6" color="greenText">
            Chips
          </Typography>
          <Chip color="gainChip" variant="outlined" label="Gain" />
          <Chip color="neutralChip" variant="outlined" label="Neutral" />
          <Chip color="lossChip" variant="outlined" label="Loss" />
          <Chip color="flagChip" variant="outlined" label="Flag" />
        </Box>
        <Box sx={styles.chipsContainer}>
          <Typography variant="h6" color="greenText">
            Typography
          </Typography>
          <Typography variant="h1" color="greenText">
            H1
          </Typography>
          <Typography variant="h2" color="greenText">
            H2
          </Typography>
          <Typography variant="h3" color="greenText">
            H3
          </Typography>
          <Typography variant="h4" color="greenText">
            H4
          </Typography>
          <Typography variant="h5" color="greenText">
            H5
          </Typography>
          <Typography variant="h6" color="greenText">
            H6
          </Typography>
          <Typography variant="body1" color="greenText">
            Body1
          </Typography>
          <Typography variant="body2" color="greenText">
            Body2
          </Typography>
          <Typography variant="button" color="greenText">
            Button
          </Typography>
        </Box>
        <Box sx={styles.chipsContainer}>
          <Typography variant="h6" color="greenText">
            Buttons
          </Typography>
          <Button variant="contained" color="primary">
            Primary
          </Button>
          <Button variant="contained" color="secondary">
            Secondary
          </Button>
          <Button variant="contained" disabled>
            Disabled
          </Button>
          <Button color="fairButton">Fair Button</Button>
        </Box>
      </Grid>
    </Grid>
  );
};

export default Components;
