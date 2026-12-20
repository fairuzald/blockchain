import { ethers } from 'ethers';
import { env } from '../../config';

/**
 * Blockchain Service - Handles smart contract interactions
 * Manages on-chain role assignments for users
 */
export class BlockchainService {
  private provider: ethers.JsonRpcProvider;
  private wallet?: ethers.Wallet;
  private eventManagementContract?: ethers.Contract;

  // Event Management Contract ABI - only the methods we need
  private readonly EVENT_MANAGEMENT_ABI = [
    'function grantRole(bytes32 role, address account) external',
    'function hasRole(bytes32 role, address account) external view returns (bool)',
    'function ORGANIZER_ROLE() external view returns (bytes32)',
  ];

  constructor() {
    // Initialize provider
    this.provider = new ethers.JsonRpcProvider(env.BLOCKCHAIN_RPC_URL);

    // Initialize wallet from private key
    if (!env.BACKEND_WALLET_PRIVATE_KEY) {
      console.warn('⚠️  BACKEND_WALLET_PRIVATE_KEY not set - blockchain syncing disabled');
      return;
    }

    this.wallet = new ethers.Wallet(env.BACKEND_WALLET_PRIVATE_KEY, this.provider);

    // Initialize contract
    if (!env.EVENT_MANAGEMENT_ADDRESS) {
      console.warn('⚠️  EVENT_MANAGEMENT_ADDRESS not set - blockchain syncing disabled');
      return;
    }

    this.eventManagementContract = new ethers.Contract(
      env.EVENT_MANAGEMENT_ADDRESS,
      this.EVENT_MANAGEMENT_ABI,
      this.wallet
    );

    console.log('✅ Blockchain service initialized');
    console.log(`   Backend wallet: ${this.wallet.address}`);
    console.log(`   EventManagement: ${env.EVENT_MANAGEMENT_ADDRESS}`);
  }

  /**
   * Grant ORGANIZER_ROLE to a wallet address on-chain
   */
  async grantOrganizerRole(walletAddress: string): Promise<{ success: boolean; txHash?: string; error?: string }> {
    try {
      // Check if service is properly initialized
      if (!this.eventManagementContract) {
        return {
          success: false,
          error: 'Blockchain service not initialized - missing configuration',
        };
      }

      // Validate wallet address
      if (!ethers.isAddress(walletAddress)) {
        return {
          success: false,
          error: `Invalid wallet address: ${walletAddress}`,
        };
      }

      // Get ORGANIZER_ROLE constant from contract
      const ORGANIZER_ROLE = await this.eventManagementContract.ORGANIZER_ROLE();

      // Check if already has role (to avoid unnecessary transaction)
      const hasRole = await this.eventManagementContract.hasRole(ORGANIZER_ROLE, walletAddress);
      
      if (hasRole) {
        console.log(`✅ ${walletAddress} already has ORGANIZER_ROLE`);
        return { success: true };
      }

      // Grant role
      console.log(`🔄 Granting ORGANIZER_ROLE to ${walletAddress}...`);
      const tx = await this.eventManagementContract.grantRole(ORGANIZER_ROLE, walletAddress);
      
      console.log(`   Transaction sent: ${tx.hash}`);
      console.log(`   Waiting for confirmation...`);
      
      const receipt = await tx.wait();
      
      console.log(`✅ Role granted! Block: ${receipt.blockNumber}`);
      
      return {
        success: true,
        txHash: tx.hash,
      };
    } catch (error: any) {
      console.error('❌ Failed to grant role:', error);
      
      return {
        success: false,
        error: error.message || 'Unknown blockchain error',
      };
    }
  }

  /**
   * Check if address has ORGANIZER_ROLE
   */
  async hasOrganizerRole(walletAddress: string): Promise<boolean> {
    try {
      if (!this.eventManagementContract) {
        return false;
      }

      const ORGANIZER_ROLE = await this.eventManagementContract.ORGANIZER_ROLE();
      return await this.eventManagementContract.hasRole(ORGANIZER_ROLE, walletAddress);
    } catch (error) {
      console.error('Error checking role:', error);
      return false;
    }
  }

  /**
   * Get current gas price for estimation
   */
  async getGasPrice(): Promise<bigint> {
    const feeData = await this.provider.getFeeData();
    return feeData.gasPrice || BigInt(0);
  }

  /**
   * Check backend wallet balance
   */
  async getBackendWalletBalance(): Promise<string> {
    if (!this.wallet) {
      return '0';
    }
    
    const balance = await this.provider.getBalance(this.wallet.address);
    return ethers.formatEther(balance);
  }
}

export const blockchainService = new BlockchainService();
