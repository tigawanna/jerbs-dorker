import { Toaster as Sonner } from '@/components/ui/sonner';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from '@tanstack/react-router';
import { fallback, zodValidator } from '@tanstack/zod-adapter';
import { z } from 'zod';
import NotFound from './pages/NotFound';
import Index from './pages/Index';
import RedditJobs from './pages/RedditJobs';

const groupSchema = z.object({
  keywords: z.array(z.string()),
  operator: z.enum(['AND', 'OR']),
});

export const indexSearchSchema = z.object({
  groups: fallback(z.array(groupSchema).optional(), undefined),
  sites: fallback(z.array(z.string()).optional(), undefined),
  exclude: fallback(z.array(z.string()).optional(), undefined),
  titles: fallback(z.array(z.string()).optional(), undefined),
  days: fallback(z.number().int(), 7),
  rate: fallback(z.number().optional(), undefined),
  tab: fallback(z.enum(['editor', 'saved']), 'editor'),
});

export const redditSearchSchema = z.object({
  q: fallback(z.string(), ''),
  t: fallback(
    z.enum(['hour', 'day', 'week', 'month', 'year', 'all']),
    'week',
  ),
  keywords: fallback(z.array(z.string()).optional(), undefined),
});

export type IndexSearchParams = z.infer<typeof indexSearchSchema>;
export type RedditSearchParams = z.infer<typeof redditSearchSchema>;

function RootLayout() {
  return (
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <Outlet />
    </TooltipProvider>
  );
}

const rootRoute = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
});

export const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: zodValidator(indexSearchSchema),
  component: Index,
});

export const redditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reddit',
  validateSearch: zodValidator(redditSearchSchema),
  component: RedditJobs,
});

const routeTree = rootRoute.addChildren([indexRoute, redditRoute]);

export const router = createRouter({
  routeTree,
  defaultNotFoundComponent: NotFound,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
