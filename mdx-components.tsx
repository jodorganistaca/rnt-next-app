import type { MDXComponents } from 'mdx/types'
import Image, { ImageProps } from 'next/image'
// Import fonts
import { Roboto, Oswald } from 'next/font/google';

// For the title
export const oswald = Oswald({ subsets: ['latin'] });
// For the paragraphs
export const roboto = Roboto({ subsets: ['latin'], weight: ['400', '700'] });

// Base URL for API calls, from env or defaults to empty string.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/**
 * `useMDXComponents` is a custom hook that accepts an object of MDX components and returns it.
 * This function is typically used to customize or extend the default MDX components 
 * used in rendering MDX content by injecting custom components.
 *
 * @param components - An object containing the MDX components. This object should match the shape
 *                     of the `MDXComponents` type from the `mdx/types` package.
 * 
 * @returns An object containing the provided MDX components, allowing for easy extension or modification.
 */

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    // Customizing h1 with Oswald font for the title
    h1: ({ children }) => (
      <h1 style={{ fontFamily: oswald.style.fontFamily, fontSize: '48px' }}>
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 style={{ fontFamily: oswald.style.fontFamily, fontSize: '36px' }}>
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 style={{ fontFamily: oswald.style.fontFamily, fontSize: '24px' }}>
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 style={{ fontFamily: oswald.style.fontFamily, fontSize: '20px' }}>
        {children}
      </h4>
    ),
    // Customizing p with Roboto font for paragraphs
    p: ({ children }) => (
      <p style={{ fontFamily: roboto.style.fontFamily, fontSize: '16px' }}>
        {children}
      </p>
    ),
    table: ({ children }) => (
      <table
        className="min-w-full border-collapse table-auto shadow-md"
        style={{ fontFamily: roboto.style.fontFamily }}
      >
        {children}
      </table>
    ),
    th: ({ children }) => (
      <th
        className="p-3 border-b bg-gray-200 text-left text-sm"
        style={{ fontFamily: roboto.style.fontFamily }}
      >
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td
        className="p-3 border-b text-sm"
        style={{ fontFamily: roboto.style.fontFamily }}
      >
        {children}
      </td>
    ),
    img: (props) => (
      <Image
        sizes="100vw"
        style={{ width: '100%', height: 'auto' }}
        {...(props as ImageProps)}
        src={`${basePath}${props.src}`}
      />
    ),
    ...components, // Spread the rest of the components
  }
}