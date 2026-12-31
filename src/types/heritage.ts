export type HeritageCategory = 'temple' | 'stupa' | 'palace' | 'festival' | 'pilgrimage';

export interface HeritageSite {
  id: string;
  accession: string;
  figureNumber: string;
  name: string;
  subtitle: string;
  category: HeritageCategory;
  categoryLabel: string;
  province: string;
  district: string;
  coordinates: { lat: number; lng: number };
  established: string;
  unesco: boolean;
  annualVisitors?: string;
  guidesAvailable: number;
  image: string;
  imageAlt: string;
  summary: string;
  history: string;
  highlights: string[];
  etiquette: string[];
  bestTime: string;
  hasSpatialModelNote: string;
}

export interface TravelPackage {
  id: string;
  code: string;
  category: string;
  title: string;
  summary: string;
  duration: string;
  regions: string;
  groupSize: string;
  priceNpr: number;
  priceFormatted: string;
  image: string;
  imageAlt: string;
  highlights: string[];
  itinerary: { day: string; title: string; detail: string }[];
  inclusions: string[];
}

export interface MediaItem {
  id: string;
  accession: string;
  type: 'video' | 'photo';
  category: string;
  title: string;
  description: string;
  location: string;
  contributor: string;
  contributorInitials: string;
  viewsLabel: string;
  likes: number;
  comments: number;
  duration?: string;
  image: string;
  imageAlt: string;
  isUserSubmitted?: boolean;
  createdAt?: string;
}

export interface PlatformPillar {
  index: string;
  title: string;
  description: string;
  actionLabel: string;
  target: string;
}

export interface ItineraryDay {
  dayLabel: string;
  location: string;
  focus: string;
  activities: string[];
}

export interface GeneratedItinerary {
  title: string;
  summary: string;
  estimatedCostNpr: string;
  bestSeason: string;
  regions: string[];
  days: ItineraryDay[];
  etiquetteNotes: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface SavedInquiry {
  id: string;
  packageTitle: string;
  fullName: string;
  email: string;
  travelers: number;
  preferredDate: string;
  notes: string;
  submittedAt: string;
}

export interface CommunityProfile {
  fullName: string;
  email: string;
  location: string;
  expertise: string;
  interests: string[];
  contribution: string;
  isGuideApplicant: boolean;
  guideExperience?: string;
  guideLanguages?: string;
  guideSpecialization?: string;
  guideAvailability?: string;
  guideSites?: string[];
  savedAt: string;
}
