import { useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import {
  Container,
  Paper,
  Typography,
  Box,
  Avatar,
  Tabs,
  Tab,
  Grid,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from '@mui/material';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import  followsApi  from '../services/api';
import EventCard from '../components/EventCard';
import FollowButton from '../components/follows/FollowButton';
import { useEvents } from '../hooks/useEvents';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import type { User, Event } from '../types';

interface Follower {
  id: string;
  name: string;
  avatar?: string;
  bio?: string;
  followedAt: Date;
}

interface Following {
  id: string;
  name: string;
  avatar?: string;
  bio?: string;
  followedAt: Date;
}

interface UpdateProfileData {
  name: string;
  bio: string;
}

interface UpdateProfileResponse {
  user?: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    bio?: string;
    createdAt?: string;
    updatedAt?: string;
  };
}


export default function ProfilePage() {
  const { user, login } = useAuthStore();
  const [tabValue, setTabValue] = useState(0);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
  });
  const queryClient = useQueryClient();

  // Fetch user's events - filter client-side
  const { data: allEventsData } = useEvents({});
  const userEvents = {
    events: allEventsData?.events?.filter((event: Event) => event.organizerId === user?.id) || []
  };

  const { data: followers, isLoading: followersLoading } = useQuery({
    queryKey: ['followers', user?.id],
    queryFn: () => followsApi.getFollowers(user!.id).then(res => res.data.followers),
    enabled: !!user?.id,
  });

  const { data: following, isLoading: followingLoading } = useQuery({
    queryKey: ['following', user?.id],
    queryFn: () => followsApi.getFollowing(user!.id).then(res => res.data.following),
    enabled: !!user?.id,
  });

  const { data: followStats } = useQuery({
    queryKey: ['followStats', user?.id],
    queryFn: () => followsApi.getFollowStats(user!.id).then(res => res.data),
    enabled: !!user?.id,
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data: UpdateProfileData) => {
      return fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(data),
      }).then(res => res.json());
    },
    onSuccess: (data: UpdateProfileResponse) => {
      if (data.user) {
        // Create a complete User object that matches the User interface
        const updatedUser: User = {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          avatar: data.user.avatar,
          bio: data.user.bio,
          createdAt: data.user.createdAt ? new Date(data.user.createdAt) : new Date(),
        };
        login(localStorage.getItem('token')!, updatedUser);
        queryClient.invalidateQueries({ queryKey: ['profile'] });
        toast.success('Profile updated successfully');
        setEditDialogOpen(false);
      }
    },
    onError: () => {
      toast.error('Failed to update profile');
    },
  });

  const handleUpdateProfile = () => {
    updateProfileMutation.mutate(editForm);
  };

  if (!user) return null;

  const isLoading = followersLoading || followingLoading;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Profile Header */}
        <Paper
          sx={{
            p: 4,
            mb: 4,
            borderRadius: 4,
            background: 'linear-gradient(135deg, #6366f1 0%, #ec489a 100%)',
            color: 'white',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
            <Avatar
              src={user.avatar}
              sx={{
                width: 120,
                height: 120,
                border: '4px solid white',
                fontSize: 48,
                background: 'rgba(255,255,255,0.2)',
              }}
            >
              {user.name?.[0]?.toUpperCase()}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                {user.name}
              </Typography>
              <Typography variant="body1" sx={{ mb: 2, opacity: 0.9 }}>
                {user.bio || 'No bio yet'}
              </Typography>
              <Box sx={{ display: 'flex', gap: 3 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {followStats?.followers || 0}
                  </Typography>
                  <Typography variant="caption">Followers</Typography>
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {followStats?.following || 0}
                  </Typography>
                  <Typography variant="caption">Following</Typography>
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {userEvents?.events?.length || 0}
                  </Typography>
                  <Typography variant="caption">Events</Typography>
                </Box>
              </Box>
            </Box>
            <Button
              variant="contained"
              onClick={() => setEditDialogOpen(true)}
              sx={{
                bgcolor: 'white',
                color: 'primary.main',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' },
              }}
            >
              Edit Profile
            </Button>
          </Box>
        </Paper>

        {/* Tabs */}
        <Tabs
          value={tabValue}
          onChange={(_, v) => setTabValue(v)}
          sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="My Events" />
          <Tab label={`Followers (${followStats?.followers || 0})`} />
          <Tab label={`Following (${followStats?.following || 0})`} />
        </Tabs>

        {/* My Events Tab */}
        {tabValue === 0 && (
          <Grid container spacing={3}>
            {userEvents?.events?.map((event: Event, index: number) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={event.id}>
                <EventCard event={event} index={index} />
              </Grid>
            ))}
            {userEvents?.events?.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 8, width: '100%' }}>
                <Typography color="text.secondary">No events created yet</Typography>
                <Button
                  component={Link}
                  to="/create-event"
                  variant="contained"
                  sx={{ mt: 2 }}
                >
                  Create Your First Event
                </Button>
              </Box>
            )}
          </Grid>
        )}

        {/* Followers Tab */}
        {tabValue === 1 && (
          <Paper sx={{ borderRadius: 3 }}>
            {isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : followers?.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography color="text.secondary">No followers yet</Typography>
              </Box>
            ) : (
              followers?.map((follower: Follower) => (
                <Box
                  key={follower.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar src={follower.avatar}>
                      {follower.name?.[0]?.toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                        {follower.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Followed {new Date(follower.followedAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Box>
                  <FollowButton userId={follower.id} size="small" />
                </Box>
              ))
            )}
          </Paper>
        )}

        {/* Following Tab */}
        {tabValue === 2 && (
          <Paper sx={{ borderRadius: 3 }}>
            {isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : following?.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography color="text.secondary">Not following anyone yet</Typography>
              </Box>
            ) : (
              following?.map((follow: Following) => (
                <Box
                  key={follow.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar src={follow.avatar}>
                      {follow.name?.[0]?.toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                        {follow.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Followed {new Date(follow.followedAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Box>
                  <FollowButton userId={follow.id} size="small" />
                </Box>
              ))
            )}
          </Paper>
        )}

        {/* Edit Profile Dialog */}
        <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Name"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              sx={{ mb: 2, mt: 1 }}
            />
            <TextField
              fullWidth
              label="Bio"
              multiline
              rows={4}
              value={editForm.bio}
              onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleUpdateProfile}
              variant="contained"
              disabled={updateProfileMutation.isPending}
            >
              Save Changes
            </Button>
          </DialogActions>
        </Dialog>
      </motion.div>
    </Container>
  );
}