import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Import sequelize and models after loading dotenv
import { sequelize, User, Client, Visit, Order, OrderLine } from '../models/index.js';

async function seed() {
  try {
    console.log('Step 1: Checking/Creating Database...');
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });
    const dbName = process.env.DB_NAME || 'salestrack_db';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await connection.end();
    console.log(`Database "${dbName}" is ready.`);

    console.log('Step 2: Syncing database models...');
    // Force sync to drop existing tables and start fresh
    await sequelize.sync({ force: true });
    console.log('Database sync complete.');

    console.log('Step 3: Seeding initial users...');
    
    // Create Admin
    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'System',
      email: 'admin@salestrack.com',
      password: 'admin123',
      role: 'ADMIN'
    });

    // Create Manager
    const manager = await User.create({
      firstName: 'Jane',
      lastName: 'Manager',
      email: 'manager@salestrack.com',
      password: 'manager123',
      role: 'MANAGER'
    });

    // Create Commercial, assigned to Manager
    const commercial = await User.create({
      firstName: 'John',
      lastName: 'Commercial',
      email: 'commercial@salestrack.com',
      password: 'commercial123',
      role: 'COMMERCIAL',
      managerId: manager.id
    });

    console.log('Seeded 3 users successfully:');
    console.log('- admin@salestrack.com / admin123 (ADMIN)');
    console.log('- manager@salestrack.com / manager123 (MANAGER)');
    console.log('- commercial@salestrack.com / commercial123 (COMMERCIAL)');

    console.log('Step 4: Seeding mock clients...');
    const client1 = await Client.create({
      code: 'CL001',
      name: 'Cafe Ritz',
      city: 'Paris',
      canal: 'ON-trade',
      category: 'cafe',
      assignedUserId: commercial.id,
      status: 'actif',
      notes: 'Premium cafe in the city center. Prefers morning deliveries.'
    });

    const client2 = await Client.create({
      code: 'CL002',
      name: 'Hotel Plaza',
      city: 'Lyon',
      canal: 'ON-trade',
      category: 'hotel',
      assignedUserId: commercial.id,
      status: 'actif',
      notes: 'Large hotel chain. Places orders monthly.'
    });

    const client3 = await Client.create({
      code: 'CL003',
      name: 'Supermarché Express',
      city: 'Marseille',
      canal: 'OFF-trade',
      category: 'GMS',
      assignedUserId: commercial.id,
      status: 'prospect',
      notes: 'New prospect in Marseille. Interested in local product lines.'
    });

    const client4 = await Client.create({
      code: 'CL004',
      name: 'Le Bistro Gourmand',
      city: 'Nice',
      canal: 'ON-trade',
      category: 'restaurant',
      assignedUserId: commercial.id,
      status: 'actif',
      notes: 'Busy restaurant. Needs follow-up on unpaid invoices.'
    });

    console.log('Seeded clients successfully.');

    console.log('Step 5: Seeding mock visits...');
    await Visit.create({
      clientId: client1.id,
      userId: commercial.id,
      date: '2026-06-05',
      purpose: 'suivi client',
      comment: 'Regular checkup. Client is satisfied. Spoke about upcoming promotions.',
      status: 'commande'
    });

    await Visit.create({
      clientId: client2.id,
      userId: commercial.id,
      date: '2026-06-06',
      purpose: 'prise de commande',
      comment: 'Met with procurement manager. Created a new order draft.',
      status: 'commande'
    });

    await Visit.create({
      clientId: client3.id,
      userId: commercial.id,
      date: '2026-06-07',
      purpose: 'négociation',
      comment: 'Client wanted price reductions. Spoke with them but no order was placed yet.',
      status: 'non-commande',
      nonOrderReason: 'prix trop élevé'
    });

    await Visit.create({
      clientId: client4.id,
      userId: commercial.id,
      date: '2026-06-08',
      purpose: 'relance',
      comment: 'Visit scheduled for next week to collect payments.',
      status: 'non-commande',
      nonOrderReason: 'client absent'
    });

    console.log('Seeded visits successfully.');

    console.log('Step 6: Seeding mock orders...');
    // Order 1 (Validated)
    const order1 = await Order.create({
      clientId: client1.id,
      userId: commercial.id,
      type: 'commande',
      status: 'validé'
    });
    await OrderLine.create({
      orderId: order1.id,
      productName: 'Premium Roasted Coffee Beans (1kg)',
      quantity: 10,
      unitPrice: 24.50
    });
    await OrderLine.create({
      orderId: order1.id,
      productName: 'Organic Green Tea (25 bags)',
      quantity: 15,
      unitPrice: 6.20
    });

    // Order 2 (Draft devis)
    const order2 = await Order.create({
      clientId: client2.id,
      userId: commercial.id,
      type: 'devis',
      status: 'brouillon'
    });
    await OrderLine.create({
      orderId: order2.id,
      productName: 'Single Source Espresso Machine X-100',
      quantity: 1,
      unitPrice: 1250.00
    });

    // Order 3 (Processed order)
    const order3 = await Order.create({
      clientId: client4.id,
      userId: commercial.id,
      type: 'commande',
      status: 'traité'
    });
    await OrderLine.create({
      orderId: order3.id,
      productName: 'Artisanal Syrups (Pack of 6)',
      quantity: 5,
      unitPrice: 45.00
    });
    await OrderLine.create({
      orderId: order3.id,
      productName: 'Biodegradable Cups (Pack of 500)',
      quantity: 4,
      unitPrice: 35.00
    });

    console.log('Seeded orders successfully.');
    console.log('Seeding process completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
