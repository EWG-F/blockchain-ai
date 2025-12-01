
import { create } from 'zustand';
import { Transaction } from '../lib/blockchain/types';
import { signData } from '../lib/blockchain/crypto';
import { toast } from '@/components/ui/use-toast';
import { useWalletStore } from './walletStore';
import { useBlockchainStore } from './blockchainStore';

interface TransactionState {
  createTransaction: (toAddress: string, amount: number) => Promise<boolean>;
}

export const useTransactionStore = create<TransactionState>(() => ({
  createTransaction: async (toAddress: string, amount: number) => {
    const currentWallet = useWalletStore.getState().currentWallet;
    if (!currentWallet) {
      toast({
        title: "No Wallet",
        description: "Please create or select a wallet first.",
        variant: "destructive"
      });
      return false;
    }

    const fromAddress = currentWallet.publicKey;
    const fromBalance = useBlockchainStore.getState().getWalletBalance(fromAddress);

    console.log(`Creating transaction: ${fromAddress} → ${toAddress}, amount: ${amount}, balance: ${fromBalance}`);

    if (fromBalance < amount) {
      toast({
        title: "Insufficient Funds",
        description: `Your wallet balance (${fromBalance}) is less than the amount (${amount}).`,
        variant: "destructive"
      });
      return false;
    }

    const transactionData = {
      fromAddress,
      toAddress,
      amount,
      timestamp: Date.now()
    };

    const signature = signData(
      JSON.stringify(transactionData),
      currentWallet.privateKey
    );

    const transaction: Transaction = {
      ...transactionData,
      signature
    };

    try {
      // Use local blockchain only (no database)
      const { blockchain } = await import('../lib/blockchain/blockchain');
      const success = blockchain.addTransaction(transaction);

      if (!success) {
        toast({
          title: "Transaction Failed",
          description: "Invalid transaction. Please check the details.",
          variant: "destructive"
        });
        return false;
      }

      console.log("Transaction added to local blockchain");
      toast({
        title: "Transaction Successful",
        description: `Sent ${amount} coins to ${toAddress.substring(0, 10)}...`,
      });

      // Refresh blockchain data
      await useBlockchainStore.getState().refreshBlockchain();

      return true;
    } catch (error) {
      console.error('Error creating transaction:', error);
      toast({
        title: "Transaction Error",
        description: "Could not process the transaction.",
        variant: "destructive"
      });
      return false;
    }
  }
}));
