import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { default_pattern } from './const/default_pattern';

// konva needs the native "canvas" package outside a browser, so render plain
// elements instead.
jest.mock('react-konva', () => ({
  Stage: ({ children }) => <div>{children}</div>,
  Layer: ({ children }) => <div>{children}</div>,
  Shape: ({ id, fill, onMouseUp }) => (
    <div
      data-testid="shape"
      id={id}
      data-fill={fill}
      onMouseUp={() => onMouseUp({ target: { id: () => id, fill: () => fill } })}
    />
  ),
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

test('keeps saving after the color is changed more than once', () => {
  const pattern = default_pattern[0];
  render(<App />);
  fireEvent.mouseDown(screen.getByRole('button', { expanded: false }));
  fireEvent.click(screen.getByRole('option', { name: pattern.name }));

  const changeColor = (index, color) => {
    fireEvent.mouseUp(screen.getAllByTestId('shape')[index]);
    fireEvent.change(screen.getByLabelText('#RRGGBB'), { target: { value: color } });
    fireEvent.click(screen.getByText('Ok'));
  };
  changeColor(0, '#111111');
  changeColor(1, '#222222');

  const saved = JSON.parse(localStorage.getItem('SAVED_PATTERNS'));
  expect(saved).toHaveLength(default_pattern.length);
  expect(saved[0].points.slice(0, 2).map((point) => point.selectedColor)).toEqual([
    '#111111',
    '#222222',
  ]);
  const shapes = screen.getAllByTestId('shape');
  expect(shapes[0]).toHaveAttribute('data-fill', '#111111');
  expect(shapes[1]).toHaveAttribute('data-fill', '#222222');
});
