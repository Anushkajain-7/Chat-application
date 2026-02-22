/**
 * DSA Chat App — Application UI Logic
 * Wires up ChatEngine to the DOM and handles live visualizer rendering.
 */

/* ── Bootstrap ─────────────────────────────────────────────── */
let engine;
let activeConv = 'DSA Group Chat';
const BOT_NAMES = ['Alice', 'Bob', 'Charlie'];
const BOT_COLORS = { Alice: '#a78bfa', Bob: '#34d399', Charlie: '#f59e0b' };

const BOT_REPLIES = [
    "Interesting! That message was just pushed onto the Array 📊",
    "Did you see the Stack update? Your navigation state was saved! 🔖",
    "The LinkedList just linked a new node to your message! 🔗",
    "HashMap stored your message metadata in O(1) average time ⚡",
    "HashSet has you tracked as an online user 👤",
    "Bro the time complexity here is beautiful 😂",
    "This UI uses separate chaining for collision handling btw 🧠",
    "Fun fact: HashMap load factor should ideally stay below 0.75 📐",
    "Linked lists are underrated in modern systems tbh 🔥",
    "The Stack is perfect for undo/redo operations! 💡",
    "DSA isn't just theory — it's powering this whole chat 🚀",
    "Try the 'User Joins' button to see HashSet in action! 🎯",
    "Click 'Undo' to pop the Stack and see the history shrink!",
    "Every send = Array push + LinkedList append + Stack push. Cool right? 💯",
];

const CONVERSATIONS = [
    { name: 'DSA Group Chat', avatarText: '⚡', color: '#6366f1', preview: 'All DSA structures live here', time: 'now', unread: 0, active: true },
    { name: 'Alice', avatarText: 'A', color: '#a78bfa', preview: 'LinkedList traversal was fun!', time: '2m', unread: 2 },
    { name: 'Bob', avatarText: 'B', color: '#34d399', preview: 'Stack overflow? No, Stack pop!', time: '5m', unread: 0 },
    { name: 'Charlie', avatarText: 'C', color: '#f59e0b', preview: 'HashMap O(1) lookup ❤️', time: '12m', unread: 1 },
    { name: 'CS Study Group', avatarText: '📚', color: '#22d3ee', preview: 'Exam prep for second year DS', time: '1h', unread: 4 },
];

function init() {
    engine = new ChatEngine();
    renderSidebar();
    renderMessages();
    renderVisualizer();
    setupListeners();
    // Simulate first bot reply after 1.5s
    setTimeout(() => botReply(), 1500);
}

/* ── Sidebar ───────────────────────────────────────────────── */
function renderSidebar() {
    const list = document.getElementById('conv-list');
    list.innerHTML = CONVERSATIONS.map((c, i) => `
    <div class="conv-item ${c.active ? 'active' : ''}" data-idx="${i}" onclick="selectConv(${i})">
      <div class="avatar" style="background: ${c.color}20; color: ${c.color}">
        ${c.avatarText}
        <span class="online-dot"></span>
      </div>
      <div class="conv-info">
        <div class="conv-name">${c.name}</div>
        <div class="conv-preview">${c.preview}</div>
      </div>
      <div class="conv-meta">
        <div class="conv-time">${c.time}</div>
        ${c.unread ? `<div class="unread-badge">${c.unread}</div>` : ''}
      </div>
    </div>
  `).join('');
}

function selectConv(idx) {
    CONVERSATIONS.forEach((c, i) => c.active = i === idx);
    activeConv = CONVERSATIONS[idx].name;
    document.getElementById('chat-contact-name').textContent = activeConv;
    renderSidebar();
    showToast(`Switched to: ${activeConv}`, 'accent');
}

/* ── Messages ─────────────────────────────────────────────── */
function renderMessages() {
    const container = document.getElementById('messages-container');
    const messages = engine.getMessages();
    container.innerHTML = '';
    for (const msg of messages) {
        container.appendChild(buildMsgElement(msg));
    }
    scrollToBottom();
}

function appendMessage(msg) {
    const container = document.getElementById('messages-container');
    container.appendChild(buildMsgElement(msg));
    scrollToBottom();
}

function buildMsgElement(msg) {
    const div = document.createElement('div');
    div.className = 'msg-group';
    div.id = `msg-group-${msg.id}`;

    const isSystem = msg.type === 'system';
    const isSent = msg.type === 'sent';

    if (isSystem) {
        div.innerHTML = `
      <div class="msg-row system">
        <div class="msg-bubble">${msg.content}</div>
      </div>`;
        return div;
    }

    const ts = new Date(msg.timestamp);
    const timeStr = ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const reactionsHTML = Object.entries(msg.reactions || {}).map(([emoji, count]) =>
        `<span class="reaction-chip" onclick="addReaction('${msg.id}','${emoji}')">${emoji} ${count}</span>`
    ).join('');

    div.innerHTML = `
    <div class="msg-row ${isSent ? 'sent' : 'received'}">
      <div class="msg-avatar" style="background:${msg.color}20;color:${msg.color}">${msg.avatar}</div>
      <div style="display:flex;flex-direction:column;align-items:${isSent ? 'flex-end' : 'flex-start'}">
        <div class="msg-bubble" id="${msg.id}" data-msg-id="${msg.id}">
          ${msg.content}
          <div class="reaction-picker" id="picker-${msg.id}">
            <span onclick="addReaction('${msg.id}','👍')">👍</span>
            <span onclick="addReaction('${msg.id}','❤️')">❤️</span>
            <span onclick="addReaction('${msg.id}','😂')">😂</span>
            <span onclick="addReaction('${msg.id}','🔥')">🔥</span>
            <span onclick="addReaction('${msg.id}','⚡')">⚡</span>
            <span onclick="addReaction('${msg.id}','💯')">💯</span>
          </div>
        </div>
        ${reactionsHTML ? `<div class="msg-reactions">${reactionsHTML}</div>` : ''}
        <div class="msg-meta">
          ${!isSent ? `<span class="msg-sender-name" style="color:${msg.color}">${msg.sender}</span>` : ''}
          <span class="msg-time">${timeStr}</span>
          ${isSent ? '<span class="msg-time">✓✓</span>' : ''}
        </div>
      </div>
    </div>`;

    return div;
}

function scrollToBottom() {
    const container = document.getElementById('messages-container');
    container.scrollTop = container.scrollHeight;
}

/* ── Input handling ──────────────────────────────────────────── */
function setupListeners() {
    const input = document.getElementById('msg-input');

    input.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    input.addEventListener('input', () => {
        input.style.height = 'auto';
        input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });

    document.getElementById('btn-send').addEventListener('click', sendMessage);
}

function sendMessage() {
    const input = document.getElementById('msg-input');
    const content = input.value.trim();
    if (!content) return;

    const msg = engine.sendMessage(content, 'You');
    input.value = '';
    input.style.height = '42px';
    appendMessage(msg);
    renderVisualizer(true);
    showToast('Message sent → Array push + LinkedList append + Stack push', 'accent');

    // Trigger typing indicator and bot reply
    setTimeout(() => showTyping(), 600);
    const delay = 1200 + Math.random() * 1500;
    setTimeout(() => {
        hideTyping();
        botReply();
    }, delay + 600);
}

function botReply() {
    const bot = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
    const reply = BOT_REPLIES[Math.floor(Math.random() * BOT_REPLIES.length)];
    const msg = engine.sendMessage(reply, bot);
    msg.type = 'received';
    msg.color = BOT_COLORS[bot];
    msg.avatar = bot[0];
    appendMessage(msg);
    renderVisualizer(true);
    updateSidebarPreview(bot, reply);
}

function showTyping() {
    document.getElementById('typing-indicator').classList.add('visible');
    const bot = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
    document.getElementById('typing-label').textContent = `${bot} is typing…`;
    scrollToBottom();
}

function hideTyping() {
    document.getElementById('typing-indicator').classList.remove('visible');
}

function updateSidebarPreview(sender, text) {
    const item = CONVERSATIONS.find(c => c.name === sender);
    if (item) { item.preview = `${text.substring(0, 24)}…`; item.time = 'now'; }
}

/* ── Reactions ────────────────────────────────────────────── */
function addReaction(msgId, emoji) {
    const msg = engine.reactToMessage(msgId, emoji);
    if (!msg) return;

    // Re-render this message's reactions
    const group = document.getElementById(`msg-group-${msgId}`);
    if (!group) return;
    let reactRow = group.querySelector('.msg-reactions');
    const reactionsHTML = Object.entries(msg.reactions).map(([e, c]) =>
        `<span class="reaction-chip" onclick="addReaction('${msgId}','${e}')">${e} ${c}</span>`
    ).join('');

    if (reactRow) {
        reactRow.innerHTML = reactionsHTML;
    } else {
        const innerDiv = group.querySelector('.msg-row > div');
        if (!innerDiv) return;
        const rd = document.createElement('div');
        rd.className = 'msg-reactions';
        rd.innerHTML = reactionsHTML;
        innerDiv.insertBefore(rd, innerDiv.querySelector('.msg-meta'));
    }

    renderVisualizer(true);
    showToast(`${emoji} reaction stored in HashMap`, 'accent');
}

/* ── Action buttons ─────────────────────────────────────────── */
function doUndo() {
    const popped = engine.undoLastAction();
    if (popped) {
        showToast(`Stack pop → "${popped.label}"`, 'red');
        renderVisualizer(true);
    } else {
        showToast('Stack is empty!', 'red');
    }
}

function doUserJoin() {
    const names = ['Dave', 'Eva', 'Priya', 'Rahul', 'Sneha', 'Arjun', 'Riya', 'Kunal'];
    const username = names[Math.floor(Math.random() * names.length)];
    const added = engine.userJoin(username);
    renderMessages();
    renderVisualizer(true);
    showToast(`HashSet.add("${username}") → ${added ? 'inserted' : 'duplicate ignored'}`, added ? 'green' : 'red');
}

function doUserLeave() {
    const users = engine.onlineUsers.toArray().filter(u => u !== 'You');
    if (users.length === 0) { showToast('No users to remove!', 'red'); return; }
    const username = users[Math.floor(Math.random() * users.length)];
    engine.userLeave(username);
    renderMessages();
    renderVisualizer(true);
    showToast(`HashSet.delete("${username}") → removed`, 'red');
}

function doDeleteLast() {
    const msgs = engine.getMessages();
    const toDelete = [...msgs].reverse().find(m => m.type !== 'system' && m.sender !== 'System');
    if (!toDelete) { showToast('Nothing to delete!', 'red'); return; }
    engine.deleteMessage(toDelete.id);
    const el = document.getElementById(`msg-group-${toDelete.id}`);
    if (el) el.remove();
    renderVisualizer(true);
    showToast(`Deleted message from Array O(n) + LinkedList O(n)`, 'red');
}

function doSimulateConv() {
    const pairs = [
        ['Alice', 'HashMap lookup: O(1) average 🚀'],
        ['Bob', 'Stack is LIFO — last in, first out 📚'],
        ['Charlie', 'Linked list traversal is O(n) though...'],
        ['Alice', 'That\'s why we cache with HashMap! 💡'],
        ['Bob', 'Array random access O(1) is the goat honestly 🐐'],
    ];
    pairs.forEach(([sender, text], i) => {
        setTimeout(() => {
            const msg = engine.sendMessage(text, sender);
            msg.type = 'received';
            msg.color = BOT_COLORS[sender] || '#6366f1';
            msg.avatar = sender[0];
            appendMessage(msg);
            renderVisualizer(true);
        }, i * 700);
    });
    showToast('Simulating conversation…', 'accent');
}

/* ── DSA Visualizer ─────────────────────────────────────────── */
function renderVisualizer(flash = false) {
    const stats = engine.getStats();

    renderArrayViz(stats.array, flash);
    renderStackViz(stats.stack, flash);
    renderLinkedListViz(stats.linkedList, flash);
    renderHashMapViz(stats.hashMap, flash);
    renderHashSetViz(stats.hashSet, flash);
}

function flashCard(id) {
    const card = document.getElementById(id);
    if (!card) return;
    card.classList.remove('updated');
    void card.offsetWidth; // reflow
    card.classList.add('updated');
}

function renderArrayViz(data, flash) {
    if (flash) flashCard('card-array');
    document.getElementById('array-size').textContent = `n = ${data.size}`;
    const op = data.lastOp;
    const opEl = document.getElementById('array-op');
    if (op) {
        opEl.className = `op-log ${op.color}`;
        opEl.textContent = `${op.op.toUpperCase()} — ${op.detail}`;
        opEl.style.display = 'block';
    }
    document.getElementById('array-cells').innerHTML =
        data.items.length === 0
            ? '<span style="font-size:10px;color:var(--text-muted);font-family:JetBrains Mono,monospace">(empty)</span>'
            : data.items.map((item, i) =>
                `<div class="array-cell ${i === data.items.length - 1 ? 'highlight' : ''}" title="${item.label}">[${i}]</div>`
            ).join('');
}

function renderStackViz(data, flash) {
    if (flash) flashCard('card-stack');
    document.getElementById('stack-size').textContent = `n = ${data.size}`;
    const op = data.lastOp;
    const opEl = document.getElementById('stack-op');
    if (op) {
        opEl.className = `op-log ${op.color}`;
        opEl.textContent = `${op.op.toUpperCase()} — ${op.detail}`;
        opEl.style.display = 'block';
    }
    document.getElementById('stack-frames').innerHTML =
        data.items.length === 0
            ? '<span style="font-size:10px;color:var(--text-muted);font-family:JetBrains Mono,monospace">(empty)</span>'
            : data.items.map((item, i) => `
          <div class="stack-frame ${i === 0 ? 'top' : ''}">
            <span>${item.label}</span>
            ${i === 0 ? '<span class="stack-top-label">TOP</span>' : ''}
          </div>`
            ).join('');
}

function renderLinkedListViz(data, flash) {
    if (flash) flashCard('card-ll');
    document.getElementById('ll-size').textContent = `n = ${data.size}`;
    const op = data.lastOp;
    const opEl = document.getElementById('ll-op');
    if (op) {
        opEl.className = `op-log ${op.color}`;
        opEl.textContent = `${op.op.toUpperCase()} — ${op.detail}`;
        opEl.style.display = 'block';
    }
    const container = document.getElementById('ll-nodes');
    if (data.nodes.length === 0) {
        container.innerHTML = '<span style="font-size:10px;color:var(--text-muted);font-family:JetBrains Mono,monospace">(empty)</span>';
        return;
    }
    container.innerHTML = data.nodes.map((node, i) => `
    <div class="ll-node">
      <div class="ll-node-box ${i === 0 ? 'head' : ''} ${i === data.nodes.length - 1 ? 'tail' : ''}"
           style="border-color: ${node.color}50"
           title="${node.label}">
        ${i === 0 ? 'HEAD' : i === data.nodes.length - 1 ? 'TAIL' : `N${i}`}
      </div>
      ${node.hasNext ? '<span class="ll-arrow">→</span>' : '<span class="ll-null">null</span>'}
    </div>`
    ).join('');
}

function renderHashMapViz(data, flash) {
    if (flash) flashCard('card-hm');
    document.getElementById('hm-size').textContent = `n = ${data.size}`;
    const op = data.lastOp;
    const opEl = document.getElementById('hm-op');
    if (op) {
        opEl.className = `op-log ${op.color}`;
        opEl.textContent = `${op.op.toUpperCase()} — ${op.detail}`;
        opEl.style.display = 'block';
    }
    document.getElementById('hm-buckets').innerHTML =
        data.buckets.length === 0
            ? '<span style="font-size:10px;color:var(--text-muted);font-family:JetBrains Mono,monospace">(empty)</span>'
            : data.buckets.map(b => `
          <div class="hm-bucket">
            <span class="hm-bucket-idx">${b.index}</span>
            ${b.chain.map((pair, ci) => `
              ${ci > 0 ? '<span class="hm-chain-arrow">→</span>' : ''}
              <span class="hm-bucket-item" title="${pair[0]}: ${JSON.stringify(pair[1])}">${pair[0].substring(0, 12)}</span>
            `).join('')}
          </div>`
            ).join('');
    document.getElementById('hm-lf').innerHTML =
        `Load factor: <span>${data.loadFactor}</span> &nbsp; Capacity: <span>${data.capacity}</span>`;
}

function renderHashSetViz(data, flash) {
    if (flash) flashCard('card-hs');
    document.getElementById('hs-size').textContent = `n = ${data.size}`;
    const op = data.lastOp;
    const opEl = document.getElementById('hs-op');
    if (op) {
        opEl.className = `op-log ${op.color}`;
        opEl.textContent = `${op.op.toUpperCase()} — ${op.detail}`;
        opEl.style.display = 'block';
    }
    document.getElementById('hs-items').innerHTML =
        data.items.length === 0
            ? '<span style="font-size:10px;color:var(--text-muted);font-family:JetBrains Mono,monospace">(empty)</span>'
            : data.items.map(u => `<span class="hs-item">${u}</span>`).join('');
}

/* ── Toast ─────────────────────────────────────────────────── */
function showToast(msg, type = 'accent') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/* ── Boot ─────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', init);
