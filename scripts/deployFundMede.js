// import ethers.js
// create main function
// execute main function
const { ethers }= require("hardhat")


        async function main(){
            // create factory // 创建合约工厂
            const fundMeFactory = await ethers.getContractFactory("FundMe" )
            console.log("contract deploying")
            // deploy contract from factory 从工厂部署合约
            const fundMe = await fundMeFactory.deploy(300)
            await fundMe.waitForDeployment()
            console.log(`contract has been deployed successfully, contract address is ${fundMe.target}`)

            if(hre.network.config.chainId === 11155111 && process.env.ETHERSCAN_API_KEY){
                    console.log("等待 5 个区块确认")
                    await fundMe.deploymentTransaction().wait(5)
                    console.log("等待 5 个区块确认... 完成!")
                    try {
                        console.log("正在验证合约...")
                        await verifyfundMe(fundMe.target,[300])
                        console.log("验证合约... 完成!")
                    } catch (err) {
                        console.warn("合约验证失败（来自区块浏览器），已捕获错误：", err.message || err)
                        console.warn("可稍后重试：npx hardhat verify --network sepolia <address> <constructor-args>")
                    }
                
                
                    // console.log("waiting for 5 block confirmations")
                    // await fundMe.deploymentTransaction().wait(5)
                    // console.log("waiting for 5 block confirmations... Done!")
                    // await verifyfundMe(fundMe.target,[300])
                    // console.log("verifying contract... Done! ")
            }else{
                console.log("skipping contract verification...")    
            }

            // init contract 初始两个账户
            const [firstAccount,secondAccount] = await ethers.getSigners()

            // fund contract with first account 使用第一个账户为合约出资
            const fundTxFirstAccount = await fundMe.fund({value: ethers.parseEther("0.5")})
            await fundTxFirstAccount.wait()

            console.log(`2 accounts are ${firstAccount.address} and ${secondAccount.address}`)
            
            // check balance of contract 获取合约余额
            const balanceOfContract = await ethers.provider.getBalance(fundMe.target)
            console.log(`Balance of the contract is ${balanceOfContract}`)

            // fund contract with second account 使用第二个账户为合约出资
            const fundTxSecondAccount = await fundMe.connect(secondAccount).fund({value: ethers.parseEther("0.5")})
            await fundTxSecondAccount.wait()

            // check balance of contract 再次获取合约余额
            const balanceOfContractAfterSecondFund = await ethers.provider.getBalance(fundMe.target)
            console.log(`Balance of the contract is ${balanceOfContractAfterSecondFund}`)

            // check mapping  检查映射
            const firstAccountbalanceInFundMe = await fundMe.fundersToAmount(firstAccount.address)
            const secondAccountbalanceInFundMe = await fundMe.fundersToAmount(secondAccount.address)
            console.log(`Balance of first account ${firstAccount.address} is ${firstAccountbalanceInFundMe}`)
            console.log(`Balance of second account ${secondAccount.address} is ${secondAccountbalanceInFundMe}`)

        }

        // await hre.run("verify:verify", {...}) 会调用 Hardhat 的任务系统去执行名为 "verify:verify" 的任务
        //（通常来自 hardhat-etherscan 插件），
        // 用于把已部署的合约在 Etherscan 上进行源码验证。
        // await 等待该任务完成并返回结果或抛出错误。
        async function verifyfundMe(fundMeAddr,args) {
            await hre.run("verify:verify", {
                address: fundMeAddr,
                constructorArguments: args,
            });
        }

        
        main().then().catch((error)=>{
            console.error(error)    
            process.exitCode = 1
        });

        // npx hardhat run scripts/deployFundMede.js --network sepolia
