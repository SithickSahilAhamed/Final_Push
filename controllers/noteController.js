const service=require("../services/noteService")

exports.getNotes=(req,res)=>{
try{
if(!req.session.userId){
return res.status(401).json({error:"Not authenticated"})
}
const notes=service.getNotes(req.session.userId)
res.json(notes)
}catch(err){
res.status(500).json({error:"Server error"})
}
}

exports.createNote=(req,res)=>{
try{
if(!req.session.userId){
return res.status(401).json({error:"Not authenticated"})
}
if(!req.body.title||!req.body.content){
return res.status(400).json({error:"Title and content required"})
}
const note=service.create(req.body,req.session.userId)
res.json(note)
}catch(err){
res.status(500).json({error:"Server error"})
}
}

exports.deleteNote=(req,res)=>{
try{
if(!req.session.userId){
return res.status(401).json({error:"Not authenticated"})
}
const id=parseInt(req.params.id)
if(isNaN(id)){
return res.status(400).json({error:"Invalid ID"})
}
const deleted=service.delete(id,req.session.userId)
if(!deleted){
return res.status(404).json({error:"Note not found or unauthorized"})
}
res.json({message:"deleted"})
}catch(err){
res.status(500).json({error:"Server error"})
}
}