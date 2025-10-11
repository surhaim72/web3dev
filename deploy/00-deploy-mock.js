
const { devlopmentChains,DECIMAL, INITIAL_ANSWER,CONFIRMATIONS} = require("../helper-hardhat-config") 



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
    const {deploy} = await deployments

    console.log('the firstAccount is '+firstAccount);
    // const deploy = deployments.deploy
    // 写法2：deployments 里面有多个属性，获取deploy属性，简写
    if(devlopmentChains.includes(network.name)) {
        // 部署 MockV3Aggregator 合约,构造函数参数为 300
        await deploy('MockV3Aggregator',{
            from: firstAccount,
            args: [DECIMAL,INITIAL_ANSWER],
            log: true
        }) 
    }else{
            console.log("skipping mock deployment") 
    }

}
    // 给脚本打标签 
    // 比如：npx hardhat deploy --tags fundme 这样就可以只运行打了 fundme 标签的脚本，
    // 如果没有标签，就会运行所有脚本，如果输入错误的标签，就会报错，可以制定标签脚本
    
    // 修复标签导出位置 - 应该在 module.exports 外部
    module.exports.tags = ['all','mocks']

    // 运行命令： npx hardhat deploy --tags mocks --network sepolia