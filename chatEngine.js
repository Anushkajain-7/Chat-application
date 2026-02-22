/**
 * DSA Chat App – Chat Engine
 * Orchestrates all 5 data structures to power the chat experience.
 */

class ChatEngine {
    constructor() {
        // 1. Array: stores all messages for indexed access
        this.messageArray = new DynamicArray();

        // 2. Stack: navigation history (back/forward chat states)
        this.historyStack = new Stack(30);

        // 3. LinkedList: active conversation chain (message thread)
        this.conversationList = new LinkedList();

        // 4. HashMap: message metadata, reactions, emoji map
        this.metaMap = new HashMap(32);

        // 5. HashSet: online users, read receipt deduplication
        this.onlineUsers = new HashSet(16);

        this._msgIdCounter = 1;
        this._initDefaults();
    }

    _initDefaults() {
        // Pre-populate emoji lookup in HashMap
        const emojiMap = {
            '👍': 'thumbs_up', '❤️': 'heart', '😂': 'laugh',
            '😮': 'wow', '😢': 'sad', '🔥': 'fire',
            '⚡': 'zap', '💯': 'hundred', '🎯': 'dart'
        };
        for (const [emoji, key] of Object.entries(emojiMap)) {
            this.metaMap.set(`emoji_${key}`, { emoji, count: 0 });
        }

        // Default online users
        ['Alice', 'Bob', 'Charlie', 'You'].forEach(u => this.onlineUsers.add(u));

        // Seed welcome messages
        this._seedMessages();
    }

    _seedMessages() {
        const seeds = [
            { sender: 'Alice', content: 'Hey! Welcome to DSA Chat 🎉', avatar: 'A', color: '#a78bfa' },
            { sender: 'Bob', content: 'Sup! Check out the DSA Visualizer →', avatar: 'B', color: '#34d399' },
            { sender: 'Charlie', content: 'Every message you send updates live data structures!', avatar: 'C', color: '#f59e0b' },
            { sender: 'Alice', content: 'Send a message to see Array, Stack, LinkedList, HashMap & HashSet in action 🚀', avatar: 'A', color: '#a78bfa' },
        ];
        for (const s of seeds) {
            this._addMessage({ ...s, type: 'received' });
        }
    }

    _addMessage(msgData) {
        const msg = {
            id: `msg_${this._msgIdCounter++}`,
            content: msgData.content,
            sender: msgData.sender,
            avatar: msgData.avatar,
            color: msgData.color || '#6366f1',
            type: msgData.type || 'sent', // 'sent' | 'received'
            timestamp: new Date(),
            reactions: {},
        };

        // Array: O(1) push
        this.messageArray.push(msg);

        // LinkedList: O(1) append
        this.conversationList.append(msg);

        // HashMap: store metadata by id
        this.metaMap.set(msg.id, { sender: msg.sender, ts: msg.timestamp.toISOString() });

        // Stack: push navigation snapshot
        this.historyStack.push({ label: `msg#${msg.id}`, msgId: msg.id, size: this.messageArray.size() });

        // HashSet: mark as read (unique ID)
        this.onlineUsers.add(msg.sender);

        return msg;
    }

    sendMessage(content, sender = 'You') {
        if (!content.trim()) return null;
        return this._addMessage({
            content,
            sender,
            avatar: sender[0].toUpperCase(),
            color: '#6366f1',
            type: sender === 'You' ? 'sent' : 'received',
        });
    }

    deleteMessage(msgId) {
        // Remove from LinkedList
        this.conversationList.deleteByValue(d => d.id === msgId);
        // Remove from HashMap
        this.metaMap.delete(msgId);
        // Remove from Array (find index)
        const arr = this.messageArray.toArray();
        const idx = arr.findIndex(m => m.id === msgId);
        if (idx !== -1) this.messageArray.remove(idx);
        return true;
    }

    reactToMessage(msgId, emoji) {
        const arr = this.messageArray.toArray();
        const msg = arr.find(m => m.id === msgId);
        if (!msg) return;
        msg.reactions[emoji] = (msg.reactions[emoji] || 0) + 1;

        // Update HashMap emoji counter
        const emojiKey = `emoji_react_${msgId}_${emoji}`;
        const current = this.metaMap.get(emojiKey) || { count: 0 };
        this.metaMap.set(emojiKey, { emoji, count: current.count + 1 });

        this.historyStack.push({ label: `react:${emoji} on msg#${msgId}`, msgId });
        return msg;
    }

    userJoin(username) {
        const added = this.onlineUsers.add(username);
        if (added) {
            this._addMessage({ sender: 'System', avatar: '⚙', color: '#64748b', content: `${username} joined the chat`, type: 'system' });
        }
        return added;
    }

    userLeave(username) {
        const removed = this.onlineUsers.delete(username);
        if (removed) {
            this._addMessage({ sender: 'System', avatar: '⚙', color: '#64748b', content: `${username} left the chat`, type: 'system' });
        }
        return removed;
    }

    undoLastAction() {
        return this.historyStack.pop();
    }

    getMessages() {
        return this.messageArray.toArray();
    }

    getStats() {
        return {
            array: {
                size: this.messageArray.size(),
                lastOp: this.messageArray.getLastOp(),
                items: this.messageArray.toArray().slice(-6).map(m => ({
                    label: `[${m.id}] ${m.sender}: "${m.content.substring(0, 18)}${m.content.length > 18 ? '…' : ''}"`,
                    color: m.color
                })),
            },
            stack: {
                size: this.historyStack.size(),
                lastOp: this.historyStack.getLastOp(),
                items: this.historyStack.toArray().slice(0, 6).map(s => ({
                    label: s.label,
                })),
            },
            linkedList: {
                size: this.conversationList.size(),
                lastOp: this.conversationList.getLastOp(),
                nodes: this.conversationList.toArray().slice(-5).map(n => ({
                    id: n.id,
                    label: `${n.data.sender}: "${n.data.content.substring(0, 14)}…"`,
                    hasNext: !!n.next,
                    color: n.data.color,
                })),
            },
            hashMap: {
                size: this.metaMap.size(),
                lastOp: this.metaMap.getLastOp(),
                loadFactor: this.metaMap.loadFactor(),
                capacity: this.metaMap.capacity,
                buckets: this.metaMap.getBuckets().filter(b => b.chain.length > 0).slice(0, 6),
            },
            hashSet: {
                size: this.onlineUsers.size(),
                lastOp: this.onlineUsers.getLastOp(),
                items: this.onlineUsers.toArray(),
            },
        };
    }
}
