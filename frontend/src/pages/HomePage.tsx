import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Container, Typography, Button, Box, Grid, Paper } from '@mui/material';
import {
  EventAvailable as EventIcon,
  Groups as GroupsIcon,
  Celebration as CelebrationIcon,
  TrendingUp as TrendingIcon,
} from '@mui/icons-material';
import type { JSX } from 'react';

interface Feature {
  icon: JSX.Element;
  title: string;
  description: string;
  color: string;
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
  return (
    <Box>
      {/* Hero Section */}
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
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '2.5rem', md: '4rem' },
                fontWeight: 800,
                mb: 2,
                textAlign: 'center',
              }}
            >
              Discover Amazing Events
            </Typography>
            <Typography
              variant="h5"
              sx={{
                mb: 4,
                textAlign: 'center',
                opacity: 0.9,
                maxWidth: 600,
                mx: 'auto',
              }}
            >
              Find and join events that match your interests. Connect with amazing people and create unforgettable memories.
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
              <Button
                component={Link}
                to="/events"
                variant="contained"
                size="large"
                sx={{
                  bgcolor: 'white',
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' },
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                }}
              >
                Explore Events
              </Button>
              <Button
                component={Link}
                to="/create-event"
                variant="outlined"
                size="large"
                sx={{
                  borderColor: 'white',
                  color: 'white',
                  '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.1)' },
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                }}
              >
                Create Event
              </Button>
            </Box>
          </motion.div>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <Typography
            variant="h2"
            sx={{
              fontSize: { xs: '2rem', md: '2.5rem' },
              fontWeight: 700,
              textAlign: 'center',
              mb: 2,
            }}
          >
            Why Choose EventHub?
          </Typography>
          <Typography
            variant="body1"
            sx={{ textAlign: 'center', color: 'text.secondary', mb: 6, maxWidth: 600, mx: 'auto' }}
          >
            We make it easy to discover, create, and manage events that bring people together.
          </Typography>
        </motion.div>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Paper
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    height: '100%',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                    },
                  }}
                >
                  <Box sx={{ color: feature.color, mb: 2 }}>{feature.icon}</Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </Paper>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA Section */}
      <Box sx={{ bgcolor: 'grey.50', py: 8 }}>
        <Container maxWidth="md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Paper
              sx={{
                p: 6,
                textAlign: 'center',
                background: 'linear-gradient(135deg, #6366f1 0%, #ec489a 100%)',
                color: 'white',
              }}
            >
              <Typography variant="h3" sx={{ fontWeight: 700, mb: 2 }}>
                Ready to Get Started?
              </Typography>
              <Typography variant="body1" sx={{ mb: 4, opacity: 0.9 }}>
                Join thousands of people discovering amazing events every day.
              </Typography>
              <Button
                component={Link}
                to="/register"
                variant="contained"
                size="large"
                sx={{
                  bgcolor: 'white',
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' },
                  px: 4,
                  py: 1.5,
                }}
              >
                Sign Up Now
              </Button>
            </Paper>
          </motion.div>
        </Container>
      </Box>
    </Box>
  );
}