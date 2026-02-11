import { ethers } from "hardhat";

async function main() {
  const dailyLimit = ethers.parseEther("1.0"); // 1 BNB daily limit
  const maxGasLimit = 500_000;

  console.log("Deploying AgentExecutor...");
  const AgentExecutor = await ethers.getContractFactory("AgentExecutor");
  const executor = await AgentExecutor.deploy(dailyLimit, maxGasLimit);
  await executor.waitForDeployment();

  const executorAddress = await executor.getAddress();
  console.log(`AgentExecutor deployed to: ${executorAddress}`);

  console.log("Deploying DummyStaking...");
  const DummyStaking = await ethers.getContractFactory("DummyStaking");
  const staking = await DummyStaking.deploy();
  await staking.waitForDeployment();

  const stakingAddress = await staking.getAddress();
  console.log(`DummyStaking deployed to: ${stakingAddress}`);

  // Fund the AgentExecutor with some test BNB
  const [deployer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`Deployer balance: ${ethers.formatEther(balance)} BNB`);

  if (balance > ethers.parseEther("0.2")) {
    const fundTx = await deployer.sendTransaction({
      to: executorAddress,
      value: ethers.parseEther("0.1"),
    });
    await fundTx.wait();
    console.log("Funded AgentExecutor with 0.1 tBNB");
  }

  console.log("\n--- Deployment Summary ---");
  console.log(`AgentExecutor: ${executorAddress}`);
  console.log(`DummyStaking:  ${stakingAddress}`);
  console.log(`Daily Limit:   ${ethers.formatEther(dailyLimit)} BNB`);
  console.log(`Max Gas Limit: ${maxGasLimit}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
