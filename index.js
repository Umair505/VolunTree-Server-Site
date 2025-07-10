const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion } = require('mongodb');
require("dotenv").config();
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());


// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(process.env.MONGODB_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
 try {
    // Connect the client to the server (should be done once at application startup)
    await client.connect();
    console.log("Connected to MongoDB");
    
    const db = client.db("volunTreeDB");
    const volunteerPostCollection = db.collection("volunteerPost");
    
    // Volunteer Need Post
    app.post("/volunteer-need", async (req, res) => {
        try {
            const volPost = req.body;
            
            // Basic validation
            if (!volPost || Object.keys(volPost).length === 0) {
                return res.status(400).json({ error: "Request body is empty" });
            }
            
            // Required fields validation (customize as needed)
            const requiredFields = ['title', 'description', 'category', 'location'];
            for (const field of requiredFields) {
                if (!volPost[field]) {
                    return res.status(400).json({ error: `${field} is required` });
                }
            }
            
            // Add timestamp
            volPost.createdAt = new Date();
            
            const result = await volunteerPostCollection.insertOne(volPost);
            
            // Successful creation should return 201 status
            res.status(201).json({
                success: true,
                insertedId: result.insertedId,
                message: "Volunteer post created successfully"
            });
            
        } catch (error) {
            console.error("Error creating volunteer post:", error);
            res.status(500).json({ error: "Internal server error" });
        }
    });

    // Get All Volunteer Need Posts sorted by upcoming deadline (ascending order)
app.get("/volunteer-need-post", async (req, res) => {
    try {
        const volunteerNeedPosts = await volunteerPostCollection
            .find()
            .sort({ deadline: 1 }) // 1 for ascending order (earliest first)
            .limit(6)
            .toArray(); // Don't forget the parentheses for toArray()
        
        res.status(200).json({
            success: true,
            count: volunteerNeedPosts.length,
            data: volunteerNeedPosts
        });
    }
    catch (error) {
        console.error("Error fetching volunteer posts:", error);
        res.status(500).json({
            success: false,
            error: "Internal server error"
        });
    }
});

} catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1); // Exit the process if can't connect to DB
} finally {
    // Ensures that the client will close when you finish/error
  }
}
run().catch(console.dir);

app.get("/",(req,res)=>{
    res.send("Welcome To VolunTree");
});
app.listen(port,()=>{
    console.log(`🚀 Server is running on port ${port}`)
})