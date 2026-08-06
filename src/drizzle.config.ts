
import {defineConfig} from "drizzle-kit";

export default defineConfig({
    dialect: "postgresql",
     schema: "./db/schema.ts",
    out: "./drizzle",
    dbCredentials:{
        host:"localhost",
        port: 5432,
        user:"postgresql",
        password:"test123",
        database:"mydb",
        ssl:false,
    },
   
})