const { Web3 } = require('web3');
const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');
const fs = require('fs');

// --- Configuration ---
const GANACHE_URL = 'http://127.0.0.1:7545';
const CONTRACT_ARTIFACT_PATH = './build/contracts/Voting.json';
// ---------------------

// Helper function to initialize web3 and the contract instance
async function init() {
    try {
        const web3 = new Web3(GANACHE_URL);
        const accounts = await web3.eth.getAccounts();
        
        const contractJSON = JSON.parse(fs.readFileSync(CONTRACT_ARTIFACT_PATH, 'utf8'));
        const networkId = await web3.eth.net.getId();
        const deployedNetwork = contractJSON.networks[networkId];

        if (!deployedNetwork) {
            console.error('Contract not deployed on this network. Please run `truffle migrate`.');
            process.exit(1);
        }

        const contract = new web3.eth.Contract(
            contractJSON.abi,
            deployedNetwork.address
        );

        return { web3, accounts, contract };
    } catch (error) {
        console.error("Failed to initialize web3 or contract.", error.message);
        console.error("Please ensure Ganache is running and you have run `truffle migrate`.");
        process.exit(1);
    }
}

// Command: Get current voting results
async function getResults() {
    console.log("Fetching voting results...");
    const { web3, accounts, contract } = await init();
    
    try {
        const callOptions = { from: accounts[0] };
        
        // Get all candidates using the contract's getAllCandidates method
        const candidateListHex = await contract.methods.getAllCandidates().call(callOptions);
        
        if (!candidateListHex || candidateListHex.length === 0) {
            console.log("\nNo candidates found. Please ensure the contract is properly initialized.");
            return;
        }

        console.log("\n--- Current Vote Tally ---");
        for (const candidateHex of candidateListHex) {
            // Use totalVotesFor to get votes for each candidate
            const votes = await contract.methods.totalVotesFor(candidateHex).call(callOptions);
            const candidateName = web3.utils.hexToUtf8(candidateHex).replace(/\u0000/g, '');
            console.log(`${candidateName}: ${votes} votes`);
        }
        console.log("--------------------------\n");
    } catch (error) {
        console.error("Error fetching results:", error.message);
        if (error.message.includes("not a function")) {
            console.error("Make sure you have deployed the latest contract version.");
        }
        console.error("Contract address:", contract.options.address);
        console.error("Using account:", accounts[0]);
    }
}

// Command: Cast a vote
async function castVote(candidate, accountIndex) {
    console.log(`Casting vote for '${candidate}' from account index ${accountIndex}...`);
    const { web3, accounts, contract } = await init();

    try {
        const voterAccount = accounts[accountIndex];
        const candidateHex = web3.utils.padRight(web3.utils.fromAscii(candidate), 64);
        
        // Subscribe to events before sending transaction
        contract.events.VoteCast({
            filter: { voter: voterAccount },
        }, (error, event) => {
            if (error) return;
            console.log(`Vote successfully cast for ${candidate}`);
        });

        const tx = await contract.methods.voteForCandidate(candidateHex).send({ 
            from: voterAccount,
            gas: 200000
        });

        console.log(`Transaction hash: ${tx.transactionHash}`);
        console.log(`Gas used: ${tx.gasUsed}`);
    } catch (error) {
        console.error("Vote failed:", error.message);
        if (error.receipt) {
            console.error("Gas used:", error.receipt.gasUsed);
        }
    }
}

// Add new command to list available candidates
async function listCandidates() {
    const { web3, accounts, contract } = await init();
    try {
        const candidateListHex = await contract.methods.getAllCandidates().call({ from: accounts[0] });
        console.log("\nAvailable candidates:");
        candidateListHex.forEach(hex => {
            console.log("- " + web3.utils.hexToUtf8(hex).replace(/\u0000/g, ''));
        });
        console.log("");
    } catch (error) {
        console.error("Error fetching candidates:", error.message);
    }
}

// --- Yargs CLI Setup ---
yargs(hideBin(process.argv))
    .command('candidates', 'List all available candidates', {}, listCandidates)
    .command(
        'results',
        'Fetch and display the current voting results',
        () => {},
        (argv) => {
            getResults();
        }
    )
    .command(
        'vote',
        'Cast a vote for a candidate',
        (yargs) => {
            return yargs
                .option('candidate', {
                    describe: 'The name of the candidate to vote for',
                    type: 'string',
                    demandOption: true,
                })
                .option('account', {
                    describe: 'The index of the account in Ganache to vote from',
                    type: 'number',
                    default: 0,
                });
        },
        async (argv) => {
            // Show available candidates first
            await listCandidates();
            await castVote(argv.candidate, argv.account);
        }
    )
    .demandCommand(1, 'You need at least one command before moving on')
    .help()
    .argv;