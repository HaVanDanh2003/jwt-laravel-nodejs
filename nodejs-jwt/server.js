const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
require('dotenv').config();

const { testConnection } = require('./config/database');
const { syncDatabase } = require('./models');
const { authMiddleware } = require('./middleware/auth');

// Import routes
const indexRoutes = require('./routes/index');
const reportsRoutes = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// ====== PUBLIC ROUTES (KHÔNG CẦN AUTH) ======
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Node.js Reports App is running',
        timestamp: new Date().toISOString()
    });
});

// Test route để kiểm tra server hoạt động
app.get('/test', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Test Page</title>
            <style>
                body {
                    font-family: Arial;
                    max-width: 600px;
                    margin: 50px auto;
                    padding: 20px;
                    background: #f5f7fa;
                }
                .card {
                    background: white;
                    padding: 30px;
                    border-radius: 8px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                }
                .success {
                    color: #28a745;
                    font-size: 48px;
                    text-align: center;
                }
            </style>
        </head>
        <body>
            <div class="card">
                <div class="success">✅</div>
                <h2 style="text-align: center;">Node.js Server đang chạy!</h2>
                <p style="text-align: center; color: #666;">
                    Port: ${PORT}<br>
                    Time: ${new Date().toLocaleString('vi-VN')}
                </p>
                <p style="text-align: center; margin-top: 20px;">
                    <a href="/" style="color: #667eea;">Về trang chủ →</a>
                </p>
            </div>
        </body>
        </html>
    `);
});

// ====== PROTECTED ROUTES (CẦN AUTH) ======
// ÁP DỤNG MIDDLEWARE CHỈ CHO CÁC ROUTE CẦN BẢO VỆ
app.use('/', authMiddleware, indexRoutes);
app.use('/reports', authMiddleware, reportsRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>404 - Không tìm thấy trang</title>
            <style>
                body {
                    font-family: Arial;
                    text-align: center;
                    padding: 100px;
                    background: #f5f7fa;
                }
                h1 { color: #667eea; font-size: 72px; margin: 0; }
                p { color: #666; font-size: 18px; }
                a { color: #667eea; text-decoration: none; }
            </style>
        </head>
        <body>
            <h1>404</h1>
            <p>Trang bạn tìm kiếm không tồn tại</p>
            <a href="/">← Về trang chủ</a>
        </body>
        </html>
    `);
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Lỗi Server</title>
            <style>
                body {
                    font-family: Arial;
                    text-align: center;
                    padding: 100px;
                    background: #f5f7fa;
                }
                h1 { color: #dc3545; }
            </style>
        </head>
        <body>
            <h1>⚠️ Có lỗi xảy ra</h1>
            <p>${process.env.NODE_ENV === 'development' ? err.message : 'Vui lòng thử lại sau'}</p>
            <a href="/">← Về trang chủ</a>
        </body>
        </html>
    `);
});

// Start server
async function startServer() {
    try {
        // Test database connection
        await testConnection();
        
        // Sync database (tạo tables)
        await syncDatabase();
        
        // Start listening
        app.listen(PORT, () => {
            console.log('='.repeat(60));
            console.log(`✅ Node.js Reports App đang chạy`);
            console.log(`📍 URL: http://localhost:${PORT}`);
            console.log(`🧪 Test: http://localhost:${PORT}/test`);
            console.log(`🔍 Health: http://localhost:${PORT}/health`);
            console.log(`🗄️  Database: PostgreSQL - ${process.env.DB_NAME}`);
            console.log(`🔐 Auth: Shared with Laravel via JWT`);
            console.log(`📝 Laravel App: ${process.env.LARAVEL_API_URL}`);
            console.log('='.repeat(60));
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

startServer();