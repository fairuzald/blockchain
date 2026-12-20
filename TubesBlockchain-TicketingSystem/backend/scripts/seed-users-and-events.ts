import { ethers } from 'ethers';
import axios, { AxiosInstance } from 'axios';
import { Pool } from 'pg';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';
const RPC_URL = process.env.RPC_URL || process.env.BLOCKCHAIN_RPC_URL || 'http://localhost:8545';
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://REDACTED@localhost:5432/ticketing_db';

const TEST_ACCOUNTS = [
  {
    address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    REDACTED,
  },
  {
    address: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    REDACTED,
  },
  {
    address: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
    REDACTED,
  },
  {
    address: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    REDACTED,
  },
  {
    address: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
    REDACTED,
  },
  {
    address: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc',
    REDACTED,
  },
  {
    address: '0x976EA74026E726554dB657fA54763abd0C3a0aa9',
    REDACTED,
  },
  {
    address: '0x14dC79964da2C08b23698B3D3cc7Ca32193d9955',
    REDACTED,
  },
  {
    address: '0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f',
    REDACTED,
  },
  {
    address: '0xa0Ee7A142d267C1f36714E4a8F75612F20a79720',
    REDACTED,
  },
  // Additional accounts for testing
  {
    address: '0xBcd4042DE499D14e55001CcbB24a551F3b954096',
    REDACTED,
  },
  {
    address: '0x71bE63f3384f5fb98995898A86B02Fb2426c5788',
    REDACTED,
  },
  {
    address: '0xFABB0ac9d68B0B445fB7357272Ff202C5651694a',
    REDACTED,
  },
  {
    address: '0x1CBd3b2770909D4e10f157cABC84C7264073C9Ec',
    REDACTED,
  },
  {
    address: '0xdF3e18d64BC6A983f673Ab319CCaE4f1a57C7097',
    REDACTED,
  },
  {
    address: '0xcd3B766CCDd6AE721141F452C550Ca635964ce71',
    REDACTED,
  },
  {
    address: '0x2546BcD3c84621e976D8185a91A922aE77ECEc30',
    REDACTED,
  },
];

interface UserData {
  walletAddress: string;
  email: string;
  password: string;
  fullName: string;
  displayName?: string;
  phone: string;
  role: 'ORGANIZER' | 'BUYER';
}

interface EventData {
  name: string;
  description: string;
  venue: string;
  city: string;
  address: string;
  categoryId: string;
  eventStartDateTime: string;
  eventEndDateTime: string;
  taxRate: string;
  tiers: {
    tierName: string;
    description: string;
    price: string;
    maxCapacity: number;
    requiresSeat: boolean;
  }[];
}

const ORGANIZERS: UserData[] = [
  {
    walletAddress: TEST_ACCOUNTS[0].address,
    email: 'live.nation@tixchain.com',
    REDACTED,
    fullName: 'Michael Anderson',
    displayName: 'Live Nation Indonesia',
    phone: '+62 812 3456 7890',
    role: 'ORGANIZER',
  },
  {
    walletAddress: TEST_ACCOUNTS[1].address,
    email: 'ismaya.live@tixchain.com',
    REDACTED,
    fullName: 'Sarah Johnson',
    displayName: 'Ismaya Live',
    phone: '+62 813 4567 8901',
    role: 'ORGANIZER',
  },
  {
    walletAddress: TEST_ACCOUNTS[2].address,
    email: 'jakarta.sports@tixchain.com',
    REDACTED,
    fullName: 'David Chen',
    displayName: 'Jakarta Sports Management',
    phone: '+62 814 5678 9012',
    role: 'ORGANIZER',
  },
];

const BUYERS: UserData[] = [
  {
    walletAddress: TEST_ACCOUNTS[3].address,
    email: 'john.doe@example.com',
    REDACTED,
    fullName: 'John Doe',
    phone: '+62 815 6789 0123',
    role: 'BUYER',
  },
  {
    walletAddress: TEST_ACCOUNTS[4].address,
    email: 'jane.smith@example.com',
    REDACTED,
    fullName: 'Jane Smith',
    phone: '+62 816 7890 1234',
    role: 'BUYER',
  },
  {
    walletAddress: TEST_ACCOUNTS[5].address,
    email: 'alex.wong@example.com',
    REDACTED,
    fullName: 'Alex Wong',
    phone: '+62 817 8901 2345',
    role: 'BUYER',
  },
  {
    walletAddress: TEST_ACCOUNTS[6].address,
    email: 'maria.garcia@example.com',
    REDACTED,
    fullName: 'Maria Garcia',
    phone: '+62 818 9012 3456',
    role: 'BUYER',
  },
  {
    walletAddress: TEST_ACCOUNTS[7].address,
    email: 'kevin.tan@example.com',
    REDACTED,
    fullName: 'Kevin Tan',
    phone: '+62 819 0123 4567',
    role: 'BUYER',
  },
  {
    walletAddress: TEST_ACCOUNTS[8].address,
    email: 'lisa.park@example.com',
    REDACTED,
    fullName: 'Lisa Park',
    phone: '+62 820 1234 5678',
    role: 'BUYER',
  },
];

function getDateFromNow(daysFromNow: number): string {
  const date = new Date('2026-01-05T00:00:00Z');
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString();
}

function getEventEndDate(startDate: string, hoursToAdd: number): string {
  const date = new Date(startDate);
  date.setHours(date.getHours() + hoursToAdd);
  return date.toISOString();
}

function getEventData(organizerIndex: number, eventIndex: number): EventData {
  const events = [
    [
      {
        name: 'BLACKPINK World Tour 2026 - Jakarta',
        description:
          'Experience the biggest K-pop sensation live at Gelora Bung Karno Stadium. BLACKPINK brings their world tour to Jakarta with an unforgettable performance featuring all their hit songs.',
        venue: 'Gelora Bung Karno Stadium',
        city: 'Jakarta',
        address: 'Jl. Asia Afrika, Senayan, Jakarta Pusat',
        categoryId: 'music',
        eventStartDateTime: getDateFromNow(30),
        eventEndDateTime: getEventEndDate(getDateFromNow(30), 4), // Concert: +4 hours
        taxRate: '1000', // 10% in basis points
        tiers: [
          {
            tierName: 'VVIP Soundcheck',
            description: 'Front row seats + soundcheck access',
            price: ethers.parseEther('3.5').toString(),
            maxCapacity: 50,
            requiresSeat: true,
          },
          {
            tierName: 'VIP Seated',
            description: 'Premium seated area with great view',
            price: ethers.parseEther('2.0').toString(),
            maxCapacity: 200,
            requiresSeat: true,
          },
          {
            tierName: 'Festival Standing',
            description: 'Standing area general admission',
            price: ethers.parseEther('0.8').toString(),
            maxCapacity: 1000,
            requiresSeat: false,
          },
        ],
      },
      {
        name: 'Ed Sheeran Mathematics Tour - Bali',
        description:
          'Grammy-winning artist Ed Sheeran performs his Mathematics Tour at the stunning GWK Cultural Park in Bali. An intimate evening under the stars with one of the worlds greatest performers.',
        venue: 'GWK Cultural Park',
        city: 'Bali',
        address: 'Jl. Raya Uluwatu, Ungasan, Badung, Bali',
        categoryId: 'music',
        eventStartDateTime: getDateFromNow(45),
        eventEndDateTime: getEventEndDate(getDateFromNow(45), 3), // Concert: +3 hours
        taxRate: '1000', // 10% in basis points
        tiers: [
          {
            tierName: 'Golden Circle',
            description: 'Closest to stage, limited capacity',
            price: ethers.parseEther('2.5').toString(),
            maxCapacity: 100,
            requiresSeat: false,
          },
          {
            tierName: 'Premium Seated',
            description: 'Reserved seating with excellent view',
            price: ethers.parseEther('1.5').toString(),
            maxCapacity: 300,
            requiresSeat: true,
          },
          {
            tierName: 'General Admission',
            description: 'Standing area access',
            price: ethers.parseEther('0.6').toString(),
            maxCapacity: 800,
            requiresSeat: false,
          },
        ],
      },
    ],
    [
      {
        name: 'Java Jazz Festival 2026',
        description:
          'Southeast Asias biggest jazz festival returns for its 19th edition. 3 days of incredible performances featuring international and local jazz artists across multiple stages.',
        venue: 'Jakarta International Expo (JIExpo)',
        city: 'Jakarta',
        address: 'Jl. Gatot Subroto, Senayan, Jakarta Pusat',
        categoryId: 'music',
        eventStartDateTime: getDateFromNow(60),
        eventEndDateTime: getEventEndDate(getDateFromNow(60), 72), // 3-day festival: +72 hours
        taxRate: '1000', // 10% in basis points
        tiers: [
          {
            tierName: '3-Day VIP Pass',
            description: 'Access to all stages for 3 days + VIP lounge',
            price: ethers.parseEther('1.2').toString(),
            maxCapacity: 500,
            requiresSeat: false,
          },
          {
            tierName: '3-Day Regular Pass',
            description: 'Access to all stages for 3 days',
            price: ethers.parseEther('0.5').toString(),
            maxCapacity: 2000,
            requiresSeat: false,
          },
          {
            tierName: 'Single Day Pass',
            description: 'Access for one day',
            price: ethers.parseEther('0.2').toString(),
            maxCapacity: 1500,
            requiresSeat: false,
          },
        ],
      },
      {
        name: 'DWP (Djakarta Warehouse Project) 2026',
        description:
          'Asias largest dance music festival returns! 2 days of non-stop electronic music featuring the worlds top DJs and producers. The ultimate EDM experience.',
        venue: 'Jakarta International Expo (JIExpo)',
        city: 'Jakarta',
        address: 'Jl. Gatot Subroto, Senayan, Jakarta Pusat',
        categoryId: 'music',
        eventStartDateTime: getDateFromNow(75),
        eventEndDateTime: getEventEndDate(getDateFromNow(75), 48), // 2-day festival: +48 hours
        taxRate: '1000', // 10% in basis points
        tiers: [
          {
            tierName: 'VIP 2-Day Pass',
            description: 'VIP access with exclusive lounge',
            price: ethers.parseEther('1.0').toString(),
            maxCapacity: 300,
            requiresSeat: false,
          },
          {
            tierName: 'Regular 2-Day Pass',
            description: 'Full festival access for 2 days',
            price: ethers.parseEther('0.4').toString(),
            maxCapacity: 3000,
            requiresSeat: false,
          },
        ],
      },
    ],
    [
      {
        name: 'Persija Jakarta vs Persib Bandung - Derby Klasik',
        description:
          'The biggest rivalry in Indonesian football! Watch Persija Jakarta take on Persib Bandung in this historic derby match at the iconic Gelora Bung Karno Stadium.',
        venue: 'Gelora Bung Karno Stadium',
        city: 'Jakarta',
        address: 'Jl. Asia Afrika, Senayan, Jakarta Pusat',
        categoryId: 'sports',
        eventStartDateTime: getDateFromNow(20),
        eventEndDateTime: getEventEndDate(getDateFromNow(20), 2), // Football match: +2 hours
        taxRate: '1000', // 10% in basis points
        tiers: [
          {
            tierName: 'VIP Tribune',
            description: 'Premium seating with amenities',
            price: ethers.parseEther('0.15').toString(),
            maxCapacity: 500,
            requiresSeat: true,
          },
          {
            tierName: 'Tribune 1',
            description: 'Standard seating, great view',
            price: ethers.parseEther('0.08').toString(),
            maxCapacity: 2000,
            requiresSeat: true,
          },
          {
            tierName: 'Standing North',
            description: 'North side standing section',
            price: ethers.parseEther('0.04').toString(),
            maxCapacity: 5000,
            requiresSeat: false,
          },
        ],
      },
      {
        name: 'TechCrunch Disrupt Jakarta 2026',
        description:
          'Southeast Asias premier startup and technology conference. Join founders, investors, and innovators for 2 days of insights, networking, and startup pitches.',
        venue: 'The Ritz-Carlton Pacific Place',
        city: 'Jakarta',
        address: 'Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan',
        categoryId: 'conference',
        eventStartDateTime: getDateFromNow(40),
        eventEndDateTime: getEventEndDate(getDateFromNow(40), 24), // 2-day conference: +24 hours
        taxRate: '1000', // 10% in basis points
        tiers: [
          {
            tierName: 'Founder Pass',
            description: 'Full access + VIP networking events',
            price: ethers.parseEther('0.5').toString(),
            maxCapacity: 200,
            requiresSeat: true,
          },
          {
            tierName: 'Startup Pass',
            description: 'Conference access + expo floor',
            price: ethers.parseEther('0.2').toString(),
            maxCapacity: 500,
            requiresSeat: true,
          },
          {
            tierName: 'General Admission',
            description: 'Expo floor access only',
            price: ethers.parseEther('0.05').toString(),
            maxCapacity: 1000,
            requiresSeat: false,
          },
        ],
      },
    ],
  ];

  return events[organizerIndex][eventIndex];
}

async function registerUser(userData: UserData): Promise<{ token: string; userId: string }> {
  try {
    console.log(`📝 Registering ${userData.role}: ${userData.fullName} (${userData.email})...`);

    // Register the user (returns void, just creates the account)
    await axios.post(`${BACKEND_URL}/api/auth/register`, userData);

    console.log(`✅ Registered: ${userData.fullName}`);
    console.log(`🔑 Logging in to get auth token...`);

    // Now login to get the token
    const loginResponse = await axios.post(`${BACKEND_URL}/api/auth/login`, {
      email: userData.email,
      password: userData.password,
    });

    return {
      token: loginResponse.data.data.token,
      userId: loginResponse.data.data.user.id,
    };
  } catch (error: any) {
    if (error.response?.status === 409) {
      console.log(`⚠️  User already exists: ${userData.email}, logging in...`);
      const loginResponse = await axios.post(`${BACKEND_URL}/api/auth/login`, {
        email: userData.email,
        password: userData.password,
      });
      return {
        token: loginResponse.data.data.token,
        userId: loginResponse.data.data.user.id,
      };
    }
    throw error;
  }
}

async function createCategory(name: string, iconUrl: string, token: string): Promise<string> {
  try {
    const response = await axios.post(
      `${BACKEND_URL}/api/categories`,
      { name, iconUrl },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    console.log(`  ✅ Created category: ${name} (${response.data.data.id})`);
    return response.data.data.id;
  } catch (error: any) {
    if (error.response?.status === 409 || error.response?.status === 400) {
      console.log(`  ⚠️  Category '${name}' might already exist, fetching list...`);
      try {
        const listResponse = await axios.get(`${BACKEND_URL}/api/categories`);
        const categories = listResponse.data.data?.categories || listResponse.data.data || [];
        const category = categories.find((cat: any) => cat.name.toLowerCase() === name.toLowerCase());
        if (category) {
          console.log(`  ✅ Found existing category: ${name} (${category.id})`);
          return category.id;
        }
      } catch (listError) {
        console.error(`  ❌ Failed to fetch categories:`);
      }
    }
    console.error(`  ❌ Failed to create/find category '${name}':`, error.response?.data || error.message);
    throw error;
  }
}

async function seedCategories(adminToken: string): Promise<Record<string, string>> {
  console.log('\n📂 Creating categories...');

  const categories = [
    { name: 'music', iconUrl: 'https://api.iconify.design/mdi:music.svg' },
    { name: 'sports', iconUrl: 'https://api.iconify.design/mdi:basketball.svg' },
    { name: 'conference', iconUrl: 'https://api.iconify.design/mdi:presentation.svg' },
    { name: 'theater', iconUrl: 'https://api.iconify.design/mdi:theater.svg' },
    { name: 'comedy', iconUrl: 'https://api.iconify.design/mdi:emoticon-happy.svg' },
  ];
  const categoryIds: Record<string, string> = {};

  for (const { name, iconUrl } of categories) {
    try {
      const id = await createCategory(name, iconUrl, adminToken);
      categoryIds[name] = id;
    } catch (error: any) {
      console.error(`❌ Failed to create/get category '${name}'`);
    }
  }

  console.log(`\n📊 Categories created: ${Object.keys(categoryIds).length}/${categories.length}`);
  return categoryIds;
}

async function createEvent(
  eventData: EventData,
  token: string,
  organizerName: string
): Promise<string> {
  try {
    console.log(`\n🎫 Creating event: ${eventData.name}`);
    console.log(`   Organizer: ${organizerName}`);
    console.log(`   Date: ${new Date(eventData.eventStartDateTime).toLocaleDateString()}`);

    const response = await axios.post(`${BACKEND_URL}/api/events`, eventData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📋 Response structure:', JSON.stringify(response.data, null, 2));

    // Try different possible locations for the event ID
    const eventId =
      response.data.data?.eventId ||
      response.data.data?.id ||
      response.data.data?.event?.id ||
      response.data.id ||
      response.data.event?.id;

    console.log(`✅ Event created: ${eventId} (DRAFT)`);

    if (!eventId) {
      console.error('❌ No event ID returned');
      console.error('Full response:', JSON.stringify(response.data, null, 2));
      throw new Error('Event creation succeeded but no ID returned');
    }

    return eventId;
  } catch (error: any) {
    console.error(`❌ Failed to create event: ${eventData.name}`);
    console.error(`   Error: ${error.response?.data?.message || error.message}`);
    throw error;
  }
}

async function deployEventToBlockchain(
  eventId: string,
  eventData: EventData,
  organizerPrivateKey: string,
  token: string
): Promise<void> {
  try {
    console.log(`   🔗 Deploying to blockchain...`);

    // Initialize blockchain connection
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(organizerPrivateKey, provider);

    // Load EventManagement contract
    const EventManagementABI = require('../src/lib/blockchain/abis/EventManagement.json').abi;
    const contractAddress = process.env.EVENT_MANAGEMENT_ADDRESS || '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512';
    const contract = new ethers.Contract(contractAddress, EventManagementABI, wallet) as any;

    // Import error decoder
    const { safeContractCall, decodeContractError } = require('../src/lib/blockchain/error-decoder');

    // Check if wallet has ORGANIZER_ROLE, if not grant it
    try {
      const ORGANIZER_ROLE = await contract.ORGANIZER_ROLE();
      const hasRole = await contract.hasRole(ORGANIZER_ROLE, wallet.address);
      
      if (!hasRole) {
        console.log(`   🔑 Granting ORGANIZER_ROLE to ${wallet.address}...`);
        
        // Use account #0 (deployer) to grant role
        const deployerWallet = new ethers.Wallet(TEST_ACCOUNTS[0].privateKey, provider);
        const adminContract = contract.connect(deployerWallet);
        
        // Check if deployer has admin role
        const DEFAULT_ADMIN_ROLE = await contract.DEFAULT_ADMIN_ROLE();
        const deployerHasAdmin = await contract.hasRole(DEFAULT_ADMIN_ROLE, deployerWallet.address);
        
        if (!deployerHasAdmin) {
          console.warn(`   ⚠️  Deployer ${deployerWallet.address} doesn't have DEFAULT_ADMIN_ROLE`);
          console.warn(`   ⚠️  Cannot grant ORGANIZER_ROLE. Please grant it manually or ensure deployer has admin role.`);
        } else {
          // Grant role directly without safeContractCall wrapper since we're already in try-catch
          const grantTx = await adminContract.grantRole(ORGANIZER_ROLE, wallet.address);
          await grantTx.wait();
          
          console.log(`   ✅ ORGANIZER_ROLE granted!`);
        }
      } else {
        console.log(`   ✅ Wallet already has ORGANIZER_ROLE`);
      }
    } catch (roleError: any) {
      console.error(`   ❌ Role check/grant failed:`, roleError.message);
      if (roleError.data) {
        console.error(`   Raw error data:`, roleError.data);
      }
      console.warn(`   ⚠️  Continuing without role grant. Event creation may fail if organizer doesn't have ORGANIZER_ROLE.`);
    }

    // Get oracle signature for tax rate
    const oracleResponse = await axios.get(`${BACKEND_URL}/api/oracle/tax-rate`, {
      params: { region: 'DKI_Jakarta' },
    });
    const oracleData = oracleResponse.data.data;

    // Prepare venue hash (use event name + venue as hash)
    const venueHash = ethers.id(`${eventData.name}|${eventData.venue}`).slice(0, 66);

    // Convert event dates to Unix timestamps
    const eventStartDate = Math.floor(new Date(eventData.eventStartDateTime).getTime() / 1000);
    const eventEndDate = Math.floor(new Date(eventData.eventEndDateTime).getTime() / 1000);

    // Format tiers for smart contract
    const tierInputs = eventData.tiers.map((tier) => ({
      name: tier.tierName,
      tierType: tier.requiresSeat ? 1 : 0, // Correct: STANDING=0, SEATED=1
      price: tier.price,
      capacity: tier.maxCapacity,
      seats: [], // Backend generates seat IDs sequentially
    }));

    // Format oracle data
    const formattedOracleData = {
      taxRate: oracleData.taxRate, // Already in basis points from oracle (e.g. 750 for 7.5%)
      region: oracleData.region,
      timestamp: oracleData.timestamp,
      signature: oracleData.signature,
    };

    console.log(`   📝 Creating event on-chain...`);
    console.log(`      Venue: ${eventData.venue}`);
    console.log(`      Start: ${new Date(eventStartDate * 1000).toLocaleString()}`);
    console.log(`      End: ${new Date(eventEndDate * 1000).toLocaleString()}`);
    console.log(`      Tiers: ${tierInputs.length}`);

    // Call smart contract with all required parameters (with error decoding)
    const tx = await safeContractCall(
      () => contract.createEvent(
        venueHash,
        eventStartDate,
        eventEndDate,
        tierInputs,
        formattedOracleData
      ),
      'Create Event'
    );

    console.log(`   ⏳ Transaction sent: ${tx.hash}`);
    console.log(`   ⏳ Waiting for confirmation...`);

    const receipt = await tx.wait();

    // Parse event from logs to get blockchain event ID
    const eventCreatedLog = receipt.logs.find((log: any) => {
      try {
        const parsed = contract.interface.parseLog(log);
        return parsed?.name === 'EventCreated';
      } catch {
        return false;
      }
    });

    const parsedLog = contract.interface.parseLog(eventCreatedLog);
    const blockchainEventId = Number(parsedLog.args.eventId);

    console.log(`   ✅ Event deployed! Blockchain ID: ${blockchainEventId}`);
    console.log(`   📦 Block: ${receipt.blockNumber}`);

    // Confirm deployment in backend
    await axios.put(
      `${BACKEND_URL}/api/events/${eventId}/confirm-blockchain`,
      {
        blockchainEventId,
        txHash: tx.hash,
        ipfsMetadataHash: venueHash,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log(`   ✅ Event ACTIVE in database`);
  } catch (error: any) {
    console.error(`   ❌ Blockchain deployment failed:`, error.message);
    if (error.response?.data) {
      console.error(`   ❌ Backend error:`, error.response.data);
    }
    console.warn(`   ⚠️  Event will remain in DRAFT status`);
  }
}

function generateSeatNumbers(count: number): string[] {
  const seats: string[] = [];
  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  let seatNum = 1;

  for (let i = 0; i < count; i++) {
    const row = rows[Math.floor(i / 10) % rows.length];
    seats.push(`${row}${seatNum}`);
    seatNum++;
    if (seatNum > 10) seatNum = 1;
  }

  return seats;
}

async function resetDatabase() {
  console.log('\n🗑️  Resetting database...');

  const pool = new Pool({ connectionString: DATABASE_URL });

  try {
    await pool.query('BEGIN');

    // Disable foreign key checks temporarily
    await pool.query('SET session_replication_role = replica;');

    // Truncate tables in order (respecting dependencies)
    const tables = [
      'venue_entries',
      'ticket_transfers',
      'tickets',
      'tier_analytics',
      'ticket_tiers',
      'event_analytics',
      'event_images',
      'events',
      'categories',
      'transactions',
      'oracle_logs',
      'sessions',
      'verification_tokens',
      'user_analytics',
      'users',
    ];

    for (const table of tables) {
      try {
        await pool.query(`TRUNCATE TABLE ${table} CASCADE`);
        console.log(`  ✅ Cleared: ${table}`);
      } catch (error: any) {
        // Table might not exist, that's ok
        if (!error.message.includes('does not exist')) {
          console.log(`  ⚠️  Warning clearing ${table}: ${error.message}`);
        }
      }
    }

    // Re-enable foreign key checks
    await pool.query('SET session_replication_role = DEFAULT;');

    await pool.query('COMMIT');
    console.log('✅ Database reset complete!\n');
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error('❌ Error resetting database:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

async function main() {
  console.log('🌱 Starting seed script...\n');
  console.log(`Backend URL: ${BACKEND_URL}`);
  console.log(`RPC URL: ${RPC_URL}`);
  console.log(`Database URL: ${DATABASE_URL}\n`);

  // Reset database first
  await resetDatabase();

  console.log('=' .repeat(60));
  console.log('STEP 1: REGISTERING USERS');
  console.log('='.repeat(60));

  const organizerTokens: { token: string; user: UserData; userId: string }[] = [];
  const buyerTokens: { token: string; user: UserData; userId: string }[] = [];

  console.log('\n👥 Registering organizers...\n');
  for (const organizer of ORGANIZERS) {
    const { token, userId } = await registerUser(organizer);
    organizerTokens.push({ token, user: organizer, userId });
  }

  console.log('\n👥 Registering buyers...\n');
  for (const buyer of BUYERS) {
    const { token, userId } = await registerUser(buyer);
    buyerTokens.push({ token, user: buyer, userId });
  }

  console.log('\n' + '='.repeat(60));
  console.log('STEP 2: CREATING CATEGORIES');
  console.log('='.repeat(60));

  const categoryIds = await seedCategories(organizerTokens[0].token);

  console.log('\n' + '='.repeat(60));
  console.log('STEP 3: CREATING EVENTS');
  console.log('='.repeat(60));

  const createdEvents: string[] = [];

  for (let i = 0; i < organizerTokens.length; i++) {
    const { token, user } = organizerTokens[i];
    const organizerAccount = TEST_ACCOUNTS[i];

    console.log(`\n📋 Creating events for: ${user.displayName}\n`);

    for (let j = 0; j < 2; j++) {
      const eventData = getEventData(i, j);

      // Replace category name with actual category ID
      const categoryName = eventData.categoryId;
      if (categoryIds[categoryName]) {
        eventData.categoryId = categoryIds[categoryName];
      } else {
        console.warn(`⚠️  Category '${categoryName}' not found, skipping event`);
        continue;
      }

      const eventId = await createEvent(eventData, token, user.displayName!);

      // Deploy to blockchain
      await deployEventToBlockchain(eventId, eventData, organizerAccount.privateKey, token);

      createdEvents.push(eventId);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('✨ SEED COMPLETE!');
  console.log('='.repeat(60));

  console.log('\n📊 Summary:');
  console.log(`   Organizers: ${ORGANIZERS.length}`);
  console.log(`   Buyers: ${BUYERS.length}`);
  console.log(`   Categories: ${Object.keys(categoryIds).length}`);
  console.log(`   Events: ${createdEvents.length}`);

  console.log('\n👥 Organizer Accounts:');
  organizerTokens.forEach(({ user }, index) => {
    console.log(`\n   ${index + 1}. ${user.displayName}`);
    console.log(`      Email: ${user.email}`);
    console.log(`      Password: ${user.password}`);
    console.log(`      Wallet: ${user.walletAddress}`);
  });

  console.log('\n👥 Buyer Accounts:');
  buyerTokens.forEach(({ user }, index) => {
    console.log(`\n   ${index + 1}. ${user.fullName}`);
    console.log(`      Email: ${user.email}`);
    console.log(`      Password: ${user.password}`);
    console.log(`      Wallet: ${user.walletAddress}`);
  });

  console.log('\n💡 Next Steps:');
  console.log('   1. Use organizer accounts to deploy events to blockchain');
  console.log('   2. Use buyer accounts to purchase tickets');
  console.log('   3. Check frontend at http://localhost:3000');
  console.log('\n✅ Seeding completed successfully!\n');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ Seed script failed:');
    console.error(error);
    process.exit(1);
  });
