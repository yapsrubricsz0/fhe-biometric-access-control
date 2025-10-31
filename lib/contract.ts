export const MOCK_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_MOCK_CONTRACT_ADDRESS as `0x${string}` || "0x0000000000000000000000000000000000000000";

export const MOCK_CONTRACT_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "user",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "name": "AccessDenied",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "user",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "name": "AccessGranted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "user",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "attemptId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "name": "AccessRequested",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "user",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "name": "BiometricRegistered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "user",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "name": "BiometricUpdated",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "uint64",
        "name": "feature1",
        "type": "uint64"
      },
      {
        "internalType": "uint64",
        "name": "feature2",
        "type": "uint64"
      },
      {
        "internalType": "uint64",
        "name": "feature3",
        "type": "uint64"
      },
      {
        "internalType": "uint64",
        "name": "feature4",
        "type": "uint64"
      }
    ],
    "name": "registerBiometric",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint64",
        "name": "feature1",
        "type": "uint64"
      },
      {
        "internalType": "uint64",
        "name": "feature2",
        "type": "uint64"
      },
      {
        "internalType": "uint64",
        "name": "feature3",
        "type": "uint64"
      },
      {
        "internalType": "uint64",
        "name": "feature4",
        "type": "uint64"
      }
    ],
    "name": "updateBiometric",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint64",
        "name": "feature1",
        "type": "uint64"
      },
      {
        "internalType": "uint64",
        "name": "feature2",
        "type": "uint64"
      },
      {
        "internalType": "uint64",
        "name": "feature3",
        "type": "uint64"
      },
      {
        "internalType": "uint64",
        "name": "feature4",
        "type": "uint64"
      }
    ],
    "name": "requestAccess",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "attemptId",
        "type": "uint256"
      },
      {
        "internalType": "bool",
        "name": "granted",
        "type": "bool"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "user",
        "type": "address"
      }
    ],
    "name": "isRegistered",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getAttemptCount",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "attemptId",
        "type": "uint256"
      }
    ],
    "name": "getAccessResult",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

