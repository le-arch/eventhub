import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Card,
  CardMedia,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Button,
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  BookmarkBorder as BookmarkBorderIcon,
  Bookmark as BookmarkIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import type { Event } from '../types';
import { useSaveEvent, useUnsaveEvent, useSavedEvents } from '../hooks/useEvents';
import { useAuthStore } from '../stores/authStore';
import FollowButton from './follows/FollowButton';

interface SavedEvent {
  id: string;
  eventId: string;
  event: Event;
  createdAt: Date;
}

const categoryColors: Record<string, string> = {
  conference: '#6366f1',
  workshop: '#10b981',
  meetup: '#f59e0b',
  party: '#ec489a',
  concert: '#ef4444',
  sports: '#14b8a6',
  food: '#f97316',
  art: '#a855f7',
  tech: '#3b82f6',
  business: '#06b6d4',
  education: '#84cc16',
  health: '#6b7280',
};

interface EventCardProps {
  event: Event;
  index: number;
}

export default function EventCard({ event, index }: EventCardProps) {
  const { isAuthenticated } = useAuthStore();
  const { data: savedEvents } = useSavedEvents(isAuthenticated);
  const saveMutation = useSaveEvent();
  const unsaveMutation = useUnsaveEvent();

  // Type-safe check for saved events
  const isSaved = savedEvents?.some((se: SavedEvent) => se.id === event.id) ?? false;

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isSaved) {
      unsaveMutation.mutate(event.id);
    } else {
      saveMutation.mutate(event.id);
    }
  };

  const startDate = new Date(event.startTime);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -8 }}
    >
      <Link to={`/events/${event.id}`} style={{ textDecoration: 'none' }}>
        <Card
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
            },
          }}
        >
          <Box sx={{ position: 'relative' }}>
            <CardMedia
              component="img"
              height="200"
              image={event.imageUrl || 'https://source.unsplash.com/random/400x200?event'}
              alt={event.title}
              sx={{ objectFit: 'cover' }}
            />
            <Chip
              label={event.category}
              size="small"
              sx={{
                position: 'absolute',
                top: 12,
                right: 12,
                backgroundColor: categoryColors[event.category] || '#6366f1',
                color: 'white',
                fontWeight: 500,
                textTransform: 'capitalize',
              }}
            />
            {isAuthenticated && (
              <IconButton
                onClick={handleSave}
                sx={{
                  position: 'absolute',
                  bottom: 12,
                  right: 12,
                  backgroundColor: 'white',
                  '&:hover': { backgroundColor: 'white' },
                }}
              >
                {isSaved ? (
                  <BookmarkIcon sx={{ color: '#ec489a' }} />
                ) : (
                  <BookmarkBorderIcon />
                )}
              </IconButton>
            )}
          </Box>

          <CardContent sx={{ flexGrow: 1 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                mb: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {event.title}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <LocationIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary" noWrap>
                {event.location}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <CalendarIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                {format(startDate, 'MMM dd')} • {format(startDate, 'h:mm a')}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <PeopleIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                {event.attendeeCount} going
              </Typography>
            </Box>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                mb: 2,
              }}
            >
              {event.description}
            </Typography>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
                {event.price ? `$${event.price}` : 'Free'}
              </Typography>
              <Button
                variant="outlined"
                size="small"
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  borderColor: 'primary.main',
                  '&:hover': {
                    borderColor: 'primary.dark',
                    backgroundColor: 'primary.light',
                  },
                }}
              >
                View Details
              </Button>
            </Box>

            {event.organizerId && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 2, pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                <Typography variant="caption" color="text.secondary">
                  Hosted by {event.organizerName}
                </Typography>
                <FollowButton userId={event.organizerId} size="small" variant="text" />
              </Box>
            )}
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}