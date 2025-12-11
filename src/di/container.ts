import 'reflect-metadata';
import { container } from 'tsyringe';

// Export the container for resolving instances
export { container };

// Export helper function for type-safe resolution
export const resolve = <T>(token: new (...args: any[]) => T): T => {
  return container.resolve(token);
};
