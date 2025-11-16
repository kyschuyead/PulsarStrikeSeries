import { Lock, TrendingUp, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const Hero = () => {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden pt-20">
      {/* Animated background gradients */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 gradient-primary opacity-30 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 gradient-secondary opacity-30 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 gradient-accent opacity-20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center space-y-8 animate-fade-in">
          <div className="inline-flex items-center gap-2 glass-card px-4 py-2 rounded-full text-sm font-medium">
            <Lock className="h-4 w-4 text-primary" />
            <span>Powered by Fully Homomorphic Encryption</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold leading-tight">
            <span className="bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent animate-gradient">
              Predict the Future,
            </span>
            <br />
            <span className="text-foreground">Protected by Math</span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Place encrypted predictions on binary outcomes. Your choices remain private until resolution, 
            powered by cutting-edge FHE technology.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="gradient-primary text-primary-foreground hover:opacity-90 transition-opacity">
              Explore Markets
            </Button>
            <Button size="lg" variant="outline" className="border-2">
              How It Works
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
            <div className="glass-card p-6 rounded-2xl space-y-3 hover:scale-105 transition-transform">
              <div className="gradient-secondary w-12 h-12 rounded-xl flex items-center justify-center">
                <Lock className="h-6 w-6 text-secondary-foreground" />
              </div>
              <h3 className="font-semibold text-lg">Fully Private</h3>
              <p className="text-sm text-muted-foreground">
                Your predictions are encrypted using FHE, ensuring complete privacy until market resolution
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl space-y-3 hover:scale-105 transition-transform">
              <div className="gradient-accent w-12 h-12 rounded-xl flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-accent-foreground" />
              </div>
              <h3 className="font-semibold text-lg">Real-Time Odds</h3>
              <p className="text-sm text-muted-foreground">
                Dynamic pricing based on market sentiment, updated instantly as predictions flow in
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl space-y-3 hover:scale-105 transition-transform">
              <div className="gradient-primary w-12 h-12 rounded-xl flex items-center justify-center">
                <Users className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold text-lg">Community Driven</h3>
              <p className="text-sm text-muted-foreground">
                Join thousands of predictors in a fair, transparent marketplace powered by blockchain
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
