const { User, Category, Product, ProductImage } = require('../models');

const seedDatabase = async () => {
    try {
        console.log('🌱 Starting database seeding...');

        // Create admin user
        const admin = await User.create({
            email: 'admin@ecommerce.com',
            password: 'admin123',
            first_name: 'Admin',
            last_name: 'User',
            role: 'admin',
            is_active: true,
            email_verified: true
        });
        console.log('✅ Admin user created');

        // Create seller user
        const seller = await User.create({
            email: 'seller@ecommerce.com',
            password: 'seller123',
            first_name: 'Seller',
            last_name: 'User',
            role: 'seller',
            is_active: true,
            email_verified: true
        });
        console.log('✅ Seller user created');

        // Create customer user
        const customer = await User.create({
            email: 'customer@ecommerce.com',
            password: 'customer123',
            first_name: 'John',
            last_name: 'Doe',
            phone: '+1234567890',
            role: 'customer',
            is_active: true,
            email_verified: true
        });
        console.log('✅ Customer user created');

        // Create categories
        const laptopsCategory = await Category.create({
            name: 'Laptops',
            slug: 'laptops',
            description: 'High-performance laptops for work and gaming',
            is_active: true,
            display_order: 1
        });

        const smartphonesCategory = await Category.create({
            name: 'Smartphones',
            slug: 'smartphones',
            description: 'Latest smartphones with cutting-edge technology',
            is_active: true,
            display_order: 2
        });

        const tabletsCategory = await Category.create({
            name: 'Tablets',
            slug: 'tablets',
            description: 'Portable tablets for entertainment and productivity',
            is_active: true,
            display_order: 3
        });

        const accessoriesCategory = await Category.create({
            name: 'Accessories',
            slug: 'accessories',
            description: 'Essential accessories for your devices',
            is_active: true,
            display_order: 4
        });

        console.log('✅ Categories created');

        // Create sample products
        const products = [
            {
                name: 'MacBook Pro 16" M3 Max',
                slug: 'macbook-pro-16-m3-max',
                sku: 'MBP-16-M3-001',
                description: 'The most powerful MacBook Pro ever. With the M3 Max chip, stunning Liquid Retina XDR display, and up to 22 hours of battery life.',
                short_description: 'Powerful laptop with M3 Max chip and 16" display',
                price: 2499.00,
                compare_price: 2799.00,
                stock_quantity: 25,
                brand: 'Apple',
                model_number: 'MBP16-M3MAX-2024',
                warranty_period: '1 year',
                specifications: {
                    processor: 'Apple M3 Max',
                    ram: '32GB',
                    storage: '1TB SSD',
                    display: '16.2-inch Liquid Retina XDR',
                    graphics: 'Integrated GPU'
                },
                features: [
                    'M3 Max chip for incredible performance',
                    '16.2-inch Liquid Retina XDR display',
                    'Up to 22 hours battery life',
                    'Advanced camera and audio',
                    'Extensive connectivity with Thunderbolt 4'
                ],
                is_featured: true,
                is_active: true,
                published_at: new Date(),
                category_id: laptopsCategory.id,
                seller_id: seller.id
            },
            {
                name: 'iPhone 15 Pro Max',
                slug: 'iphone-15-pro-max',
                sku: 'IPH-15PM-001',
                description: 'iPhone 15 Pro Max. Forged in titanium with the powerful A17 Pro chip, customizable Action button, and the most advanced iPhone camera system ever.',
                short_description: 'Premium smartphone with titanium design and A17 Pro chip',
                price: 1199.00,
                compare_price: 1299.00,
                stock_quantity: 50,
                brand: 'Apple',
                model_number: 'IPH15PM-256-2024',
                warranty_period: '1 year',
                specifications: {
                    processor: 'A17 Pro',
                    ram: '8GB',
                    storage: '256GB',
                    display: '6.7-inch Super Retina XDR',
                    camera: '48MP Main + 12MP Ultra Wide + 12MP Telephoto'
                },
                features: [
                    'Titanium design',
                    'A17 Pro chip',
                    'Advanced camera system',
                    'Action button',
                    'USB-C connectivity'
                ],
                is_featured: true,
                is_active: true,
                published_at: new Date(),
                category_id: smartphonesCategory.id,
                seller_id: seller.id
            },
            {
                name: 'Samsung Galaxy S24 Ultra',
                slug: 'samsung-galaxy-s24-ultra',
                sku: 'SGS-S24U-001',
                description: 'Meet Galaxy S24 Ultra, the ultimate smartphone with Galaxy AI, 200MP camera, and S Pen built in.',
                short_description: 'Flagship Android phone with AI features and S Pen',
                price: 1299.00,
                stock_quantity: 40,
                brand: 'Samsung',
                model_number: 'SM-S928-2024',
                warranty_period: '1 year',
                specifications: {
                    processor: 'Snapdragon 8 Gen 3',
                    ram: '12GB',
                    storage: '512GB',
                    display: '6.8-inch Dynamic AMOLED 2X',
                    camera: '200MP Wide + 50MP Periscope + 12MP Ultra Wide + 10MP Telephoto'
                },
                features: [
                    'Galaxy AI features',
                    '200MP camera',
                    'Built-in S Pen',
                    'Titanium frame',
                    '5000mAh battery'
                ],
                is_featured: true,
                is_active: true,
                published_at: new Date(),
                category_id: smartphonesCategory.id,
                seller_id: seller.id
            },
            {
                name: 'iPad Pro 12.9" M2',
                slug: 'ipad-pro-129-m2',
                sku: 'IPD-PRO129-001',
                description: 'iPad Pro with M2 chip delivers incredible performance and the most advanced iPad display ever.',
                short_description: 'Professional tablet with M2 chip and Liquid Retina XDR display',
                price: 1099.00,
                stock_quantity: 30,
                brand: 'Apple',
                model_number: 'IPDPRO129-M2-2024',
                warranty_period: '1 year',
                specifications: {
                    processor: 'Apple M2',
                    ram: '8GB',
                    storage: '256GB',
                    display: '12.9-inch Liquid Retina XDR',
                    connectivity: 'Wi-Fi 6E + 5G'
                },
                features: [
                    'M2 chip performance',
                    'Liquid Retina XDR display',
                    'ProMotion technology',
                    'Apple Pencil support',
                    'Face ID'
                ],
                is_featured: false,
                is_active: true,
                published_at: new Date(),
                category_id: tabletsCategory.id,
                seller_id: seller.id
            },
            {
                name: 'Dell XPS 15',
                slug: 'dell-xps-15',
                sku: 'DELL-XPS15-001',
                description: 'Premium Windows laptop with stunning InfinityEdge display and powerful performance.',
                short_description: 'Premium Windows laptop with InfinityEdge display',
                price: 1799.00,
                stock_quantity: 20,
                brand: 'Dell',
                model_number: 'XPS15-9530-2024',
                warranty_period: '1 year',
                specifications: {
                    processor: 'Intel Core i7-13700H',
                    ram: '16GB DDR5',
                    storage: '512GB SSD',
                    display: '15.6-inch FHD+ InfinityEdge',
                    graphics: 'NVIDIA GeForce RTX 4050'
                },
                features: [
                    'InfinityEdge display',
                    'Premium build quality',
                    'Dedicated graphics',
                    'Long battery life',
                    'Thunderbolt 4'
                ],
                is_featured: false,
                is_active: true,
                published_at: new Date(),
                category_id: laptopsCategory.id,
                seller_id: seller.id
            },
            {
                name: 'AirPods Pro (2nd generation)',
                slug: 'airpods-pro-2nd-gen',
                sku: 'APP-2GEN-001',
                description: 'AirPods Pro with up to 2x more Active Noise Cancellation, Adaptive Transparency, and Personalized Spatial Audio.',
                short_description: 'Premium wireless earbuds with active noise cancellation',
                price: 249.00,
                stock_quantity: 100,
                brand: 'Apple',
                model_number: 'MTJV3-2024',
                warranty_period: '1 year',
                specifications: {
                    type: 'In-ear wireless earbuds',
                    chip: 'Apple H2',
                    battery: 'Up to 6 hours listening time',
                    connectivity: 'Bluetooth 5.3',
                    features: 'Active Noise Cancellation, Transparency mode'
                },
                features: [
                    'Active Noise Cancellation',
                    'Adaptive Transparency',
                    'Personalized Spatial Audio',
                    'Touch control',
                    'MagSafe charging case'
                ],
                is_featured: false,
                is_active: true,
                published_at: new Date(),
                category_id: accessoriesCategory.id,
                seller_id: seller.id
            }
        ];

        for (const productData of products) {
            const product = await Product.create(productData);
            console.log(`✅ Product created: ${product.name}`);
        }

        console.log('\n🎉 Database seeding completed successfully!');
        console.log('\n📝 Test Credentials:');
        console.log('Admin: admin@ecommerce.com / admin123');
        console.log('Seller: seller@ecommerce.com / seller123');
        console.log('Customer: customer@ecommerce.com / customer123');

    } catch (error) {
        console.error('❌ Error seeding database:', error);
        throw error;
    }
};

module.exports = seedDatabase;
