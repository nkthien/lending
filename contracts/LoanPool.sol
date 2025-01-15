// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import {ProofToken} from "./ProofToken.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract LoanPool is Ownable {
    ProofToken private _proofToken;

    event LendETH(address lender, uint256 amount);
    event RepayETH(address lender, uint256 amount);

    event LendTokens(address tokenAddr, address lender, uint256 amount);
    event BorrowTokens(address tokenAddr, address borrower, uint256 amount);

    constructor() Ownable(_msgSender()) {
        uint256 TOTAL_SUPPLY = 1000000;
        _proofToken = _createProofToken(TOTAL_SUPPLY);
    }

    function _createProofToken(uint256 totalSupply) private returns (ProofToken) {
        return new ProofToken(_thisPool(), totalSupply);
    }

    function lendEth() public payable {
        // transfer value to borrower address...
        uint256 proofTokenAmount = 1 * msg.value;
        _proofToken.transfer(_thisPool(), _msgSender(), proofTokenAmount);

        emit LendETH(_msgSender(), msg.value);
    }

    function repayEth() public onlyOwner {
        address[] memory holders = _proofToken.getAllHolders();

        for (uint256 i = 0; i < holders.length; i++) {
            if (holders[i] == _thisPool()) {
                continue;
            }

            uint256 repayAmount = 1 * _proofToken.getBalance(holders[i]);
            payable(holders[i]).transfer(repayAmount);

            emit RepayETH(holders[i], repayAmount);
        }
    }

    function lendTokens(address tokenAddr, address lender, uint256 amount) public {
        IERC20 token = IERC20(tokenAddr);
        require(token.transferFrom(lender, _thisPool(), amount),
            'Transfer tokens failed');

        uint256 proofTokenAmount = 1 * amount;
        _proofToken.transfer(_thisPool(), lender, proofTokenAmount);

        emit LendTokens(tokenAddr, lender, amount);
    }

    function borrowTokens(address tokenAddr, address borrower, uint256 amount) public onlyOwner {
        IERC20 token = IERC20(tokenAddr);
        require(token.transfer(borrower, amount),
            'Borrow tokens failed');

        emit BorrowTokens(tokenAddr, borrower, amount);
    }

    function getBalance() public view returns (uint256) {
        return _proofToken.getBalance(_msgSender());
    }

    function reclaim(uint256 amount) public {
        uint256 lentAmount = _proofToken.getBalance(_msgSender());
        require(lentAmount >= amount,
            "Can not reclaim more than lent amount");

        _proofToken.transfer(_msgSender(), _thisPool(), amount);

        payable(_msgSender()).transfer(amount);
    }

    function _thisPool() private view returns (address) {
        return address(this);
    }
}
