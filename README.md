Ticket Tracker Lite (API Version)

This is a simple ticket tracking application built using HTML, CSS, and JavaScript, with a mock REST API powered by json-server.
The app allows users to create, view, update, and delete support tickets.

-->Setup Instructions:
1. Install Node.js

Download and install Node.js from:
https://nodejs.org

Verify installation:

node -v
npm -v

2. Install json-server

Open Command Prompt (cmd) and run:

npm install -g json-server

3. Create database file

In the project folder, create a file named db.json:

{
  "tickets": []
}

-->How to Run the Project
1. Start the API server

From the project folder:

json-server --watch db.json --port 3000


The API will be available at:

http://localhost:3000/tickets

2. Run the application

Open index.html directly in the browser
(or use VS Code Live Server).

-->API Used

This project uses json-server as a mock REST API.

API Base URL
http://localhost:3000

Endpoints Used

GET /tickets – fetch all tickets

POST /tickets – create a new ticket

PUT /tickets/:id – update a ticket

PATCH /tickets/:id – update ticket status

DELETE /tickets/:id – delete a ticket