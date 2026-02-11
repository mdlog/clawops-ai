import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";

describe("AgentExecutor", function () {
  async function deployFixture() {
    const [owner, agent, recipient, other] = await ethers.getSigners();

    const dailyLimit = ethers.parseEther("1.0");
    const maxGasLimit = 500_000;

    const AgentExecutor = await ethers.getContractFactory("AgentExecutor");
    const executor = await AgentExecutor.deploy(dailyLimit, maxGasLimit);
    await executor.waitForDeployment();

    // Fund the contract
    await owner.sendTransaction({
      to: await executor.getAddress(),
      value: ethers.parseEther("5.0"),
    });

    return { executor, owner, agent, recipient, other, dailyLimit, maxGasLimit };
  }

  describe("Deployment", function () {
    it("should set the correct daily limit", async function () {
      const { executor, dailyLimit } = await loadFixture(deployFixture);
      expect(await executor.dailyLimit()).to.equal(dailyLimit);
    });

    it("should set the correct max gas limit", async function () {
      const { executor, maxGasLimit } = await loadFixture(deployFixture);
      expect(await executor.maxGasLimit()).to.equal(maxGasLimit);
    });

    it("should grant admin and agent roles to deployer", async function () {
      const { executor, owner } = await loadFixture(deployFixture);
      const adminRole = await executor.DEFAULT_ADMIN_ROLE();
      const agentRole = await executor.AGENT_ROLE();
      expect(await executor.hasRole(adminRole, owner.address)).to.be.true;
      expect(await executor.hasRole(agentRole, owner.address)).to.be.true;
    });
  });

  describe("Execute", function () {
    it("should execute a native transfer", async function () {
      const { executor, recipient } = await loadFixture(deployFixture);
      const amount = ethers.parseEther("0.01");

      const balanceBefore = await ethers.provider.getBalance(recipient.address);

      await executor.execute(recipient.address, amount, "0x");

      const balanceAfter = await ethers.provider.getBalance(recipient.address);
      expect(balanceAfter - balanceBefore).to.equal(amount);
    });

    it("should emit AgentExecuted event", async function () {
      const { executor, recipient } = await loadFixture(deployFixture);
      const amount = ethers.parseEther("0.01");

      await expect(executor.execute(recipient.address, amount, "0x"))
        .to.emit(executor, "AgentExecuted")
        .withArgs(recipient.address, amount, "0x", true);
    });

    it("should revert on zero address", async function () {
      const { executor } = await loadFixture(deployFixture);
      await expect(
        executor.execute(ethers.ZeroAddress, ethers.parseEther("0.01"), "0x")
      ).to.be.revertedWithCustomError(executor, "ZeroAddress");
    });

    it("should revert when exceeding daily limit", async function () {
      const { executor, recipient } = await loadFixture(deployFixture);
      const overLimit = ethers.parseEther("1.5");

      await expect(
        executor.execute(recipient.address, overLimit, "0x")
      ).to.be.revertedWithCustomError(executor, "ExceedsDailyLimit");
    });

    it("should track daily spending", async function () {
      const { executor, recipient } = await loadFixture(deployFixture);
      const amount = ethers.parseEther("0.3");

      await executor.execute(recipient.address, amount, "0x");
      expect(await executor.dailySpent()).to.equal(amount);

      await executor.execute(recipient.address, amount, "0x");
      expect(await executor.dailySpent()).to.equal(amount * 2n);
    });
  });

  describe("Access Control", function () {
    it("should reject execute from non-agent", async function () {
      const { executor, other, recipient } = await loadFixture(deployFixture);
      await expect(
        executor.connect(other).execute(recipient.address, ethers.parseEther("0.01"), "0x")
      ).to.be.reverted;
    });

    it("should allow granting agent role", async function () {
      const { executor, agent, recipient } = await loadFixture(deployFixture);
      await executor.grantAgentRole(agent.address);

      const amount = ethers.parseEther("0.01");
      await executor.connect(agent).execute(recipient.address, amount, "0x");
    });

    it("should allow revoking agent role", async function () {
      const { executor, agent, recipient } = await loadFixture(deployFixture);
      await executor.grantAgentRole(agent.address);
      await executor.revokeAgentRole(agent.address);

      await expect(
        executor.connect(agent).execute(recipient.address, ethers.parseEther("0.01"), "0x")
      ).to.be.reverted;
    });
  });

  describe("Pause", function () {
    it("should prevent execution when paused", async function () {
      const { executor, recipient } = await loadFixture(deployFixture);
      await executor.pause();

      await expect(
        executor.execute(recipient.address, ethers.parseEther("0.01"), "0x")
      ).to.be.revertedWithCustomError(executor, "EnforcedPause");
    });

    it("should allow execution after unpause", async function () {
      const { executor, recipient } = await loadFixture(deployFixture);
      await executor.pause();
      await executor.unpause();

      await executor.execute(recipient.address, ethers.parseEther("0.01"), "0x");
    });
  });

  describe("Admin Functions", function () {
    it("should update daily limit", async function () {
      const { executor } = await loadFixture(deployFixture);
      const newLimit = ethers.parseEther("2.0");

      await expect(executor.setDailyLimit(newLimit))
        .to.emit(executor, "DailyLimitUpdated");

      expect(await executor.dailyLimit()).to.equal(newLimit);
    });

    it("should update max gas limit", async function () {
      const { executor } = await loadFixture(deployFixture);
      const newLimit = 1_000_000;

      await expect(executor.setMaxGasLimit(newLimit))
        .to.emit(executor, "MaxGasLimitUpdated");

      expect(await executor.maxGasLimit()).to.equal(newLimit);
    });
  });

  describe("Receive", function () {
    it("should accept BNB deposits", async function () {
      const { executor, owner } = await loadFixture(deployFixture);
      const amount = ethers.parseEther("1.0");

      await expect(
        owner.sendTransaction({
          to: await executor.getAddress(),
          value: amount,
        })
      ).to.emit(executor, "FundsDeposited");
    });
  });

  describe("Daily Allowance", function () {
    it("should return correct remaining allowance", async function () {
      const { executor, recipient, dailyLimit } = await loadFixture(deployFixture);
      const spent = ethers.parseEther("0.3");

      await executor.execute(recipient.address, spent, "0x");

      const remaining = await executor.getRemainingDailyAllowance();
      expect(remaining).to.equal(dailyLimit - spent);
    });
  });
});
