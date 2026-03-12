const express=require("express")
const path=require("path")
const session=require("express-session")
const app=express()

const authRoutes=require(path.join(__dirname,"../routes/auth"))
const noteRoutes=require(path.join(__dirname,"../routes/notes"))

app.use(express.json())
app.use(session({
secret:"secure-notes-secret-key",
resave:false,
saveUninitialized:false,
cookie:{maxAge:24*60*60*1000}
}))
app.use(express.static(path.join(__dirname,"../frontend")))

app.use("/auth",authRoutes)
app.use("/notes",noteRoutes)

const PORT=process.env.PORT||3000
app.listen(PORT,()=>{
console.log(`Server running on port ${PORT}`)
})