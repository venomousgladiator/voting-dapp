// SPDX-License-Identifier: MIT
pragma solidity >=0.8.0 <0.9.0;

import "./CandidateVoting.sol";

contract CandidateFactory {
    mapping(bytes32 => address) public candidateContracts;
    bytes32[] public candidateList;

    event CandidateAdded(bytes32 indexed name, address contractAddress);

    constructor(bytes32[] memory _candidates) {
        for(uint i = 0; i < _candidates.length; i++) {
            createCandidate(_candidates[i]);
        }
    }

    function createCandidate(bytes32 _name) private {
        require(candidateContracts[_name] == address(0), "Candidate already exists");
        
        CandidateVoting newCandidate = new CandidateVoting(_name);
        candidateContracts[_name] = address(newCandidate);
        candidateList.push(_name);
        
        emit CandidateAdded(_name, address(newCandidate));
    }

    function getCandidateContract(bytes32 _name) public view returns (address) {
        return candidateContracts[_name];
    }

    function getAllCandidates() public view returns (bytes32[] memory) {
        return candidateList;
    }
}
