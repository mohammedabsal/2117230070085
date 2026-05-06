import { useEffect, useState } from 'react';

import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import { Alert, Box, Chip, Grid, Stack, Typography } from '@mui/material';

import AppShell from '@/components/AppShell';
import ErrorState from '@/components/ErrorState';
import LoadingState from '@/components/LoadingState';
import NotificationCard from '@/components/NotificationCard';
import { notificationsApi } from '@/lib/api';
import { buildPriorityInbox } from '@/utils/priorityInbox';

const PriorityPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [priorityNotifications, setPriorityNotifications] = useState([]);

  useEffect(() => {
    let active = true;

    const loadPriorityNotifications = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await notificationsApi.list({ limit: 1000 });
        const inbox = buildPriorityInbox(response.data || [], 10);

        if (active) {
          setPriorityNotifications(inbox);
        }
      } catch (fetchError) {
        if (active) {
          setError(fetchError.message || 'Unable to load priority inbox');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadPriorityNotifications();

    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell unreadCount={priorityNotifications.filter((item) => !item.read).length}>
      <Stack spacing={4}>
        <Box
          sx={{
            borderRadius: 5,
            p: { xs: 3, md: 4 },
            background:
              'linear-gradient(135deg, rgba(180,83,9,0.96) 0%, rgba(146,64,14,0.94) 55%, rgba(69,26,3,0.96) 100%)',
            color: '#fff',
            boxShadow: '0 24px 60px rgba(69, 26, 3, 0.18)',
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={8}>
              <Chip
                icon={<PriorityHighIcon />}
                label="Priority inbox"
                sx={{ backgroundColor: 'rgba(255,255,255,0.14)', color: '#fff', mb: 1 }}
              />
              <Typography variant="h3" sx={{ mb: 1 }}>
                Placement comes first, then results, then events.
              </Typography>
              <Typography sx={{ maxWidth: 760, color: 'rgba(255,255,255,0.84)' }}>
                The top 10 notifications are selected with a min-heap in O(n log k) time, so the
                list stays efficient even as the inbox grows.
              </Typography>
            </Grid>

            <Grid item xs={12} md={4}>
              <Alert severity="info" sx={{ backgroundColor: 'rgba(255,255,255,0.92)' }}>
                Higher priority notifications are selected before recency is applied as a tiebreak.
              </Alert>
            </Grid>
          </Grid>
        </Box>

        {loading ? <LoadingState label="Loading priority inbox" /> : null}

        {!loading && error ? <ErrorState message={error} /> : null}

        {!loading && !error && priorityNotifications.length === 0 ? (
          <Box
            sx={{
              borderRadius: 4,
              p: 5,
              backgroundColor: 'rgba(255,255,255,0.72)',
              textAlign: 'center',
            }}
          >
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
              Priority inbox is empty
            </Typography>
            <Typography color="text.secondary">
              Once notifications are created, the top 10 will appear here automatically.
            </Typography>
          </Box>
        ) : null}

        {!loading && !error && priorityNotifications.length > 0 ? (
          <Stack spacing={2}>
            {priorityNotifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                rankLabel={notification.priorityLabel}
              />
            ))}
          </Stack>
        ) : null}
      </Stack>
    </AppShell>
  );
};

export default PriorityPage;
