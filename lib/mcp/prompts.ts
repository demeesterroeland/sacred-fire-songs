import { z } from 'zod';
import type { PatScope } from './scopes';

/** A task a person can pick in their client; it only puts words in their message, it reads nothing. */
export type McpPrompt = {
  name: string;
  title: string;
  description: string;
  scope: PatScope;
  /** Prompt arguments are strings; the shape checks and describes them. */
  argsSchema: Record<string, z.ZodType<string | undefined>>;
  text(args: Record<string, string | undefined>): string;
};

const DEFAULT_LENGTH = 8;

const planPlaylist: McpPrompt = {
  name: 'plan_playlist',
  title: 'Plan a playlist',
  description: 'Propose songs for a circle or ceremony around a theme.',
  scope: 'songs:read',
  argsSchema: {
    theme: z.string().trim().min(1).max(200).describe('Theme or intention, for example "water" or "gratitude".'),
    length: z
      .string()
      .regex(/^([1-9]|[1-4]\d|50)$/, 'length is a number of songs from 1 to 50')
      .optional()
      .describe(`How many songs (default ${DEFAULT_LENGTH}).`),
    languages: z.string().trim().max(200).optional().describe('Languages, comma separated, for example "es, en".'),
  },
  text: ({ theme, length, languages }) =>
    [
      `Propose a playlist of ${length ?? DEFAULT_LENGTH} songs from Sacred Fire Songs around the theme "${theme}", ` +
        `in ${languages ? `these languages: ${languages}` : 'any language'}.`,
      '1. Call list_categories to see the themes and languages of the songbook.',
      '2. Call search_songs with fitting categories and words, once per language. Try words in the languages of the ' +
        'songs too (for water: "agua", "yaku").',
      '3. Call get_song where you need the note, the translations or the versions to judge a song.',
      'Use only songs the tools return; never invent a song. Give an ordered list with for each song its title, ' +
        'authors, language, key, one line on why it fits and its web link. Say so when you found fewer songs than ' +
        'asked. Only save the list as a playlist when I ask for it.',
    ].join('\n'),
};

export const MCP_PROMPTS: readonly McpPrompt[] = [
  planPlaylist,
];
