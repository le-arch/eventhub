import { useMemo, useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  TextField,
  Box,
  Chip,
  CircularProgress,
  Pagination,
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEvents } from '../hooks/useEvents';
import EventCard from '../components/EventCard';
import type { Event } from '../types/index';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { useSearchParams } from 'react-router-dom';

export default function EventsPage() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';

  const [filters, setFilters] = useState({
    category: initialCategory,
    search: '',
    page: 1,
  });
  const limit = 12;

  const { data: categoriesData = [] } = useQuery({
    queryKey: ['categories-filter'],
    queryFn: () => api.getCategories().then((res) => res.data.categories),
  });

  const categories = useMemo(
    () => ['all', ...categoriesData.map((c: { slug: string }) => c.slug)],
    [categoriesData]
  );

  const { data, isLoading } = useEvents({
    category: filters.category !== 'all' ? filters.category : undefined,
    limit,
    offset: (filters.page - 1) * limit,
  });

  const handleCategoryChange = (category: string) => {
    setFilters({ ...filters, category, page: 1 });
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({ ...filters, search: event.target.value, page: 1 });
  };

  const filteredEvents =
    data?.events?.filter((event: Event) =>
      event.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      event.description.toLowerCase().includes(filters.search.toLowerCase())
    ) || [];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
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
          Discover Events
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Find and join the best events happening around you
        </Typography>
      </motion.div>

      <Box sx={{ mb: 4 }}>
        <TextField
          fullWidth
          placeholder="Search events by title or description..."
          value={filters.search}
          onChange={handleSearch}
          slotProps={{
            input: {
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            },
          }}
          sx={{ mb: 3 }}
        />

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {categories.map((category) => (
            <Chip
              key={category}
              label={category.charAt(0).toUpperCase() + category.slice(1)}
              onClick={() => handleCategoryChange(category)}
              color={filters.category === category ? 'primary' : 'default'}
              sx={{ textTransform: 'capitalize', transition: 'all 0.2s' }}
            />
          ))}
        </Box>
      </Box>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={3}>
            {filteredEvents.map((event: Event, index: number) => (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={event.id}>
                <EventCard event={event} index={index} />
              </Grid>
            ))}
          </Grid>

          {filteredEvents.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography variant="h6" color="text.secondary">
                No events found
              </Typography>
            </Box>
          )}

          {data?.count > limit && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={Math.ceil(data.count / limit)}
                page={filters.page}
                onChange={(_, page) => setFilters({ ...filters, page })}
                color="primary"
                size="large"
              />
            </Box>
          )}
        </>
      )}
    </Container>
  );
}
