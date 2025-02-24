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

    error StalePrice(uint256 timestamp, uint256 currentTime);
    error NegativePrice(int256 price);
    error InvalidTransfer(string reason);
    error NotYetMeetThreshold(uint256 currentValue, uint256 threshold);

    event LendETH(address indexed lender, uint256 amount);
    event RepayETH(address indexed lender, uint256 amount);

    event LendToken(address indexed lender, uint256 amount);
    event TakeToken(address indexed borrower, uint256 amount);
    event RepayToken(address indexed lender, uint256 amount);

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
        _proofToken.transfer(_msgSender(), proofTokenAmount);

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
        if (!token.transferFrom(lender, _pool(), amount)) {
            revert InvalidTransfer("Transfer tokens failed");
        }

        uint256 proofTokenAmount = 1 * amount;
        _proofToken.transfer(lender, proofTokenAmount);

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
            _paybackWithInterest();
        } else {
            _swapCollateral2();
            _paybackWithInterest();
            //revert NotYetMeetThreshold(totalCollateralValue, liquidateThreshold);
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
        if (!token.transfer(to, amount)) {
            revert InvalidTransfer("Send tokens failed");
        }
    }

    function getBalance() public view returns (uint256) {
        return _proofToken.getBalance(_msgSender());
    }

    function _pool() private view returns (address) {
        return address(this);
    }

    function _getCollateralPrice() private view returns (uint256) {
        (, int256 price,, uint256 priceTimestamp,) = _priceFeed.latestRoundData();
        
        if (block.timestamp > priceTimestamp + 60) {
            revert StalePrice(priceTimestamp, block.timestamp);
        }

        if (price <= 0) {
            revert NegativePrice(price);
        }
        
        return uint256(price);
    }

    function _swapCollateral() private {
        uint256 collateralBalance = IERC20(_collateralToken).balanceOf(address(this));
        if (collateralBalance == 0) {
            return;
        }

        // Approve the router to spend our collateral tokens
        IERC20(_collateralToken).approve(address(_router), collateralBalance);

        // Set up the swap path from collateral token to lend token
        address[] memory path = new address[](2);
        path[0] = _collateralToken;
        path[1] = _lendToken;

        // Get amounts out for the swap
        uint256[] memory amounts = _router.getAmountsOut(collateralBalance, path);
        uint256 amountOutMin = amounts[1] * 95 / 100; // Allow 5% slippage

        // Execute the swap
        _router.swapExactTokensForTokens(
            collateralBalance,
            amountOutMin,
            path,
            address(this),
            block.timestamp
        );
    }


}
