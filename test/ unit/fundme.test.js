// 引入 hardhat 框架中的 ethers 库，用于与智能合约交互
const { ethers, deployments, getNamedAccounts } = require("hardhat")
// 引入 chai 断言库中的 expect 方法，用于编写测试断言
const { assert,expect } = require("chai")
const helpers = require("@nomicfoundation/hardhat-network-helpers")
const {devlopmentChains} = require("../../helper-hardhat-config")

/**
 * 这份单元测试的目的是为了验证 FundMe 合约的核心功能是否按预期工作
 * 包括：
 * 1. 确认合约所有者是否正确设置为部署者地址
 * 2. 验证预言机地址是否正确配置
 * 3. 测试在资金募集窗口关闭时，尝试捐款应失败
 * 4. 测试在资金募集窗口打开时，捐款金额低于最低要求应失败
 * 5. 测试在资金募集窗口打开时，捐款金额满足最低要求应成功  
 * 6. 测试非所有者在窗口关闭且目标达成时调用 getFund 应该失败
 * 7. 测试所有者在窗口关闭且目标达成时调用 getFund 应该成功
 * 8. 测试在资金募集窗口打开时，尝试退款应失败
 * 9. 测试在资金募集窗口关闭但目标达成时，尝试退款应失败
 * 10. 测试在资金募集窗口关闭且目标未达成时，尝试退款应成功
 * 11. 测试在资金募集窗口关闭且目标未达成时，没有存款记录的用户尝试退款应失败
 * 12. 测试在资金募集窗口关闭且目标未达成时，有存款记录的用户尝试退款应成功
 * 确保合约的资金管理逻辑和访问控制机制符合预期，保障用户资金安全
 * 
 * 模拟真实操作和边界条件，确保合约在各种情况下都能稳定运行，说明合约的健壮性
 * 当项目很大时，你自己去写和别人去写，当升级的时候，你改和别人改不会出错，根据关键函数写测试，编写的目的；
 */




// 使用 Mocha 测试框架的 describe 函数定义一个测试套件，描述测试的是 FundMe 合约
// 用三目运算符判断当前网络是否是开发网络，如果是开发网络则跳过该测试用例
!devlopmentChains.includes(network.name)
? describe.skip
: describe("test fundme contract", function() {
   
    let fundMe 
    let firstAccount
    let secondAccount
    let mockV3Aggregator
    let fundMeSecondAccount
    // 运行两个it之前，加上beforeEach，在每个测试用例执行前运行的钩子函数，可用于初始化测试环境
   beforeEach(async function() {
        // 部署所有标记为"all"的合约
        await deployments.fixture(["all"])
        // 获取命名账户
        firstAccount = (await getNamedAccounts()).firstAccount
        secondAccount = (await getNamedAccounts()).secondAccount
        // 从 deployments 中获取已部署的 FundMe 合约信息
        const fundMeDeployment = await deployments.get("FundMe")
        mockV3Aggregator = await deployments.get("MockV3Aggregator")
        // 通过合约地址获取已部署的 FundMe 合约实例
        fundMe = await ethers.getContractAt("FundMe", fundMeDeployment.address)
        // 修正这一行：确保参数顺序正确,确保 getContractAt 的参数顺序是正确的：合约名、合约地址、签名者
        fundMeSecondAccount = await ethers.getContractAt(
            "FundMe", 
            fundMeDeployment.address, 
            await ethers.getSigner(secondAccount)
        )
    })

    // 测试用例1：验证合约所有者是否为消息发送者
    it("test if the owner is msg.sender", async function() {
        const fundMeDeployment = await deployments.get("FundMe")
    
        // 等待合约部署完成，确保合约已成功上链
        await fundMe.waitForDeployment()
        // 使用断言验证获取到的合约所有者地址是否等于第一个账户的地址
        assert.equal((await fundMe.owner()), firstAccount)
    })

    //  测试用例2：验证预言机地址是否正确
    it("test if the address contract", async function() {

        // 等待合约部署完成，确保合约已成功上链
        await fundMe.waitForDeployment()
        // 使用断言// 验证 dataFeed 地址是否等于 MockV3Aggregator 的地址
        expect(await fundMe.dataFeed()).to.equal(mockV3Aggregator.address)
    })

    // 测试用例3：窗口关闭时，大于最小值的捐款应该失败
    it("window open,vlue greater then minimum, funder balance",
        async function(){
            // 将区块链时间向前推进200秒，模拟时间流逝，用于触发资金窗口关闭条件
            // 原来是180秒，现在是200秒，确认窗口关闭。
            await helpers.time.increase(200);
            // 手动挖出一个新的区块，确保时间变化被区块链网络确认
            await helpers.mine();
  
            // 投资者存入 以太坊的最小 100 USD，表示向合约发送 0.1 ETH（价值约 3000 USD），
            // 满足最小存款要求（100 USD），这笔交易应该会成功。
            await expect(fundMe.fund({value: ethers.parseEther("0.1")})).to.be.revertedWith("window is closed");
       }
    )
    // 测试用例4：窗口打开时，小于最小值的捐款应该失败
    it("window open, value is less than minimum, fund failed", 
        async function(){
        // 投资者存入 以太坊的最小 100 USD，表示向合约发送 0.01 ETH（价值约 300 USD），
        await expect(fundMe.fund({value: ethers.parseEther("0.01")}))
        .to.be.revertedWith("Send More ETH");
        }
    )
     // 测试用例5：窗口打开时，大于最小值的捐款应该成功
    it("Window open, value is greater minimum, fund success", async function() {
        // greater than minimum
        // 进行捐款
        await fundMe.fund({value: ethers.parseEther("0.1")})
        // 检查捐款金额是否正确记录
        const balance = await fundMe.fundersToAmount(firstAccount)
        await expect(balance).to.equal(ethers.parseEther("0.1"))
    })

    // unit test for getFund
    // onlyOwner, windowClose, target reached
    // 测试用例6：非所有者在窗口关闭且目标达成时调用 getFund 应该失败
    it("not onwer, window closed, target reached, getFund failed", 
        async function() {
            
            // make sure the target is reached 
            // 确保目标金额达成
            await fundMe.fund({value: ethers.parseEther("1")})

            // make sure the window is closed
            // 确保窗口关闭
            await helpers.time.increase(200)
            await helpers.mine()

            // 期望非所有者调用 getFund 被回滚
            await expect(fundMeSecondAccount.getFund())
                .to.be.revertedWith("this function can only be called by owner")
        }
    )
    // 测试用例7：窗口打开时，即使目标达成，getFund 也应该失败
    it("window open, target reached, getFund failed", 
        async function() {
            // 先捐款确保目标达成
            await fundMe.fund({value: ethers.parseEther("1")})
            // 期望在窗口打开时调用 getFund 被回滚
            await expect(fundMe.getFund())
                .to.be.revertedWith("window is not closed")
        }
    )
    // 测试用例8：窗口关闭但目标未达成时，getFund 应该失败
    it("window closed, target not reached, getFund failed",
        async function() {
            // 捐款但不达到目标
            await fundMe.fund({value: ethers.parseEther("0.1")})
            // make sure the window is closed
            await helpers.time.increase(200)// 将区块链时间向前推进200秒
            await helpers.mine()            // 强制挖出一个新区块  
            await expect(fundMe.getFund())  // // 期望调用 getFund 被回滚，因为目标未达成
                .to.be.revertedWith("Target is not reached")
        }
    )

    // 测试用例9：窗口关闭且目标达成时，getFund 应该成功
    it("window closed, target reached, getFund success", 
        async function() {
            // 捐款达到目标
            await fundMe.fund({value: ethers.parseEther("1")})
            // make sure the window is closed
            await helpers.time.increase(200)
            await helpers.mine()  
            // 期望 getFund 成功执行并发出事件 
            // 当调用fundMe.getFund() 函数，预期它会触发 FundWithdrawByOwner 事件，并且该事件的参数应该是 1 ETH（以 wei 为单位表示）
            await expect(fundMe.getFund())
                .to.emit(fundMe, "FundWithdrawByOwner")
                .withArgs(ethers.parseEther("1"))
        }
    )

    // refund
    // windowClosed, target not reached, funder has balance
    // 测试用例10：窗口打开时，即使目标未达成，refund 也应该失败
    it("window open, target not reached, funder has balance", 
        async function() {
            // 捐款但不达到目标
            await fundMe.fund({value: ethers.parseEther("0.1")})
            // 期望在窗口打开时调用 refund 被回滚
            await expect(fundMe.refund())
                .to.be.revertedWith("window is not closed");
        }
    )
    // 测试用例11：窗口关闭但目标达成时，refund 应该失败
    it("window closed, target reach, funder has balance", 
        async function() {
            // 捐款达到目标
            await fundMe.fund({value: ethers.parseEther("1")})
            // make sure the window is closed
            await helpers.time.increase(200)
            await helpers.mine()  
            // 期望调用 refund 被回滚，因为目标已达成
            await expect(fundMe.refund())
                .to.be.revertedWith("target is reached");
        }
    )

    // 测试用例12：窗口关闭且目标未达成，但调用者没有存款记录时，refund 应该失败
    it("window closed, target not reached, funder does not have balance", 
        async function() {
            // 第一个账户捐款
            await fundMe.fund({value: ethers.parseEther("0.1")})
            // make sure the window is closed
            await helpers.time.increase(200)
            await helpers.mine()  
            // 第二个账户（没有存款）尝试退款，期望被回滚
            await expect(fundMeSecondAccount.refund())
                .to.be.revertedWith("there is no fund for you");
        }
    )

     // 测试用例13：窗口关闭且目标未达成时，有存款的用户退款应该成功
    it("window closed, target not reached, funder has balance", 
        async function() {
            // 捐款但不达到目标
            await fundMe.fund({value: ethers.parseEther("0.1")})
            // make sure the window is closed
            await helpers.time.increase(200)
            await helpers.mine()  
            // 期望 refund 成功执行并发出事件
            await expect(fundMe.refund())
                .to.emit(fundMe, "RefundByFunder")
                .withArgs(firstAccount, ethers.parseEther("0.1"))
                await expect(fundMe.refund())

                // 调用 FundMe 合约的 refund 函数，使用 expect 包装调用结果以便进行断言
                // .to.emit(fundMe, "RefundByFunder")
                // 断言该函数调用会触发 RefundByFunder 事件，事件应该从 fundMe 合约实例发出

                // .withArgs(firstAccount, ethers.parseEther("0.1"))
                // 断言触发的事件参数应该包含：
                // 第一个参数：firstAccount（退款接收者地址）
                // 第二个参数：0.1 ETH（退款金额，转换为 wei 单位）
        }
    )


})

// 执行命令： npx hardhat test test/fundme.test.js --network sepolia
// 运行结果：
//   test fundme contract
// owner is 0x5FbDB2315678afecb367f032d93F642f64180aa3
//     ✔ test if the owner is msg.sender (1233ms)
//     ✔ test if the address contract (486ms)


