// Import global fonts
import { Roboto, Oswald } from 'next/font/google';

// For the title
export const oswald = Oswald({ subsets: ['latin'] });

// For the paragraphs
export const roboto = Roboto({ subsets: ['latin'], weight: ["400", "700"] });