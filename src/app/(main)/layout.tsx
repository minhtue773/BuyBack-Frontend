import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { GravityStarsBackground } from '@/components/animate-ui/components/backgrounds/gravity-stars';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="relative min-h-screen">
        <GravityStarsBackground
          starsCount={200}
          className="pointer-events-none absolute inset-0 z-0"
        />
        <div className="relative z-10 flex min-h-screen items-center justify-center">
          {children}
        </div>
      </main>
      <Footer />
    </>
  );
}
