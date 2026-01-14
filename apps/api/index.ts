import "dotenv/config"
import express from "express"
import cors from "cors"

import {router} from "./routes/index"

const app = express();

app.use(cors({
    origin: '*',
    credentials: true
}));
app.use(express.json());
app.use("/api/v1", router)


app.listen(3000, () => {
    console.log("API is running on port 3000")
})