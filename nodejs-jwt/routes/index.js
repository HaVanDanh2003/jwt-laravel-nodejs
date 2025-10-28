const express = require('express');
const router = express.Router();
const { Report } = require('../models');
const { sequelize } = require('../config/database');

router.get('/', async (req, res) => {
    try {
        // Lấy thống kê
        const totalReports = await Report.count({ where: { userId: req.user.id } });
        
        const statusCounts = await Report.findAll({
            where: { userId: req.user.id },
            attributes: [
                'status',
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            group: ['status'],
            raw: true
        });

        // Convert array to object
        const stats = {
            total: totalReports,
            draft: 0,
            pending: 0,
            completed: 0
        };

        statusCounts.forEach(item => {
            stats[item.status] = parseInt(item.count);
        });

        // Lấy báo cáo gần đây
        const recentReports = await Report.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']],
            limit: 5
        });

        res.render('index', { 
            user: req.user,
            page: 'home',
            stats: stats,
            recentReports: recentReports
        });
    } catch (error) {
        console.error('Error loading dashboard:', error);
        res.status(500).send('Lỗi khi tải dashboard');
    }
});

router.get('/dashboard', async (req, res) => {
    try {
        // Lấy báo cáo theo tháng (12 tháng gần nhất)
        const monthlyData = await sequelize.query(`
            SELECT 
                TO_CHAR(created_at, 'YYYY-MM') as month,
                status,
                COUNT(*) as count
            FROM reports
            WHERE user_id = :userId
                AND created_at >= NOW() - INTERVAL '12 months'
            GROUP BY month, status
            ORDER BY month DESC
        `, {
            replacements: { userId: req.user.id },
            type: sequelize.QueryTypes.SELECT
        });

        res.render('dashboard', { 
            user: req.user,
            page: 'dashboard',
            monthlyData: monthlyData
        });
    } catch (error) {
        console.error('Error loading analytics:', error);
        res.status(500).send('Lỗi khi tải analytics');
    }
});

module.exports = router;