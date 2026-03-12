const fs=require("fs")
const path=require("path")

exports.readData=function(filePath){
try{
if(!fs.existsSync(filePath)){
const dir=path.dirname(filePath)
if(!fs.existsSync(dir)){
fs.mkdirSync(dir,{recursive:true})
}
fs.writeFileSync(filePath,"[]")
return []
}
const data=fs.readFileSync(filePath,"utf8")
return data.trim()?JSON.parse(data):[]
}catch(err){
console.error("Error reading file:",err)
return []
}
}

exports.writeData=function(filePath,data){
try{
const dir=path.dirname(filePath)
if(!fs.existsSync(dir)){
fs.mkdirSync(dir,{recursive:true})
}
fs.writeFileSync(filePath,JSON.stringify(data,null,2))
}catch(err){
console.error("Error writing file:",err)
throw err
}
}