import { describe, expect, it, vi } from 'vitest';

import { Equatable } from '@fundamentry/trait';

import { Present } from '#project/option';

import { Failure } from './Failure.js';
import { type Result } from './Result.js';
import { Success } from './Success.js';

describe('Success', () => {
  const value = Symbol('value');

  describe('ok', () => {
    it('must return true', () => {
      expect(new Success(value).ok()).toBe(true);
    });
  });

  describe('value', () => {
    it('must return the value passed to the constructor', () => {
      expect(new Success(value).value()).toBe(value);
    });
  });

  describe('flatMap', () => {
    it('must call the project with the value and return its result directly', () => {
      const returned = new Failure(Symbol('error'));
      const project = vi.fn(() => returned);
      const success = new Success(value);

      const result = success.flatMap(project);

      expect(project).toHaveBeenCalledOnce();
      expect(project).toHaveBeenCalledWith(value);
      expect(result).toBe(returned);
    });
  });

  describe('getOr', () => {
    it('must return the value', () => {
      expect(new Success(value).getOr(Symbol('fallback'))).toBe(value);
    });

    it('must return the value when called through the wider Result contract', () => {
      const result: Result<symbol, symbol> = new Success(value);

      const outcome: symbol | undefined = result.getOr(undefined);

      expect(outcome).toBe(value);
    });
  });

  describe('getOrThrow', () => {
    it('must return the value without calling the exception', () => {
      const exception = vi.fn(() => new Error('unexpected'));

      const result = new Success(value).getOrThrow(exception);

      expect(exception).not.toHaveBeenCalled();
      expect(result).toBe(value);
    });

    it('must return the value when called through the wider Result contract', () => {
      const result: Result<symbol, symbol> = new Success(value);
      const exception = vi.fn(
        (cause: symbol) => new Error('unexpected', { cause })
      );

      const outcome: symbol = result.getOrThrow(exception);

      expect(exception).not.toHaveBeenCalled();
      expect(outcome).toBe(value);
    });
  });

  describe('map', () => {
    it('must call the project with the value and wrap the result in a new Success', () => {
      const mapped = Symbol('mapped');
      const project = vi.fn(() => mapped);
      const success = new Success(value);

      const result = success.map(project);

      expect(project).toHaveBeenCalledOnce();
      expect(project).toHaveBeenCalledWith(value);
      expect(result).toBeInstanceOf(Success);
      expect(result).not.toBe(success);
      expect(result.value()).toBe(mapped);
    });

    it('must leave the original Success unchanged', () => {
      const success = new Success(value);

      success.map(() => Symbol('mapped'));

      expect(success.value()).toBe(value);
    });
  });

  describe('mapError', () => {
    it('must return itself unchanged', () => {
      const success = new Success(value);

      expect(success.mapError(vi.fn())).toBe(success);
    });

    it('must not call a project passed through the wider Result contract', () => {
      const success = new Success(value);
      const result: Result<symbol, symbol> = success;
      const project = vi.fn(() => Symbol('mapped'));

      const outcome = result.mapError(project);

      expect(project).not.toHaveBeenCalled();
      expect(outcome).toBe(success);
    });
  });

  describe('match', () => {
    it('must call onSuccess with the value and return its result directly', () => {
      const matched = Symbol('matched');
      const onSuccess = vi.fn(() => matched);
      const onFailure = vi.fn();

      const result = new Success(value).match({ onSuccess, onFailure });

      expect(onSuccess).toHaveBeenCalledOnce();
      expect(onSuccess).toHaveBeenCalledWith(value);
      expect(onFailure).not.toHaveBeenCalled();
      expect(result).toBe(matched);
    });

    it('must call onSuccess when matched through the wider Result contract', () => {
      const matched = Symbol('matched');
      const result: Result<symbol, symbol> = new Success(value);
      const onSuccess = vi.fn(() => matched);
      const onFailure = vi.fn(() => Symbol('unexpected'));

      const outcome = result.match({ onSuccess, onFailure });

      expect(onSuccess).toHaveBeenCalledWith(value);
      expect(onFailure).not.toHaveBeenCalled();
      expect(outcome).toBe(matched);
    });
  });

  describe('orElse', () => {
    it('must return itself unchanged', () => {
      const success = new Success(value);

      expect(success.orElse(vi.fn())).toBe(success);
    });

    it('must not call a fallback passed through the wider Result contract', () => {
      const success = new Success(value);
      const result: Result<symbol, symbol> = success;
      const fallback = vi.fn();

      const outcome = result.orElse(fallback);

      expect(fallback).not.toHaveBeenCalled();
      expect(outcome).toBe(success);
    });
  });

  describe('toOption', () => {
    it('must return a new Present holding the value', () => {
      const option = new Success(value).toOption();

      expect(option).toBeInstanceOf(Present);
      expect(option.value()).toBe(value);
    });

    it('must return a Present when converted through the wider Result contract', () => {
      const result: Result<symbol, symbol> = new Success(value);

      const option = result.toOption();

      expect(Equatable.equals(option, new Present(value))).toBe(true);
    });
  });

  describe('[Equatable.symbol]', () => {
    it('must make Success Equatable', () => {
      expect(Equatable.is(new Success(value))).toBe(true);
    });

    it('must return true for a Success holding the same value', () => {
      expect(Equatable.equals(new Success(value), new Success(value))).toBe(
        true
      );
    });

    it('must return false for a Success holding a different value', () => {
      expect(
        Equatable.equals<unknown>(
          new Success(value),
          new Success(Symbol('other'))
        )
      ).toBe(false);
    });

    it('must return false for a Failure holding the same value', () => {
      expect(new Success(value)[Equatable.symbol](new Failure(value))).toBe(
        false
      );
    });

    it('must return false for anything that is not a Success', () => {
      expect(new Success(value)[Equatable.symbol](value)).toBe(false);
      expect(new Success(value)[Equatable.symbol](null)).toBe(false);
    });

    it('must compare plain objects by reference', () => {
      const object = {};

      expect(Equatable.equals(new Success(object), new Success(object))).toBe(
        true
      );
      expect(Equatable.equals(new Success({}), new Success({}))).toBe(false);
    });

    it('must delegate to the value when it is Equatable', () => {
      const equals = vi.fn(() => true);
      const other = Symbol('other');

      const outcome = Equatable.equals<unknown>(
        new Success({ [Equatable.symbol]: equals }),
        new Success(other)
      );

      expect(equals).toHaveBeenCalledOnce();
      expect(equals).toHaveBeenCalledWith(other);
      expect(outcome).toBe(true);
    });

    it('must compare nested Results by value', () => {
      expect(
        Equatable.equals(
          new Success(new Success(1)),
          new Success(new Success(1))
        )
      ).toBe(true);
      expect(
        Equatable.equals(
          new Success(new Success(1)),
          new Success(new Success(2))
        )
      ).toBe(false);
    });
  });
});
