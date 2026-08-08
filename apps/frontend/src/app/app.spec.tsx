import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import App from './app';
import { ThemeProvider } from '../providers/ThemeProvider';

const renderApp = (path: string) =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </ThemeProvider>
  );

describe('App', () => {
  it('should render successfully', async () => {
    const { baseElement } = renderApp('/unknown');

    expect(await screen.findByText('Page Not Found')).toBeTruthy();
    expect(baseElement).toBeTruthy();
  });

  it('should render home as the primary page', async () => {
    renderApp('/');

    expect(
      await screen.findByText(
        'Together, we can build a future where everyone has a chance to thrive.'
      )
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Home' }).getAttribute('aria-current')
    ).toBe('page');
  });
});
