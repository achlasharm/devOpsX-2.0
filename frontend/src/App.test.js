import { render, screen } from '@testing-library/react';
import React from 'react';
import App from './App';

// Mock fetch globally
beforeAll(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ user: null }),
    })
  );
});

afterAll(() => {
  jest.restoreAllMocks();
});

test('renders brand name DevOpsX 2.0', async () => {
  render(<App />);
  const brandElement = screen.getByText(/DevOpsX 2.0/i);
  expect(brandElement).toBeInTheDocument();
});
