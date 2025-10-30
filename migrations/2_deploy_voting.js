const Voting = artifacts.require("Voting");

module.exports = function (deployer) {
  const candidateNames = ["Alice", "Bob", "Carol"];
  const candidates = candidateNames.map(name => 
    web3.utils.padRight(web3.utils.fromAscii(name), 64)
  );
  
  deployer.deploy(Voting, candidates).then(() => {
    console.log("Deployed with candidates:", candidateNames);
  });
};
