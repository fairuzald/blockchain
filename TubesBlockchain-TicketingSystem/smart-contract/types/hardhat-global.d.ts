declare module "hardhat" {
  // Simplified/loose module declarations for runtime imports used in scripts/tests
  const hre: any;
  export default hre;

  export const ethers: any;
  export const viem: any;
  export const artifacts: any;
  export const network: any;

  export interface HardhatRuntimeEnvironment {
    viem?: any;
    ethers?: any;
  }

  export interface NetworkManager {
    provider?: any;
    name?: string;
  }
}
