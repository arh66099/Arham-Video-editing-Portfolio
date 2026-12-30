HOW TO PUT YOUR WEBSITE ONLINE
1. Unzip this file on your computer. You will get a folder called "arham-portfolio".
2. Log in to your hosting (cPanel or similar) and open "File Manager", then open the folder called public_html.
3. Upload EVERYTHING that is inside the arham-portfolio folder (not the folder itself) into public_html. Keep the folders (css, js, assets, data) exactly as they are.
4. Visit yourdomain.com to see the website, and yourdomain.com/admin.html to log in to the Admin Panel.
5. First login: use the username and password from the chat, then open "Password & backup" and change them straight away.
Your hosting must support PHP (almost all do). Without PHP the Admin Panel only saves inside your own browser.

CONNECT THE CONTACT FORM (so messages reach arh682902@gmail.com)
Option A - Formspree (free): go to formspree.io, sign up with arh682902@gmail.com, click "New form", and copy the link it gives you (it looks like https://formspree.io/f/abcdwxyz). Check your inbox and confirm the email Formspree sends.
Option B - Web3Forms (free): go to web3forms.com, type arh682902@gmail.com, and copy the access key they email to you.
Then EITHER log in to admin.html > "Contact & social links" > "Contact form delivery", paste the link or key, and press Save changes,
OR open js/contact.js in Notepad, paste it between the quotes in  var DEFAULT_ENDPOINT='';  and save before uploading.
Send yourself a test message from the Contact page. Copies of messages also appear in admin.html > "Messages (backup log)" on PHP hosting.

NO KEY NEEDED ON PHP HOSTING
If you do not set a Formspree link or Web3Forms key, the form emails arh682902@gmail.com through your hosting automatically (the website must be uploaded online; it cannot send when you open the files on your own computer). Check the Spam folder for the first message. If you want better delivery, use Formspree or Web3Forms as explained above.

CONTACT FORM WITH NO SETUP (works on GitHub Pages and any hosting)
If you have no Formspree/Web3Forms key and no PHP, the form sends through FormSubmit automatically.
The FIRST time anyone submits it, FormSubmit emails an activation link to arh682902@gmail.com. Open that email and click "Activate form", then send a test message again. After that every message arrives in your Gmail (check Spam too).

SEO: after uploading, follow SEO-CHECKLIST.txt (set your website address in Admin Panel > SEO & search, then submit sitemap.xml in Google Search Console).
