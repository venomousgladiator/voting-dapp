// This script tells Truffle how to deploy our smart contract.
const Voting = artifacts.require("Voting");

module.exports = function (deployer) {
  // We deploy the contract and pass an array of candidates to its constructor.
  // Solidity's constructor expects bytes32, so we convert the names.
  const initialCandidates = ["Alice", "Bob", "Charlie"];
  const candidatesInBytes32 = initialCandidates.map(name => web3.utils.utf8ToHex(name));
  
  deployer.deploy(Voting, candidatesInBytes32);
};