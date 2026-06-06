import { sequelize, Client, Order, Visit } from './models/index.js';

async function check() {
  const clients = await Client.count();
  const visits = await Visit.count();
  const orders = await Order.count();
  console.log(`Clients: ${clients}, Visits: ${visits}, Orders: ${orders}`);
  process.exit(0);
}
check();
