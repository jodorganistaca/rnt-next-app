 // Prevent static rendering (and build crash)
export const dynamic = 'force-dynamic';

/**
 * NotFound - A React component that renders a full-page "404 Not Found" error screen.
 *
 * This component displays a centered message indicating that the requested page could not be found.
 * It is typically used as a fallback route in a Next.js application when no other route matches.
 *
 * @returns {JSX.Element} A full-screen error message with a title and description.
 */
export default function NotFound() {
  return (
    <div className="flex items-center justify-center h-screen bg-white text-black">
      <div className="text-center">
        <h1 className="text-4xl font-bold">Page non trouvée</h1>
        <p className="mt-4">La page demandée n&apos;existe pas.</p>
      </div>
    </div>
  );
}