import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: "Pulsar Strike Series - FHE Prediction Market",
  projectId: 'd02fc5e0a0e5e87d8832d3f4e1b5de63',
  chains: [sepolia],
  ssr: false,
});
