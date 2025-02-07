// Imports
import type { MDXComponents } from 'mdx/types'
 
/**
 * `useMDXComponents` is a custom hook that accepts an object of MDX components and returns it.
 * This function is typically used to customize or extend the default MDX components 
 * used in rendering MDX content by injecting custom components.
 *
 * @param components - An object containing the MDX components. This object should match the shape
 *                     of the `MDXComponents` type from the `mdx/types` package.
 * 
 * @returns An object containing the provided MDX components, allowing for easy extension or modification.
 *
 * @example
 * // Example usage of useMDXComponents
 * const customComponents = useMDXComponents({
 *   h1: (props) => <h1 className="text-2xl text-blue-600" {...props} />,
 *   p: (props) => <p className="text-gray-700" {...props} />,
 * });
 * 
 * // The returned customComponents can be passed to an MDX provider to modify the rendering.
 */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
  }
}