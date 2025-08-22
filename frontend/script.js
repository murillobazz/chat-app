const chat = document.querySelector(".chat");
const chatWindow = document.querySelector(".chat-window");
let chatHistory = [];

// We're only able to do this because we included the earlier script in our index.html file, or else this would throw an error.
// This line is handling so many important steps behind the scenes,such as:

// Attempting to establish connection with the backend.
// Completes the verification as well as provides services for reconnection if the connection fails.
// Provides a socket instance which can be used to send events to the backend.
const socket = io();

socket.on("receive-messages", (data) => {
  const { chatHistory, username } = data || {};
  if (username !== undefined) updateUsername(username);
  render(chatHistory);
});

chat.addEventListener("submit", function (e) {
  e.preventDefault();
  sendMessage(chat.elements.message.value);
  chat.elements.message.value = "";
});

// This function is using the socket object and emitting a new event called ”post-message” which sends the value
// of the text currently typed into the input box to our WebSocket backend server.
// This message is transformed into an object with the message property.
async function sendMessage(message) {
  socket.emit("post-message", {
    message,
  });
}

function render(chatHistory) {
  const html = chatHistory
    .map(function ({ username, message }) {
      return messageTemplate(username, message);
    })
    .join("\n");
  chatWindow.innerHTML = html;
}

function updateUsername(username) {
  document.querySelector("h1").innerHTML = username;
}

function messageTemplate(username, message) {
  return `<div class="flex items-center">
            <div class="w-5 h-5 bg-green-400 text-white rounded-full flex items-center justify-center mr-2">
              <i class="fas fa-user"></i>
            </div>
        <p class="text-gray-100 text-lg">${username}: ${message}</p>
    </div>
    `;
}