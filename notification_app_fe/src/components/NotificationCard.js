import { Box, Button, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CircleIcon from '@mui/icons-material/Circle';

const typePalette = {
  Placement: { bg: '#d1fae5', fg: '#047857' },
  Result: { bg: '#fef3c7', fg: '#b45309' },
  Event: { bg: '#dbeafe', fg: '#1d4ed8' },
};

const formatDate = (value) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));

const NotificationCard = ({ notification, onMarkRead, actions, rankLabel }) => {
  const typeStyle = typePalette[notification.type] || {
    bg: '#e2e8f0',
    fg: '#334155',
  };

  return (
    <Card
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderLeft: notification.read ? '6px solid #94a3b8' : '6px solid #0f766e',
        opacity: notification.read ? 0.92 : 1,
      }}
    >
      {!notification.read ? (
        <Box
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 12,
            height: 12,
            borderRadius: '50%',
            color: 'secondary.main',
          }}
        >
          <CircleIcon sx={{ fontSize: 12 }} />
        </Box>
      ) : null}

      <CardContent>
        <Stack spacing={2}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="flex-start"
            spacing={2}
          >
            <Stack spacing={1} sx={{ flex: 1 }}>
              <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
                <Chip
                  label={notification.type}
                  size="small"
                  sx={{
                    backgroundColor: typeStyle.bg,
                    color: typeStyle.fg,
                    fontWeight: 700,
                  }}
                />
                <Chip
                  label={notification.read ? 'Viewed' : 'Unviewed'}
                  size="small"
                  variant={notification.read ? 'outlined' : 'filled'}
                  color={notification.read ? 'default' : 'primary'}
                />
                {typeof rankLabel !== 'undefined' ? (
                  <Chip
                    label={`#${rankLabel}`}
                    size="small"
                    sx={{ backgroundColor: '#111827', color: '#fff', fontWeight: 700 }}
                  />
                ) : null}
              </Stack>

              <Typography variant="h6" component="h3" sx={{ fontWeight: 800 }}>
                {notification.message}
              </Typography>
            </Stack>

            {actions}
          </Stack>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1.5}
          >
            <Typography variant="body2" color="text.secondary">
              {notification.studentIds?.length
                ? `Student IDs: ${notification.studentIds.join(', ')}`
                : 'Audience: All students'}
            </Typography>

            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
              <Stack direction="row" spacing={0.5} alignItems="center">
                <AccessTimeIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {formatDate(notification.createdAt)}
                </Typography>
              </Stack>

              {!notification.read && onMarkRead ? (
                <Button variant="contained" size="small" onClick={onMarkRead}>
                  Mark as read
                </Button>
              ) : null}
            </Stack>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default NotificationCard;
