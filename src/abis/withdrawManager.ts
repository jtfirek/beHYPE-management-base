export const WITHDRAW_MANAGER_ABI = [
  {
    inputs: [{ internalType: 'uint256', name: 'index', type: 'uint256' }],
    name: 'finalizeWithdrawals',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function'
  },
  {
    inputs: [],
    name: 'getPendingWithdrawalsCount',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [],
    name: 'lastFinalizedIndex',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  }
] as const;

export const WITHDRAW_MANAGER_EVENTS = [
  {
    anonymous: false,
    inputs: [
      { indexed: false, name: 'upToIndex', type: 'uint256' }
    ],
    name: 'WithdrawalsBatchFinalized',
    type: 'event'
  }
] as const;
