const service=require("../services/authService")

exports.register=(req,res)=>{
try{
if(!req.body.username||!req.body.password){
return res.status(400).json({error:"Username and password required"})
}
const user=service.register(req.body)
if(user.error){
return res.status(400).json(user)
}
res.json(user)
}catch(err){
res.status(500).json({error:"Server error"})
}
}

exports.login=(req,res)=>{
try{
if(!req.body.username||!req.body.password){
return res.status(400).json({error:"Username and password required"})
}
const user=service.login(req.body)
if(user.error){
return res.status(401).json(user)
}
req.session.userId=user.id
req.session.username=user.username
res.json(user)
}catch(err){
res.status(500).json({error:"Server error"})
}
}

exports.logout=(req,res)=>{
req.session.destroy()
res.json({message:"Logged out"})
}

exports.checkAuth=(req,res)=>{
if(req.session.userId){
res.json({id:req.session.userId,username:req.session.username})
}else{
res.status(401).json({error:"Not authenticated"})
}
}