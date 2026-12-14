import { describe, expect, it } from 'vitest';
import { add } from '../operations/add';
import { multiply } from '../operations/multiply';
import { operations } from '../operations';
import { keyToAction } from './keyMap';

describe('keyToAction', () => {
  it('maps digits', () => {
    expect(keyToAction('7', operations)).toEqual({ type: 'inputDigit', digit: '7' });
  });

  it('maps every key of an operation to that operation', () => {
    expect(keyToAction('+', operations)).toEqual({ type: 'chooseOperation', operation: add });
    expect(keyToAction('*', operations)).toEqual({ type: 'chooseOperation', operation: multiply });
    expect(keyToAction('x', operations)).toEqual({ type: 'chooseOperation', operation: multiply });
    expect(keyToAction('X', operations)).toEqual({ type: 'chooseOperation', operation: multiply });
  });

  it.each([
    ['.', 'inputDecimal'],
    [',', 'inputDecimal'],
    ['=', 'evaluate'],
    ['Enter', 'evaluate'],
    ['Escape', 'clear'],
    ['c', 'clear'],
    ['C', 'clear'],
    ['Backspace', 'deleteLast'],
    ['Delete', 'deleteLast'],
  ])('maps "%s" to %s', (key, type) => {
    expect(keyToAction(key, operations)).toEqual({ type });
  });

  it('returns null for unused keys', () => {
    expect(keyToAction('a', operations)).toBeNull();
    expect(keyToAction('Tab', operations)).toBeNull();
  });

  it('only maps keys of the operations it is given', () => {
    expect(keyToAction('+', [multiply])).toBeNull();
  });
});
