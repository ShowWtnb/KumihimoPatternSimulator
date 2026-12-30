import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { default_pattern } from './const/default_pattern';

// konva needs the native "canvas" package outside a browser, so render plain
// elements instead.
jest.mock('react-konva', () => ({
  Stage: ({ children }) => <div>{children}</div>,
  Layer: ({ children }) => <div>{children}</div>,
  Shape: ({ id }) => <div data-testid="shape" id={id} />,
  Text: ({ text }) => <span>{text}</span>,
}));

beforeEach(() => {
  localStorage.clear();
});

test('saves the default patterns on the first visit', () => {
  render(<App />);
  expect(JSON.parse(localStorage.getItem('SAVED_PATTERNS'))).toEqual(default_pattern);
});

test('offers the default patterns on the first visit', () => {
  render(<App />);
  // MUI's Select opens on mouse down.
  fireEvent.mouseDown(screen.getByRole('button', { expanded: false }));
  expect(screen.getByRole('option', { name: default_pattern[0].name })).toBeInTheDocument();
});

test('shows the pattern editing items in the menu', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'menu' }));
  expect(screen.getByText('Add new Pattern')).toBeInTheDocument();
  expect(screen.getByText('Edit Existing Pattern')).toBeInTheDocument();
});

test('draws every cell of the selected pattern', () => {
  const pattern = default_pattern[0];
  localStorage.setItem('SAVED_PATTERNS', JSON.stringify(default_pattern));
  render(<App />);
  expect(screen.queryAllByTestId('shape')).toHaveLength(0);

  fireEvent.mouseDown(screen.getByRole('button', { expanded: false }));
  fireEvent.click(screen.getByRole('option', { name: pattern.name }));

  expect(screen.getAllByTestId('shape').map((shape) => shape.id)).toEqual(
    pattern.points.map((point) => point.label)
  );
});
