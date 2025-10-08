// 引入 hardhat 框架中的 ethers 库，用于与智能合约交互
const { ethers, deployments, getNamedAccounts } = require("hardhat")

// 引入 chai 断言库中的 expect 方法，用于编写测试断言
const { expect } = require("chai")

// 使用 Mocha 测试框架的 describe 函数定义一个测试套件，描述测试的是 FundMe 合约
describe("test fundme contract", function() {
   
    let fundMe 
    let firstAccount
    // 运行两个it之前，加上beforeEach，在每个测试用例执行前运行的钩子函数，可用于初始化测试环境
   beforeEach(async function() {
            // 部署所有标记为"all"的合约
            await deployments.fixture(["all"])
            
            // 获取命名账户
            firstAccount = (await getNamedAccounts()).firstAccount
            
            // 从 deployments 中获取已部署的 FundMe 合约信息
            const fundMeDeployment = await deployments.get("FundMe")
            
            // 通过合约地址获取已部署的 FundMe 合约实例
            fundMe = await ethers.getContractAt("FundMe", fundMeDeployment.address)
    })


    // 定义一个具体的测试用例，验证合约所有者是否为消息发送者
    it("test if the owner is msg.sender", async function() {
        const fundMeDeployment = await deployments.get("FundMe")
    
        // 等待合约部署完成，确保合约已成功上链
        await fundMe.waitForDeployment()
        // 使用断言验证获取到的合约所有者地址是否等于第一个账户的地址
        expect(await fundMe.getOwner()).to.equal(firstAccount)
    })

    // 定义一个具体的测试用例，验证合约地址
    it("test if the address contract", async function() {

        // 等待合约部署完成，确保合约已成功上链
        await fundMe.waitForDeployment()
        // 使用断言验证获取到的合约所有者地址是否等于第一个账户的地址
        expect(await fundMe.dataFeed()).to.equal("0xA8097A475D2237C86F7a8C7524aaDb54abCbD70C")
    })
})

// 执行命令： npx hardhat test test/fundme.test.js --network sepolia
// 运行结果：
//   test fundme contract
// owner is 0x5FbDB2315678afecb367f032d93F642f64180aa3
//     ✔ test if the owner is msg.sender (1233ms)
//     ✔ test if the address contract (486ms)


