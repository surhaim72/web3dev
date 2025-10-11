require("@nomicfoundation/hardhat-toolbox");
require("@chainlink/env-enc").config();
// require("dotenv").config();
require("./tasks");
require("hardhat-deploy");



const SEPOLIA_RPC_URL = process.env.SEPOLIA_RPC_URL;
const SEPOLIA_PRIVATE_KEY1 = process.env.SEPOLIA_PRIVATE_KEY1;
const SEPOLIA_PRIVATE_KEY2 = process.env.SEPOLIA_PRIVATE_KEY2;
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY;

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  defaultNetwork: "hardhat",
  mocha: {
    timeout: 300000,
  },
  solidity: "0.8.24",
   networks: {
    sepolia: {
      url: SEPOLIA_RPC_URL,
      accounts: [SEPOLIA_PRIVATE_KEY1, SEPOLIA_PRIVATE_KEY2],
      chainId: 11155111,
      timeout: 60000, // 超时时间设为60秒
    },
  },
  etherscan: {
    apiKey: ETHERSCAN_API_KEY,
  },
  // 要禁用 Sourcify 验证并抑制相关消息，请设置enabled为false
  sourcify: {
      enabled: true,
  },
  namedAccounts: {
    firstAccount: {
      default: 0,
    },
    secondAccount: {
      default: 1,
    },
  },
  // 配置 gas 报告工具 enabled: true 表示启用 gas 报告功能 false表示关闭
  gasReporter: {
    enabled: true,
  },

  
};
