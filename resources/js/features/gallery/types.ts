import type { Person } from '@/types';

export type MediaType = 'image' | 'video' | 'youtube';

/** Datenform aus App\Presenters\MediaPresenter::item(). */
export interface MediaItem {
    id: number;
    type: MediaType;
    album: string | null;
    caption: string | null;
    width: number | null;
    height: number | null;
    taken_at: string | null;
    created_at: string | null;
    uploader: Person | null;
    youtube_id: string | null;
    urls: { thumb: string | null; display: string | null; original: string | null };
    can_delete: boolean;
}
