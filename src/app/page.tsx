import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowRight, UploadCloud, BrainCircuit, Trophy } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-image');

  return (
    <div className="flex flex-col">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-card/50">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              {heroImage && (
                <div className="flex items-center justify-center">
                  <Image
                    alt="Hero"
                    className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last lg:aspect-square"
                    data-ai-hint={heroImage.imageHint}
                    height="600"
                    src={heroImage.imageUrl}
                    width="600"
                  />
                </div>
              )}
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
                    Create Quizzes Instantly with AI
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Upload your documents, notes, or any text, and let Quizify generate engaging quizzes for you in seconds.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/create">
                      Get Started <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">How It Works</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">A Simple, Powerful Process</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  From document to quiz in three easy steps.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:max-w-none mt-12">
              <div className="grid gap-1 text-center">
                <div className="flex justify-center items-center mb-4">
                  <div className="flex items-center justify-center rounded-full bg-primary/10 h-20 w-20">
                    <UploadCloud className="h-10 w-10 text-primary" />
                  </div>
                </div>
                <h3 className="text-lg font-bold">1. Provide Content</h3>
                <p className="text-sm text-muted-foreground">Simply paste your text content directly into the application.</p>
              </div>
              <div className="grid gap-1 text-center">
                <div className="flex justify-center items-center mb-4">
                  <div className="flex items-center justify-center rounded-full bg-primary/10 h-20 w-20">
                    <BrainCircuit className="h-10 w-10 text-primary" />
                  </div>
                </div>
                <h3 className="text-lg font-bold">2. Generate Quiz</h3>
                <p className="text-sm text-muted-foreground">Our AI analyzes your text and creates a custom quiz with multiple-choice questions.</p>
              </div>
              <div className="grid gap-1 text-center">
                <div className="flex justify-center items-center mb-4">
                  <div className="flex items-center justify-center rounded-full bg-primary/10 h-20 w-20">
                    <Trophy className="h-10 w-10 text-primary" />
                  </div>
                </div>
                <h3 className="text-lg font-bold">3. Test Your Knowledge</h3>
                <p className="text-sm text-muted-foreground">Take the quiz and get instant feedback and a detailed score report.</p>
              </div>
            </div>
          </div>
        </section>

      <footer className="flex items-center justify-center w-full h-24 border-t">
        <p className="text-muted-foreground">© {new Date().getFullYear()} Quizify. All rights reserved.</p>
      </footer>
    </div>
  );
}
