import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  Chip,
  Avatar,
  Divider,
  TextField,
  IconButton,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Grid,
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  People as PeopleIcon,
  Share as ShareIcon,
  BookmarkBorder as BookmarkBorderIcon,
  Send as SendIcon,
} from '@mui/icons-material';
import { format, differenceInDays } from 'date-fns';
import { motion } from 'framer-motion';
import { useEvent, useRSVP, useAddComment, useSaveEvent, useUnsaveEvent, useSavedEvents } from '../hooks/useEvents';
import { useAuthStore } from '../stores/authStore';
import toast from 'react-hot-toast';
import FollowButton from '../components/follows/FollowButton';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

interface SavedEvent {
  id: string;
  eventId: string;
  event: Event;
  createdAt: Date;
}

interface Comment {
  id: string;
  content: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  createdAt: Date;
}

interface Attendee {
  id: string;
  userId: string;
  name: string;
  avatar?: string;
  status: string;
  tickets: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div hidden={value !== index} {...other}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { data: event, isLoading, error } = useEvent(id!);
  const { data: savedEvents } = useSavedEvents(isAuthenticated);
  const rsvpMutation = useRSVP();
  const addCommentMutation = useAddComment();
  const saveMutation = useSaveEvent();
  const unsaveMutation = useUnsaveEvent();

  const [tabValue, setTabValue] = useState(0);
  const [comment, setComment] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState<string | null>(null);

  const isSaved = savedEvents?.some((se: SavedEvent) => se.id === event?.id) ?? false;

  const handleRSVP = (status: string) => {
    if (!isAuthenticated) {
      toast.error('Please login to RSVP');
      navigate('/login');
      return;
    }
    rsvpMutation.mutate({ eventId: id!, status });
    setRsvpStatus(status);
  };

  const handleAddComment = () => {
    if (!comment.trim()) return;
    addCommentMutation.mutate({ eventId: id!, content: comment });
    setComment('');
  };

  const handleSave = () => {
    if (!isAuthenticated) {
      toast.error('Please login to save events');
      navigate('/login');
      return;
    }
    if (isSaved) {
      unsaveMutation.mutate(event.id);
    } else {
      saveMutation.mutate(event.id);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !event) {
    return (
      <Container sx={{ py: 8 }}>
        <Alert severity="error">Event not found</Alert>
      </Container>
    );
  }

  const startDate = new Date(event.startTime);
  const endDate = new Date(event.endTime);
  const daysAway = differenceInDays(startDate, new Date());

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header Image */}
        <Box
          sx={{
            position: 'relative',
            height: { xs: 200, md: 400 },
            borderRadius: 4,
            overflow: 'hidden',
            mb: 4,
          }}
        >
          <img
            src={event.imageUrl || 'https://source.unsplash.com/random/1200x400?event'}
            alt={event.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(0,0,0,0.6))',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              bottom: 24,
              left: 24,
              right: 24,
              color: 'white',
            }}
          >
            <Chip
              label={event.category}
              sx={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                color: 'white',
                mb: 2,
                textTransform: 'capitalize',
              }}
            />
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
              {event.title}
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationIcon sx={{ fontSize: 18 }} />
                <Typography variant="body2">{event.location}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CalendarIcon sx={{ fontSize: 18 }} />
                <Typography variant="body2">
                  {format(startDate, 'EEEE, MMMM d, yyyy')}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TimeIcon sx={{ fontSize: 18 }} />
                <Typography variant="body2">
                  {format(startDate, 'h:mm a')} - {format(endDate, 'h:mm a')}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        <Grid container spacing={4}>
          {/* Main Content */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Paper sx={{ p: 3, borderRadius: 4, mb: 3 }}>
              <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)} sx={{ mb: 2 }}>
                <Tab label="Details" />
                <Tab label="Discussion" />
                <Tab label="Attendees" />
              </Tabs>

              <TabPanel value={tabValue} index={0}>
                <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
                  {event.description}
                </Typography>
              </TabPanel>

              <TabPanel value={tabValue} index={1}>
                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      placeholder="Join the discussion..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                    <IconButton
                      onClick={handleAddComment}
                      disabled={!comment.trim()}
                      sx={{ alignSelf: 'flex-end' }}
                    >
                      <SendIcon />
                    </IconButton>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {event.comments?.map((comment: Comment) => (
                      <Box key={comment.id} sx={{ display: 'flex', gap: 2 }}>
                        <Avatar src={comment.userAvatar}>
                          {comment.userName?.[0]?.toUpperCase()}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {comment.userName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            {format(new Date(comment.createdAt), 'MMM dd, h:mm a')}
                          </Typography>
                          <Typography variant="body1">{comment.content}</Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </TabPanel>

              <TabPanel value={tabValue} index={2}>
                <Grid container spacing={2}>
                  {event.attendees?.map((attendee: Attendee) => (
                    <Grid size={{ xs: 12, sm: 6 }} key={attendee.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1 }}>
                        <Avatar src={attendee.avatar}>
                          {attendee.name?.[0]?.toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                            {attendee.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {attendee.tickets} ticket{attendee.tickets > 1 ? 's' : ''}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </TabPanel>
            </Paper>
          </Grid>

          {/* Sidebar */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 3, borderRadius: 4, mb: 3 }}>
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main' }}>
                  {event.price ? `$${event.price}` : 'Free'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  per person
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  onClick={() => handleRSVP('going')}
                  disabled={rsvpStatus === 'going'}
                  sx={{
                    background: 'linear-gradient(135deg, #6366f1 0%, #ec489a 100%)',
                    py: 1.5,
                  }}
                >
                  {rsvpStatus === 'going' ? 'Going ✓' : 'Get Tickets'}
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  fullWidth
                  onClick={() => handleRSVP('interested')}
                >
                  I'm Interested
                </Button>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Button startIcon={<BookmarkBorderIcon />} onClick={handleSave}>
                  {isSaved ? 'Saved' : 'Save'}
                </Button>
                <Button startIcon={<ShareIcon />} onClick={handleShare}>
                  Share
                </Button>
              </Box>
            </Paper>

            <Paper sx={{ p: 3, borderRadius: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Event Details
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <LocationIcon color="primary" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Location
                  </Typography>
                  <Typography variant="body2">{event.location}</Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <PeopleIcon color="primary" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Attendees
                  </Typography>
                  <Typography variant="body2">{event.attendeeCount} going</Typography>
                  {event.capacity && (
                    <Typography variant="caption" color="text.secondary">
                      {event.capacity - event.attendeeCount} spots left
                    </Typography>
                  )}
                </Box>
              </Box>

              {daysAway > 0 && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <CalendarIcon color="primary" />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Starts in
                    </Typography>
                    <Typography variant="body2">
                      {daysAway} day{daysAway !== 1 ? 's' : ''}
                    </Typography>
                  </Box>
                </Box>
              )}

              {event.organizerId && (
                <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Hosted by
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar src={event.organizerAvatar} sx={{ width: 32, height: 32 }}>
                        {event.organizerName?.[0]?.toUpperCase()}
                      </Avatar>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {event.organizerName}
                      </Typography>
                    </Box>
                    <FollowButton userId={event.organizerId} size="small" />
                  </Box>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>
      </motion.div>
    </Container>
  );
}