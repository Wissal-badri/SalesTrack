import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Visit = sequelize.define('Visit', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  clientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Clients',
      key: 'id'
    }
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  purpose: {
    type: DataTypes.ENUM(
      'prise de commande',
      'suivi client',
      'recouvrement',
      'visibilité marque',
      'implantation produit',
      'négociation',
      'livraison',
      'relance',
      'autre'
    ),
    allowNull: false
  },
  comment: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('commande', 'non-commande'),
    allowNull: false
  },
  nonOrderReason: {
    type: DataTypes.ENUM(
      'stock non écoulé',
      'prix trop élevé',
      'client absent',
      'trop de stock',
      'baisse activité',
      'changement fournisseur',
      'attente validation',
      'problème livraison',
      'autre'
    ),
    allowNull: true
  },
  photoUrls: {
    type: DataTypes.TEXT,
    allowNull: true,
    get() {
      const rawValue = this.getDataValue('photoUrls');
      try {
        return rawValue ? JSON.parse(rawValue) : [];
      } catch (e) {
        return [];
      }
    },
    set(val) {
      this.setDataValue('photoUrls', JSON.stringify(val || []));
    }
  },
  gpsLat: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: true
  },
  gpsLng: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: true
  }
});

export default Visit;
