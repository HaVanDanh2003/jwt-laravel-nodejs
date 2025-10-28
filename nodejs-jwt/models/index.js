const { sequelize } = require('../config/database');
const Report = require('./Report');

// Sync database (tạo tables tự động)
async function syncDatabase() {
    try {
        await sequelize.sync({ alter: true }); // alter: true sẽ update schema nếu có thay đổi
        console.log('✅ Database synced successfully');
    } catch (error) {
        console.error('❌ Database sync error:', error);
    }
}

module.exports = {
    sequelize,
    Report,
    syncDatabase
};