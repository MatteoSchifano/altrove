import type { APIContext } from 'astro';
import { blogFeed, feedPaths } from '../../../lib/blogFeed';

export async function getStaticPaths() {
  return feedPaths('en');
}
export const GET = (context: APIContext) => blogFeed(context, 'en');
