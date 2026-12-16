const mongoose = require("mongoose");
require("dotenv").config();

const Order = require("./models/order");

const testOrder = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const order = await Order.create({
            orderNumber: "TL-1002",
            customerName: "Ali Mohamed",
            phone: "01012355678",
            address: "Alexandria, Egypt",
            items: [
                {
                    product: "6b2072bee827c01866a1db01",
                    productName: "Classic White Tee",
                    price: 350,
                    quantity: 2,
                    size: "M",
                    color: "Black"
                }
            ],
            paymentMethod: "Cash on delivery",
            subtotal: 700,
            shipping: 60,
            total: 760
        });

        console.log("Order created successfully!");
        console.log(order);

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.connection.close();
    }
};

testOrder();