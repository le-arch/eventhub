// import { useState, useEffect } from 'react';
import { Button, CircularProgress } from '@mui/material';
import { PersonAdd as FollowIcon, PersonRemove as UnfollowIcon } from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import  followsApi  from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import toast from 'react-hot-toast';

interface FollowButtonProps {
  userId: string;
  size?: 'small' | 'medium' | 'large';
  variant?: 'text' | 'outlined' | 'contained';
  fullWidth?: boolean;
}

interface ApiError {
  response?: {
    data?: {
      error?: string;
    };
  };
}

export default function FollowButton({
  userId,
  size = 'medium',
  variant = 'outlined',
  fullWidth = false,
}: FollowButtonProps) {
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  // Use the query result directly instead of duplicating state
  const { data: isFollowing, isLoading: statusLoading } = useQuery({
    queryKey: ['followStatus', userId],
    queryFn: () => followsApi.checkFollow(userId).then(res => res.data.isFollowing),
    enabled: isAuthenticated && !!userId && userId !== user?.id,
    staleTime: 5000, // Consider data fresh for 5 seconds
  });

  const followMutation = useMutation({
    mutationFn: () => followsApi.follow(userId),
    onSuccess: () => {
      // Immediately update the cache with optimistic update
      queryClient.setQueryData(['followStatus', userId], true);
      queryClient.invalidateQueries({ queryKey: ['followStatus', userId] });
      queryClient.invalidateQueries({ queryKey: ['followStats', userId] });
      queryClient.invalidateQueries({ queryKey: ['followers', userId] });
      queryClient.invalidateQueries({ queryKey: ['following', userId] });
      toast.success('Started following');
    },
    onError: (error: ApiError) => {
      const message = error.response?.data?.error || 'Failed to follow user';
      toast.error(message);
      // Revert optimistic update by invalidating
      queryClient.invalidateQueries({ queryKey: ['followStatus', userId] });
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: () => followsApi.unfollow(userId),
    onSuccess: () => {
      // Immediately update the cache with optimistic update
      queryClient.setQueryData(['followStatus', userId], false);
      queryClient.invalidateQueries({ queryKey: ['followStatus', userId] });
      queryClient.invalidateQueries({ queryKey: ['followStats', userId] });
      queryClient.invalidateQueries({ queryKey: ['followers', userId] });
      queryClient.invalidateQueries({ queryKey: ['following', userId] });
      toast.success('Unfollowed');
    },
    onError: (error: ApiError) => {
      const message = error.response?.data?.error || 'Failed to unfollow';
      toast.error(message);
      // Revert optimistic update by invalidating
      queryClient.invalidateQueries({ queryKey: ['followStatus', userId] });
    },
  });

  // Don't show button for unauthenticated users or when trying to follow self
  if (!isAuthenticated || userId === user?.id) {
    return null;
  }

  const isLoading = statusLoading || followMutation.isPending || unfollowMutation.isPending;

  const handleClick = () => {
    if (isFollowing) {
      unfollowMutation.mutate();
    } else {
      followMutation.mutate();
    }
  };

  return (
    <Button
      size={size}
      variant={variant}
      onClick={handleClick}
      startIcon={isFollowing ? <UnfollowIcon /> : <FollowIcon />}
      disabled={isLoading}
      fullWidth={fullWidth}
      sx={{
        textTransform: 'none',
        minWidth: 100,
        ...(isFollowing && {
          borderColor: 'error.main',
          color: 'error.main',
          '&:hover': {
            borderColor: 'error.dark',
            backgroundColor: 'error.lighter',
          },
        }),
      }}
    >
      {isLoading ? (
        <CircularProgress size={20} />
      ) : isFollowing ? (
        'Following'
      ) : (
        'Follow'
      )}
    </Button>
  );
}