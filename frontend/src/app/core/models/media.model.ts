export type MediaKind = 'image' | 'video' | 'gif';

export interface Media {
  id: number;
  url: string;
  mime: string;
  kind: MediaKind;
  width: number;
  height: number;
  size: number;
  created_at: string;
}
