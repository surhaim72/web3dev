const { network } = require("hardhat")
const {devlopmentChains, networkConfig, LOCK_TIME, CONFIRMATIONS} = require("../helper-hardhat-config")
        
        // 第一种创建部署脚本的方法

        // function deployFunction(){
        //     console.log("This is a deploy function");
        // }

        // module.exports.default = deployFunction;

        // 第二种创建部署脚本的方法
        // async() => {}代表一个匿名函数，上面的函数，可以在这个匿名函数进行实现；

        // module.exports= async() => {
        //     console.log("This is a deploy script");
        // }

        // 第三种创建部署脚本的方法
        // module.exports = async (hre) => {
        //    const namdeAccount =  hre.getNamdeAccounts
        //    // 用于跟踪之前部署的合约
        //    const deployments = hre.deployments
        //    console.log("This is a deploy contract script");
        // }   

        // 第四种创建部署脚本的方法,最简的写法
        module.exports = async ({getNamedAccounts,deployments}) => {
        
            const {firstAccount} = await getNamedAccounts()
            const {deploy} = await deployments // 写法1：
           
            let dataFeedAddr
            let confirmations
            if(devlopmentChains.includes(network.name)) {
                 // 获取 MockV3Aggregator 合约实例
                const mockV3Aggregator = await deployments.get("MockV3Aggregator")    
                dataFeedAddr = mockV3Aggregator.address
                confirmations = 0
            } else {
                dataFeedAddr = networkConfig[network.config.chainId].ethUsdDataFeed
                confirmations = CONFIRMATIONS
            }
            // const deploy = deployments.deploy
            // 写法2：deployments 里面有多个属性，获取deploy属性，简写
            // 部署 FundMe 合约,构造函数参数为 300
             const fundMe = await deploy('FundMe',{
                from: firstAccount,
                args: [LOCK_TIME,dataFeedAddr],
                log: true,
                waitConfirmations: confirmations,
            }) 

            // 验证合约
            // 只有在 sepolia 网络，并且有 Etherscan API Key 时才进行验证
            // 确保合约已经部署并且有足够的区块确认
            // remove deployments directory or add --reset flag if you redeploy contract
            if(hre.network.config.chainId == 11155111 && process.env.ETHERSCAN_API_KEY) {
               console.log("Waiting for block confirmations...");
               await new Promise(resolve => setTimeout(resolve, 60000)); // 等待30秒
                try {
                    await hre.run("verify:verify", {
                        address: fundMe.address,
                        constructorArguments: [LOCK_TIME, dataFeedAddr],
                    });   
                    console.log("Contract verified successfully!");    
                } catch (error) {
                    console.log("Verification failed:", error.message);
                    console.log("Continuing with deployment...");
                } 
            } else {
                console.log("Network is not sepolia, verification skipped...")
            }
           
        }
    // 给脚本打标签 
    // 比如：npx hardhat deploy --tags fundme 这样就可以只运行打了 fundme 标签的脚本，
    // 如果没有标签，就会运行所有脚本，如果输入错误的标签，就会报错，可以制定标签脚本
    
    // 修复标签导出位置 - 应该在 module.exports 外部
    module.exports.tags = ['all','fundme']
