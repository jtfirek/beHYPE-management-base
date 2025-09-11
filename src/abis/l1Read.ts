export const L1_READ_ABI = [
  {
    inputs: [
      { internalType: 'address', name: 'user', type: 'address' },
      { internalType: 'uint64', name: 'coinId', type: 'uint64' }
    ],
    name: 'spotBalance',
    outputs: [
      {
        components: [
          { internalType: 'uint64', name: 'total', type: 'uint64' },
          { internalType: 'uint64', name: 'hold', type: 'uint64' }
        ],
        internalType: 'struct SpotBalance',
        name: '',
        type: 'tuple'
      }
    ],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [{ internalType: 'address', name: 'user', type: 'address' }],
    name: 'delegatorSummary',
    outputs: [
      {
        components: [
          { internalType: 'uint64', name: 'delegated', type: 'uint64' },
          { internalType: 'uint64', name: 'undelegated', type: 'uint64' },
          { internalType: 'uint64', name: 'totalPendingWithdrawal', type: 'uint64' }
        ],
        internalType: 'struct DelegatorSummary',
        name: '',
        type: 'tuple'
      }
    ],
    stateMutability: 'view',
    type: 'function'
  }
] as const;
