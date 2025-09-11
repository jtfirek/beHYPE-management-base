# beHYPE Liquidity Bot

Automated staking and delegation bot for beHYPE protocol.

## Setup

1. Install pnpm:
```bash
npm install -g pnpm
```

2. Install dependencies:
```bash
pnpm install
```

3. Copy environment file:
```bash
cp env.example .env
```

4. Configure environment variables in `.env`:
- `RPC_URL`: hyperEVM RPC endpoint
- `PRIVATE_KEY`: Private key for bot wallet

5. Update validator addresses in `src/index.ts`

6. Build and run:
```bash
pnpm run build
pnpm start
```

## GitHub Actions

The bot runs automatically once times daily via GitHub Actions. Configure these secrets in your repository:
- `RPC_URL`: hyperEVM RPC endpoint
- `PRIVATE_KEY`: Private key for bot wallet
