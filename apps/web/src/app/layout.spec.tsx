import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import RootLayout from './layout';

// Next.js renders every page, including the 404 and error pages, inside the root layout.
describe('root layout', () => {
  const html = renderToStaticMarkup(
    <RootLayout>
      <main>Any page</main>
    </RootLayout>,
  );

  it('credits and links to OMDb in a footer below the page', () => {
    const [page, footer] = html.split('<footer>');

    expect(page).toContain('Any page');
    expect(footer).toContain('Title data from <a href="https://www.omdbapi.com/">OMDb</a>');
  });
});
