# Appwrite Console Setup Guide

## Quick Setup Steps

### 1. Create Database

1. Go to **Databases** → **Create Database**
2. Name: `parakram`
3. Copy the Database ID to `.env.local` as `NEXT_PUBLIC_APPWRITE_DATABASE_ID`

### 2. Create Collections

#### Collection: `participants`

Create with these attributes:

| Attribute     | Type                    | Size | Required |
| ------------- | ----------------------- | ---- | -------- |
| participantId | String                  | 12   | Yes      |
| fullName      | String                  | 100  | Yes      |
| email         | Email                   | -    | Yes      |
| phone         | String                  | 15   | Yes      |
| gender        | Enum: male,female,other | -    | Yes      |
| department    | String                  | 50   | Yes      |
| yearOfStudy   | Enum: 2nd,3rd,4th       | -    | No       |
| sport         | String                  | 30   | Yes      |
| role          | Enum: player,captain    | -    | Yes      |
| teamId        | String                  | 15   | No       |

**Indexes**: Add index on `participantId` (Key, Unique)

#### Collection: `teams`

| Attribute  | Type   | Size | Required |
| ---------- | ------ | ---- | -------- |
| teamId     | String | 15   | Yes      |
| teamName   | String | 100  | Yes      |
| department | String | 50   | Yes      |
| sport      | String | 30   | Yes      |
| captainId  | String | 12   | Yes      |
| players    | String | 5000 | Yes      |

**Indexes**: Add index on `teamId` (Key, Unique)

#### Collection: `jersey_orders`

| Attribute     | Type                                                | Size | Required |
| ------------- | --------------------------------------------------- | ---- | -------- |
| orderId       | String                                              | 12   | Yes      |
| participantId | String                                              | 12   | Yes      |
| fullName      | String                                              | 100  | Yes      |
| jerseyName    | String                                              | 20   | Yes      |
| jerseyNumber  | String                                              | 3    | Yes      |
| email         | Email                                               | -    | Yes      |
| phone         | String                                              | 15   | Yes      |
| department    | String                                              | 50   | Yes      |
| team          | String                                              | 50   | Yes      |
| size          | Enum: XS,S,M,L,XL,XXL                               | -    | Yes      |
| screenshotId  | String                                              | 36   | Yes      |
| status        | Enum: pending,verified,processing,shipped,delivered | -    | Yes      |
| verifiedAt    | String                                              | 30   | No       |

**Indexes**: Add indexes on `orderId` and `participantId`

### 3. Set Permissions

For all three collections, set:

- **Create**: Any (guests can submit)
- **Read**: Users (admin only)
- **Update**: Users (admin only)
- **Delete**: Users (admin only)

### 4. Create Storage Bucket

1. Go to **Storage** → **Create Bucket**
2. Name: `payment-screenshots`
3. Permissions: Any create, Users read
4. Copy Bucket ID to `.env.local`

### 5. Update `.env.local`

```bash
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your-project-id
NEXT_PUBLIC_APPWRITE_DATABASE_ID=your-database-id
NEXT_PUBLIC_COLLECTION_PARTICIPANTS=your-participants-collection-id
NEXT_PUBLIC_COLLECTION_TEAMS=your-teams-collection-id
NEXT_PUBLIC_COLLECTION_JERSEY_ORDERS=your-orders-collection-id
NEXT_PUBLIC_BUCKET_SCREENSHOTS=your-bucket-id
```

### 6. Create Admin User

1. Go to **Auth** → **Users** → **Create User**
2. Enter admin email and password
3. Use these credentials to log into the admin panel
