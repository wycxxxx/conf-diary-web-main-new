import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying ConfDiary with account:", deployer.address);
  const balance = await deployer.provider.getBalance(deployer.address);
  console.log("Deployer balance:", ethers.formatEther(balance), "ETH");

  const ConfDiary = await ethers.getContractFactory("ConfDiary");
  const confDiary = await ConfDiary.deploy();

  await confDiary.waitForDeployment();

  const address = await confDiary.getAddress();
  console.log("ConfDiary deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});


