import "hardhat/types/runtime";

declare module "hardhat/types/runtime" {
  interface HardhatRuntimeEnvironment {
    // Minimal typing for the viem toolbox used in tests/scripts (keeps TS happy)
    viem?: any;
    // Ethers plugin is used in several scripts/tests
    ethers?: any;
  }

  interface NetworkManager {
    // Some scripts/tests access network.provider.send and `name`
    provider?: any;
    name?: string;
  }
}
