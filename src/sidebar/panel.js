const messagesContainer = document.getElementById('messages');
const messageInput = document.getElementById('message-input');

function addMessage(text) {
  const messageElement = document.createElement('div');
  messageElement.className = 'message';
  messageElement.textContent = text;
  messagesContainer.appendChild(messageElement);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

messageInput.addEventListener('keypress', function (event) {
  if (event.key === 'Enter') {
    const text = messageInput.value.trim();
    if (text) {
      addMessage(text);
      messageInput.value = '';

      // Try to parse as JSON command
      let command;
      try {
        const parsed = JSON.parse(text);
        if (parsed.type === "capability:command" && parsed.name) {
          command = parsed;
        }
      } catch (e) {
        // Not JSON, treat as simple string command
        command = text;
      }

      // Send command to background script
      browser.runtime.sendMessage({
        from: "sidebar",
        command: command
      });
    }
  }
});

browser.runtime.onMessage.addListener((msg) => {
  if (msg.type !== 'capability:print') return;
  addMessage(msg.text);
});
