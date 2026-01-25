export interface RedditPost {
  id: string;
  title: string;
  author: string;
  subreddit: string;
  selftext: string;
  url: string;
  permalink: string;
  created_utc: number;
  score: number;
  num_comments: number;
  thumbnail: string;
  link_flair_text: string | null;
}

export interface RedditSearchResponse {
  data: {
    children: Array<{
      data: RedditPost;
    }>;
    after: string | null;
    before: string | null;
  };
}

export type TimeFilter = 'hour' | 'day' | 'week' | 'month' | 'year' | 'all';

export interface RedditSearchParams {
  query: string;
  timeFilter: TimeFilter;
  limit?: number;
  after?: string;
}

export async function searchReddit(params: RedditSearchParams): Promise<{
  posts: RedditPost[];
  after: string | null;
}> {
  const { query, timeFilter, limit = 25, after } = params;
  
  const searchParams = new URLSearchParams({
    q: query,
    type: 'link',
    t: timeFilter,
    limit: limit.toString(),
    sort: 'new',
  });
  
  if (after) {
    searchParams.set('after', after);
  }

  const response = await fetch(`/reddit-api/search.json?${searchParams.toString()}`);
  
  if (!response.ok) {
    throw new Error(`Reddit API error: ${response.status}`);
  }
  
  const data: RedditSearchResponse = await response.json();
  
  return {
    posts: data.data.children.map(child => child.data),
    after: data.data.after,
  };
}

export function buildJobSearchQuery(keywords: string[], includeTerms: string[] = ['hiring', 'looking for', 'need', 'seeking']): string {
  const keywordPart = keywords.join('+');
  const includePart = includeTerms.join('+OR+');
  return `(${includePart})+${keywordPart}`;
}

export function formatRelativeTime(utcSeconds: number): string {
  const now = Date.now() / 1000;
  const diff = now - utcSeconds;
  
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return `${Math.floor(diff / 604800)}w ago`;
}
