// scripts/fix-duplicate-profiles.js
// Run this script to clean up duplicate profiles and add unique index
// Usage: node scripts/fix-duplicate-profiles.js

const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/';
const DATABASE_NAME = process.env.DATABASE_NAME || 'ats-dev';

async function fixDuplicateProfiles() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('✓ Connected to MongoDB');
    
    const db = client.db(DATABASE_NAME);
    const profilesCollection = db.collection('userProfiles');
    
    // Find all profiles
    const allProfiles = await profilesCollection.find({}).toArray();
    console.log(`\n📊 Found ${allProfiles.length} total profiles`);
    
    // Group by email to find duplicates
    const profilesByEmail = {};
    for (const profile of allProfiles) {
      const email = profile.email;
      if (!profilesByEmail[email]) {
        profilesByEmail[email] = [];
      }
      profilesByEmail[email].push(profile);
    }
    
    // Find and fix duplicates
    let duplicatesFound = 0;
    let duplicatesRemoved = 0;
    
    for (const [email, profiles] of Object.entries(profilesByEmail)) {
      if (profiles.length > 1) {
        duplicatesFound++;
        console.log(`\n⚠️  Found ${profiles.length} profiles for ${email}`);
        
        // Keep the profile with ObjectId userId (newer format)
        // Or the one with most data
        let profileToKeep = profiles[0];
        let maxDataScore = 0;
        
        for (const profile of profiles) {
          // Calculate data score
          let dataScore = 0;
          if (profile.education && profile.education.length > 0) dataScore += profile.education.length;
          if (profile.skills && profile.skills.length > 0) dataScore += profile.skills.length;
          if (profile.experience && profile.experience.length > 0) dataScore += profile.experience.length * 2;
          if (profile.projects && profile.projects.length > 0) dataScore += profile.projects.length;
          if (profile.summary) dataScore += 5;
          
          // Prefer ObjectId userId format
          const hasObjectIdUserId = profile.userId && typeof profile.userId !== 'string';
          if (hasObjectIdUserId) dataScore += 100;
          
          console.log(`  - Profile ${profile._id}: userId=${profile.userId}, dataScore=${dataScore}`);
          
          if (dataScore > maxDataScore) {
            maxDataScore = dataScore;
            profileToKeep = profile;
          }
        }
        
        console.log(`  ✓ Keeping profile ${profileToKeep._id}`);
        
        // Delete other profiles
        for (const profile of profiles) {
          if (profile._id.toString() !== profileToKeep._id.toString()) {
            await profilesCollection.deleteOne({ _id: profile._id });
            console.log(`  ✗ Deleted duplicate profile ${profile._id}`);
            duplicatesRemoved++;
          }
        }
      }
    }
    
    console.log(`\n📊 Summary:`);
    console.log(`  - Duplicate email groups found: ${duplicatesFound}`);
    console.log(`  - Duplicate profiles removed: ${duplicatesRemoved}`);
    
    // Create unique index on userId
    try {
      await profilesCollection.createIndex({ userId: 1 }, { unique: true, sparse: true });
      console.log('  ✓ Created unique index on userId');
    } catch (err) {
      console.log('  ⚠️  Index on userId already exists or error:', err.message);
    }
    
    // Create unique index on email
    try {
      await profilesCollection.createIndex({ email: 1 }, { unique: true });
      console.log('  ✓ Created unique index on email');
    } catch (err) {
      console.log('  ⚠️  Index on email already exists or error:', err.message);
    }
    
    console.log('\n✅ Profile cleanup complete!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await client.close();
    console.log('\n✓ Disconnected from MongoDB');
  }
}

fixDuplicateProfiles();
