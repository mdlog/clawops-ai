// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract AgentExecutor is AccessControl, Pausable, ReentrancyGuard {
    bytes32 public constant AGENT_ROLE = keccak256("AGENT_ROLE");

    uint256 public dailyLimit;
    uint256 public maxGasLimit;
    uint256 public dailySpent;
    uint256 public lastResetTimestamp;

    event AgentExecuted(
        address indexed target,
        uint256 value,
        bytes data,
        bool success
    );
    event DailyLimitUpdated(uint256 oldLimit, uint256 newLimit);
    event MaxGasLimitUpdated(uint256 oldLimit, uint256 newLimit);
    event FundsDeposited(address indexed sender, uint256 amount);

    error ExceedsDailyLimit(uint256 requested, uint256 remaining);
    error ExceedsGasLimit(uint256 requested, uint256 max);
    error ZeroAddress();
    error ExecutionFailed(bytes returnData);
    error InsufficientBalance(uint256 requested, uint256 available);

    constructor(uint256 _dailyLimit, uint256 _maxGasLimit) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(AGENT_ROLE, msg.sender);

        dailyLimit = _dailyLimit;
        maxGasLimit = _maxGasLimit;
        lastResetTimestamp = block.timestamp;
    }

    function execute(
        address to,
        uint256 value,
        bytes calldata data
    )
        external
        onlyRole(AGENT_ROLE)
        whenNotPaused
        nonReentrant
        returns (bool success, bytes memory returnData)
    {
        if (to == address(0)) revert ZeroAddress();

        _resetDailyIfNeeded();

        if (dailySpent + value > dailyLimit) {
            revert ExceedsDailyLimit(value, dailyLimit - dailySpent);
        }

        if (address(this).balance < value) {
            revert InsufficientBalance(value, address(this).balance);
        }

        dailySpent += value;

        (success, returnData) = to.call{value: value, gas: maxGasLimit}(data);

        emit AgentExecuted(to, value, data, success);

        if (!success) {
            revert ExecutionFailed(returnData);
        }
    }

    function setDailyLimit(uint256 _newLimit) external onlyRole(DEFAULT_ADMIN_ROLE) {
        emit DailyLimitUpdated(dailyLimit, _newLimit);
        dailyLimit = _newLimit;
    }

    function setMaxGasLimit(uint256 _newLimit) external onlyRole(DEFAULT_ADMIN_ROLE) {
        emit MaxGasLimitUpdated(maxGasLimit, _newLimit);
        maxGasLimit = _newLimit;
    }

    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }

    function grantAgentRole(address agent) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _grantRole(AGENT_ROLE, agent);
    }

    function revokeAgentRole(address agent) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _revokeRole(AGENT_ROLE, agent);
    }

    function getRemainingDailyAllowance() external view returns (uint256) {
        if (block.timestamp >= lastResetTimestamp + 1 days) {
            return dailyLimit;
        }
        return dailyLimit - dailySpent;
    }

    function _resetDailyIfNeeded() internal {
        if (block.timestamp >= lastResetTimestamp + 1 days) {
            dailySpent = 0;
            lastResetTimestamp = block.timestamp;
        }
    }

    receive() external payable {
        emit FundsDeposited(msg.sender, msg.value);
    }
}
