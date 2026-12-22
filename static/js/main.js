const chatLog = document.getElementById('chat-log');
const chatForm = document.getElementById('chat-form');
const messageInput = document.getElementById('message-input');
const sendButton = document.getElementById('send-button');

function scrollChatToBottom() {
    if (!chatLog) return;

    chatLog.scrollTop = chatLog.scrollHeight;
}

function appendMessage(sender, message) {
    if (!chatLog) return null;

    const messageElement = document.createElement('div');
    messageElement.classList.add('message');
    messageElement.classList.add(sender === 'You' ? 'user-message' : 'ai-message');
    messageElement.innerHTML = `
        <span class="message-sender">${sender}</span>
        <p>${escapeHtml(message)}</p>
    `;
    chatLog.appendChild(messageElement);
    scrollChatToBottom();
    return messageElement;
}

function appendLoadingMessage() {
    if (!chatLog) return null;

    const messageElement = document.createElement('div');
    messageElement.classList.add('message', 'ai-message', 'loading-message');
    messageElement.innerHTML = `
        <span class="message-sender">AI</span>
        <p><span class="loading-dots"><span></span><span></span><span></span></span></p>
    `;
    chatLog.appendChild(messageElement);
    scrollChatToBottom();
    return messageElement;
}

function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value;
    return div.innerHTML;
}

document.addEventListener("DOMContentLoaded", () => {
    const textarea = document.querySelector(".chat-input textarea");

    if (!textarea) return;

    const resize = () => {
        textarea.style.height = "auto";
        textarea.style.height = `${textarea.scrollHeight}px`;
    };

    textarea.addEventListener("input", resize);
    resize();
});

if (chatForm && messageInput && sendButton) {
    chatForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const userMessage = messageInput.value.trim();
        if (!userMessage) return;

        appendMessage('You', userMessage);
        messageInput.value = '';
        messageInput.style.height = '40px';

        const loadingMessage = appendLoadingMessage();
        sendButton.disabled = true;

        try {
            const response = await fetch(chatForm.action, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ message: userMessage })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to get response.');
            }

            if (loadingMessage) {
                loadingMessage.innerHTML = `
                    <span class="message-sender">AI</span>
                    <p>${escapeHtml(data.ai_message)}</p>
                `;
                loadingMessage.classList.remove('loading-message');
            }
        } catch (error) {
            if (loadingMessage) {
                loadingMessage.innerHTML = `
                    <span class="message-sender">AI</span>
                    <p>${escapeHtml(error.message)}</p>
                `;
                loadingMessage.classList.remove('loading-message');
            }
        } finally {
            sendButton.disabled = false;
            messageInput.focus();
            scrollChatToBottom();
        }
    });
}