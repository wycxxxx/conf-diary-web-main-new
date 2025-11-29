// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint8, euint32, euint256, ebool, externalEuint8, externalEuint32, externalEuint256} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title ConfDiary - Anonymous Diary with FHEVM
/// @author ConfDiary Team
/// @notice A privacy-preserving diary application where entries are encrypted on-chain
contract ConfDiary is ZamaEthereumConfig {
    
    struct DiaryEntry {
        euint256 encryptedContentHash; // Encrypted diary content hash
        euint256 encryptedAuthorHash;  // Encrypted author identity hash
        euint8 encryptedMood;          // Encrypted mood value (1-10)
        uint256 timestamp;             // Creation timestamp
        bool isDeleted;                // Whether deleted
        uint256 entryId;               // Diary entry ID
    }
    
    // Store all diary entries
    mapping(uint256 => DiaryEntry) public diaryEntries;
    
    // Mapping from user address to their diary entry IDs
    mapping(address => uint256[]) public userEntries;
    
    // Global diary entry counter
    uint256 public totalEntries;
    
    // User mood statistics (encrypted)
    mapping(address => euint32) public userMoodSum;    // User mood total score
    mapping(address => euint32) public userMoodCount;  // User mood entry count
    
    // Global mood statistics (encrypted)
    euint32 public globalMoodSum;   // Global mood total score
    euint32 public globalMoodCount; // Global mood entry count
    
    // Anonymous like system (encrypted)
    mapping(uint256 => euint32) public entryLikes;        // Encrypted like count per entry
    mapping(uint256 => mapping(address => euint8)) public userLikedEntry; // Whether user has liked an entry (encrypted)
    
    // Mood ranking (encrypted comparison)
    mapping(address => euint32) public userHappinessRank; // User happiness ranking (encrypted)
    
    // Mood comparison result cache
    mapping(address => mapping(address => ebool)) private happinessComparisons;
    mapping(address => mapping(address => ebool)) private moodSumComparisons;
    
    // Event definitions
    event DiaryEntryCreated(
        uint256 indexed entryId,
        address indexed author,
        uint256 timestamp
    );
    
    event MoodUpdated(
        uint256 indexed entryId,
        address indexed author
    );
    
    event DiaryEntryDeleted(
        uint256 indexed entryId,
        address indexed author
    );
    
    event EntryLiked(
        uint256 indexed entryId,
        address indexed liker
    );
    
    event HappinessRankUpdated(
        address indexed user
    );
    
    /// @notice Create a new diary entry
    /// @param encryptedContentHash Encrypted diary content hash
    /// @param encryptedAuthorHash Encrypted author identity hash
    /// @param encryptedMood Encrypted mood value (1-10)
    /// @param contentProof Content hash encryption proof
    /// @param authorProof Author identity hash encryption proof
    /// @param moodProof Mood value encryption proof
    function createDiaryEntry(
        externalEuint256 encryptedContentHash,
        externalEuint256 encryptedAuthorHash,
        externalEuint8 encryptedMood,
        bytes calldata contentProof,
        bytes calldata authorProof,
        bytes calldata moodProof
    ) external {
        // Convert external encrypted data to internal format
        euint256 contentHash = FHE.fromExternal(encryptedContentHash, contentProof);
        euint256 authorHash = FHE.fromExternal(encryptedAuthorHash, authorProof);
        euint8 mood = FHE.fromExternal(encryptedMood, moodProof);
        
        // Increment entry counter
        totalEntries++;
        uint256 entryId = totalEntries;
        
        // Create new diary entry
        diaryEntries[entryId] = DiaryEntry({
            encryptedContentHash: contentHash,
            encryptedAuthorHash: authorHash,
            encryptedMood: mood,
            timestamp: block.timestamp,
            isDeleted: false,
            entryId: entryId
        });
        
        // Add to user's entry list
        userEntries[msg.sender].push(entryId);
        
        // FHEVM homomorphic operations: update mood statistics
        updateMoodStatistics(msg.sender, mood);
        
        // Set access control permissions
        FHE.allowThis(contentHash);
        FHE.allowThis(authorHash);
        FHE.allowThis(mood);
        FHE.allow(contentHash, msg.sender);  // Allow author to decrypt content
        FHE.allow(authorHash, msg.sender);   // Allow author to decrypt identity
        FHE.allow(mood, msg.sender);         // Allow author to decrypt mood
        
        emit DiaryEntryCreated(entryId, msg.sender, block.timestamp);
        emit MoodUpdated(entryId, msg.sender);
    }
    
    /// @notice Update mood statistics using FHEVM homomorphic operations
    /// @param user User address
    /// @param newMood New mood value (encrypted)
    function updateMoodStatistics(address user, euint8 newMood) internal {
        // FHEVM homomorphic addition: update user mood total score
        userMoodSum[user] = FHE.add(userMoodSum[user], FHE.asEuint32(newMood));
        
        // FHEVM homomorphic addition: update user mood entry count
        userMoodCount[user] = FHE.add(userMoodCount[user], FHE.asEuint32(1));
        
        // FHEVM homomorphic addition: update global mood statistics
        globalMoodSum = FHE.add(globalMoodSum, FHE.asEuint32(newMood));
        globalMoodCount = FHE.add(globalMoodCount, FHE.asEuint32(1));
        
        // Set ACL permissions
        FHE.allowThis(userMoodSum[user]);
        FHE.allowThis(userMoodCount[user]);
        FHE.allowThis(globalMoodSum);
        FHE.allowThis(globalMoodCount);
        
        // Allow user to view their own mood statistics
        FHE.allow(userMoodSum[user], user);
        FHE.allow(userMoodCount[user], user);
    }
    
    /// @notice Get a specific diary entry (encrypted format)
    /// @param entryId Diary entry ID
    /// @return entry Encrypted diary entry
    function getDiaryEntry(uint256 entryId) external view returns (DiaryEntry memory entry) {
        require(entryId > 0 && entryId <= totalEntries, "Invalid entry ID");
        require(!diaryEntries[entryId].isDeleted, "Entry has been deleted");
        
        return diaryEntries[entryId];
    }
    
    /// @notice Get user's own diary entry ID list
    /// @param user User address
    /// @return entryIds User's diary entry ID array
    function getUserEntries(address user) external view returns (uint256[] memory entryIds) {
        return userEntries[user];
    }
    
    /// @notice Get recent diary entry ID list (for public timeline)
    /// @param limit Limit on number of entries to return
    /// @return entryIds Recent diary entry ID array
    function getRecentEntries(uint256 limit) external view returns (uint256[] memory entryIds) {
        require(limit > 0, "Limit must be greater than 0");
        
        uint256 actualLimit = limit > totalEntries ? totalEntries : limit;
        entryIds = new uint256[](actualLimit);
        
        uint256 count = 0;
        // Return entries in reverse order starting from the latest
        for (uint256 i = totalEntries; i > 0 && count < actualLimit; i--) {
            if (!diaryEntries[i].isDeleted) {
                entryIds[count] = i;
                count++;
            }
        }
        
        // Trim array size to match actual number of entries found
        if (count < actualLimit) {
            uint256[] memory trimmedEntries = new uint256[](count);
            for (uint256 j = 0; j < count; j++) {
                trimmedEntries[j] = entryIds[j];
            }
            return trimmedEntries;
        }
        
        return entryIds;
    }
    
    /// @notice Delete diary entry (only author can delete)
    /// @param entryId Diary entry ID to delete
    function deleteDiaryEntry(uint256 entryId) external {
        require(entryId > 0 && entryId <= totalEntries, "Invalid entry ID");
        require(!diaryEntries[entryId].isDeleted, "Entry already deleted");
        
        // Verify caller is the author (by checking user entry list)
        bool isAuthor = false;
        uint256[] memory userEntryList = userEntries[msg.sender];
        for (uint256 i = 0; i < userEntryList.length; i++) {
            if (userEntryList[i] == entryId) {
                isAuthor = true;
                break;
            }
        }
        
        require(isAuthor, "Only the author can delete this entry");
        
        // Mark as deleted
        diaryEntries[entryId].isDeleted = true;
        
        emit DiaryEntryDeleted(entryId, msg.sender);
    }
    
    /// @notice Get total number of diary entries
    /// @return count Total entry count
    function getTotalEntries() external view returns (uint256 count) {
        return totalEntries;
    }
    
    /// @notice Check if diary entry exists and is not deleted
    /// @param entryId Diary entry ID
    /// @return exists Whether entry exists and is not deleted
    function entryExists(uint256 entryId) external view returns (bool exists) {
        return entryId > 0 && entryId <= totalEntries && !diaryEntries[entryId].isDeleted;
    }
    
    /// @notice Request decryption permission (on-chain interaction that consumes Gas)
    /// @param entryId Diary entry ID to decrypt
    /// @dev This function consumes Gas but does not leak content, only records decryption request
    function requestDecryption(uint256 entryId) external {
        require(entryId > 0 && entryId <= totalEntries, "Invalid entry ID");
        require(!diaryEntries[entryId].isDeleted, "Entry has been deleted");
        
        DiaryEntry storage entry = diaryEntries[entryId];
        
        // Check if caller has decryption permission
        require(FHE.isSenderAllowed(entry.encryptedContentHash), "No permission to decrypt content");
        require(FHE.isSenderAllowed(entry.encryptedAuthorHash), "No permission to decrypt author");
        
        // Record decryption request (consumes Gas but maintains privacy)
        emit DecryptionRequested(entryId, msg.sender, block.timestamp);
        
        // Note: Actual decryption still happens off-chain to maintain privacy
    }
    
    /// @notice 解密请求事件
    event DecryptionRequested(
        uint256 indexed entryId,
        address indexed requester,
        uint256 timestamp
    );
    
    /// @notice Anonymous like feature (FHEVM homomorphic addition)
    /// @param entryId Diary entry ID to like
    /// @dev Uses FHEVM homomorphic addition to increment like count while preventing duplicate likes
    function likeEntry(uint256 entryId) external {
        require(entryId > 0 && entryId <= totalEntries, "Invalid entry ID");
        require(!diaryEntries[entryId].isDeleted, "Entry has been deleted");
        
        // FHEVM homomorphic operation: check if already liked
        euint8 alreadyLiked = userLikedEntry[entryId][msg.sender];
        ebool hasNotLiked = FHE.eq(alreadyLiked, FHE.asEuint8(0));
        
        // FHEVM conditional selection: only allow like if not already liked
        euint8 newLike = FHE.select(hasNotLiked, FHE.asEuint8(1), FHE.asEuint8(0));
        
        // FHEVM homomorphic addition: increment like count (if new like)
        entryLikes[entryId] = FHE.add(entryLikes[entryId], FHE.asEuint32(newLike));
        
        // Record user like status (encrypted)
        userLikedEntry[entryId][msg.sender] = FHE.add(alreadyLiked, newLike);
        
        // Set ACL permissions
        FHE.allowThis(entryLikes[entryId]);
        FHE.allowThis(userLikedEntry[entryId][msg.sender]);
        
        emit EntryLiked(entryId, msg.sender);
    }
    
    /// @notice Mood ranking feature (FHEVM homomorphic comparison)
    /// @param otherUser Other user to compare with
    /// @return iAmHappier Whether I am happier than the other user (encrypted boolean)
    function amIHappierThan(address otherUser) external returns (ebool iAmHappier) {
        // FHEVM homomorphic comparison: compare average mood of two users
        euint32 myMoodSum = userMoodSum[msg.sender];
        euint32 myMoodCount = userMoodCount[msg.sender];
        euint32 otherMoodSum = userMoodSum[otherUser];
        euint32 otherMoodCount = userMoodCount[otherUser];
        
        // FHEVM homomorphic multiplication: calculate weighted comparison (avoid division)
        // My mood total * other's entry count vs other's mood total * my entry count
        euint32 myWeightedScore = FHE.mul(myMoodSum, otherMoodCount);
        euint32 otherWeightedScore = FHE.mul(otherMoodSum, myMoodCount);
        
        iAmHappier = FHE.gt(myWeightedScore, otherWeightedScore);
        
        // Cache comparison result and authorize caller
        happinessComparisons[msg.sender][otherUser] = iAmHappier;
        FHE.allow(iAmHappier, msg.sender);

        return iAmHappier;
    }
    
    /// @notice Get encrypted like count for an entry
    /// @param entryId Entry ID
    /// @return likes Encrypted like count
    function getEntryLikes(uint256 entryId) external view returns (euint32 likes) {
        require(entryId > 0 && entryId <= totalEntries, "Invalid entry ID");
        return entryLikes[entryId];
    }
    
    /// @notice Check if user has liked an entry (encrypted result)
    /// @param entryId Entry ID
    /// @param user User address
    /// @return hasLiked Whether liked (encrypted boolean)
    function hasUserLikedEntry(uint256 entryId, address user) external view returns (euint8 hasLiked) {
        return userLikedEntry[entryId][user];
    }
    
    /// @notice Get user's encrypted mood statistics
    /// @param user User address
    /// @return moodSum Encrypted mood total score
    /// @return moodCount Encrypted mood entry count
    function getUserMoodStats(address user) external view returns (euint32 moodSum, euint32 moodCount) {
        return (userMoodSum[user], userMoodCount[user]);
    }
    
    /// @notice Get global encrypted mood statistics
    /// @return moodSum Encrypted global mood total score
    /// @return moodCount Encrypted global mood entry count
    function getGlobalMoodStats() external view returns (euint32 moodSum, euint32 moodCount) {
        return (globalMoodSum, globalMoodCount);
    }
    
    /// @notice Get user mood total score (for off-chain average calculation)
    /// @param user User address
    /// @return moodSum Encrypted mood total score (needs to be decrypted and divided by entry count to get average)
    function getUserMoodSum(address user) external view returns (euint32 moodSum) {
        require(FHE.isSenderAllowed(userMoodSum[user]), "No permission to access mood stats");
        return userMoodSum[user];
    }
    
    /// @notice Compare if my mood total score is higher than otherUser (FHEVM homomorphic comparison)
    /// @param otherUser User to compare with
    /// @return user1HasBetterMood Whether msg.sender's mood total score is higher (encrypted boolean)
    function compareMoodSum(address otherUser) external returns (ebool user1HasBetterMood) {
        euint32 sum1 = userMoodSum[msg.sender];
        euint32 sum2 = userMoodSum[otherUser];
        
        // FHEVM homomorphic comparison: compare mood total scores
        user1HasBetterMood = FHE.gt(sum1, sum2);

        // Cache comparison result and authorize caller
        moodSumComparisons[msg.sender][otherUser] = user1HasBetterMood;
        FHE.allow(user1HasBetterMood, msg.sender);
        
        return user1HasBetterMood;
    }

    /// @notice Get the latest happiness comparison result with otherUser
    function getLastHappinessComparison(address otherUser) external view returns (ebool result) {
        result = happinessComparisons[msg.sender][otherUser];
        require(FHE.isInitialized(result), "No comparison result");
    }

    /// @notice Get the latest mood sum comparison result with otherUser
    function getLastMoodSumComparison(address otherUser) external view returns (ebool result) {
        result = moodSumComparisons[msg.sender][otherUser];
        require(FHE.isInitialized(result), "No comparison result");
    }
}
