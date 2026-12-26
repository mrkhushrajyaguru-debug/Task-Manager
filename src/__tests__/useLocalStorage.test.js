import { renderHook, act } from '@testing-library/react';
import useLocalStorage from '../hooks/useLocalStorage';

beforeEach(() => localStorage.clear());

test('TC-H1 uses the initial value when storage is empty', () => {
  const { result } = renderHook(() => useLocalStorage('k', ['a']));
  expect(result.current[0]).toEqual(['a']);
});

test('TC-H2 reads an existing saved value', () => {
  localStorage.setItem('k', JSON.stringify(['saved']));
  const { result } = renderHook(() => useLocalStorage('k', []));
  expect(result.current[0]).toEqual(['saved']);
});

test('TC-H3 writes updates to Local Storage', () => {
  const { result } = renderHook(() => useLocalStorage('k', 0));
  act(() => result.current[1](5));
  expect(JSON.parse(localStorage.getItem('k'))).toBe(5);
});

test('TC-H4 falls back safely on corrupted JSON', () => {
  localStorage.setItem('k', '{broken');
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  const { result } = renderHook(() => useLocalStorage('k', 'fallback'));
  expect(result.current[0]).toBe('fallback');
  console.warn.mockRestore();
});
