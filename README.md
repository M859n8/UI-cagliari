# File description

- extension-from-prefill - *frontend for an extension*
    - manifest.json - *main configurational file*
    - popup.html - *small window shown after click on extension icon*
    - popup.js - *handles logic*
    - style.css - *styles for window*

- backend - *backend server, sends a requens to the groq api and returns parsed lables and values*
    - packaje.json - *main configurational file*
    - server.js - *main server(and endpoint) file*
    - .env.example - *example of an env file, create an .env file and insert your api key*

    

## How to launch 
1. In Chrome go to extension manager 
2. Enable developer mode (top right corner)
3. Click *Load unpacked* in top left corner 
4. Choose extension-form-prefill folder 
Now the extension is in your browser 
5. Go to backend folder in your teminal write : *npm install* and *node server.js*