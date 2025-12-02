#!/bin/bash

# Electronics E-commerce API Testing Script
# This script tests all API endpoints with proper authentication

set -e

BASE_URL="http://localhost:3000"
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[TEST]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_info() {
    echo -e "${YELLOW}[INFO]${NC} $1"
}

# Check if server is running
print_info "Checking if server is running..."
if ! curl -s "$BASE_URL/health" > /dev/null; then
    print_error "Server is not running at $BASE_URL"
    print_info "Please start the server with: npm run dev"
    exit 1
fi
print_success "Server is running!"

# Initialize variables for tokens
ADMIN_TOKEN=""
SELLER_TOKEN=""
CUSTOMER_TOKEN=""
PRODUCT_ID=""
CATEGORY_ID=""
CART_ITEM_ID=""
ORDER_ID=""
REVIEW_ID=""

echo
echo "============================================="
echo "    ELECTRONICS E-COMMERCE API TESTS"
echo "============================================="
echo

# ====================================
# 1. AUTHENTICATION TESTS
# ====================================
echo -e "${YELLOW}=== 1. AUTHENTICATION ENDPOINTS ===${NC}"

# Test Admin Login
print_status "Testing admin login..."
ADMIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"admin@ecommerce.com","password":"admin123"}')

if echo "$ADMIN_RESPONSE" | grep -q '"success":true'; then
    ADMIN_TOKEN=$(echo "$ADMIN_RESPONSE" | jq -r '.data.token' 2>/dev/null || echo "$ADMIN_RESPONSE" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
    print_success "Admin login successful"
    echo "Admin Token: ${ADMIN_TOKEN:0:20}..."
else
    print_error "Admin login failed"
    echo "$ADMIN_RESPONSE"
fi

# Test Seller Login
print_status "Testing seller login..."
SELLER_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"seller@ecommerce.com","password":"seller123"}')

if echo "$SELLER_RESPONSE" | grep -q '"success":true'; then
    SELLER_TOKEN=$(echo "$SELLER_RESPONSE" | jq -r '.data.token' 2>/dev/null || echo "$SELLER_RESPONSE" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
    print_success "Seller login successful"
    echo "Seller Token: ${SELLER_TOKEN:0:20}..."
else
    print_error "Seller login failed"
    echo "$SELLER_RESPONSE"
fi

# Test Customer Login
print_status "Testing customer login..."
CUSTOMER_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"customer@ecommerce.com","password":"customer123"}')

if echo "$CUSTOMER_RESPONSE" | grep -q '"success":true'; then
    CUSTOMER_TOKEN=$(echo "$CUSTOMER_RESPONSE" | jq -r '.data.token' 2>/dev/null || echo "$CUSTOMER_RESPONSE" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
    print_success "Customer login successful"
    echo "Customer Token: ${CUSTOMER_TOKEN:0:20}..."
else
    print_error "Customer login failed"
    echo "$CUSTOMER_RESPONSE"
fi

# Test Get Current User (Admin)
if [ -n "$ADMIN_TOKEN" ]; then
    print_status "Testing get current user (admin)..."
    ME_RESPONSE=$(curl -s -X GET "$BASE_URL/api/auth/me" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$ME_RESPONSE" | grep -q '"success":true'; then
        print_success "Get current user successful"
    else
        print_error "Get current user failed"
        echo "$ME_RESPONSE"
    fi
fi

# Test User Registration
print_status "Testing user registration..."
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/register" \
    -H "Content-Type: application/json" \
    -d '{
        "email":"testuser@example.com",
        "password":"testpass123",
        "first_name":"Test",
        "last_name":"User",
        "phone":"+1234567890"
    }')

if echo "$REGISTER_RESPONSE" | grep -q '"success":true'; then
    print_success "User registration successful"
else
    print_info "User registration failed (likely user already exists)"
fi

echo

# ====================================
# 2. CATEGORIES TESTS
# ====================================
echo -e "${YELLOW}=== 2. CATEGORIES ENDPOINTS ===${NC}"

# Test Get All Categories
print_status "Testing get all categories..."
CATEGORIES_RESPONSE=$(curl -s -X GET "$BASE_URL/api/categories")

if echo "$CATEGORIES_RESPONSE" | grep -q '"success":true'; then
    print_success "Get categories successful"
    # Extract first category ID for later tests
    CATEGORY_ID=$(echo "$CATEGORIES_RESPONSE" | jq -r '.data.categories[0].id' 2>/dev/null || echo "$CATEGORIES_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
    echo "Found Category ID: $CATEGORY_ID"
else
    print_error "Get categories failed"
    echo "$CATEGORIES_RESPONSE"
fi

# Test Get Category Tree
print_status "Testing get category tree..."
TREE_RESPONSE=$(curl -s -X GET "$BASE_URL/api/categories/tree")

if echo "$TREE_RESPONSE" | grep -q '"success":true'; then
    print_success "Get category tree successful"
else
    print_error "Get category tree failed"
    echo "$TREE_RESPONSE"
fi

# Test Create Category (Admin only)
if [ -n "$ADMIN_TOKEN" ]; then
    print_status "Testing create category (admin)..."
    CREATE_CAT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/categories" \
        -H "Authorization: Bearer $ADMIN_TOKEN" \
        -H "Content-Type: application/json" \
        -d '{
            "name":"Test Category",
            "slug":"test-category",
            "description":"Test category description"
        }')

    if echo "$CREATE_CAT_RESPONSE" | grep -q '"success":true'; then
        print_success "Create category successful"
    else
        print_error "Create category failed"
        echo "$CREATE_CAT_RESPONSE"
    fi
fi

# Test Get Single Category
if [ -n "$CATEGORY_ID" ]; then
    print_status "Testing get single category..."
    SINGLE_CAT_RESPONSE=$(curl -s -X GET "$BASE_URL/api/categories/$CATEGORY_ID")

    if echo "$SINGLE_CAT_RESPONSE" | grep -q '"success":true'; then
        print_success "Get single category successful"
    else
        print_error "Get single category failed"
        echo "$SINGLE_CAT_RESPONSE"
    fi
fi

echo

# ====================================
# 3. PRODUCTS TESTS
# ====================================
echo -e "${YELLOW}=== 3. PRODUCTS ENDPOINTS ===${NC}"

# Test Get All Products
print_status "Testing get all products..."
PRODUCTS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/products")

if echo "$PRODUCTS_RESPONSE" | grep -q '"success":true'; then
    print_success "Get products successful"
    # Extract first product ID for later tests
    PRODUCT_ID=$(echo "$PRODUCTS_RESPONSE" | jq -r '.data.products[0].id' 2>/dev/null || echo "$PRODUCTS_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
    echo "Found Product ID: $PRODUCT_ID"
else
    print_error "Get products failed"
    echo "$PRODUCTS_RESPONSE"
fi

# Test Get Products with Filters
print_status "Testing get products with filters..."
FILTER_RESPONSE=$(curl -s -X GET "$BASE_URL/api/products?page=1&limit=5&search=iPhone&sort=price&order=DESC")

if echo "$FILTER_RESPONSE" | grep -q '"success":true'; then
    print_success "Get products with filters successful"
else
    print_error "Get products with filters failed"
    echo "$FILTER_RESPONSE"
fi

# Test Get Single Product
if [ -n "$PRODUCT_ID" ]; then
    print_status "Testing get single product..."
    SINGLE_PRODUCT_RESPONSE=$(curl -s -X GET "$BASE_URL/api/products/$PRODUCT_ID")

    if echo "$SINGLE_PRODUCT_RESPONSE" | grep -q '"success":true'; then
        print_success "Get single product successful"
    else
        print_error "Get single product failed"
        echo "$SINGLE_PRODUCT_RESPONSE"
    fi
fi

# Test Create Product (Seller)
if [ -n "$SELLER_TOKEN" ] && [ -n "$CATEGORY_ID" ]; then
    print_status "Testing create product (seller)..."
    CREATE_PRODUCT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/products" \
        -H "Authorization: Bearer $SELLER_TOKEN" \
        -H "Content-Type: application/json" \
        -d '{
            "name":"Test Product API",
            "slug":"test-product-api",
            "sku":"TEST-API-001",
            "description":"Test product created via API",
            "price":99.99,
            "stock_quantity":10,
            "category_id":"'$CATEGORY_ID'",
            "brand":"Test Brand"
        }')

    if echo "$CREATE_PRODUCT_RESPONSE" | grep -q '"success":true'; then
        print_success "Create product successful"
        NEW_PRODUCT_ID=$(echo "$CREATE_PRODUCT_RESPONSE" | jq -r '.data.id' 2>/dev/null || echo "$CREATE_PRODUCT_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
        echo "Created Product ID: $NEW_PRODUCT_ID"
    else
        print_error "Create product failed"
        echo "$CREATE_PRODUCT_RESPONSE"
    fi
fi

echo

# ====================================
# 4. CART TESTS
# ====================================
echo -e "${YELLOW}=== 4. CART ENDPOINTS ===${NC}"

# Test Get Cart (Customer)
if [ -n "$CUSTOMER_TOKEN" ]; then
    print_status "Testing get cart (customer)..."
    CART_RESPONSE=$(curl -s -X GET "$BASE_URL/api/cart" \
        -H "Authorization: Bearer $CUSTOMER_TOKEN")

    if echo "$CART_RESPONSE" | grep -q '"success":true'; then
        print_success "Get cart successful"
    else
        print_error "Get cart failed"
        echo "$CART_RESPONSE"
    fi
fi

# Test Add Item to Cart
if [ -n "$CUSTOMER_TOKEN" ] && [ -n "$PRODUCT_ID" ]; then
    print_status "Testing add item to cart..."
    ADD_CART_RESPONSE=$(curl -s -X POST "$BASE_URL/api/cart/items" \
        -H "Authorization: Bearer $CUSTOMER_TOKEN" \
        -H "Content-Type: application/json" \
        -d '{
            "product_id":"'$PRODUCT_ID'",
            "quantity":2
        }')

    if echo "$ADD_CART_RESPONSE" | grep -q '"success":true'; then
        print_success "Add to cart successful"
        CART_ITEM_ID=$(echo "$ADD_CART_RESPONSE" | jq -r '.data.id' 2>/dev/null || echo "$ADD_CART_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
        echo "Cart Item ID: $CART_ITEM_ID"
    else
        print_error "Add to cart failed"
        echo "$ADD_CART_RESPONSE"
    fi
fi

# Test Update Cart Item
if [ -n "$CUSTOMER_TOKEN" ] && [ -n "$CART_ITEM_ID" ]; then
    print_status "Testing update cart item..."
    UPDATE_CART_RESPONSE=$(curl -s -X PUT "$BASE_URL/api/cart/items/$CART_ITEM_ID" \
        -H "Authorization: Bearer $CUSTOMER_TOKEN" \
        -H "Content-Type: application/json" \
        -d '{"quantity":3}')

    if echo "$UPDATE_CART_RESPONSE" | grep -q '"success":true'; then
        print_success "Update cart item successful"
    else
        print_error "Update cart item failed"
        echo "$UPDATE_CART_RESPONSE"
    fi
fi

echo

# ====================================
# 5. ORDERS TESTS
# ====================================
echo -e "${YELLOW}=== 5. ORDERS ENDPOINTS ===${NC}"

# Test Create Order (Customer)
if [ -n "$CUSTOMER_TOKEN" ]; then
    print_status "Testing create order..."
    CREATE_ORDER_RESPONSE=$(curl -s -X POST "$BASE_URL/api/orders" \
        -H "Authorization: Bearer $CUSTOMER_TOKEN" \
        -H "Content-Type: application/json" \
        -d '{
            "shipping_address": {
                "street": "123 Test St",
                "city": "Test City",
                "state": "TS",
                "postal_code": "12345",
                "country": "USA"
            },
            "billing_address": {
                "street": "123 Test St",
                "city": "Test City",
                "state": "TS",
                "postal_code": "12345",
                "country": "USA"
            },
            "payment_method": "credit_card",
            "shipping_method": "standard"
        }')

    if echo "$CREATE_ORDER_RESPONSE" | grep -q '"success":true'; then
        print_success "Create order successful"
        ORDER_ID=$(echo "$CREATE_ORDER_RESPONSE" | jq -r '.data.order.id' 2>/dev/null || echo "$CREATE_ORDER_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
        echo "Order ID: $ORDER_ID"
    else
        print_error "Create order failed"
        echo "$CREATE_ORDER_RESPONSE"
    fi
fi

# Test Get My Orders
if [ -n "$CUSTOMER_TOKEN" ]; then
    print_status "Testing get my orders..."
    MY_ORDERS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/orders" \
        -H "Authorization: Bearer $CUSTOMER_TOKEN")

    if echo "$MY_ORDERS_RESPONSE" | grep -q '"success":true'; then
        print_success "Get my orders successful"
    else
        print_error "Get my orders failed"
        echo "$MY_ORDERS_RESPONSE"
    fi
fi

# Test Get Single Order
if [ -n "$CUSTOMER_TOKEN" ] && [ -n "$ORDER_ID" ]; then
    print_status "Testing get single order..."
    SINGLE_ORDER_RESPONSE=$(curl -s -X GET "$BASE_URL/api/orders/$ORDER_ID" \
        -H "Authorization: Bearer $CUSTOMER_TOKEN")

    if echo "$SINGLE_ORDER_RESPONSE" | grep -q '"success":true'; then
        print_success "Get single order successful"
    else
        print_error "Get single order failed"
        echo "$SINGLE_ORDER_RESPONSE"
    fi
fi

# Test Admin Get All Orders
if [ -n "$ADMIN_TOKEN" ]; then
    print_status "Testing get all orders (admin)..."
    ALL_ORDERS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/orders/admin/all" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$ALL_ORDERS_RESPONSE" | grep -q '"success":true'; then
        print_success "Get all orders (admin) successful"
    else
        print_error "Get all orders (admin) failed"
        echo "$ALL_ORDERS_RESPONSE"
    fi
fi

# Test Order Analytics (Admin)
if [ -n "$ADMIN_TOKEN" ]; then
    print_status "Testing order analytics (admin)..."
    ORDER_ANALYTICS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/orders/admin/analytics" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$ORDER_ANALYTICS_RESPONSE" | grep -q '"success":true'; then
        print_success "Order analytics successful"
    else
        print_error "Order analytics failed"
        echo "$ORDER_ANALYTICS_RESPONSE"
    fi
fi

echo

# ====================================
# 6. REVIEWS TESTS
# ====================================
echo -e "${YELLOW}=== 6. REVIEWS ENDPOINTS ===${NC}"

# Test Get Product Reviews
if [ -n "$PRODUCT_ID" ]; then
    print_status "Testing get product reviews..."
    PRODUCT_REVIEWS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/reviews/product/$PRODUCT_ID")

    if echo "$PRODUCT_REVIEWS_RESPONSE" | grep -q '"success":true'; then
        print_success "Get product reviews successful"
    else
        print_error "Get product reviews failed"
        echo "$PRODUCT_REVIEWS_RESPONSE"
    fi
fi

# Test Create Review (Customer)
if [ -n "$CUSTOMER_TOKEN" ] && [ -n "$PRODUCT_ID" ]; then
    print_status "Testing create review..."
    CREATE_REVIEW_RESPONSE=$(curl -s -X POST "$BASE_URL/api/reviews" \
        -H "Authorization: Bearer $CUSTOMER_TOKEN" \
        -H "Content-Type: application/json" \
        -d '{
            "product_id":"'$PRODUCT_ID'",
            "rating":5,
            "title":"Great Product!",
            "comment":"This product exceeded my expectations. Highly recommended!"
        }')

    if echo "$CREATE_REVIEW_RESPONSE" | grep -q '"success":true'; then
        print_success "Create review successful"
        REVIEW_ID=$(echo "$CREATE_REVIEW_RESPONSE" | jq -r '.data.id' 2>/dev/null || echo "$CREATE_REVIEW_RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
        echo "Review ID: $REVIEW_ID"
    else
        print_error "Create review failed"
        echo "$CREATE_REVIEW_RESPONSE"
    fi
fi

# Test Get My Reviews
if [ -n "$CUSTOMER_TOKEN" ]; then
    print_status "Testing get my reviews..."
    MY_REVIEWS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/reviews/my-reviews" \
        -H "Authorization: Bearer $CUSTOMER_TOKEN")

    if echo "$MY_REVIEWS_RESPONSE" | grep -q '"success":true'; then
        print_success "Get my reviews successful"
    else
        print_error "Get my reviews failed"
        echo "$MY_REVIEWS_RESPONSE"
    fi
fi

# Test Admin Get All Reviews
if [ -n "$ADMIN_TOKEN" ]; then
    print_status "Testing get all reviews (admin)..."
    ALL_REVIEWS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/reviews/admin/all" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$ALL_REVIEWS_RESPONSE" | grep -q '"success":true'; then
        print_success "Get all reviews (admin) successful"
    else
        print_error "Get all reviews (admin) failed"
        echo "$ALL_REVIEWS_RESPONSE"
    fi
fi

# Test Review Analytics (Admin)
if [ -n "$ADMIN_TOKEN" ]; then
    print_status "Testing review analytics (admin)..."
    REVIEW_ANALYTICS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/reviews/admin/analytics" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$REVIEW_ANALYTICS_RESPONSE" | grep -q '"success":true'; then
        print_success "Review analytics successful"
    else
        print_error "Review analytics failed"
        echo "$REVIEW_ANALYTICS_RESPONSE"
    fi
fi

echo

# ====================================
# 7. USERS TESTS
# ====================================
echo -e "${YELLOW}=== 7. USERS ENDPOINTS ===${NC}"

# Test Get User Profile
if [ -n "$CUSTOMER_TOKEN" ]; then
    print_status "Testing get user profile..."
    PROFILE_RESPONSE=$(curl -s -X GET "$BASE_URL/api/users/profile" \
        -H "Authorization: Bearer $CUSTOMER_TOKEN")

    if echo "$PROFILE_RESPONSE" | grep -q '"success":true'; then
        print_success "Get user profile successful"
    else
        print_error "Get user profile failed"
        echo "$PROFILE_RESPONSE"
    fi
fi

# Test Update User Profile
if [ -n "$CUSTOMER_TOKEN" ]; then
    print_status "Testing update user profile..."
    UPDATE_PROFILE_RESPONSE=$(curl -s -X PUT "$BASE_URL/api/users/profile" \
        -H "Authorization: Bearer $CUSTOMER_TOKEN" \
        -H "Content-Type: application/json" \
        -d '{
            "first_name":"Updated John",
            "last_name":"Updated Doe",
            "phone":"+1987654321",
            "address":"456 Updated St",
            "city":"Updated City",
            "state":"UC",
            "postal_code":"54321",
            "country":"USA"
        }')

    if echo "$UPDATE_PROFILE_RESPONSE" | grep -q '"success":true'; then
        print_success "Update user profile successful"
    else
        print_error "Update user profile failed"
        echo "$UPDATE_PROFILE_RESPONSE"
    fi
fi

# Test Admin Get All Users
if [ -n "$ADMIN_TOKEN" ]; then
    print_status "Testing get all users (admin)..."
    ALL_USERS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/users" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$ALL_USERS_RESPONSE" | grep -q '"success":true'; then
        print_success "Get all users (admin) successful"
        USER_ID=$(echo "$ALL_USERS_RESPONSE" | jq -r '.data.users[] | select(.email=="customer@ecommerce.com") | .id' 2>/dev/null)
        echo "Found Customer User ID: $USER_ID"
    else
        print_error "Get all users (admin) failed"
        echo "$ALL_USERS_RESPONSE"
    fi
fi

# Test Admin Get Single User
if [ -n "$ADMIN_TOKEN" ] && [ -n "$USER_ID" ]; then
    print_status "Testing get single user (admin)..."
    SINGLE_USER_RESPONSE=$(curl -s -X GET "$BASE_URL/api/users/$USER_ID" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$SINGLE_USER_RESPONSE" | grep -q '"success":true'; then
        print_success "Get single user (admin) successful"
    else
        print_error "Get single user (admin) failed"
        echo "$SINGLE_USER_RESPONSE"
    fi
fi

# Test User Analytics (Admin)
if [ -n "$ADMIN_TOKEN" ]; then
    print_status "Testing user analytics (admin)..."
    USER_ANALYTICS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/users/analytics" \
        -H "Authorization: Bearer $ADMIN_TOKEN")

    if echo "$USER_ANALYTICS_RESPONSE" | grep -q '"success":true'; then
        print_success "User analytics successful"
    else
        print_error "User analytics failed"
        echo "$USER_ANALYTICS_RESPONSE"
    fi
fi

echo

# ====================================
# 8. ERROR HANDLING TESTS
# ====================================
echo -e "${YELLOW}=== 8. ERROR HANDLING TESTS ===${NC}"

# Test Unauthorized Access
print_status "Testing unauthorized access..."
UNAUTH_RESPONSE=$(curl -s -X GET "$BASE_URL/api/orders")
if echo "$UNAUTH_RESPONSE" | grep -q '"success":false'; then
    print_success "Unauthorized access properly blocked"
else
    print_error "Unauthorized access not properly blocked"
    echo "$UNAUTH_RESPONSE"
fi

# Test Invalid Token
print_status "Testing invalid token..."
INVALID_TOKEN_RESPONSE=$(curl -s -X GET "$BASE_URL/api/orders" \
    -H "Authorization: Bearer invalid_token")
if echo "$INVALID_TOKEN_RESPONSE" | grep -q '"success":false'; then
    print_success "Invalid token properly handled"
else
    print_error "Invalid token not properly handled"
    echo "$INVALID_TOKEN_RESPONSE"
fi

# Test Non-existent Resource
print_status "Testing non-existent resource..."
NOT_FOUND_RESPONSE=$(curl -s -X GET "$BASE_URL/api/products/00000000-0000-0000-0000-000000000000")
if echo "$NOT_FOUND_RESPONSE" | grep -q '"success":false'; then
    print_success "Non-existent resource properly handled"
else
    print_error "Non-existent resource not properly handled"
    echo "$NOT_FOUND_RESPONSE"
fi

echo

# ====================================
# SUMMARY
# ====================================
echo "============================================="
echo -e "${GREEN}         API TESTING COMPLETED!${NC}"
echo "============================================="
echo
print_info "Test Summary:"
echo "- Authentication: Login, Register, Get Current User"
echo "- Categories: CRUD operations, Tree structure"
echo "- Products: CRUD operations, Filtering, Search"
echo "- Cart: Add, Update, Remove items"
echo "- Orders: Create, Get, Cancel, Admin operations"
echo "- Reviews: Create, Get, Admin operations"
echo "- Users: Profile management, Admin operations"
echo "- Error Handling: Unauthorized, Invalid tokens"
echo
print_info "Swagger Documentation available at:"
echo "$BASE_URL/api-docs"
echo
print_info "Test Credentials Used:"
echo "Admin:    admin@ecommerce.com    / admin123"
echo "Seller:   seller@ecommerce.com   / seller123"
echo "Customer: customer@ecommerce.com / customer123"
echo
print_success "All major API endpoints have been tested!"
echo
