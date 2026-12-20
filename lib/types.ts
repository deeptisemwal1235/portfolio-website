export type ProjectRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  cover_image_url: string | null;
  year: number | null;
  category: string | null;
  tags: string[] | null;
  read_time: string | null;
  display_order: number | null;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type PostRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  cover_image_url: string | null;
  category: string | null;
  tags: string[] | null;
  read_time: string | null;
  published_at: string | null;
  format?: string | null;
  level?: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type TopicKind = "concept" | "skill";

export type TopicRow = {
  id: string;
  kind: TopicKind;
  slug: string;
  name: string;
  short_name: string | null;
  summary: string | null;
  intro: string | null;
  parent_id: string | null;
  display_order: number | null;
  published: boolean;
  created_at: string;
  updated_at: string;
};

/** A post as it sits in one topic's learning path. */
export type PathPost = PostRow & { position: number | null };
