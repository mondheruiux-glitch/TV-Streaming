export interface Programme {
  id: string;
  title: string;
  mediaType: string;
  year: string;
  episodeCount: number;
  durationMins: number;
  category: string;
  categoryId: string;
  description: string;
  /** Full 1920x1080 artwork. The show title is already part of the picture. */
  image: string;
  /** Card-size copy of the same artwork. */
  card: string;
}

export interface CategorySection {
  id: string;
  title: string;
  items: Programme[];
}

export interface NewEpisode {
  programme: Programme;
  label: string;
}

export interface ScheduleSlot {
  startMin: number;
  endMin: number;
  title: string;
  cat: string;
  presenter: string;
  showId: string;
  desc: string;
}

export interface Progress {
  episode: number;
  watchedSeconds: number;
  totalSeconds: number;
  updatedAt: number;
}
