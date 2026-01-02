import { connect } from "mongoose";


export const dbConnection = connect("mongodb+srv://nodeJs:nodeJs112026@cluster0.tzxdykk.mongodb.net/e-commerce")
    .then(() => {
        console.log("Database connected successfully");
    })
    .catch((error) => {
        console.error("Database connection error:", error);
    });
