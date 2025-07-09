const express = require("express");
const cors = require("cors");
require("dotenv").config();
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());


run().catch(console.dir);
app.get("/",(req,res)=>{
    res.send("Welcome To VolunTree");
});
app.listen(port,()=>{
    console.log(`🚀 Server is running on port ${port}`)
})