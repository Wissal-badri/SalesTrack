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

    console.log('Step 2: Syncing database models...');
    await sequelize.sync({ force: true });

    console.log('Step 3: Seeding users with real names...');

    // Admin
    const admin = await User.create({
      firstName: 'Karim',
      lastName: 'Benali',
      email: 'admin@salestrack.com',
      password: 'admin123',
      role: 'ADMIN'
    });

    // Managers
    const manager1 = await User.create({
      firstName: 'Nadia',
      lastName: 'El Fassi',
      email: 'nadia.elfassi@salestrack.com',
      password: 'manager123',
      role: 'MANAGER'
    });

    const manager2 = await User.create({
      firstName: 'Youssef',
      lastName: 'Lahrichi',
      email: 'youssef.lahrichi@salestrack.com',
      password: 'manager123',
      role: 'MANAGER'
    });

    // Commercials under manager1
    const commercial1 = await User.create({
      firstName: 'Mehdi',
      lastName: 'Ouhssine',
      email: 'commercial@salestrack.com',
      password: 'commercial123',
      role: 'COMMERCIAL',
      managerId: manager1.id
    });

    const commercial2 = await User.create({
      firstName: 'Salma',
      lastName: 'Tazi',
      email: 'salma.tazi@salestrack.com',
      password: 'commercial123',
      role: 'COMMERCIAL',
      managerId: manager1.id
    });

    // Commercial under manager2
    const commercial3 = await User.create({
      firstName: 'Hamza',
      lastName: 'Berrada',
      email: 'hamza.berrada@salestrack.com',
      password: 'commercial123',
      role: 'COMMERCIAL',
      managerId: manager2.id
    });

    console.log('✅ Seeded 6 users (1 Admin, 2 Managers, 3 Commercials)');
    console.log('   admin@salestrack.com / admin123');
    console.log('   nadia.elfassi@salestrack.com / manager123');
    console.log('   commercial@salestrack.com / commercial123');

    console.log('Step 4: Seeding 20 real clients...');

    const realClients = [
      { code: 'CL001', name: 'Café Central Casablanca', city: 'Casablanca', canal: 'ON-trade', category: 'cafe', status: 'actif', assignedUserId: commercial1.id },
      { code: 'CL002', name: 'Hôtel Kenzi Tower', city: 'Casablanca', canal: 'ON-trade', category: 'hotel', status: 'actif', assignedUserId: commercial1.id },
      { code: 'CL003', name: 'Restaurant Al Mounia', city: 'Rabat', canal: 'ON-trade', category: 'restaurant', status: 'actif', assignedUserId: commercial1.id },
      { code: 'CL004', name: 'Épicerie El Wifak', city: 'Fès', canal: 'OFF-trade', category: 'epicerie', status: 'actif', assignedUserId: commercial1.id },
      { code: 'CL005', name: 'Marjane Agdal', city: 'Rabat', canal: 'OFF-trade', category: 'GMS', status: 'actif', assignedUserId: commercial1.id },
      { code: 'CL006', name: 'Café Glacier Smir', city: 'Tanger', canal: 'ON-trade', category: 'cafe', status: 'actif', assignedUserId: commercial2.id },
      { code: 'CL007', name: 'Hôtel Barceló Fès Medina', city: 'Fès', canal: 'ON-trade', category: 'hotel', status: 'actif', assignedUserId: commercial2.id },
      { code: 'CL008', name: 'Restaurant Le Doge', city: 'Casablanca', canal: 'ON-trade', category: 'restaurant', status: 'actif', assignedUserId: commercial2.id },
      { code: 'CL009', name: 'Acima Bouskoura', city: 'Casablanca', canal: 'OFF-trade', category: 'GMS', status: 'actif', assignedUserId: commercial2.id },
      { code: 'CL010', name: 'Épicerie Badr', city: 'Marrakech', canal: 'OFF-trade', category: 'epicerie', status: 'actif', assignedUserId: commercial2.id },
      { code: 'CL011', name: 'Café de France Marrakech', city: 'Marrakech', canal: 'ON-trade', category: 'cafe', status: 'actif', assignedUserId: commercial3.id },
      { code: 'CL012', name: 'Hôtel Sofitel Agadir', city: 'Agadir', canal: 'ON-trade', category: 'hotel', status: 'actif', assignedUserId: commercial3.id },
      { code: 'CL013', name: 'Restaurant La Sqala', city: 'Casablanca', canal: 'ON-trade', category: 'restaurant', status: 'actif', assignedUserId: commercial3.id },
      { code: 'CL014', name: 'Label Vie Meknès', city: 'Meknès', canal: 'OFF-trade', category: 'GMS', status: 'actif', assignedUserId: commercial3.id },
      { code: 'CL015', name: 'Hanout Sidi Moumen', city: 'Casablanca', canal: 'OFF-trade', category: 'traditionnel', status: 'actif', assignedUserId: commercial3.id },
      { code: 'CL016', name: 'Café Boulangerie Atlas', city: 'Oujda', canal: 'ON-trade', category: 'cafe', status: 'prospect', assignedUserId: commercial1.id },
      { code: 'CL017', name: 'Restaurant Dar Moha', city: 'Marrakech', canal: 'ON-trade', category: 'restaurant', status: 'prospect', assignedUserId: commercial2.id },
      { code: 'CL018', name: 'Épicerie Nour', city: 'Salé', canal: 'OFF-trade', category: 'epicerie', status: 'prospect', assignedUserId: commercial3.id },
      { code: 'CL019', name: 'Hôtel Riad Zitoun', city: 'Marrakech', canal: 'ON-trade', category: 'hotel', status: 'inactif', assignedUserId: commercial1.id },
      { code: 'CL020', name: 'Carrefour Market Ain Sebaa', city: 'Casablanca', canal: 'OFF-trade', category: 'GMS', status: 'prospect', assignedUserId: commercial2.id },
    ];

    const clients = [];
    for (const clientData of realClients) {
      clients.push(await Client.create(clientData));
    }

    console.log('✅ Seeded 20 real clients');

    console.log('Step 5: Seeding visits and orders for the last 6 months...');

    const purposes = ['prise de commande', 'suivi client', 'visibilité marque', 'négociation', 'recouvrement', 'relance', 'implantation produit'];
    const nonOrderReasons = ['stock non écoulé', 'prix trop élevé', 'client absent', 'trop de stock', 'baisse activité'];
    const comments = [
      'Client satisfait de la gamme présentée, commande passée immédiatement.',
      'Négociation en cours sur les prix, client attend un devis actualisé.',
      'Client absent, rendez-vous à replanifier la semaine prochaine.',
      'Bonne réception du produit, intéressé par les nouvelles références.',
      "Stock en cours d\u2019écoulement, revisite prévue dans 2 semaines.",
      'Client demande une extension de délai de paiement.',
      'Visite de suivi post-livraison, produit bien reçu et conforme.',
      'Présentation de la nouvelle gamme estivale, très bon accueil.',
      'Client fidèle, commande renouvelée sans négociation.',
      'Problème de livraison signalé, dossier transmis à la logistique.',
    ];
    const commercials = [commercial1, commercial2, commercial3];

    const productNames = [
      'Eau minérale Sidi Ali 1.5L (pack x6)',
      'Jus d\'orange Centrale Laitière 1L',
      'Café Nescafé Classic 200g',
      'Thé Lipton Yellow Label x100 sachets',
      'Eau gazeuse Oulmès 1L (pack x6)',
      'Biscuits Mcvitie\'s Digestive x3',
      'Lait demi-écrémé Centrale 1L',
      'Yaourt Danone Nature x4',
      'Huile d\'olive Huilerie Haj Brahim 1L',
      'Sucre raffiné COSUMAR 1kg',
      'Farine de blé Marona 1kg',
      'Confiture Aïcha Fraise 400g',
    ];

    for (let i = 0; i < 60; i++) {
      const isOrder = Math.random() > 0.35;
      const commercial = commercials[Math.floor(Math.random() * commercials.length)];
      // Pick only clients assigned to this commercial
      const myClients = clients.filter(c => c.assignedUserId === commercial.id);
      const client = myClients[Math.floor(Math.random() * myClients.length)];
      const visitDate = getRandomDate(6, 0);
      const comment = comments[Math.floor(Math.random() * comments.length)];

      await Visit.create({
        clientId: client.id,
        userId: commercial.id,
        date: visitDate.toISOString().split('T')[0],
        purpose: purposes[Math.floor(Math.random() * purposes.length)],
        comment,
        status: isOrder ? 'commande' : 'non-commande',
        nonOrderReason: isOrder ? null : nonOrderReasons[Math.floor(Math.random() * nonOrderReasons.length)],
        createdAt: visitDate,
        updatedAt: visitDate
      });

      if (isOrder && client.status === 'actif') {
        const order = await Order.create({
          clientId: client.id,
          userId: commercial.id,
          type: 'commande',
          status: Math.random() > 0.25 ? 'traité' : 'validé',
          createdAt: visitDate,
          updatedAt: visitDate
        });

        const numItems = Math.floor(Math.random() * 3) + 1;
        for (let j = 0; j < numItems; j++) {
          const qty = Math.floor(Math.random() * 20) + 1;
          const price = parseFloat((Math.random() * 120 + 15).toFixed(2));
          await OrderLine.create({
            orderId: order.id,
            productName: productNames[Math.floor(Math.random() * productNames.length)],
            quantity: qty,
            unitPrice: price,
            createdAt: visitDate,
            updatedAt: visitDate
          });
        }
      }
    }

    console.log('✅ Rich seeding completed successfully!');
    console.log('');
    console.log('📋 Test Credentials:');
    console.log('   🔑 ADMIN:      admin@salestrack.com / admin123');
    console.log('   🔑 MANAGER:    nadia.elfassi@salestrack.com / manager123');
    console.log('   🔑 COMMERCIAL: commercial@salestrack.com / commercial123');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
