// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import {ProofToken} from "./ProofToken.sol";
import {AggregatorV3Interface} from "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract LoanPool is Ownable {
    address private _lendToken;
    uint256 private _totalLendAmount;
    ProofToken private _proofToken;

    uint256 public collateralAmount;
    uint256 public liquidateThreshold;
    AggregatorV3Interface private _priceFeed;

    error NotYetMeetThreshold();

    event LendETH(address lender, uint256 amount);
    event RepayETH(address lender, uint256 amount);

    event LendToken(address lender, uint256 amount);
    event TakeToken(address borrower, uint256 amount);
    event RepayToken(address lender, uint256 amount);

    constructor(address targetToken, uint256 lendLimit, address priceFeed) Ownable(_msgSender()) {
        _lendToken = targetToken;
        _totalLendAmount = lendLimit;
        _proofToken = _createProofToken(_totalLendAmount);
        _priceFeed = AggregatorV3Interface(priceFeed);

        collateralAmount = 1000;
        liquidateThreshold = 1000;
    }

    function _createProofToken(uint256 totalSupply) private returns (ProofToken) {
        return new ProofToken(_pool(), totalSupply);
    }

    function lendEth() public payable {
        // transfer value to borrower address...
        uint256 proofTokenAmount = 1 * msg.value;
        _proofToken.transfer(_pool(), _msgSender(), proofTokenAmount);

        emit LendETH(_msgSender(), msg.value);
    }

    function repayEth() public onlyOwner {
        address[] memory holders = _proofToken.getAllHolders();

        for (uint256 i = 0; i < holders.length; i++) {
            if (holders[i] == _pool()) {
                continue;
            }

            uint256 repayAmount = 1 * _proofToken.getBalance(holders[i]);
            payable(holders[i]).transfer(repayAmount);

            emit RepayETH(holders[i], repayAmount);
        }
    }

    function lendToken(address lender, uint256 amount) public {
        IERC20 token = IERC20(_lendToken);
        require(token.transferFrom(lender, _pool(), amount),
            'Transfer tokens failed');

        uint256 proofTokenAmount = 1 * amount;
        _proofToken.transfer(_pool(), lender, proofTokenAmount);

        emit LendToken(lender, amount);
    }

    function takeToken(uint256 amount) public onlyOwner {
        _sendToken(owner(), amount);

        emit TakeToken(owner(), amount);
    }

    function repayToken() public onlyOwner {
        _paybackWithInterest();
    }

    function liquidate() public {
        uint256 collateralPrice = _getCollateralPrice();
        uint256 totalCollateralValue = collateralAmount * collateralPrice;

        if (totalCollateralValue <= liquidateThreshold) {
            // TODO: selling collaterals
            _paybackWithInterest();
        } else {
            revert NotYetMeetThreshold();
        }
    }

    function _paybackWithInterest() private {
        address[] memory holders = _proofToken.getAllHolders();

        for (uint256 i = 0; i < holders.length; ++i) {
            if (holders[i] == _pool()) {
                continue;
            }

            uint256 repayAmount = _proofToken.getRepayAmount(holders[i]);
            _sendToken(holders[i], repayAmount);

            emit RepayToken(holders[i], repayAmount);
        }
    }

    function _sendToken(address to, uint256 amount) private {
        IERC20 token = IERC20(_lendToken);
        require(token.transfer(to, amount),
            'Send tokens failed');
    }

    function getBalance() public view returns (uint256) {
        return _proofToken.getBalance(_msgSender());
    }

    function reclaim(uint256 amount) public {
        uint256 lentAmount = _proofToken.getBalance(_msgSender());
        require(lentAmount >= amount,
            "Can not reclaim more than lent amount");

        _proofToken.transfer(_msgSender(), _pool(), amount);

        payable(_msgSender()).transfer(amount);
    }

    function _pool() private view returns (address) {
        return address(this);
    }

    function _getCollateralPrice() private view returns (uint256)  {
        (, int price,, uint priceTimestamp,) = _priceFeed.latestRoundData();
        require(priceTimestamp + 60 > block.timestamp, "Invalid price timestamp");
        return uint256(price); // TODO: is casting safe?
    }
}
