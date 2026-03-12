const {readData,writeData}=require("../utils/fileStorage")
const generateId=require("../utils/idGenerator")
const cryptoService=require("./cryptoService")

const FILE="data/notes.json"

exports.getNotes=function(userId){
const notes=readData(FILE)
return notes.filter(n=>n.userId===userId).map(note=>{
try{
return {
id:note.id,
title:note.title,
content:cryptoService.decrypt(note.content),
userId:note.userId
}
}catch(err){
return note
}
})
}

exports.create=function(data,userId){
const notes=readData(FILE)
const encryptedContent=cryptoService.encrypt(data.content)
const note={
id:generateId(notes),
title:data.title,
content:encryptedContent,
userId:userId
}
notes.push(note)
writeData(FILE,notes)
return {
id:note.id,
title:note.title,
content:data.content,
userId:userId
}
}

exports.delete=function(id,userId){
const notes=readData(FILE)
const noteToDelete=notes.find(n=>n.id===id && n.userId===userId)
if(!noteToDelete){
return false
}
const list=notes.filter(n=>!(n.id===id && n.userId===userId))
writeData(FILE,list)
return true
}