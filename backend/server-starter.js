import { uniqueNamesGenerator, colors, names } from "unique-names-generator";
import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express(); // express is the application which allows the designed routes to actually be accessed and return static files and/or functions
const server = http.createServer(app); // used to =serve= the express app on the designed port
const io = new Server(server);
const port = 3000;

const chatHistory = [];


// receive the connection requests from the user-facing frontend that is trying to connect to our WebSocket server backend.
// So, first of all, we called the io object's .on() method that requires 2 arguments:
// The first one is the type of event that is occurring (i.e., ”connection”).
// The second one is the callback() function that will be automatically executed when the “connection” event occurs.
// In our case, this function is simply printing out when a user successfully connects to our backend.
io.on("connection", function callback(socket) {
  const username = getUniqueUsername();
  console.log(`${username} connected`);

  // Every connection to our WebSocket server now emits an event which sends back the entire chatHistory,
  // along with the randomly generated username, back to the connected user. We use the socket object
  // to emit the chat history only to the user who just connected.  
  socket.emit("receive-messages", {
    chatHistory: getAllMessages(),
    username,
  });

  // We've now added a ”post-message” event listener that is being sent from the frontend.
  // This event listener also takes a receiveMessage() callback function that receives the data being sent
  // from the frontend in the form of an object with the message property.
  socket.on("post-message", function receiveMessages(data) {
    const { message } = data || { message: "" };
    console.log(message);
    chatHistory.push({
      username,
      message,
    });
  });

  // Notice how we switched from using the socket object to io object. This is because when a user sends a message,
  // the user isn't the only one who should receive the message, right? Everyone in the chat should receive it.
  io.emit("receive-messages", {
    chatHistory: getAllMessages(),
  });
  // We also changed the method from .on() to .emit() because this time, the WebSocket server backend wants to create and send a new event to all the connected web browsers in the chat.
  // Similar to the .on() method, the .emit() method also takes in 2 arguments:
  // The name of the event being emitted.
  // The data associated with the event.
  // In this case, the data is the entire chat history that includes all the messages that have been sent by the users as well the usernames.

  // Notice how we added the event listener to the individual socket object and not the io object.
  // That is because we only want to know information about which particular socket session (or user) is
  // being disconnected and not all of them.
  socket.on("disconnect", function () {
    console.log(`${username} disconnected`);
  });
});

// HTTP server setup to serve the page assets
app.use(express.static(process.cwd() + "/frontend"));

// HTTP server setup to serve the page at /
app.get("/", (req, res) => {
  return res.sendFile(process.cwd() + "/frontend/index.html");
});

// start the HTTP server to serve the page
server.listen(3000, "0.0.0.0", () => {
  console.log("listening on http://localhost:3000");
});

// helper functions below ---------------------

// get all messages in the order they were sent
function getAllMessages() {
  return Array.from(chatHistory).reverse();
}

// generate a unique username for each user
function getUniqueUsername() {
  return uniqueNamesGenerator({
    dictionaries: [names, colors],
    length: 2,
    style: "capital",
    separator: " ",
  });
}