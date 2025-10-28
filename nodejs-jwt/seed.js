require('dotenv').config();
const { sequelize, Report, syncDatabase } = require('./models');

async function seedData() {
    try {
        console.log('🌱 Starting database seeding...');
        
        // Đảm bảo database đã sync
        await syncDatabase();
        console.log('✅ Database synced');
        
        // Kiểm tra xem đã có data chưa
        const existingCount = await Report.count();
        console.log(`📊 Current reports count: ${existingCount}`);
        
        if (existingCount > 0) {
            console.log('⚠️  Database already has data!');
            const readline = require('readline').createInterface({
                input: process.stdin,
                output: process.stdout
            });
            
            readline.question('Do you want to clear and reseed? (yes/no): ', async (answer) => {
                if (answer.toLowerCase() === 'yes') {
                    await Report.destroy({ where: {} });
                    console.log('🗑️  Old data cleared');
                    await insertData();
                } else {
                    console.log('❌ Seeding cancelled');
                    process.exit(0);
                }
                readline.close();
            });
        } else {
            await insertData();
        }
        
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}

async function insertData() {
    const sampleReports = [
        {
            title: 'Báo cáo doanh thu tháng 10/2024',
            description: 'Tổng hợp doanh thu và lợi nhuận tháng 10',
            status: 'completed',
            userId: 1,
            userName: 'Admin User',
            userEmail: 'admin@example.com',
            priority: 'high',
            data: {
                revenue: 150000000,
                expenses: 80000000,
                profit: 70000000,
                growth: 15.5
            },
            dueDate: new Date('2024-11-15')
        },
        {
            title: 'Báo cáo nhân sự Q4/2024',
            description: 'Thống kê tuyển dụng và đào tạo quý 4',
            status: 'pending',
            userId: 1,
            userName: 'Admin User',
            userEmail: 'admin@example.com',
            priority: 'medium',
            data: {
                new_employees: 25,
                training_hours: 500,
                satisfaction: 8.5
            },
            dueDate: new Date('2024-12-31')
        },
        {
            title: 'Phân tích thị trường 2024',
            description: 'Nghiên cứu xu hướng và đối thủ cạnh tranh',
            status: 'draft',
            userId: 1,
            userName: 'Admin User',
            userEmail: 'admin@example.com',
            priority: 'low',
            data: {
                market_size: 10000000000,
                market_share: 18.5,
                competitors: ['Company A', 'Company B']
            },
            dueDate: new Date('2025-01-31')
        },
        {
            title: 'Báo cáo bảo mật hệ thống',
            description: 'Đánh giá và xử lý lỗ hổng bảo mật',
            status: 'pending',
            userId: 1,
            userName: 'Admin User',
            userEmail: 'admin@example.com',
            priority: 'high',
            data: {
                vulnerabilities: 8,
                fixed: 5,
                score: 82
            },
            dueDate: new Date('2024-11-30')
        },
        {
            title: 'Kế hoạch Marketing 2025',
            description: 'Chiến lược marketing cho năm 2025',
            status: 'draft',
            userId: 1,
            userName: 'Admin User',
            userEmail: 'admin@example.com',
            priority: 'medium',
            data: {
                budget: 500000000,
                campaigns: 12,
                expected_roi: 200
            },
            dueDate: new Date('2025-02-28')
        },
        {
            title: 'Báo cáo khách hàng tháng 9',
            description: 'Khảo sát sự hài lòng của khách hàng',
            status: 'completed',
            userId: 1,
            userName: 'Admin User',
            userEmail: 'admin@example.com',
            priority: 'medium',
            data: {
                total_customers: 1250,
                satisfaction: 87.5,
                nps_score: 45
            },
            dueDate: new Date('2024-10-15')
        },
        {
            title: 'Phân tích chi phí vận hành',
            description: 'Tối ưu hóa chi phí hoạt động',
            status: 'pending',
            userId: 1,
            userName: 'Admin User',
            userEmail: 'admin@example.com',
            priority: 'high',
            data: {
                total_costs: 450000000,
                fixed: 200000000,
                variable: 250000000
            },
            dueDate: new Date('2024-12-15')
        },
        {
            title: 'Báo cáo đào tạo nhân viên',
            description: 'Chương trình đào tạo và phát triển',
            status: 'completed',
            userId: 1,
            userName: 'Admin User',
            userEmail: 'admin@example.com',
            priority: 'low',
            data: {
                courses: 45,
                participants: 120,
                completion_rate: 78
            },
            dueDate: new Date('2024-09-30')
        }
    ];
    
    try {
        const created = await Report.bulkCreate(sampleReports);
        console.log(`\n✅ Successfully created ${created.length} reports!`);
        
        // Hiển thị thống kê
        const stats = await Report.findAll({
            attributes: [
                'status',
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            group: ['status'],
            raw: true
        });
        
        console.log('\n📊 Statistics by status:');
        stats.forEach(stat => {
            console.log(`   ${stat.status}: ${stat.count} reports`);
        });
        
        const total = await Report.count();
        console.log(`\n🎉 Total reports in database: ${total}`);
        console.log('\n✨ Seeding completed successfully!');
        console.log('👉 Now open http://localhost:3000 to see the data\n');
        
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Error inserting data:', error);
        process.exit(1);
    }
}

// Run seeder
seedData();