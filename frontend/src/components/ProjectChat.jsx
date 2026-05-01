import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from '../api/axiosConfig';

// Initialize socket outside component to avoid reconnects on every render
const socket = io('http://localhost:5000');

export default function ProjectChat({ projectId, user, projectMembers = [], projectLead = null }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Compile a master list of everyone in the project
  const allMentionableUsers = projectLead 
    ? [projectLead, ...projectMembers.filter(m => m._id !== projectLead._id)] 
    : projectMembers;

  const filteredUsers = allMentionableUsers.filter(u => 
    u.name.toLowerCase().includes(mentionQuery.toLowerCase()) ||
    u.role.toLowerCase().includes(mentionQuery.toLowerCase())
  );

  // 🚀 NEW: Fetch old messages when the chat opens!
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get(`/workflows/${projectId}/messages`);
        setMessages(res.data);
      } catch (err) {
        console.error("Failed to load chat history", err);
      }
    };
    fetchHistory();
  }, [projectId]);

  // Live Socket Connection
  useEffect(() => {
    socket.emit('join_project', projectId);

    const handleReceiveMessage = (message) => {
      setMessages((prev) => [...prev, message]);
    };

    socket.on('receive_message', handleReceiveMessage);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
    };
  }, [projectId]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setNewMessage(val);

    const mentionMatch = val.match(/@(\w*)$/);
    
    if (mentionMatch) {
      setShowMentions(true);
      setMentionQuery(mentionMatch[1]);
    } else {
      setShowMentions(false);
    }
  };

  const insertMention = (name) => {
    const updatedMessage = newMessage.replace(/@(\w*)$/, `@${name} `);
    setNewMessage(updatedMessage);
    setShowMentions(false);
    inputRef.current?.focus();
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    // 🚀 REMOVED: Email Pinging Logic. 
    // It will just send the text natively now without triggering an email alert.

    const msgData = {
      projectId: projectId,
      userId: user._id,
      text: newMessage
    };

    socket.emit('send_message', msgData);
    setNewMessage('');
    setShowMentions(false);
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-amber-100 flex flex-col h-[500px]">
      {/* Header */}
      <div className="p-4 border-b border-amber-100 bg-amber-50/50 rounded-t-3xl flex items-center gap-3">
        <span className="bg-amber-100 w-8 h-8 rounded-full flex items-center justify-center text-sm">💬</span>
        <h3 className="font-bold text-amber-950">Live Team Chat</h3>
      </div>

      {/* Messages Window */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-amber-900/30 font-bold">
            <span className="text-4xl mb-2">☕</span>
            Quiet in here...
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMe = msg.sender?._id === user._id || msg.sender === user._id;
            return (
              <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] p-3 rounded-2xl text-sm ${
                  isMe ? 'bg-amber-500 text-white rounded-tr-sm' : 'bg-amber-50 text-amber-950 border border-amber-100 rounded-tl-sm'
                }`}>
                  {!isMe && <p className="text-[10px] font-black text-amber-700/60 mb-1">{msg.sender?.name || 'Unknown'}</p>}
                  <p>{msg.text}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-amber-100 rounded-b-3xl relative">
        
        {/* Mentions Menu */}
        {showMentions && (
          <div className="absolute bottom-[100%] left-4 mb-2 w-64 bg-[#202c33] border border-[#2a3942] rounded-xl shadow-2xl overflow-hidden z-50 flex flex-col max-h-48 overflow-y-auto">
            {filteredUsers.length > 0 ? (
              filteredUsers.map(u => (
                <button 
                  key={u._id} 
                  onClick={() => insertMention(u.name)}
                  className="flex items-center gap-3 w-full p-3 hover:bg-[#2a3942] transition-colors text-left border-b border-[#2a3942] last:border-0"
                >
                  <div className="w-8 h-8 rounded-full bg-[#00a884] text-white flex items-center justify-center font-bold shrink-0 text-xs">
                    {u.name.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#e9edef] font-semibold text-sm">{u.name}</span>
                    <span className="text-[#8696a0] text-[10px] uppercase font-bold">{u.role}</span>
                  </div>
                </button>
              ))
            ) : (
              <div className="p-3 text-[#8696a0] text-sm text-center font-bold">
                No matching members...
              </div>
            )}
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={sendMessage} className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={newMessage}
            onChange={handleInputChange}
            placeholder="Type a message... (Use @ to tag)"
            className="flex-1 p-3.5 bg-amber-50/50 border border-amber-200 rounded-xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 text-sm"
          />
          <button 
            type="submit" 
            className="bg-amber-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-amber-600 transition-colors shadow-sm"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}