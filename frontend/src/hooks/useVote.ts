import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt, useAccount } from 'wagmi';
import { CONTRACT_ADDRESS, PULSAR_STRIKE_SERIES_ABI } from '@/lib/contracts';
import { encryptVote, initializeFHE, publicDecryptHandles } from '@/lib/fhe';

export const useVote = () => {
  const { address } = useAccount();
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [encryptionError, setEncryptionError] = useState<Error | null>(null);

  const { writeContract, data: hash, error: writeError, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const castVote = async (marketId: string, voteYes: boolean) => {
    if (!address) {
      throw new Error('Wallet not connected');
    }

    try {
      setIsEncrypting(true);
      setEncryptionError(null);

      console.log('[FHE] Initializing FHE SDK...');

      // Initialize FHE SDK first (same as PollVault)
      await initializeFHE();

      console.log('[Vote] Encrypting vote:', { marketId, voteYes });

      // Encrypt the vote using the FHE library
      const { voteHandle, proof } = await encryptVote(voteYes, address);

      console.log('[Vote] Vote encrypted successfully');
      console.log('[Vote] Handle:', voteHandle);
      console.log('[Vote] Proof length:', proof.length);

      setIsEncrypting(false);

      // Submit to contract
      writeContract({
        address: CONTRACT_ADDRESS,
        abi: PULSAR_STRIKE_SERIES_ABI,
        functionName: 'castEncryptedVote',
        args: [marketId, voteHandle, proof],
      });
    } catch (error) {
      console.error('[Vote] Error encrypting or submitting vote:', error);
      setEncryptionError(error as Error);
      setIsEncrypting(false);
      throw error;
    }
  };

  return {
    castVote,
    isEncrypting,
    isPending,
    isConfirming,
    isSuccess,
    error: encryptionError || writeError,
    hash,
  };
};

export const usePrepareReveal = () => {
  const { writeContract, data: hash, error, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const prepareReveal = (marketId: string) => {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: PULSAR_STRIKE_SERIES_ABI,
      functionName: 'prepareReveal',
      args: [marketId],
    });
  };

  return {
    prepareReveal,
    isPending,
    isConfirming,
    isSuccess,
    error,
    hash,
  };
};

export const useSubmitReveal = () => {
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [decryptionError, setDecryptionError] = useState<Error | null>(null);

  const { writeContract, data: hash, error: writeError, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const submitReveal = async (marketId: string, yesHandle: `0x${string}`, noHandle: `0x${string}`) => {
    try {
      setIsDecrypting(true);
      setDecryptionError(null);

      console.log('[FHE] Initializing FHE SDK for decryption...');

      // Initialize FHE SDK first (same as PollVault)
      await initializeFHE();

      console.log('[Reveal] Decrypting vote counts for market:', marketId);

      // Decrypt both handles using the relayer SDK
      const { values, abiEncoded, proof } = await publicDecryptHandles([yesHandle, noHandle]);

      console.log('[Reveal] Decrypted values:', { yes: values[0], no: values[1] });

      setIsDecrypting(false);

      // Submit to contract
      writeContract({
        address: CONTRACT_ADDRESS,
        abi: PULSAR_STRIKE_SERIES_ABI,
        functionName: 'submitReveal',
        args: [marketId, abiEncoded, proof],
      });
    } catch (error) {
      console.error('[Reveal] Error decrypting or submitting reveal:', error);
      setDecryptionError(error as Error);
      setIsDecrypting(false);
      throw error;
    }
  };

  return {
    submitReveal,
    isDecrypting,
    isPending,
    isConfirming,
    isSuccess,
    error: decryptionError || writeError,
    hash,
  };
};
