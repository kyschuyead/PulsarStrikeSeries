import '@rainbow-me/rainbowkit/styles.css';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Header } from '@/components/Header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { config } from '@/lib/wagmi';
import { Shield, Lock, TrendingUp, Users, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const queryClient = new QueryClient();

const HowItWorksContent = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Shield,
      title: 'Fully Homomorphic Encryption (FHE)',
      description: 'Your predictions are encrypted using cutting-edge FHE technology powered by Zama fhEVM. Your vote remains completely private until market resolution.',
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
    },
    {
      icon: Lock,
      title: 'Private Voting',
      description: 'Vote results are encrypted on-chain. Nobody can see how you voted or the current vote tally until the market officially closes and results are revealed.',
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
    },
    {
      icon: TrendingUp,
      title: 'Binary Prediction Markets',
      description: 'Simple YES/NO predictions on future events. Market odds update in real-time based on encrypted vote submissions from all participants.',
      color: 'text-green-500',
      bg: 'bg-green-500/10',
    },
    {
      icon: Users,
      title: 'Community Driven',
      description: 'Join thousands of predictors in a fair, transparent marketplace powered by blockchain technology and mathematical guarantees.',
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
    },
  ];

  const steps = [
    {
      number: '1',
      title: 'Connect Your Wallet',
      description: 'Use MetaMask or any Web3 wallet to connect to the Sepolia testnet.',
    },
    {
      number: '2',
      title: 'Browse Active Markets',
      description: 'Explore prediction markets on politics, finance, technology, and more.',
    },
    {
      number: '3',
      title: 'Place Your Bet',
      description: 'Choose YES or NO and enter your stake amount. Your vote will be encrypted before submission.',
    },
    {
      number: '4',
      title: 'Wait for Resolution',
      description: 'After the market closes, results are decrypted and revealed. Winners receive their rewards.',
    },
  ];

  const faqs = [
    {
      question: 'What is Fully Homomorphic Encryption (FHE)?',
      answer: 'FHE is a form of encryption that allows computations to be performed on encrypted data without decrypting it first. This means your vote stays private while still being counted in the market odds.',
    },
    {
      question: 'How are markets resolved?',
      answer: 'Markets are resolved based on predefined oracle sources. After the lock time expires, votes are decrypted using the Zama relayer SDK, and the final outcome is determined.',
    },
    {
      question: 'Can I change my vote?',
      answer: 'No, once you submit an encrypted vote, it cannot be changed. This ensures fairness and prevents manipulation.',
    },
    {
      question: 'Is this on mainnet?',
      answer: 'Currently, the platform runs on Sepolia testnet for testing and demonstration purposes. Mainnet deployment is planned for the future.',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 pt-24 pb-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            How It Works
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Learn how our FHE-powered prediction market ensures complete privacy while maintaining transparency
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {features.map((feature, index) => (
            <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg ${feature.bg}`}>
                  <feature.icon className={`h-6 w-6 ${feature.color}`} />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* How to Participate */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">How to Participate</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <Card className="p-6 h-full">
                  <div className="flex flex-col h-full">
                    <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mb-4">
                      {step.number}
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground flex-1">{step.description}</p>
                  </div>
                </Card>
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 transform -translate-y-1/2">
                    <ArrowRight className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Technical Details */}
        <Card className="p-8 mb-16 bg-gradient-to-br from-primary/5 to-purple-500/5">
          <h2 className="text-2xl font-bold mb-6">Technical Architecture</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Smart Contract Layer</h4>
                <p className="text-sm text-muted-foreground">
                  Built on Zama's fhEVM, our smart contracts handle encrypted vote storage, market creation, and automated resolution.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">FHE Encryption</h4>
                <p className="text-sm text-muted-foreground">
                  Votes are encrypted client-side using Zama's Relayer SDK (v0.3.0-5) before being submitted to the blockchain.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Decentralized Revelation</h4>
                <p className="text-sm text-muted-foreground">
                  After market close, encrypted votes are decrypted using threshold cryptography, ensuring no single party can reveal results early.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">On-Chain Verification</h4>
                <p className="text-sm text-muted-foreground">
                  All vote submissions and results are verifiable on the Sepolia blockchain explorer, maintaining full transparency.
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* FAQ Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {faqs.map((faq, index) => (
              <Card key={index} className="p-6">
                <h3 className="font-semibold mb-3 text-lg">{faq.question}</h3>
                <p className="text-sm text-muted-foreground">{faq.answer}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <Card className="p-12 text-center bg-gradient-to-r from-primary/10 to-purple-500/10">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Predicting?</h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Join our community of predictors and start making encrypted predictions on future events.
          </p>
          <Button
            size="lg"
            onClick={() => navigate('/')}
            className="gap-2"
          >
            Explore Markets
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Card>
      </main>
    </div>
  );
};

const HowItWorks = () => {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <HowItWorksContent />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
};

export default HowItWorks;
