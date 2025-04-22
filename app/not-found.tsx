export const dynamic = 'force-dynamic'; // prevent static rendering (and build crash)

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