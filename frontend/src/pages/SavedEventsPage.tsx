import { Container, Typography, Grid, Box } from '@mui/material';
import { useSavedEvents } from '../hooks/useEvents';
import { useAuthStore } from '../stores/authStore';
import EventCard from '../components/EventCard';
import type { Event } from '../types';

export default function SavedEventsPage() {
  const { isAuthenticated } = useAuthStore();
  const { data: events = [] } = useSavedEvents(isAuthenticated);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>Saved events</Typography>
      {events.length === 0 ? (
        <Box sx={{ py: 4 }}>
          <Typography color="text.secondary">You have not saved any events yet.</Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {events.map((event: Event, index: number) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={event.id}>
              <EventCard event={event} index={index} />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
