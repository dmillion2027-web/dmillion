import sys  
f = open(r'c:\Users\user\Documents\dmillion\Dmillions\src\pages\dashboard\DashboardWallet.jsx', encoding='utf-8')  
content = f.read()  
f.close()  
content = content.replace("      processStripePayment();\n      window.history.replaceState({}, '', '/dashboard/wallet');", "      const amount = parseFloat(params.get('amount'));\n      const userId = params.get('user_id');\n      window.history.replaceState({}, '', '/dashboard/wallet');\n      processStripePayment(amount, userId);")  
