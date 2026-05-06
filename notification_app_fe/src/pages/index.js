import { useEffect, useState } from 'react';

import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import RefreshIcon from '@mui/icons-material/Refresh';
import { Alert, Box, Button, Grid, Stack, Typography } from '@mui/material';

import AppShell from '@/components/AppShell';
import ErrorState from '@/components/ErrorState';
import FilterBar from '@/components/FilterBar';
import LoadingState from '@/components/LoadingState';
import NotificationCard from '@/components/NotificationCard';
import PaginationBar from '@/components/PaginationBar';
import { notificationsApi } from '@/lib/api';
import { destroyNotificationSocket, ensureSocketServer, getNotificationSocket } from '@/lib/socket';

const notificationTypes = ['All', 'Placement', 'Result', 'Event'];

const NotificationPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(8);
  const [type, setType] = useState('All');
  const [readStatus, setReadStatus] = useState('all');
  const [total, setTotal] = useState(0);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const [refreshTick, setRefreshTick] = useState(0);
  const [socketState, setSocketState] = useState('connecting');

  useEffect(() => {
    let active = true;

    const loadNotifications = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await notificationsApi.list({
          page,
          limit,
          type: type === 'All' ? undefined : type,
          read:
            readStatus === 'all'
              ? undefined
              : readStatus === 'read'
                ? 'true'
                : 'false',
        });

        if (!active) {
          return;
        }

        setNotifications(response.data || []);
        setTotal(response.total || 0);
        setUnreadTotal(response.unreadTotal || 0);
      } catch (fetchError) {
        if (active) {
          setError(fetchError.message || 'Failed to load notifications');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadNotifications();

    return () => {
      active = false;
    };
  }, [page, limit, type, readStatus, refreshTick]);

  useEffect(() => {
    let mounted = true;
    let socket;

    const setupSocket = async () => {
      await ensureSocketServer();
      socket = getNotificationSocket();

      if (!socket || !mounted) {
        return;
      }

      socket.on('connect', () => {
        if (mounted) {
          setSocketState('connected');
        }
      });

      socket.on('disconnect', () => {
        if (mounted) {
          setSocketState('disconnected');
        }
      });

      socket.on('notification:new', () => {
        if (mounted) {
          setRefreshTick((value) => value + 1);
        }
      });

      socket.connect();
    };

    setupSocket().catch(() => {
      if (mounted) {
        setSocketState('disconnected');
      }
    });

    return () => {
      mounted = false;
      destroyNotificationSocket();
    };
  }, []);

  const handleMarkRead = async (notificationId) => {
    try {
      await notificationsApi.markAsRead(notificationId);
      setRefreshTick((value) => value + 1);
    } catch (markError) {
      setError(markError.message || 'Unable to update notification');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setRefreshTick((value) => value + 1);
    } catch (markError) {
      setError(markError.message || 'Unable to update notifications');
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <AppShell unreadCount={unreadTotal}>
      <Stack spacing={4}>
        <Box
          sx={{
            borderRadius: 5,
            p: { xs: 3, md: 4 },
            background:
              'linear-gradient(135deg, rgba(15,118,110,0.96) 0%, rgba(20,83,45,0.92) 48%, rgba(9,59,46,0.94) 100%)',
            color: '#fff',
            boxShadow: '0 24px 60px rgba(15, 23, 42, 0.18)',
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography variant="overline" sx={{ letterSpacing: 3, opacity: 0.82 }}>
                Campus notices
              </Typography>
              <Typography variant="h3" sx={{ mt: 0.5, mb: 1.25 }}>
                Placement, result, and event alerts in one place.
              </Typography>
              <Typography sx={{ maxWidth: 720, color: 'rgba(255,255,255,0.84)' }}>
                Monitor unread updates, switch filters instantly, and keep the campus inbox in
                sync with socket-driven real-time notifications.
              </Typography>
            </Grid>

            <Grid item xs={12} md={4}>
              <Stack spacing={1.5} alignItems={{ xs: 'flex-start', md: 'flex-end' }}>
                <Alert
                  severity={socketState === 'connected' ? 'success' : 'warning'}
                  sx={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.92)' }}
                >
                  Socket status: {socketState}
                </Alert>
                <Button
                  variant="contained"
                  color="secondary"
                  startIcon={<NotificationsActiveIcon />}
                  onClick={handleMarkAllRead}
                >
                  Mark all as read
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Box>

        <FilterBar
          type={type}
          readStatus={readStatus}
          limit={limit}
          onTypeChange={(value) => {
            setPage(1);
            setType(value);
          }}
          onReadStatusChange={(value) => {
            setPage(1);
            setReadStatus(value);
          }}
          onLimitChange={(value) => {
            setPage(1);
            setLimit(value);
          }}
        />

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <Alert severity="info" sx={{ flex: 1 }}>
            Showing {notifications.length} notification{notifications.length === 1 ? '' : 's'} on
            this page.
          </Alert>
          <Alert severity="warning" sx={{ flex: 1 }}>
            Unread notifications across the inbox: {unreadTotal}
          </Alert>
        </Stack>

        {loading ? <LoadingState /> : null}

        {!loading && error ? (
          <ErrorState message={error} onRetry={() => setRefreshTick((value) => value + 1)} />
        ) : null}

        {!loading && !error && notifications.length === 0 ? (
          <Box
            sx={{
              borderRadius: 4,
              p: 5,
              backgroundColor: 'rgba(255,255,255,0.72)',
              textAlign: 'center',
            }}
          >
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
              No notifications found
            </Typography>
            <Typography color="text.secondary">
              Try a different filter or page size to view other records.
            </Typography>
          </Box>
        ) : null}

        {!loading && !error && notifications.length > 0 ? (
          <Stack spacing={2}>
            {notifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                onMarkRead={
                  notification.read ? null : () => handleMarkRead(notification.id)
                }
              />
            ))}

            <PaginationBar
              page={page}
              totalPages={totalPages}
              total={total}
              limit={limit}
              onPageChange={setPage}
            />
          </Stack>
        ) : null}

        <Button
          startIcon={<RefreshIcon />}
          variant="text"
          onClick={() => setRefreshTick((value) => value + 1)}
          sx={{ alignSelf: 'flex-start' }}
        >
          Refresh inbox
        </Button>
      </Stack>
    </AppShell>
  );
};

export default NotificationPage;
