export const CONF_DIARY_ABI = [
  // getDiaryEntry(uint256) -> DiaryEntry
  {
    inputs: [{ internalType: "uint256", name: "entryId", type: "uint256" }],
    name: "getDiaryEntry",
    outputs: [
      {
        components: [
          { internalType: "bytes32", name: "encryptedContentHash", type: "bytes32" },
          { internalType: "bytes32", name: "encryptedAuthorHash", type: "bytes32" },
          { internalType: "bytes32", name: "encryptedMood", type: "bytes32" },
          { internalType: "uint256", name: "timestamp", type: "uint256" },
          { internalType: "bool", name: "isDeleted", type: "bool" },
          { internalType: "uint256", name: "entryId", type: "uint256" },
        ],
        internalType: "struct ConfDiary.DiaryEntry",
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  // createDiaryEntry
  {
    inputs: [
      { internalType: "bytes32", name: "encryptedContentHash", type: "bytes32" },
      { internalType: "bytes32", name: "encryptedAuthorHash", type: "bytes32" },
      { internalType: "bytes32", name: "encryptedMood", type: "bytes32" },
      { internalType: "bytes", name: "contentProof", type: "bytes" },
      { internalType: "bytes", name: "authorProof", type: "bytes" },
      { internalType: "bytes", name: "moodProof", type: "bytes" },
    ],
    name: "createDiaryEntry",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  // getRecentEntries(uint256) -> uint256[]
  {
    inputs: [{ internalType: "uint256", name: "limit", type: "uint256" }],
    name: "getRecentEntries",
    outputs: [{ internalType: "uint256[]", name: "entryIds", type: "uint256[]" }],
    stateMutability: "view",
    type: "function",
  },
  // getUserEntries(address) -> uint256[]
  {
    inputs: [{ internalType: "address", name: "user", type: "address" }],
    name: "getUserEntries",
    outputs: [{ internalType: "uint256[]", name: "entryIds", type: "uint256[]" }],
    stateMutability: "view",
    type: "function",
  },
  // deleteDiaryEntry(uint256)
  {
    inputs: [{ internalType: "uint256", name: "entryId", type: "uint256" }],
    name: "deleteDiaryEntry",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  // getTotalEntries()
  {
    inputs: [],
    name: "getTotalEntries",
    outputs: [{ internalType: "uint256", name: "count", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  // entryExists(uint256)
  {
    inputs: [{ internalType: "uint256", name: "entryId", type: "uint256" }],
    name: "entryExists",
    outputs: [{ internalType: "bool", name: "exists", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  // requestDecryption(uint256)
  {
    inputs: [{ internalType: "uint256", name: "entryId", type: "uint256" }],
    name: "requestDecryption",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  // likeEntry(uint256)
  {
    inputs: [{ internalType: "uint256", name: "entryId", type: "uint256" }],
    name: "likeEntry",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  // getEntryLikes(uint256) -> bytes32 (euint32)
  {
    inputs: [{ internalType: "uint256", name: "entryId", type: "uint256" }],
    name: "getEntryLikes",
    outputs: [{ internalType: "bytes32", name: "likes", type: "bytes32" }],
    stateMutability: "view",
    type: "function",
  },
  // hasUserLikedEntry(uint256,address) -> bytes32 (euint8)
  {
    inputs: [
      { internalType: "uint256", name: "entryId", type: "uint256" },
      { internalType: "address", name: "user", type: "address" },
    ],
    name: "hasUserLikedEntry",
    outputs: [{ internalType: "bytes32", name: "hasLiked", type: "bytes32" }],
    stateMutability: "view",
    type: "function",
  },
  // getUserMoodStats(address) -> (bytes32, bytes32)
  {
    inputs: [{ internalType: "address", name: "user", type: "address" }],
    name: "getUserMoodStats",
    outputs: [
      { internalType: "bytes32", name: "moodSum", type: "bytes32" },
      { internalType: "bytes32", name: "moodCount", type: "bytes32" },
    ],
    stateMutability: "view",
    type: "function",
  },
  // getGlobalMoodStats() -> (bytes32, bytes32)
  {
    inputs: [],
    name: "getGlobalMoodStats",
    outputs: [
      { internalType: "bytes32", name: "moodSum", type: "bytes32" },
      { internalType: "bytes32", name: "moodCount", type: "bytes32" },
    ],
    stateMutability: "view",
    type: "function",
  },
  // amIHappierThan(address) -> bytes32 (ebool)
  {
    inputs: [{ internalType: "address", name: "otherUser", type: "address" }],
    name: "amIHappierThan",
    outputs: [{ internalType: "bytes32", name: "iAmHappier", type: "bytes32" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  // compareMoodSum(address) -> bytes32 (ebool)
  {
    inputs: [
      { internalType: "address", name: "otherUser", type: "address" },
    ],
    name: "compareMoodSum",
    outputs: [{ internalType: "bytes32", name: "user1HasBetterMood", type: "bytes32" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  // getLastHappinessComparison(address) -> bytes32 (ebool)
  {
    inputs: [{ internalType: "address", name: "otherUser", type: "address" }],
    name: "getLastHappinessComparison",
    outputs: [{ internalType: "bytes32", name: "result", type: "bytes32" }],
    stateMutability: "view",
    type: "function",
  },
  // getLastMoodSumComparison(address) -> bytes32 (ebool)
  {
    inputs: [{ internalType: "address", name: "otherUser", type: "address" }],
    name: "getLastMoodSumComparison",
    outputs: [{ internalType: "bytes32", name: "result", type: "bytes32" }],
    stateMutability: "view",
    type: "function",
  },
] as const;


