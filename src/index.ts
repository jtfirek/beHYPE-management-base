import { parseEther, formatEther } from 'viem';
import dotenv from 'dotenv';
import { truncateToPrecision } from './utils/decimals';
import {
  getContractBalance,
  getProtocolTVL,
  getSpotBalance,
  getUndelegatedAmount,
  getPendingWithdrawalsCount,
  getLastFinalizedIndex,
  finalizeWithdrawals,
  updateExchangeRatio,
  depositToHyperCore,
  depositToStaking,
  delegateToValidator,
  withdrawFromStaking,
  findPendingWithdrawalsAfterTimestamp,
  getLastFinalizedWithdrawalTimestamp,
  WITHDRAW_MANAGER_EVENTS
} from './utils/contractHelpers';

dotenv.config();

const VALIDATORS = [
  '0x000000000056f99d36b6f2e0c51fd41496bbacb8',
  '0x15458aed3c7a49b215fbfa863c6ff550c31e1a31',
  '0x3e5b2598a32ebf003ad5a7254faa3d04ff41d9fe',
  '0x48f1da3e3ec2814fbb3dcf57125001089b067402',
  '0x497beec89958848126c2ea65934ce430e1410ad2',
  '0x4e256d24da830290d10f425b44f3e9439394385a',
  '0x65baa675fa9e5f6c7ae4541ebdb16c526de06f1f',
  '0x8a5dbdf69b282bf2e8fb9f29fd34891f79c5dfd4',
  '0x8b8c3966870321866e7b7091c382308a6a97e9b1',
  '0x8f02ade62c1c1cf34daa855ccf1245aaf90d3056',
  '0xa23b4556090260828ff3f939d2dbdd4f318b5f1f',
  '0xabcdeff4b3727b83a23697500eef089020df2cd2',
  '0xb00c116f72eb55f52ca80196b63014a42cc72de1',
  '0xb8f45222a3246a2b0104696a1df26842007c5bc5',
  '0xc75a3fc98b0e1af7a95b6a720adf2e23806d2c7b',
  '0xe45c96a6a32318e5df7347477963bf0de38ff7ff',
  '0xeeee86f718f9da3e7250624a460f6ea710e9c006',
  '0xf8efb4cb844a8458114994203d7b0bfe2422a288',
  '0x30c66ebc7f5ef4f340b424a26e4d944f60129815'
];


async function runBot(): Promise<void> {
  try {
    console.log('Starting beHYPE liquidity bot...');
        
    await updateExchangeRatio();
    
    // const contractBalance = await getContractBalance();
    // const protocolTVL = await getProtocolTVL();
    
    // console.log(`Contract balance: ${formatEther(contractBalance)}`);
    // console.log(`Protocol TVL: ${formatEther(protocolTVL)}`);
    
    // const reserveAmount = (protocolTVL * 25n) / 100n; // currently 25% liquidity reserve
    // const amountToStake = truncateToPrecision(contractBalance - reserveAmount);

    // if (amountToStake > 0n) {
    //   console.log('Staking funds in liquidity pool');
    //   await depositToHyperCore(amountToStake);
    //   await depositToStaking(amountToStake);
    //   if (amountToStake > 0n) {
    //       const delegationAmount = amountToStake / BigInt(VALIDATORS.length);
    //       const remainder = amountToStake % BigInt(VALIDATORS.length);
          
    //       for (let i = 0; i < VALIDATORS.length; i++) {
    //         const amount = i === VALIDATORS.length - 1 ? delegationAmount + remainder : delegationAmount;
    //         if (amount > 0n) {
    //           await delegateToValidator(VALIDATORS[i], amount);
    //         }
    //       }
    //   }
    // }
    
  } catch (error) {
    console.error('Bot execution failed:', error);
    process.exit(1);
  }
}

runBot();
