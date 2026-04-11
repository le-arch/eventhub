import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Container, Typography, Button, Box, Grid, Paper, Chip, Stack } from '@mui/material';
import {
  EventAvailable as EventIcon,
  Groups as GroupsIcon,
  Celebration as CelebrationIcon,
  TrendingUp as TrendingIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import type { JSX } from 'react';
import { format } from 'date-fns';
import api from '../services/api';

interface Feature {
  icon: JSX.Element;
  title: string;
  description: string;
  color: string;
}

interface HomeEvent {
  id: string;
  title: string;
  location: string;
  category: string;
  startTime: string;
  attendeeCount: number;
}

const features: Feature[] = [
  {
    icon: <EventIcon sx={{ fontSize: 48 }} />,
    title: 'Discover Events',
    description: 'Find the best events happening near you, from concerts to workshops.',
    color: '#6366f1',
  },
  {
    icon: <GroupsIcon sx={{ fontSize: 48 }} />,
    title: 'Connect with People',
    description: 'Meet new people who share your interests and passions.',
    color: '#ec489a',
  },
  {
    icon: <CelebrationIcon sx={{ fontSize: 48 }} />,
    title: 'Create Memories',
    description: 'Create and share unforgettable experiences with your community.',
    color: '#10b981',
  },
  {
    icon: <TrendingIcon sx={{ fontSize: 48 }} />,
    title: 'Trending Events',
    description: 'Stay updated with the most popular and trending events.',
    color: '#f59e0b',
  },
];

export default function HomePage() {
  const { data: categories = [] } = useQuery({
    queryKey: ['home-categories'],
    queryFn: () => api.getCategories().then((res) => res.data.categories),
  });

  const { data: eventsData } = useQuery({
    queryKey: ['home-events'],
    queryFn: () => api.getEvents({ limit: 6 }).then((res) => res.data),
  });

  const events: HomeEvent[] = eventsData?.events || [];

  return (
    <Box>
      <Box
        sx={{
          background: 'linear-gradient(135deg, #6366f1 0%, #ec489a 100%)',
          color: 'white',
          py: 12,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="lg">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <Typography variant="h1" sx={{ fontSize: { xs: '2.5rem', md: '4rem' }, fontWeight: 800, mb: 2, textAlign: 'center' }}>
              Discover Amazing Events
            </Typography>
            <Typography variant="h5" sx={{ mb: 4, textAlign: 'center', opacity: 0.9, maxWidth: 700, mx: 'auto' }}>
              Find, create, and join events that match your interests. Build your community and share unforgettable moments.
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Button component={Link} to="/events" variant="contained" size="large" sx={{ bgcolor: 'white', color: 'primary.main' }}>
                Explore Events
              </Button>
              <Button component={Link} to="/categories" variant="outlined" size="large" sx={{ borderColor: 'white', color: 'white' }}>
                Browse Categories
              </Button>
            </Box>
          </motion.div>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="overline" color="text.secondary">Live events</Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>{eventsData?.count || 0}</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="overline" color="text.secondary">Active categories</Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>{categories.length}</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="overline" color="text.secondary">Start hosting</Typography>
              <Button component={Link} to="/create-event" endIcon={<ArrowForwardIcon />}>
                Create your first event
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>Upcoming events</Typography>
        <Grid container spacing={3}>
          {events.map((event) => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={event.id}>
              <Paper sx={{ p: 3, height: '100%' }}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Chip label={event.category} size="small" />
                  <Typography variant="caption">{event.attendeeCount} going</Typography>
                </Stack>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>{event.title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {event.location} • {format(new Date(event.startTime), 'EEE, MMM d • h:mm a')}
                </Typography>
                <Button component={Link} to={`/events/${event.id}`} size="small">View details</Button>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, textAlign: 'center', mb: 1 }}>Why Choose EventHub?</Typography>
        <Typography variant="body1" sx={{ textAlign: 'center', color: 'text.secondary', mb: 6, maxWidth: 600, mx: 'auto' }}>
          We make it easy to discover, create, and manage events that bring people together.
        </Typography>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: index * 0.1 }} viewport={{ once: true }}>
                <Paper sx={{ p: 4, textAlign: 'center', height: '100%' }}>
                  <Box sx={{ color: feature.color, mb: 2 }}>{feature.icon}</Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>{feature.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{feature.description}</Typography>
                </Paper>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
