import { FormControl, Grid, InputLabel, MenuItem, Select, Stack, Typography } from '@mui/material';

const typeOptions = ['All', 'Placement', 'Result', 'Event'];
const readOptions = [
  { label: 'All', value: 'all' },
  { label: 'Unread only', value: 'unread' },
  { label: 'Read only', value: 'read' },
];

const FilterBar = ({ type, readStatus, limit, onTypeChange, onReadStatusChange, onLimitChange }) => {
  return (
    <Grid container spacing={2} sx={{ mb: 3 }}>
      <Grid item xs={12} md={5}>
        <Stack spacing={0.5}>
          <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
            Filter by type
          </Typography>
          <FormControl fullWidth size="small">
            <InputLabel id="notification-type-label">Type</InputLabel>
            <Select
              labelId="notification-type-label"
              label="Type"
              value={type}
              onChange={(event) => onTypeChange(event.target.value)}
            >
              {typeOptions.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Grid>

      <Grid item xs={12} md={4}>
        <Stack spacing={0.5}>
          <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
            Read state
          </Typography>
          <FormControl fullWidth size="small">
            <InputLabel id="notification-read-label">Status</InputLabel>
            <Select
              labelId="notification-read-label"
              label="Status"
              value={readStatus}
              onChange={(event) => onReadStatusChange(event.target.value)}
            >
              {readOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Grid>

      <Grid item xs={12} md={3}>
        <Stack spacing={0.5}>
          <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
            Page size
          </Typography>
          <FormControl fullWidth size="small">
            <InputLabel id="notification-limit-label">Limit</InputLabel>
            <Select
              labelId="notification-limit-label"
              label="Limit"
              value={limit}
              onChange={(event) => onLimitChange(Number(event.target.value))}
            >
              {[5, 8, 10, 15].map((option) => (
                <MenuItem key={option} value={option}>
                  {option} per page
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Grid>
    </Grid>
  );
};

export default FilterBar;
