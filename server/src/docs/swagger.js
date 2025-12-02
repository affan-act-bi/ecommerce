const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Electronics E-commerce API',
      version: '1.0.0',
      description: 'A comprehensive e-commerce platform API built with Node.js, Express, and PostgreSQL',
      contact: {
        name: 'API Support',
        email: 'support@ecommerce.com'
      },
      license: {
        name: 'ISC',
        url: 'https://opensource.org/licenses/ISC'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      },
      {
        url: 'https://your-production-url.com',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT Authorization header using the Bearer scheme. Example: "Authorization: Bearer {token}"'
        }
      },
      schemas: {
        User: {
          type: 'object',
          required: ['email', 'password', 'first_name', 'last_name'],
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'User unique identifier'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address'
            },
            first_name: {
              type: 'string',
              description: 'User first name'
            },
            last_name: {
              type: 'string',
              description: 'User last name'
            },
            phone: {
              type: 'string',
              description: 'User phone number'
            },
            role: {
              type: 'string',
              enum: ['customer', 'seller', 'admin'],
              default: 'customer',
              description: 'User role'
            },
            is_active: {
              type: 'boolean',
              default: true,
              description: 'User active status'
            },
            is_email_verified: {
              type: 'boolean',
              default: false,
              description: 'Email verification status'
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'User creation timestamp'
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
              description: 'User last update timestamp'
            }
          }
        },
        Product: {
          type: 'object',
          required: ['name', 'slug', 'sku', 'price', 'category_id'],
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Product unique identifier'
            },
            name: {
              type: 'string',
              description: 'Product name'
            },
            slug: {
              type: 'string',
              description: 'Product URL slug'
            },
            sku: {
              type: 'string',
              description: 'Product SKU'
            },
            description: {
              type: 'string',
              description: 'Product detailed description'
            },
            short_description: {
              type: 'string',
              description: 'Product short description'
            },
            price: {
              type: 'number',
              format: 'decimal',
              description: 'Product price'
            },
            compare_price: {
              type: 'number',
              format: 'decimal',
              description: 'Product compare price (original price)'
            },
            stock_quantity: {
              type: 'integer',
              description: 'Product stock quantity'
            },
            brand: {
              type: 'string',
              description: 'Product brand'
            },
            model_number: {
              type: 'string',
              description: 'Product model number'
            },
            warranty_period: {
              type: 'string',
              description: 'Product warranty period'
            },
            specifications: {
              type: 'object',
              description: 'Product specifications as JSON object'
            },
            features: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Product features list'
            },
            is_featured: {
              type: 'boolean',
              default: false,
              description: 'Featured product flag'
            },
            is_active: {
              type: 'boolean',
              default: true,
              description: 'Product active status'
            },
            average_rating: {
              type: 'number',
              format: 'decimal',
              description: 'Product average rating'
            },
            review_count: {
              type: 'integer',
              description: 'Number of product reviews'
            },
            view_count: {
              type: 'integer',
              description: 'Product view count'
            },
            category_id: {
              type: 'string',
              format: 'uuid',
              description: 'Product category ID'
            },
            seller_id: {
              type: 'string',
              format: 'uuid',
              description: 'Product seller ID'
            }
          }
        },
        Category: {
          type: 'object',
          required: ['name', 'slug'],
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Category unique identifier'
            },
            name: {
              type: 'string',
              description: 'Category name'
            },
            slug: {
              type: 'string',
              description: 'Category URL slug'
            },
            description: {
              type: 'string',
              description: 'Category description'
            },
            image_url: {
              type: 'string',
              description: 'Category image URL'
            },
            parent_id: {
              type: 'string',
              format: 'uuid',
              description: 'Parent category ID'
            },
            is_active: {
              type: 'boolean',
              default: true,
              description: 'Category active status'
            },
            display_order: {
              type: 'integer',
              description: 'Category display order'
            }
          }
        },
        Order: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Order unique identifier'
            },
            order_number: {
              type: 'string',
              description: 'Order number'
            },
            user_id: {
              type: 'string',
              format: 'uuid',
              description: 'User ID who placed the order'
            },
            status: {
              type: 'string',
              enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
              description: 'Order status'
            },
            payment_status: {
              type: 'string',
              enum: ['pending', 'paid', 'failed', 'refunded'],
              description: 'Payment status'
            },
            subtotal: {
              type: 'number',
              format: 'decimal',
              description: 'Order subtotal'
            },
            tax_amount: {
              type: 'number',
              format: 'decimal',
              description: 'Tax amount'
            },
            shipping_cost: {
              type: 'number',
              format: 'decimal',
              description: 'Shipping cost'
            },
            total_amount: {
              type: 'number',
              format: 'decimal',
              description: 'Total order amount'
            },
            shipping_address: {
              type: 'string',
              description: 'Shipping address as JSON string'
            },
            billing_address: {
              type: 'string',
              description: 'Billing address as JSON string'
            },
            payment_method: {
              type: 'string',
              description: 'Payment method used'
            },
            tracking_number: {
              type: 'string',
              description: 'Shipping tracking number'
            }
          }
        },
        Review: {
          type: 'object',
          required: ['product_id', 'rating'],
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Review unique identifier'
            },
            user_id: {
              type: 'string',
              format: 'uuid',
              description: 'User who wrote the review'
            },
            product_id: {
              type: 'string',
              format: 'uuid',
              description: 'Product being reviewed'
            },
            rating: {
              type: 'integer',
              minimum: 1,
              maximum: 5,
              description: 'Review rating (1-5 stars)'
            },
            title: {
              type: 'string',
              description: 'Review title'
            },
            comment: {
              type: 'string',
              description: 'Review comment'
            },
            is_verified_purchase: {
              type: 'boolean',
              description: 'Whether the reviewer purchased the product'
            },
            is_approved: {
              type: 'boolean',
              description: 'Review approval status'
            }
          }
        },
        Cart: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Cart unique identifier'
            },
            user_id: {
              type: 'string',
              format: 'uuid',
              description: 'Cart owner user ID'
            },
            items: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/CartItem'
              },
              description: 'Cart items'
            }
          }
        },
        CartItem: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'Cart item unique identifier'
            },
            cart_id: {
              type: 'string',
              format: 'uuid',
              description: 'Cart ID'
            },
            product_id: {
              type: 'string',
              format: 'uuid',
              description: 'Product ID'
            },
            quantity: {
              type: 'integer',
              minimum: 1,
              description: 'Item quantity'
            },
            product: {
              $ref: '#/components/schemas/Product'
            }
          }
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Request success status'
            },
            message: {
              type: 'string',
              description: 'Response message'
            },
            data: {
              type: 'object',
              description: 'Response data'
            }
          }
        },
        PaginatedResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Request success status'
            },
            data: {
              type: 'object',
              properties: {
                pagination: {
                  type: 'object',
                  properties: {
                    total: {
                      type: 'integer',
                      description: 'Total number of items'
                    },
                    page: {
                      type: 'integer',
                      description: 'Current page number'
                    },
                    pages: {
                      type: 'integer',
                      description: 'Total number of pages'
                    },
                    limit: {
                      type: 'integer',
                      description: 'Items per page'
                    }
                  }
                }
              }
            }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
              description: 'Request success status'
            },
            message: {
              type: 'string',
              description: 'Error message'
            },
            error: {
              type: 'string',
              description: 'Error details'
            }
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Access token is missing or invalid',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse'
              }
            }
          }
        },
        ForbiddenError: {
          description: 'Insufficient permissions',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse'
              }
            }
          }
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse'
              }
            }
          }
        },
        ValidationError: {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse'
              }
            }
          }
        },
        ServerError: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse'
              }
            }
          }
        }
      },
      parameters: {
        PageParam: {
          name: 'page',
          in: 'query',
          description: 'Page number for pagination',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            default: 1
          }
        },
        LimitParam: {
          name: 'limit',
          in: 'query',
          description: 'Number of items per page',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 20
          }
        },
        SortParam: {
          name: 'sort',
          in: 'query',
          description: 'Sort field',
          required: false,
          schema: {
            type: 'string',
            default: 'created_at'
          }
        },
        OrderParam: {
          name: 'order',
          in: 'query',
          description: 'Sort order',
          required: false,
          schema: {
            type: 'string',
            enum: ['ASC', 'DESC'],
            default: 'DESC'
          }
        },
        SearchParam: {
          name: 'search',
          in: 'query',
          description: 'Search term',
          required: false,
          schema: {
            type: 'string'
          }
        }
      }
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization'
      },
      {
        name: 'Users',
        description: 'User management operations'
      },
      {
        name: 'Products',
        description: 'Product management operations'
      },
      {
        name: 'Categories',
        description: 'Category management operations'
      },
      {
        name: 'Cart',
        description: 'Shopping cart operations'
      },
      {
        name: 'Orders',
        description: 'Order management operations'
      },
      {
        name: 'Reviews',
        description: 'Product review operations'
      }
    ]
  },
  apis: [
    './src/routes/*.js',
    './src/docs/paths/*.js'
  ]
};

const specs = swaggerJsdoc(options);

const swaggerOptions = {
  explorer: true,
  swaggerOptions: {
    docExpansion: 'none',
    filter: true,
    showRequestDuration: true,
    syntaxHighlight: {
      theme: 'arta'
    },
    tryItOutEnabled: true
  },
  customCss: `
    .swagger-ui .topbar { display: none }
    .swagger-ui .info { margin: 50px 0 }
    .swagger-ui .info .title { color: #3b4151 }
    .swagger-ui .scheme-container { background: #f7f7f7; padding: 15px 0 }
  `,
  customSiteTitle: 'Electronics E-commerce API Documentation'
};

module.exports = {
  specs,
  swaggerUi,
  swaggerOptions
};
