import { Box, CircularProgress, Stack, Typography } from '@mui/material';

const LoadingState = ({ label = 'Loading notifications' }) => {
  return (
    <Box sx={{ py: 10 }}>
      <Stack spacing={2} alignItems="center" justifyContent="center">
        <CircularProgress thickness={4} />
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          {label}
        </Typography>
      </Stack>
    </Box>
  );
};

export default LoadingState;
