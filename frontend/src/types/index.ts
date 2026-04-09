export interface User{
  name: string;
	id : string;
	email : string;
	avatar?: string;
	bio?: string;
	createdAt: Date;
}

export interface Event {
	id: string;
	title: string;
	description: string;
	category: string;
	imageUrl: string;
	location: string;
	startTime: Date;
	endTime: Date;
	capacity?: number;
	price?: number;
	organizerId: string;
	organizerName?: string;
	organizerAvatar?: string;
	attendeeCount: number;
	commentCount: number;
	attendees?: Attendee[];
	status: 'draft' | 'published' | 'cancelled' | 'completed' ;
	createdAt: Date;
}

export interface Attendee {
	id: string;
	userId: string;
	name: string;
	avatar?: string;
	status: 'going' | 'interested' | 'not-going';
	tickets: number;
	checkIn: boolean;
}

export interface Comment {
	id: string;
	content: string;
	userId: string;
	userAvatar?: string;
	createdAt: Date;
}

export interface Category{
	id: string;
	name: string;
	slug: string;
	description: string;
	icon: string;
	color: string;
	isActive: boolean;
	displayOrder: number;
}

export interface AuthState {
	user: User | null;
	token: string | null;
	isAuthenticated: boolean;
	login: (token: string, user: User) => void;
	logout: () => void;
}