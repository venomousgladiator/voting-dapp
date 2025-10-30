// SPDX-License-Identifier: MIT
pragma solidity >=0.8.0 <0.9.0;

contract CandidateVoting {
    bytes32 public name;
    uint256 public voteCount;
    mapping(address => bool) public hasVoted;

    event VoteCast(address indexed voter);

    constructor(bytes32 _name) {
        name = _name;
    }

    function vote() public {
        require(!hasVoted[msg.sender], "Already voted for this candidate");
        hasVoted[msg.sender] = true;
        voteCount++;
        emit VoteCast(msg.sender);
    }

    function getVotes() public view returns (uint256) {
        return voteCount;
    }
}
