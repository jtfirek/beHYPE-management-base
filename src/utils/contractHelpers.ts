import { createPublicClient, createWalletClient, http, formatEther, defineChain } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import dotenv from 'dotenv';
import { STAKING_CORE_ABI } from '../abis/stakingCore';
import { L1_READ_ABI } from '../abis/l1Read';
import { WITHDRAW_MANAGER_ABI, WITHDRAW_MANAGER_EVENTS } from '../abis/withdrawManager';
import { convertFrom8To18Decimals, truncateToPrecision } from './decimals';

dotenv.config();

const hyperEVM = defineChain({
  id: 999,
  name: 'hyperEVM',
  nativeCurrency: {
    decimals: 18,
    name: 'HYPE',
    symbol: 'HYPE',
  },
  rpcUrls: {
    default: {
      http: [
        process.env.RPC_URL || '',
        'https://rpc.hyperliquid.xyz/evm'
      ],
    },
  },
  blockExplorers: {
    default: {
      name: 'hyperEVM Explorer',
      url: 'https://hyperevmscan.io/',
    },
  },
});

const STAKING_CORE_CONTRACT_ADDRESS = '0xCeaD893b162D38e714D82d06a7fe0b0dc3c38E0b' as const;
const L1_READ_ADDRESS = '0xb7467E0524Afba7006957701d1F06A59000d15A2' as const;
const WITHDRAW_MANAGER_ADDRESS = '0x9d0B0877b9f2204CF414Ca7862E4f03506822538' as const;
const HYPE_TOKEN_ID = 150n;

const publicClient = createPublicClient({
  chain: hyperEVM,
  transport: http(process.env.RPC_URL)
});

const account = privateKeyToAccount(process.env.PRIVATE_KEY as `0x${string}`);
const walletClient = createWalletClient({
  account,
  chain: hyperEVM,
  transport: http(process.env.RPC_URL)
});

// Contract balance and TVL functions
export async function getContractBalance(): Promise<bigint> {
  const balance = await publicClient.getBalance({
    address: STAKING_CORE_CONTRACT_ADDRESS
  });

  return balance;
}

export async function getProtocolTVL(): Promise<bigint> {
  const tvl = await publicClient.readContract({
    address: STAKING_CORE_CONTRACT_ADDRESS,
    abi: STAKING_CORE_ABI,
    functionName: 'getTotalProtocolHype'
  });

  return tvl as bigint;
}

export async function getSpotBalance(): Promise<bigint> {
  const spotBalance = await publicClient.readContract({
    address: L1_READ_ADDRESS,
    abi: L1_READ_ABI,
    functionName: 'spotBalance',
    args: [STAKING_CORE_CONTRACT_ADDRESS, HYPE_TOKEN_ID]
  });

  return convertFrom8To18Decimals(spotBalance.total as bigint);
}

export async function getUndelegatedAmount(): Promise<bigint> {
  const delegatorSummary = await publicClient.readContract({
    address: L1_READ_ADDRESS,
    abi: L1_READ_ABI,
    functionName: 'delegatorSummary',
    args: [STAKING_CORE_CONTRACT_ADDRESS]
  });

  return convertFrom8To18Decimals(delegatorSummary.undelegated as bigint);
}

// Withdrawal management functions
export async function getPendingWithdrawalsCount(): Promise<bigint> {
  const count = await publicClient.readContract({
    address: WITHDRAW_MANAGER_ADDRESS,
    abi: WITHDRAW_MANAGER_ABI,
    functionName: 'getPendingWithdrawalsCount'
  });

  return count as bigint;
}

export async function getLastFinalizedIndex(): Promise<bigint> {
  const index = await publicClient.readContract({
    address: WITHDRAW_MANAGER_ADDRESS,
    abi: WITHDRAW_MANAGER_ABI,
    functionName: 'lastFinalizedIndex'
  });

  return index as bigint;
}

export async function finalizeWithdrawals(index: bigint): Promise<void> {
  const hash = await walletClient.writeContract({
    address: WITHDRAW_MANAGER_ADDRESS,
    abi: WITHDRAW_MANAGER_ABI,
    functionName: 'finalizeWithdrawals',
    args: [index]
  });
  
  await waitForConfirmation(hash);
  console.log(`Finalized withdrawals up to index ${index}`);
}

// Staking operations
export async function updateExchangeRatio(): Promise<void> {
  const hash = await walletClient.writeContract({
    address: STAKING_CORE_CONTRACT_ADDRESS,
    abi: STAKING_CORE_ABI,
    functionName: 'updateExchangeRatio'
  });
  
  await waitForConfirmation(hash);
  console.log('Exchange ratio updated successfully');
}

export async function depositToHyperCore(amount: bigint): Promise<void> {
  const hash = await walletClient.writeContract({
    address: STAKING_CORE_CONTRACT_ADDRESS,
    abi: STAKING_CORE_ABI,
    functionName: 'depositToHyperCore',
    args: [amount]
  });
  
  await waitForConfirmation(hash);
  console.log(`Deposited ${formatEther(amount)} to HyperCore`);
}

export async function depositToStaking(amount: bigint): Promise<void> {
  const hash = await walletClient.writeContract({
    address: STAKING_CORE_CONTRACT_ADDRESS,
    abi: STAKING_CORE_ABI,
    functionName: 'depositToStaking',
    args: [amount]
  });
  
  await waitForConfirmation(hash);
  console.log(`Deposited ${formatEther(amount)} to staking`);
}

export async function delegateToValidator(validator: string, amount: bigint): Promise<void> {
  const hash = await walletClient.writeContract({
    address: STAKING_CORE_CONTRACT_ADDRESS,
    abi: STAKING_CORE_ABI,
    functionName: 'delegateTokens',
    args: [validator as `0x${string}`, amount, false as boolean]
  });
  
  await waitForConfirmation(hash);
  console.log(`Delegated ${formatEther(amount)} to ${validator}`);
}

export async function withdrawFromStaking(amount: bigint): Promise<void> {
  const hash = await walletClient.writeContract({
    address: STAKING_CORE_CONTRACT_ADDRESS,
    abi: STAKING_CORE_ABI,
    functionName: 'withdrawFromStaking',
    args: [amount]
  });
  
  await waitForConfirmation(hash);
  console.log(`Withdrew ${formatEther(amount)} from staking`);
}

export async function withdrawFromHyperCore(amount: bigint): Promise<void> {
  const hash = await walletClient.writeContract({
    address: STAKING_CORE_CONTRACT_ADDRESS,
    abi: STAKING_CORE_ABI,
    functionName: 'withdrawFromHyperCore',
    args: [amount]
  });
  
  await waitForConfirmation(hash);
  console.log(`Withdrew ${formatEther(amount)} from HyperCore`);
}

// Utility functions
export async function waitForConfirmation(hash: `0x${string}`): Promise<void> {
  console.log(`Waiting for confirmation: ${hash}`);
  await publicClient.waitForTransactionReceipt({ hash });
  console.log(`Transaction confirmed: ${hash}`);
}

export async function getLogsChunked(
  address: `0x${string}`,
  event: any,
  fromBlock: bigint,
  toBlock: bigint | 'latest',
  chunkSize: bigint = 50000n
): Promise<any[]> {
  const allLogs: any[] = [];
  
  if (toBlock === 'latest') {
    // Get the latest block number first
    const latestBlock = await publicClient.getBlockNumber();
    toBlock = latestBlock;
  }
  
  let currentFromBlock = fromBlock;
  
  while (currentFromBlock <= toBlock) {
    const currentToBlock = currentFromBlock + chunkSize - 1n;
    const actualToBlock = currentToBlock > toBlock ? toBlock : currentToBlock;
    
    console.log(`Fetching logs from block ${currentFromBlock} to ${actualToBlock}`);
    
    try {
      const logs = await publicClient.getLogs({
        address,
        event,
        fromBlock: currentFromBlock,
        toBlock: actualToBlock
      });
      
      allLogs.push(...logs);
      console.log(`Found ${logs.length} logs in this chunk`);
      
      currentFromBlock = actualToBlock + 1n;
    } catch (error) {
      console.error(`Error fetching logs from block ${currentFromBlock} to ${actualToBlock}:`, error);
      // If we get a block range error, try with a smaller chunk
      if (chunkSize > 1000n) {
        console.log(`Retrying with smaller chunk size: ${chunkSize / 2n}`);
        return getLogsChunked(address, event, fromBlock, toBlock, chunkSize / 2n);
      }
      throw error;
    }
  }
  
  return allLogs;
}

// Event indexing functions
export async function findPendingWithdrawalsAfterTimestamp(targetTimestamp: bigint): Promise<any[]> {
  try {
    console.log(`Searching for withdrawal requests after timestamp: ${targetTimestamp}`);
    
    // Get the latest block number
    const latestBlock = await publicClient.getBlockNumber();
    console.log(`Latest block: ${latestBlock}`);

    // Search backwards from latest block to find withdrawal request events
    const chunkSize = 50000n;
    let currentToBlock = latestBlock;
    let allWithdrawalRequests: any[] = [];

    while (currentToBlock > 0n) {
      const currentFromBlock = currentToBlock > chunkSize ? currentToBlock - chunkSize + 1n : 0n;
      
      console.log(`Searching withdrawal requests from block ${currentFromBlock} to ${currentToBlock}`);
      
      try {
        // Search for WithdrawalQueued events in the withdraw manager contract
        const chunkLogs = await publicClient.getLogs({
          address: WITHDRAW_MANAGER_ADDRESS,
          event: {
            anonymous: false,
            inputs: [
              { indexed: true, name: 'user', type: 'address' },
              { indexed: true, name: 'withdrawalId', type: 'uint256' },
              { indexed: false, name: 'beHypeAmount', type: 'uint256' },
              { indexed: false, name: 'hypeAmount', type: 'uint256' },
              { indexed: false, name: 'queueIndex', type: 'uint256' }
            ],
            name: 'WithdrawalQueued',
            type: 'event'
          },
          fromBlock: currentFromBlock,
          toBlock: currentToBlock
        });
        
        if (chunkLogs.length > 0) {
          console.log(`Found ${chunkLogs.length} WithdrawalQueued events in this chunk`);
          
          // Filter events that occurred after our target timestamp
          for (const log of chunkLogs) {
            const block = await publicClient.getBlock({
              blockNumber: log.blockNumber
            });
            
            if (block.timestamp > targetTimestamp) {
              allWithdrawalRequests.push({
                ...log,
                timestamp: block.timestamp,
                blockNumber: log.blockNumber
              });
            }
          }
        }
        
        currentToBlock = currentFromBlock - 1n;
      } catch (error) {
        console.error(`Error fetching withdrawal request logs from block ${currentFromBlock} to ${currentToBlock}:`, error);
        if (chunkSize > 1000n) {
          console.log(`Retrying with smaller chunk size: ${chunkSize / 2n}`);
          currentToBlock = currentToBlock + chunkSize / 2n;
          continue;
        }
        throw error;
      }
    }

    console.log(`Found ${allWithdrawalRequests.length} withdrawal requests after target timestamp`);
    return allWithdrawalRequests;
  } catch (error) {
    console.error('Error finding pending withdrawals:', error);
    return [];
  }
}

export async function getLastFinalizedWithdrawalTimestamp(): Promise<{ timestamp: bigint; blockNumber: bigint; index: bigint } | null> {
  try {
    console.log('Starting getLastFinalizedWithdrawalTimestamp...');
    
    const lastFinalizedIndex = await getLastFinalizedIndex();
    console.log(`Last finalized index: ${lastFinalizedIndex}`);
    
    if (lastFinalizedIndex === 0n) {
      console.log('No withdrawals have been finalized yet');
      return null;
    }

    // Get the latest block number
    const latestBlock = await publicClient.getBlockNumber();
    console.log(`Latest block: ${latestBlock}`);

    console.log('Searching backwards from latest block...');
    
    // Search backwards in chunks until we find the most recent event
    const chunkSize = 50000n;
    let currentToBlock = latestBlock;
    let logs: any[] = [];

    while (currentToBlock > 0n && logs.length === 0) {
      const currentFromBlock = currentToBlock > chunkSize ? currentToBlock - chunkSize + 1n : 0n;
      
      console.log(`Searching from block ${currentFromBlock} to ${currentToBlock}`);
      
      try {
        const chunkLogs = await publicClient.getLogs({
          address: WITHDRAW_MANAGER_ADDRESS,
          event: WITHDRAW_MANAGER_EVENTS[0],
          fromBlock: currentFromBlock,
          toBlock: currentToBlock
        });
        
        if (chunkLogs.length > 0) {
          logs = chunkLogs;
          console.log(`Found ${chunkLogs.length} events in this chunk`);
          break;
        }
        
        console.log(`No events found in this chunk, continuing backwards...`);
        currentToBlock = currentFromBlock - 1n;
      } catch (error) {
        console.error(`Error fetching logs from block ${currentFromBlock} to ${currentToBlock}:`, error);
        if (chunkSize > 1000n) {
          console.log(`Retrying with smaller chunk size: ${chunkSize / 2n}`);
          currentToBlock = currentToBlock + chunkSize / 2n;
          continue;
        }
        throw error;
      }
    }

    if (logs.length === 0) {
      console.log('No WithdrawalsBatchFinalized events found');
      return null;
    }

    // Get the most recent event (last in the array)
    const latestEvent = logs[logs.length - 1];
    const block = await publicClient.getBlock({
      blockNumber: latestEvent.blockNumber
    });

    console.log(`Last finalized withdrawal event found:`);
    console.log(`- Block: ${latestEvent.blockNumber}`);
    console.log(`- Timestamp: ${block.timestamp}`);
    console.log(`- Index: ${latestEvent.args.upToIndex}`);

    return {
      timestamp: block.timestamp,
      blockNumber: latestEvent.blockNumber,
      index: latestEvent.args.upToIndex as bigint
    };
  } catch (error) {
    console.error('Error getting last finalized withdrawal timestamp:', error);
    return null;
  }
}

// Export constants for use in other files
export {
  STAKING_CORE_CONTRACT_ADDRESS,
  L1_READ_ADDRESS,
  WITHDRAW_MANAGER_ADDRESS,
  HYPE_TOKEN_ID,
  WITHDRAW_MANAGER_EVENTS
};
