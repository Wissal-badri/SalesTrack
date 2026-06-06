import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { sequelize, User, Client, Visit, Order, OrderLine } from '../models/index.js';

function getRandomDate(startMonthOffset, endMonthOffset) {
  const date = new Date();
  date.setMonth(date.getMonth() - Math.floor(Math.random() * (startMonthOffset - endMonthOffset)) - endMonthOffset);
  date.setDate(Math.floor(Math.random() * 28) + 1);
  return date;
}

async function seed() {
  try {
    console.log('Step 1: Syncing database models...');
    await sequelize.sync({ force: true });
    
    console.log('Step 2: Seeding users...');
    const admin = await User.create({ firstName: 'Admin', lastName: 'System', email: 'admin@salestrack.com', password: 'admin123', role: 'ADMIN' });
    const manager = await User.create({ firstName: 'Jane', lastName: 'Manager', email: 'manager@salestrack.com', password: 'manager123', role: 'MANAGER' });
    const commercial = await User.create({ firstName: 'John', lastName: 'Commercial', email: 'commercial@salestrack.com', password: 'commercial123', role: 'COMMERCIAL', managerId: manager.id });

    console.log('Step 3: Seeding 20 clients...');
    const categories = ['CHR', 'hotel', 'restaurant', 'cafe', 'epicerie', 'GMS', 'traditionnel'];
    const clients = [];
    for (let i = 1; i <= 20; i++) {
      clients.push(await Client.create({
        code: `CL${i.toString().padStart(3, '0')}`,
        name: `Client Business ${i}`,
        city: ['Paris', 'Lyon', 'Marseille', 'Nice', 'Bordeaux'][Math.floor(Math.random() * 5)],
        canal: i % 2 === 0 ? 'ON-trade' : 'OFF-trade',
        category: categories[Math.floor(Math.random() * categories.length)],
        assignedUserId: commercial.id,
        status: i > 15 ? 'prospect' : 'actif'
      }));
    }

    console.log('Step 4: Seeding 6 months of visits and orders...');
    // For each of the last 6 months, generate visits and orders
    const purposes = ['prise de commande', 'suivi client', 'visibilité marque', 'négociation'];
    
    for (let i = 0; i < 50; i++) {
      const isOrder = Math.random() > 0.4; // 60% chance of order
      const client = clients[Math.floor(Math.random() * clients.length)];
      const visitDate = getRandomDate(6, 0);

      await Visit.create({
        clientId: client.id,
        userId: commercial.id,
        date: visitDate.toISOString().split('T')[0],
        purpose: purposes[Math.floor(Math.random() * purposes.length)],
        comment: 'Generated visit for dashboard testing',
        status: isOrder ? 'commande' : 'non-commande',
        nonOrderReason: isOrder ? null : 'client absent',
        createdAt: visitDate,
        updatedAt: visitDate
      });

      if (isOrder && client.status === 'actif') {
        const order = await Order.create({
          clientId: client.id,
          userId: commercial.id,
          type: 'commande',
          status: Math.random() > 0.2 ? 'traité' : 'validé',
          createdAt: visitDate,
          updatedAt: visitDate
        });

        // 1 to 3 items per order
        const numItems = Math.floor(Math.random() * 3) + 1;
        for (let j = 0; j < numItems; j++) {
          await OrderLine.create({
            orderId: order.id,
            productName: `Produit Test ${j + 1}`,
            quantity: Math.floor(Math.random() * 10) + 1,
            unitPrice: (Math.random() * 100 + 10).toFixed(2),
            createdAt: visitDate,
            updatedAt: visitDate
          });
        }
      }
    }

    console.log('Rich seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
