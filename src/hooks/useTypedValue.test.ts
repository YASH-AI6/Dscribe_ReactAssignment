import { act, renderHook } from '@testing-library/react';
import { TYPE_STEP_MS, useTypedValue } from './useTypedValue';

describe('useTypedValue', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('passes normal one-character typing straight through', () => {
    const { result, rerender } = renderHook(({ value }) => useTypedValue(value, true), {
      initialProps: { value: '4' },
    });
    rerender({ value: '42' });
    expect(result.current).toBe('42');
  });

  it('types out a big jump one character at a time', () => {
    const { result, rerender } = renderHook(({ value }) => useTypedValue(value, true), {
      initialProps: { value: '' },
    });
    rerender({ value: '4242' });
    expect(result.current).toBe('');

    act(() => {
      vi.advanceTimersByTime(TYPE_STEP_MS * 2);
    });
    expect(result.current).toBe('42');

    act(() => {
      vi.advanceTimersByTime(TYPE_STEP_MS * 2);
    });
    expect(result.current).toBe('4242');
  });

  it('keeps the shared prefix when switching cards', () => {
    const { result, rerender } = renderHook(({ value }) => useTypedValue(value, true), {
      initialProps: { value: '5555' },
    });
    rerender({ value: '5544' });
    expect(result.current).toBe('55');
  });

  it('shows the value immediately when animation is off (reduced motion)', () => {
    const { result, rerender } = renderHook(({ value }) => useTypedValue(value, false), {
      initialProps: { value: '' },
    });
    rerender({ value: '4242424242424242' });
    expect(result.current).toBe('4242424242424242');
  });
});
