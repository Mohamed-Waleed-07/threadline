
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const Product = require("./models/product");
const Order = require("./models/order");

const app = express();
const PORT = process.env.PORT || 3000;

// 1. MIDDLEWARE

app.use(cors());
app.use(express.json());


// 2. HOME ROUTE

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Threadline API is running!"
    });
});


// 3. PRODUCTS ROUTES


// GET ALL PRODUCTS
// Example: GET /api/products
// Example: GET /api/products?category=Hoodies

app.get("/api/products", async (req, res, next) => {
    try {
        const filter = {};

        if (req.query.category) {
            filter.category = req.query.category;
        }

        const products = await Product.find(filter);

        res.status(200).json(products);

    } catch (error) {
        next(error);
    }
});


// GET ONE PRODUCT BY CUSTOM ID
// Example: GET /api/products/classic-white-tee

app.get("/api/products/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        const product = await Product.findOne({ id: id });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json(product);

    } catch (error) {
        next(error);
    }
});


// ADD NEW PRODUCT
// Example: POST /api/products

app.post("/api/products", async (req, res, next) => {
    try {
        const product = await Product.create(req.body);

        res.status(201).json({
            message: "Product created successfully",
            product
        });

    } catch (error) {
        next(error);
    }
});


// UPDATE PRODUCT BY CUSTOM ID
// Example: PUT /api/products/classic-white-tee

app.put("/api/products/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        const product = await Product.findOneAndUpdate(
            { id: id },
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        next(error);
    }
});


// DELETE PRODUCT BY CUSTOM ID
// Example: DELETE /api/products/classic-white-tee

app.delete("/api/products/:id", async (req, res, next) => {
    try {
        const { id } = req.params;

        const product = await Product.findOneAndDelete({ id: id });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully"
        });

    } catch (error) {
        next(error);
    }
});

// 4. ORDERS ROUTES


// GET ALL ORDERS

app.get("/api/orders", async (req, res, next) => {
    try {
        const orders = await Order.find()
            .populate("items.product");

        res.status(200).json(orders);

    } catch (error) {
        next(error);
    }
});


// POST new order
app.post("/api/orders", async (req, res, next) => {
    try {
        const {
            customerName,
            phone,
            address,
            paymentMethod,
            items,
            promoCode
        } = req.body;

        // Validate customer information
        if (!customerName || !phone || !address) {
            return res.status(400).json({
                message: "Customer name, phone, and address are required"
            });
        }

        // Validate cart
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "Order must contain at least one item"
            });
        }

        // Validate payment method
        const allowedPayments = [
            "Cash on delivery",
            "Credit / debit card"
        ];

        if (!allowedPayments.includes(paymentMethod)) {
            return res.status(400).json({
                message: "Invalid payment method"
            });
        }

        // Find products and prepare order items
        const orderItems = [];

        for (const item of items) {
            const product = await Product.findOne({
                id: item.id
            });

            if (!product) {
                return res.status(404).json({
                    message: `Product not found: ${item.id}`
                });
            }

            const quantity = Number(item.qty);

            if (!Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({
                    message: "Invalid product quantity"
                });
            }

            if (quantity > product.stock) {
                return res.status(400).json({
                    message: `Not enough stock for ${product.name}`
                });
            }

            orderItems.push({
                product: product._id,
                productName: product.name,
                price: product.price,
                quantity,
                size: item.size,
                color: item.color
            });
        }

        // Calculate subtotal using database prices
        const subtotal = orderItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        // Apply promo code
        const promoRates = {
            THREAD10: 0.10,
            WELCOME10: 0.10,
            SAVE15: 0.15
        };

        const normalizedPromo = (promoCode || "").trim().toUpperCase();
        const discountRate = promoRates[normalizedPromo] || 0;
        const discountedSubtotal = Math.round(
            subtotal * (1 - discountRate)
        );

        // Calculate shipping and total
        const shipping = discountedSubtotal >= 1500 ? 0 : 60;
        const total = discountedSubtotal + shipping;

        // Create order
        const order = await Order.create({
            orderNumber: `TL-${Date.now()}`,
            customerName,
            phone,
            address,
            items: orderItems,
            paymentMethod,
            subtotal: discountedSubtotal,
            shipping,
            total,
            promoCode: discountRate ? normalizedPromo : ""
        });

        const savedOrder = await Order.findById(order._id)
            .populate("items.product");

        res.status(201).json({
            message: "Order created successfully",
            order: savedOrder
        });

    } catch (error) {
        next(error);
    }
});


// 5. NOT FOUND ROUTE

app.use((req, res, next) => {
    const error = new Error(
        `Route not found: ${req.method} ${req.originalUrl}`
    );

    error.status = 404;
    next(error);
});

// 6. GLOBAL ERROR HANDLING

app.use((error, req, res, next) => {
    console.error(error);

    // Mongoose validation errors
    if (error.name === "ValidationError") {
        return res.status(400).json({
            message: "Validation Error",
            errors: Object.values(error.errors).map(
                err => err.message
            )
        });
    }

    // Invalid data format
    if (error.name === "CastError") {
        return res.status(400).json({
            message: "Invalid ID or data format"
        });
    }

    // Duplicate values
    if (error.code === 11000) {
        return res.status(400).json({
            message: "This value already exists"
        });
    }

    // Invalid JSON
    if (
        error instanceof SyntaxError &&
        error.status === 400 &&
        "body" in error
    ) {
        return res.status(400).json({
            message: "Invalid JSON format"
        });
    }

    const statusCode = error.status || 500;

    res.status(statusCode).json({
        message: statusCode === 500
            ? "Internal Server Error"
            : error.message
    });
});


// 7. START SERVER

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(
                `Server running on http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.error(
            "Failed to start server:",
            error.message
        );

        process.exit(1);
    }
};

startServer();
