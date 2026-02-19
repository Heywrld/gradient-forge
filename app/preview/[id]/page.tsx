/**
 * /preview/[id]
 * Public mobile-optimized preview page.
 * Serves the same HTML as the API route but as a Next.js page
 * so it gets indexed if needed and respects the app shell.
 */

import { redirect } from 'next/navigation';

// Redirect to the API route that serves the full preview HTML
export default function PreviewPage({ params }: { params: { id: string } }) {
  redirect(`/api/preview/${params.id}`);
}
