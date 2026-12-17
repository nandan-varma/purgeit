import { docsLlms } from '@/lib/source';

export const revalidate = false;
// other paths are 404s, never cached responses
export const dynamicParams = false;

export async function GET(_req: Request, { params }: RouteContext<'/llms.mdx/[...path]'>) {
  const { path } = await params;
  const pathname = `/${path.join('/')}`;
  const response = await docsLlms.serve(pathname);
  if (response) return response;

  // Every page is also available as plain text at `<page>.txt`.
  if (pathname.endsWith('.txt')) {
    const markdown = await docsLlms.serve(pathname.replace(/\.txt$/, '.md'));
    if (markdown) {
      return new Response(await markdown.text(), {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
  }

  return new Response(null, { status: 404 });
}

export async function generateStaticParams() {
  const params: { path: string[] }[] = [];
  for (const file of await docsLlms.files()) {
    // `/llms.txt` and `/llms-full.txt` have their own routes
    if (/^\/llms(-full)?\.txt$/.test(file)) continue;
    const decoded = decodeURI(file).slice(1);
    params.push({ path: decoded.split('/') });
    if (file.endsWith('.md')) {
      params.push({ path: decoded.replace(/\.md$/, '.txt').split('/') });
    }
  }
  return params;
}
