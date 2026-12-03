const fs = require('fs');  
const content = fs.readFileSync('src/pages/DashboardLayout.jsx', 'utf8');  
const updated = content.replace('  // Redirect handled in useEffect below', '  useEffect(() => { if (!user) navigate(\"/login\"); }, [user, navigate]); // Redirect handled in useEffect below');  
fs.writeFileSync('src/pages/DashboardLayout.jsx', updated, 'utf8');  
