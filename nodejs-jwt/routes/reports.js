const express = require('express');
const router = express.Router();
const { Report } = require('../models');
const { Op } = require('sequelize');

// Danh sách báo cáo với phân trang và tìm kiếm
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 10;
        const offset = (page - 1) * limit;
        const search = req.query.search || '';
        const status = req.query.status || '';

        // Build where conditions
        const where = { userId: req.user.id };
        
        if (search) {
            where[Op.or] = [
                { title: { [Op.iLike]: `%${search}%` } },
                { description: { [Op.iLike]: `%${search}%` } }
            ];
        }
        
        if (status) {
            where.status = status;
        }

        const { count, rows } = await Report.findAndCountAll({
            where: where,
            order: [['createdAt', 'DESC']],
            limit: limit,
            offset: offset
        });

        const totalPages = Math.ceil(count / limit);

        res.render('reports', { 
            user: req.user, 
            reports: rows,
            page: 'reports',
            currentPage: page,
            totalPages: totalPages,
            search: search,
            statusFilter: status,
            totalCount: count
        });
    } catch (error) {
        console.error('Error fetching reports:', error);
        res.status(500).send('Lỗi khi tải báo cáo');
    }
});

// Form tạo báo cáo mới
router.get('/create', (req, res) => {
    res.render('report-form', { 
        user: req.user, 
        report: null,
        action: 'create',
        page: 'reports'
    });
});

// Tạo báo cáo mới
router.post('/create', async (req, res) => {
    try {
        let reportData = {
            title: req.body.title,
            description: req.body.description,
            status: req.body.status || 'draft',
            priority: req.body.priority || 'medium',
            userId: req.user.id,
            userName: req.user.name,
            userEmail: req.user.email
        };

        // Parse JSON data nếu có
        if (req.body.data) {
            try {
                reportData.data = JSON.parse(req.body.data);
            } catch (e) {
                reportData.data = {};
            }
        }

        // Parse due date nếu có
        if (req.body.dueDate) {
            reportData.dueDate = new Date(req.body.dueDate);
        }

        await Report.create(reportData);
        res.redirect('/reports?success=created');
    } catch (error) {
        console.error('Error creating report:', error);
        res.status(500).send('Lỗi khi tạo báo cáo: ' + error.message);
    }
});

// Xem chi tiết báo cáo
router.get('/:id', async (req, res) => {
    try {
        const report = await Report.findByPk(req.params.id);

        if (!report) {
            return res.status(404).send('Không tìm thấy báo cáo');
        }

        // Kiểm tra quyền truy cập
        if (report.userId !== req.user.id) {
            return res.status(403).send('Bạn không có quyền xem báo cáo này');
        }

        res.render('report-detail', { 
            user: req.user, 
            report: report,
            page: 'reports'
        });
    } catch (error) {
        console.error('Error fetching report:', error);
        res.status(500).send('Lỗi khi tải báo cáo');
    }
});

// Form sửa báo cáo
router.get('/:id/edit', async (req, res) => {
    try {
        const report = await Report.findByPk(req.params.id);

        if (!report || report.userId !== req.user.id) {
            return res.status(404).send('Không tìm thấy báo cáo');
        }

        res.render('report-form', { 
            user: req.user, 
            report: report,
            action: 'edit',
            page: 'reports'
        });
    } catch (error) {
        console.error('Error fetching report:', error);
        res.status(500).send('Lỗi khi tải báo cáo');
    }
});

// Cập nhật báo cáo
router.post('/:id/edit', async (req, res) => {
    try {
        const report = await Report.findByPk(req.params.id);

        if (!report || report.userId !== req.user.id) {
            return res.status(404).send('Không tìm thấy báo cáo');
        }

        let updateData = {
            title: req.body.title,
            description: req.body.description,
            status: req.body.status,
            priority: req.body.priority
        };

        if (req.body.data) {
            try {
                updateData.data = JSON.parse(req.body.data);
            } catch (e) {
                updateData.data = report.data;
            }
        }

        if (req.body.dueDate) {
            updateData.dueDate = new Date(req.body.dueDate);
        }

        await report.update(updateData);
        res.redirect('/reports?success=updated');
    } catch (error) {
        console.error('Error updating report:', error);
        res.status(500).send('Lỗi khi cập nhật báo cáo');
    }
});

// Xóa báo cáo
router.post('/:id/delete', async (req, res) => {
    try {
        const report = await Report.findByPk(req.params.id);

        if (!report || report.userId !== req.user.id) {
            return res.status(404).send('Không tìm thấy báo cáo');
        }

        await report.destroy();
        res.redirect('/reports?success=deleted');
    } catch (error) {
        console.error('Error deleting report:', error);
        res.status(500).send('Lỗi khi xóa báo cáo');
    }
});

// API: Lấy thống kê báo cáo
router.get('/api/stats', async (req, res) => {
    try {
        const stats = await Report.findAll({
            where: { userId: req.user.id },
            attributes: [
                'status',
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            group: ['status']
        });

        const total = await Report.count({ where: { userId: req.user.id } });

        res.json({
            total: total,
            byStatus: stats
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;