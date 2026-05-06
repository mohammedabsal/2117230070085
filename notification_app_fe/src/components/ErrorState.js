import { Alert, AlertTitle, Button, Stack } from '@mui/material';

const ErrorState = ({ title = 'Unable to load notifications', message, onRetry }) => {
  return (
    <Alert
      severity="error"
      sx={{ borderRadius: 3, boxShadow: '0 12px 30px rgba(127,29,29,0.08)' }}
      action={
        onRetry ? (
          <Button color="inherit" size="small" onClick={onRetry}>
            Retry
          </Button>
        ) : null
      }
    >
      <AlertTitle>{title}</AlertTitle>
      <Stack spacing={0.5}>
        <span>{message || 'Please try again in a moment.'}</span>
      </Stack>
    </Alert>
  );
};

export default ErrorState;
