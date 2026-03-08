const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

// Replace with your Rasa bot's webhook URL
// Usually it's http://localhost:5005/webhooks/rest/webhook
const RASA_API_URL = 'http://localhost:5005/webhooks/rest/webhook';

function addMessage(message, sender) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', `${sender}-message`);

    const contentElement = document.createElement('div');
    contentElement.classList.add('message-content');
    contentElement.textContent = message;

    messageElement.appendChild(contentElement);
    chatMessages.appendChild(messageElement);

    // Scroll to the bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendMessageToRasa(message) {
    try {
        const response = await fetch(RASA_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                sender: 'user', // You can generate a unique session ID here
                message: message
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data && data.length > 0) {
            data.forEach(reply => {
                if (reply.text) {
                    addMessage(reply.text, 'bot');
                }
                // Handle buttons or images if your bot sends them
                if (reply.image) {
                    // Example of handling image (simplified)
                    // You'd need a specific message structure to support images beautifully
                    addMessage("Sent an image! 🖼️", 'bot');
                }
            });
        } else {
            // Fallback if no text in response
            addMessage("Oops! I don't know what to say. 🎀", 'bot');
        }

    } catch (error) {
        console.error('Error connecting to Rasa:', error);
        addMessage("Sorry, I can't connect to my brain right now! 🥺", 'bot');
    }
}

function handleSend() {
    const message = userInput.value.trim();
    if (message !== '') {
        // Add user message to UI
        addMessage(message, 'user');
        userInput.value = '';

        // Show typing indicator (optional - omitted for simplicity, but you can add it)

        // Send to bot
        sendMessageToRasa(message);
    }
}

sendBtn.addEventListener('click', handleSend);

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        handleSend();
    }
});
