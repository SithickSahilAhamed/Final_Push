module.exports=function(list){
if(list.length===0)return 1
const maxId=Math.max(...list.map(item=>item.id||0))
return maxId+1
}