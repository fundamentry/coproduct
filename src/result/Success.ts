import { Equatable } from '@fundamentry/trait';

// fallow-ignore-next-line circular-dependency -- used at call time only
import { Present } from '#project/option';

import { type Result } from './Result.js';

export class Success<out V> implements Equatable {
  readonly #value: V;

  constructor(value: V) {
    this.#value = value;
  }

  ok(): this is Success<V> {
    return true;
  }

  value(): V {
    return this.#value;
  }

  flatMap<T, E>(project: (value: V) => Result<T, E>): Result<T, E> {
    return project(this.#value);
  }

  getOr(_: unknown): V {
    return this.#value;
  }

  getOrThrow(_: (error: never) => Error): V {
    return this.#value;
  }

  map<T>(project: (value: V) => T): Success<T> {
    return new Success(project(this.#value));
  }

  mapError(_: (error: never) => void): this {
    return this;
  }

  match<T>({
    onSuccess,
  }: {
    onSuccess: (value: V) => T;
    onFailure: (error: never) => void;
  }): T {
    return onSuccess(this.#value);
  }

  orElse(_: (error: never) => void): this {
    return this;
  }

  toOption(): Present<V> {
    return new Present(this.#value);
  }

  [Equatable.symbol](other: unknown): boolean {
    return (
      other instanceof Success &&
      Equatable.equals<unknown>(this.#value, other.#value)
    );
  }
}
