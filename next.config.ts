// Imports
import type { NextConfig } from "next";
import createMDX from '@next/mdx'

/**
 * The Next.js configuration file that includes custom settings for working with MDX files.
 * This configuration extends the default Next.js setup to support MDX pages and custom redirects.
 *
 * @file next.config.ts
 *
 * @description
 * - Configures Next.js to handle `.mdx` and `.md` files as part of the pages.
 * - Sets up a permanent redirect from the root path ('/') to the '/accueil' page.
 * - Extends Next.js' `pageExtensions` to include `mdx`, `md`, and TypeScript (`tsx`, `ts`) files.
 * - Uses the `@next/mdx` plugin to support MDX file extension in the project.
 *
 * @see https://nextjs.org/docs/api-reference/next.config.js for more Next.js configuration options.
 *
 * @example
 * ```ts
 * // When accessing the root path ("/"), users will be redirected to "/accueil".
 * // Additionally, MDX files will be treated as pages in the Next.js app.
 * ```
 */
const withMDX = require('@next/mdx')({
  extension: /\.mdx?$/,
});

const nextConfig: NextConfig = {
  // Configure `pageExtensions` to include markdown and MDX files
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],

  // Define environment variables that are available both on server and client side
  env: {
    RAPI_HOST: process.env.RAPI_HOST,  // Exposes RAPI_HOST to your app
  },

  /**
   * Defines a permanent redirect from the root ('/') to '/accueil'.
   * This will perform a 301 redirect for the root route.
   * 
   * @returns An array of redirect rules.
   */
  async redirects() {
    return [
      {
        source: '/',
        destination: '/accueil',
        permanent: true, // permanent redirect (301)
      },
    ];
  },
};

// Merge MDX config with Next.js config
export default withMDX(nextConfig)
