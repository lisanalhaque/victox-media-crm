/**
 * Demo data for VICTOX MEDIA CRM.  Run with:  npm run seed
 *
 * WARNING: this clears the users, leads, clients and campaigns collections
 * in the "victoxmedia" database before inserting fresh demo data.
 */
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Lead = require('../models/Lead');
const Client = require('../models/Client');
const Campaign = require('../models/Campaign');
const { SERVICES, PLATFORMS } = require('../config/constants');

// ---------- small helpers ----------
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// A random date inside the month that is `monthsAgo` months before today
function randomDateInMonth(monthsAgo) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const end = monthsAgo === 0 ? now : new Date(now.getFullYear(), now.getMonth() - monthsAgo + 1, 0);
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

const addDays = (date, days) => new Date(date.getTime() + days * 24 * 60 * 60 * 1000);

// ---------- static demo data ----------
const DEMO_USERS = [
  { name: 'Arjun Menon', email: 'admin@victoxmedia.com', password: 'Admin@123', role: 'admin' },
  { name: 'Sneha Nair', email: 'sneha@victoxmedia.com', password: 'Exec@123', role: 'executive' },
  { name: 'Rahul Varma', email: 'rahul@victoxmedia.com', password: 'Exec@123', role: 'executive' },
];

const FIRST_NAMES = ['Aisha', 'Vivek', 'Fathima', 'Nikhil', 'Divya', 'Rohan', 'Meera', 'Akhil', 'Ananya', 'Faisal', 'Lakshmi', 'Karthik', 'Neha', 'Joel', 'Sana', 'Hari', 'Riya', 'Aditya', 'Nisha', 'Imran'];
const LAST_NAMES = ['Thomas', 'Pillai', 'Rahman', 'Kumar', 'Joseph', 'Iyer', 'Krishnan', 'Mathew', 'Shetty', 'Ali'];
const MESSAGES = [
  'We want more walk-in customers from Google.',
  'Looking to grow our Instagram following and sales.',
  'Need a new website for our clinic.',
  'Planning a product launch next quarter.',
  'Our ads are expensive and not converting. Please help.',
  'Need a complete brand refresh with a new logo.',
];

const DEMO_CLIENTS = [
  { companyName: 'Malabar Spice Co.', contactPerson: 'Anwar Sadath', industry: 'Food & Beverage' },
  { companyName: 'GreenLeaf Ayurveda', contactPerson: 'Dr. Priya Das', industry: 'Healthcare' },
  { companyName: 'UrbanNest Realtors', contactPerson: 'Vinod Kumar', industry: 'Real Estate' },
  { companyName: 'Coastline Resorts', contactPerson: 'Maria George', industry: 'Hospitality' },
  { companyName: 'BrightPath Academy', contactPerson: 'Suresh Babu', industry: 'Education' },
  { companyName: 'Zenith Motors', contactPerson: 'Rajeev Nambiar', industry: 'Automotive' },
  { companyName: 'Petal & Thread', contactPerson: 'Ammu Krishna', industry: 'Fashion' },
  { companyName: 'FitZone Gyms', contactPerson: 'Shabeer Ali', industry: 'Fitness' },
];

const CAMPAIGN_NAMES = ['Brand Awareness', 'Festive Offer', 'Lead Gen Sprint', 'Local SEO Boost', 'Retargeting', 'Launch Push'];

// ---------- builders ----------
function buildLeads(executives) {
  // More leads in recent months so the line chart trends upward
  const leadsPerMonth = [4, 5, 6, 7, 8, 10]; // 5 months ago ... this month = 40
  const leads = [];

  leadsPerMonth.forEach((count, index) => {
    const monthsAgo = 5 - index;
    for (let i = 0; i < count; i += 1) {
      const firstName = pick(FIRST_NAMES);
      const lastName = pick(LAST_NAMES);
      const createdAt = randomDateInMonth(monthsAgo);

      // Older leads are more likely to have progressed past "New"
      const status =
        monthsAgo === 0 && Math.random() < 0.6
          ? 'New'
          : pick(['Contacted', 'Contacted', 'Converted', 'Converted', 'Lost', 'New']);
      const assignedTo = status === 'New' && Math.random() < 0.5 ? null : pick(executives)._id;

      leads.push({
        name: `${firstName} ${lastName}`,
        email: `${firstName}.${lastName}${randomInt(1, 99)}@example.com`.toLowerCase(),
        phone: `+91 9${randomInt(100000000, 999999999)}`,
        serviceInterested: pick(SERVICES),
        message: pick(MESSAGES),
        status,
        assignedTo,
        notes: status === 'New' ? '' : 'Called and shared our service brochure.',
        createdAt,
        updatedAt: createdAt,
      });
    }
  });
  return leads;
}

function buildClients(convertedLeads) {
  return DEMO_CLIENTS.map((client, index) => {
    // Link the first few clients to real converted leads to show the full flow
    const sourceLead = convertedLeads[index];
    const createdAt = sourceLead ? addDays(sourceLead.createdAt, 3) : randomDateInMonth(5);
    const slug = client.companyName.toLowerCase().replace(/[^a-z]/g, '');

    return {
      ...client,
      email: `hello@${slug}.in`,
      phone: `+91 8${randomInt(100000000, 999999999)}`,
      convertedFromLead: sourceLead ? sourceLead._id : null,
      createdAt: createdAt > new Date() ? new Date() : createdAt,
    };
  });
}

function buildCampaigns(clients) {
  const statuses = ['Active', 'Active', 'Active', 'Active', 'Active', 'Completed', 'Completed', 'Completed', 'Paused', 'Paused', 'Planned', 'Planned'];

  return statuses.map((status, index) => {
    const client = clients[index % clients.length];
    // Planned campaigns start in the future; others started in the past months
    const startDate = status === 'Planned' ? addDays(new Date(), randomInt(5, 20)) : randomDateInMonth(randomInt(1, 5));
    const endDate = addDays(startDate, randomInt(30, 90));
    const platform = PLATFORMS[index % PLATFORMS.length];

    return {
      name: `${client.companyName.split(' ')[0]} ${pick(CAMPAIGN_NAMES)}`,
      client: client._id,
      platform,
      budget: randomInt(15, 120) * 1000,
      status,
      startDate,
      endDate,
      leadsGenerated: status === 'Planned' ? 0 : randomInt(8, 140),
    };
  });
}

// ---------- main ----------
async function seed() {
  await connectDB();

  await Promise.all([User.deleteMany(), Lead.deleteMany(), Client.deleteMany(), Campaign.deleteMany()]);

  // User.create (not insertMany) so the pre-save hook hashes each password
  const users = await User.create(DEMO_USERS);
  const executives = users.filter((user) => user.role === 'executive');

  // insertMany keeps our custom createdAt dates, which spread leads over 6 months
  const leads = await Lead.insertMany(buildLeads(executives));
  const convertedLeads = leads.filter((lead) => lead.status === 'Converted');

  const clients = await Client.insertMany(buildClients(convertedLeads));
  const campaigns = await Campaign.insertMany(buildCampaigns(clients));

  console.log(
    `Seeded: ${users.length} users, ${leads.length} leads, ${clients.length} clients, ${campaigns.length} campaigns`
  );
  console.log('Admin login: admin@victoxmedia.com / Admin@123');
  console.log('Executive login: sneha@victoxmedia.com / Exec@123');
}

seed()
  .catch((error) => {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
