import { Box, Pagination, Stack, Typography } from '@mui/material';

const PaginationBar = ({ page, totalPages, total, limit, onPageChange }) => {
  if (totalPages <= 1) {
    return (
      <Box sx={{ pt: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Showing {total} notification{total === 1 ? '' : 's'}
        </Typography>
      </Box>
    );
  }

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      spacing={2}
      sx={{ pt: 3 }}
    >
      <Typography variant="body2" color="text.secondary">
        Showing {Math.min(total, (page - 1) * limit + 1)}-
        {Math.min(total, page * limit)} of {total}
      </Typography>

      <Pagination
        count={totalPages}
        page={page}
        onChange={(_, value) => onPageChange(value)}
        color="primary"
        shape="rounded"
      />
    </Stack>
  );
};

export default PaginationBar;
