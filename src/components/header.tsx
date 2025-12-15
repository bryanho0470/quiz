import Link from 'next/link';
import { BookOpenCheck } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-background/80 sticky top-0 z-50 w-full border-b backdrop-blur">
      <div className="container mx-auto flex h-16 items-center px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <BookOpenCheck className="h-6 w-6 text-primary" />
          <span className="font-headline">Quizify</span>
        </Link>
      </div>
    </header>
  );
}
