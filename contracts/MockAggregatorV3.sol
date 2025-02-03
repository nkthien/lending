// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.10;

import {AggregatorV3Interface} from "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

contract MockAggregatorV3 is AggregatorV3Interface {
    string private _description = "MockV3Aggregator";
    uint256 private _version = 0;
    uint8 private _decimal;
    uint80 private _roundId;
    int256 private _answer;
    uint256 private _startedAt;
    uint256 private _updatedAt;
    uint80 private _answeredInRound;

    function decimals() external view override returns (uint8) {
        return _decimal;
    }

    function description() external view override returns (string memory) {
        return _description;
    }

    function version() external view override returns (uint256) {
        return _version;
    }

    function getRoundData(uint80 roundId)
    external view override
    returns (uint80, int256 answer, uint256 startedAt,
        uint256 updatedAt, uint80 answeredInRound) {
        return (roundId, _answer, _startedAt, _updatedAt, _answeredInRound);
    }

    function latestRoundData()
    external view override
    returns (uint80 roundId, int256 answer, uint256 startedAt,
        uint256 updatedAt, uint80 answeredInRound) {
        return (_roundId, _answer, _startedAt, _updatedAt, _answeredInRound);
    }

    function setPrice(int256 price) external {
        _updatedAt = block.timestamp;
        _answer = price;
    }
}
