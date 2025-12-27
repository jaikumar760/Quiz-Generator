const mongoose = require("mongoose");

const connectDB = async () => {
    try{
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Mongo Connected");
    }catch(error){
        console.log("Not able to connect", error);
        process.exit(1); // exiting cus no use of server without DB
    }
}

module.exports = connectDB;