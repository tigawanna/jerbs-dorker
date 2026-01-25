import {
  createSearchParamsCache,
  parseAsArrayOf,
  parseAsFloat,
  parseAsInteger,
  parseAsJson,
  parseAsString,
  parseAsStringLiteral,
} from 'nuqs/server';
import { z } from 'zod';

const groupSchema = z.object({
  keywords: z.array(z.string()),
  operator: z.enum(['AND', 'OR']),
});

const groupsArraySchema = z.array(groupSchema);

export type SerializedGroup = z.infer<typeof groupSchema>;

export const searchParamsParsers = {
  groups: parseAsJson<SerializedGroup[]>(groupsArraySchema.parse),
  sites: parseAsArrayOf(parseAsString, ','),
  exclude: parseAsArrayOf(parseAsString, ','),
  titles: parseAsArrayOf(parseAsString, '|'),
  days: parseAsInteger.withDefault(7),
  rate: parseAsFloat,
  tab: parseAsStringLiteral(['editor', 'saved'] as const).withDefault('editor'),
};

export const searchParamsCache = createSearchParamsCache(searchParamsParsers);

export const nuqsOptions = { history: 'replace' } as const;
