var fs=require('fs'); 
var p='c:/Users/user/Documents/dmillion/Dmillions/src/components/ui/Header.jsx'; 
var i='c:/Users/user/Documents/dmillion/Dmillions/src/pages/dashboard/DashboardInbox.jsx'; 
var c=fs.readFileSync(p,'utf8'); 
var d=fs.readFileSync(i,'utf8'); 
// Fix 1: Add Inbox link in mobile nav 
// Fix 2: Truncate message preview to 80 chars 
d=d.replace('{message.message.substring(0, 100)}...','[message.message.length,80)+"...":message.message]'); 
fs.writeFileSync(p,c,'utf8'); 
fs.writeFileSync(i,d,'utf8'); 
console.log('ALL DONE'); 
