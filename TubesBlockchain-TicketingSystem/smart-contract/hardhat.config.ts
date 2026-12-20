import * as dotenv from 'dotenv';
dotenv.config();

import '@nomicfoundation/hardhat-ethers';
import '@nomicfoundation/hardhat-toolbox-viem';
import { HardhatUserConfig, defineConfig } from 'hardhat/config';

const config: HardhatUserConfig = {
  solidity: {
    version: '0.8.28',
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  // Cast networks region to `any` to accommodate different network shapes
  networks: {
    localhost: {
      type: 'http',
      url: 'http://127.0.0.1:8545',
    },
  } as any as HardhatUserConfig['networks'],
};

export default defineConfig(config);
