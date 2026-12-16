const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        required: true,
        unique: true
    },

    customerName: {
        type: String,
        required: true,
        trim: true
    },

    phone: {
        type: String,
        required: true
    },

    address: {
        type: String,
        required: true
    },

    items: [
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product",
                required: true
            },
            productName: {
                type: String,
                required: true
            },
            price: {
                type: Number,
                required: true,
                min: 0
            },
            quantity: {
                type: Number,
                required: true,
                min: 1
            },
            size: String,
            color: String
        }
    ],

    paymentMethod: {
        type: String,
        enum: ["Cash on delivery", "Credit / debit card"],
        required: true
    },

    subtotal: {
        type: Number,
        required: true,
        min: 0
    },

    shipping: {
        type: Number,
        default: 60,
        min: 0
    },

    total: {
        type: Number,
        required: true,
        min: 0
    },

    promoCode: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
        default: "Pending"
    }

}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
