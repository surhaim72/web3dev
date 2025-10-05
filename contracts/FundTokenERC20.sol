// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title FundTokenERC20
 * @dev FundMe项目的奖励代币合约
 *      功能说明:
 *      1. 允许FundMe的参与者根据其资助金额领取对应数量的代币
 *      2. 允许参与者转移代币
 *      3. 使用完成后需要销毁代币
 */
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {FundMe} from "./FundMe.sol";

contract FundTokenERC20 is ERC20 {
    // FundMe合约实例
    FundMe public fundMe;

    /**
     * @dev 构造函数
     * @param fundMeAddr FundMe合约地址
     * @notice 初始化代币名称（FundTokenERC20）和符号（FT），并设置FundMe合约地址
     */
    constructor(address fundMeAddr) ERC20("FundTokenERC20", "FT") {
        fundMe = FundMe(fundMeAddr);
    }

    /**
     * @dev 铸造代币
     * @param amountToMint 要铸造的代币数量
     * @notice 允许用户根据其在FundMe中的资助金额铸造对应数量的代币
     *         要求:
     *         1. 用户在FundMe中的资助金额必须大于等于要铸造的数量
     *         2. FundMe项目必须已经完成
     *         铸造后会更新用户在FundMe中的资助金额记录
     */
    function mint(uint256 amountToMint) public {
        require(fundMe.fundersToAmount(msg.sender) >= amountToMint, "You cannot mint this many tokens");
        require(fundMe.getFundSuccess(), "The fundme is not completed yet");
        _mint(msg.sender, amountToMint);
        fundMe.setFunderToAmount(msg.sender, fundMe.fundersToAmount(msg.sender) - amountToMint);
    }

    /**
     * @dev 申领/销毁代币
     * @param amountToClaim 要销毁的代币数量
     * @notice 允许用户销毁其持有的代币（完成申领流程）
     *         要求:
     *         1. 用户必须持有足够数量的代币
     *         2. FundMe项目必须已经完成
     *         销毁后代币将从用户余额中扣除，并减少总供应量
     */
    function claim(uint256 amountToClaim) public {
        // 完成申领流程
        require(balanceOf(msg.sender) >= amountToClaim, "You dont have enough ERC20 tokens");
        require(fundMe.getFundSuccess(), "The fundme is not completed yet");
        // 销毁指定数量的代币
        _burn(msg.sender, amountToClaim);
    }
}