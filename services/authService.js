const {readData,writeData}=require("../utils/fileStorage")
const generateId=require("../utils/idGenerator")
const crypto=require("crypto")

const FILE="data/users.json"

function hashPassword(password){
return crypto.createHash("sha256").update(password).digest("hex")
}

exports.register=function(data){
const users=readData(FILE)
const existing=users.find(u=>u.username===data.username)
if(existing){
return {error:"Username already exists"}
}
const user={
id:generateId(users),
username:data.username,
password:hashPassword(data.password)
}
users.push(user)
writeData(FILE,users)
return {id:user.id,username:user.username}
}

exports.login=function(data){
const users=readData(FILE)
const user=users.find(u=>u.username===data.username)
if(user && user.password===hashPassword(data.password)){
return {id:user.id,username:user.username}
}
return {error:"Invalid username or password"}
}