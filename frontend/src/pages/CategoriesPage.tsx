import { useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Box,
  Chip,
  CircularProgress,
} from '@mui/material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import categoriesApi from '../services/api';
import eventsApi from '../services/api';

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  eventCount?: number;
}

interface Event {
  id: string;
  title: string;
  category: string;
  [key: string]: unknown;
}

export default function CategoriesPage() {
  const navigate = useNavigate();
  const [categoryEventCounts, setCategoryEventCounts] = useState<Record<string, number>>({});

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getCategories().then(res => res.data.categories),
  });

  // Fetch events separately and update counts using useEffect
  const { data: events, isLoading: eventsLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => eventsApi.getEvents({ limit: 100 }).then(res => res.data.events),
  });

  // Update category event counts when events data changes
  useState(() => {
    if (events && events.length > 0) {
      const counts: Record<string, number> = {};
      events.forEach((event: Event) => {
        counts[event.category] = (counts[event.category] || 0) + 1;
      });
      setCategoryEventCounts(counts);
    }
  });

  if (categoriesLoading || eventsLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography
          variant="h3"
          sx={{
            fontWeight: 700,
            mb: 1,
            background: 'linear-gradient(135deg, #6366f1 0%, #ec489a 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent',
          }}
        >
          Explore Categories
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Discover events by category and find what interests you
        </Typography>
      </motion.div>

      <Grid container spacing={3}>
        {categories?.map((category: Category, index: number) => (
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={category.id}>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              whileHover={{ y: -8 }}
            >
              <Card
                sx={{
                  borderRadius: 4,
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  '&:hover': {
                    boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
                  },
                }}
                onClick={() => navigate(`/events?category=${category.slug}`)}
              >
                <CardActionArea>
                  <Box
                    sx={{
                      height: 120,
                      background: `linear-gradient(135deg, ${category.color}20, ${category.color}40)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                    }}
                  >
                    <Box
                      component="span"
                      sx={{
                        fontSize: 48,
                        filter: 'drop-shadow(2px 4px 8px rgba(0,0,0,0.1))',
                      }}
                    >
                      {category.icon ? `🎨` : '📌'}
                    </Box>
                    {categoryEventCounts[category.name] > 0 && (
                      <Chip
                        label={`${categoryEventCounts[category.name]} events`}
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: 12,
                          right: 12,
                          backgroundColor: category.color,
                          color: 'white',
                          fontWeight: 500,
                        }}
                      />
                    )}
                  </Box>
                  <CardContent>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        mb: 0.5,
                        color: category.color,
                      }}
                    >
                      {category.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {category.description || `Explore ${category.name} events and gatherings`}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Chip
                        label={`${categoryEventCounts[category.name] || 0} events`}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}