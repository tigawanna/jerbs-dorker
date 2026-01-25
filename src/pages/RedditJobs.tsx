import { useState, useCallback } from 'react';
import { useQueryStates, parseAsString, parseAsStringLiteral, parseAsArrayOf } from 'nuqs';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { searchReddit, RedditPost, TimeFilter, formatRelativeTime } from '@/lib/reddit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Search, ExternalLink, MessageSquare, ArrowUp, Loader2, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const TIME_FILTERS: { value: TimeFilter; label: string }[] = [
  { value: 'hour', label: 'Past Hour' },
  { value: 'day', label: 'Past 24 Hours' },
  { value: 'week', label: 'Past Week' },
  { value: 'month', label: 'Past Month' },
  { value: 'year', label: 'Past Year' },
  { value: 'all', label: 'All Time' },
];

const HIRING_TERMS = ['hiring', 'looking for', 'need', 'seeking', 'wanted', 'job', 'position'];

const searchParamsParsers = {
  q: parseAsString.withDefault(''),
  t: parseAsStringLiteral(['hour', 'day', 'week', 'month', 'year', 'all'] as const).withDefault('week'),
  keywords: parseAsArrayOf(parseAsString, ','),
};

function PostCard({ post }: { post: RedditPost }) {
  const redditUrl = `https://www.reddit.com${post.permalink}`;
  
  const highlightText = (text: string) => {
    const terms = [...HIRING_TERMS, 'remote', 'developer', 'engineer', 'react', 'typescript', 'javascript', 'node', 'frontend', 'backend', 'fullstack', 'full-stack', 'full stack'];
    const regex = new RegExp(`\\b(${terms.join('|')})\\b`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, i) => {
      if (terms.some(t => t.toLowerCase() === part.toLowerCase())) {
        return <mark key={i} className="bg-primary/20 text-primary px-0.5 rounded">{part}</mark>;
      }
      return part;
    });
  };

  return (
    <div className="section-card hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <Badge variant="secondary" className="text-xs">
              r/{post.subreddit}
            </Badge>
            {post.link_flair_text && (
              <Badge variant="outline" className="text-xs">
                {post.link_flair_text}
              </Badge>
            )}
            <span className="text-xs text-muted-foreground">
              u/{post.author} · {formatRelativeTime(post.created_utc)}
            </span>
          </div>
          
          <h3 className="font-medium text-foreground mb-2 leading-tight">
            {highlightText(post.title)}
          </h3>
          
          {post.selftext && (
            <p className="text-sm text-muted-foreground line-clamp-3 mb-2">
              {highlightText(post.selftext.slice(0, 300))}
              {post.selftext.length > 300 && '...'}
            </p>
          )}
          
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <ArrowUp className="w-3 h-3" />
              {post.score}
            </span>
            <span className="flex items-center gap-1">
              <MessageSquare className="w-3 h-3" />
              {post.num_comments}
            </span>
          </div>
        </div>
        
        <Button
          variant="outline"
          size="sm"
          asChild
          className="shrink-0"
        >
          <a href={redditUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="w-4 h-4 mr-1" />
            Open
          </a>
        </Button>
      </div>
    </div>
  );
}

export default function RedditJobs() {
  const [urlState, setUrlState] = useQueryStates(searchParamsParsers, { history: 'replace' });
  const [inputValue, setInputValue] = useState(urlState.q);
  const [keywordInput, setKeywordInput] = useState('');

  const keywords = urlState.keywords ?? [];
  const timeFilter = urlState.t as TimeFilter;

  const buildSearchQuery = useCallback(() => {
    const parts: string[] = [];
    
    if (urlState.q.trim()) {
      parts.push(urlState.q.trim());
    }
    
    if (keywords.length > 0) {
      parts.push(keywords.join(' '));
    }
    
    const hiringPart = HIRING_TERMS.slice(0, 4).map(t => `"${t}"`).join(' OR ');
    parts.push(`(${hiringPart})`);
    
    return parts.join(' ');
  }, [urlState.q, keywords]);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ['reddit-search', urlState.q, keywords, timeFilter],
    queryFn: ({ pageParam }) => searchReddit({
      query: buildSearchQuery(),
      timeFilter,
      after: pageParam,
    }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.after ?? undefined,
    enabled: urlState.q.trim().length > 0 || keywords.length > 0,
    staleTime: 1000 * 60 * 5,
  });

  const handleSearch = () => {
    setUrlState({ q: inputValue });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const addKeyword = () => {
    if (keywordInput.trim() && !keywords.includes(keywordInput.trim())) {
      setUrlState({ keywords: [...keywords, keywordInput.trim()] });
      setKeywordInput('');
    }
  };

  const removeKeyword = (keyword: string) => {
    setUrlState({ keywords: keywords.filter(k => k !== keyword) });
  };

  const allPosts = data?.pages.flatMap(page => page.posts) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6">
        <header className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/">
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back to Editor
              </Link>
            </Button>
          </div>
          
          <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">
            <span className="text-primary">Reddit</span> Job Search
          </h1>
          <p className="text-muted-foreground">
            Search Reddit for job posts and hiring threads
          </p>
        </header>

        <div className="section-card mb-6">
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Search terms (e.g., react developer remote)"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1"
              />
              <Select
                value={timeFilter}
                onValueChange={(v) => setUrlState({ t: v as TimeFilter })}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIME_FILTERS.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleSearch}>
                <Search className="w-4 h-4 mr-1" />
                Search
              </Button>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-muted-foreground">Skills/Keywords:</span>
              {keywords.map(keyword => (
                <Badge key={keyword} variant="secondary" className="gap-1">
                  {keyword}
                  <button
                    onClick={() => removeKeyword(keyword)}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
              <Input
                placeholder="Add keyword..."
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addKeyword();
                  }
                }}
                className="w-32 h-7 text-sm"
              />
            </div>
          </div>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Searching Reddit...</span>
          </div>
        )}

        {isError && (
          <div className="section-card text-center py-8">
            <p className="text-destructive mb-2">Failed to fetch results</p>
            <p className="text-sm text-muted-foreground">{(error as Error).message}</p>
          </div>
        )}

        {!isLoading && !isError && allPosts.length === 0 && (urlState.q || keywords.length > 0) && (
          <div className="section-card text-center py-8">
            <p className="text-muted-foreground">No results found</p>
            <p className="text-sm text-muted-foreground mt-1">
              Try different keywords or expand the time range
            </p>
          </div>
        )}

        {!isLoading && !isError && allPosts.length === 0 && !urlState.q && keywords.length === 0 && (
          <div className="section-card text-center py-8">
            <Search className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-muted-foreground">Enter search terms to find job posts</p>
            <p className="text-sm text-muted-foreground mt-1">
              Try "react developer", "typescript", or "remote frontend"
            </p>
          </div>
        )}

        {allPosts.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Found {allPosts.length}+ results
            </p>
            
            {allPosts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}

            {hasNextPage && (
              <div className="flex justify-center pt-4">
                <Button
                  variant="outline"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Load More'
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
