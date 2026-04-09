import { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  IconButton,
  Chip,
  Button,
  CircularProgress,
  Divider,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  CheckCircle as CheckIcon,
  Event as EventIcon,
  Comment as CommentIcon,
  PersonAdd as PersonAddIcon,
  CheckCircleOutline as CheckOutlineIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import  notificationsApi  from '../services/api';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

interface Notification {
  id: string;
  type: 'new_event' | 'rsvp' | 'comment' | 'follow';
  title: string;
  content: string;
  relatedId?: string;
  isRead: boolean;
  createdAt: Date;
}

export default function NotificationsPage() {
  const [tab, setTab] = useState(0);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.getNotifications().then(res => res.data),
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('All notifications marked as read');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => notificationsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('Notification deleted');
    },
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'new_event':
        return <EventIcon sx={{ color: '#6366f1' }} />;
      case 'rsvp':
        return <CheckIcon sx={{ color: '#10b981' }} />;
      case 'comment':
        return <CommentIcon sx={{ color: '#f59e0b' }} />;
      case 'follow':
        return <PersonAddIcon sx={{ color: '#ec489a' }} />;
      default:
        return <EventIcon />;
    }
  };

  const getLink = (notification: Notification): string => {
    if (notification.type === 'new_event' || notification.type === 'rsvp') {
      return `/events/${notification.relatedId}`;
    }
    if (notification.type === 'follow') {
      return `/profile/${notification.relatedId}`;
    }
    if (notification.type === 'comment') {
      return `/events/${notification.relatedId}`;
    }
    return '#';
  };

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  const filteredNotifications = tab === 0
    ? notifications
    : notifications.filter((n: Notification) => !n.isRead);

  if (isLoading) {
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
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              Notifications
            </Typography>
            {unreadCount > 0 && (
              <Typography variant="body2" color="text.secondary">
                You have {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
              </Typography>
            )}
          </Box>
          {unreadCount > 0 && (
            <Button
              variant="outlined"
              onClick={() => markAllReadMutation.mutate()}
              startIcon={<CheckOutlineIcon />}
            >
              Mark All Read
            </Button>
          )}
        </Box>

        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
          >
            <Tab label="All" />
            <Tab label={`Unread ${unreadCount > 0 ? `(${unreadCount})` : ''}`} />
          </Tabs>

          <List sx={{ p: 0 }}>
            {filteredNotifications.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography color="text.secondary">
                  {tab === 0 ? 'No notifications yet' : 'No unread notifications'}
                </Typography>
              </Box>
            ) : (
              filteredNotifications.map((notification: Notification, index: number) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <ListItem
                    component={Link}
                    to={getLink(notification)}
                    sx={{
                      bgcolor: notification.isRead ? 'transparent' : 'action.hover',
                      transition: 'all 0.2s',
                      '&:hover': { bgcolor: 'action.selected' },
                      textDecoration: 'none',
                      color: 'inherit',
                    }}
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'grey.100' }}>
                        {getIcon(notification.type)}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {notification.title}
                          </Typography>
                          {!notification.isRead && (
                            <Chip
                              label="New"
                              size="small"
                              color="primary"
                              sx={{ height: 20, fontSize: '0.7rem' }}
                            />
                          )}
                        </Box>
                      }
                      secondary={
                        <>
                          <Typography variant="body2" color="text.secondary">
                            {notification.content}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                          </Typography>
                        </>
                      }
                    />
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {!notification.isRead && (
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.preventDefault();
                            markReadMutation.mutate(notification.id);
                          }}
                        >
                          <CheckOutlineIcon fontSize="small" />
                        </IconButton>
                      )}
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.preventDefault();
                          deleteMutation.mutate(notification.id);
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </ListItem>
                  <Divider />
                </motion.div>
              ))
            )}
          </List>
        </Paper>
      </motion.div>
    </Container>
  );
}