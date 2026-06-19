export const Footer: React.FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-200 bg-white px-6 py-4">
      <div className="flex flex-col items-center gap-1 text-center text-sm text-neutral-500">
        <p>&copy; {year} FitForge. All rights reserved.</p>
        <p className="text-xs text-neutral-400">
          Informational only &mdash; not medical advice. Consult a healthcare
          professional before starting any fitness or nutrition program.
        </p>
      </div>
    </footer>
  );
};
