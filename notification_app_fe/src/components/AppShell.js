import Link from 'next/link';

import MenuBookIcon from '@mui/icons-material/MenuBook';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import StarIcon from '@mui/icons-material/Star';
import { AppBar, Badge, Box, Button, Container, Stack, Toolbar, Typography } from '@mui/material';

const AppShell = ({ unreadCount = 0, children }) => {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at top left, rgba(15,118,110,0.18), transparent 28%), radial-gradient(circle at top right, rgba(180,83,9,0.12), transparent 25%), linear-gradient(180deg, #fbf8f2 0%, #f4efe7 100%)',
      }}
    >
      <AppBar position="sticky" elevation={0}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: 76, display: 'flex', gap: 2 }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexGrow: 1 }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 3,
                  display: 'grid',
                  placeItems: 'center',
                  background: 'linear-gradient(135deg, #0f766e 0%, #14532d 100%)',
                  color: '#fff',
                }}
              >
                <MenuBookIcon fontSize="small" />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
                  Campus Notification Platform
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                  Real-time placement, event, and result updates
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="flex-end">
              <Button
                component={Link}
                href="/"
                color="inherit"
                startIcon={<NotificationsActiveIcon />}
                sx={{ color: '#fff' }}
              >
                Notifications
              </Button>
              <Button
                component={Link}
                href="/priority"
                color="inherit"
                startIcon={<StarIcon />}
                sx={{ color: '#fff' }}
              >
                Priority Inbox
              </Button>
              <Badge
                badgeContent={unreadCount}
                color="secondary"
                overlap="circular"
                sx={{ alignSelf: 'center', '& .MuiBadge-badge': { fontWeight: 700 } }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    border: '1px solid rgba(255,255,255,0.18)',
                    color: '#fff',
                  }}
                >
                  <NotificationsActiveIcon fontSize="small" />
                </Box>
              </Badge>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        {children}
      </Container>
    </Box>
  );
};

export default AppShell;
