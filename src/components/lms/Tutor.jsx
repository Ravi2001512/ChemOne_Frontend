import { useState, useEffect, useRef } from 'react'
import { Atom, ArrowUpRight, History, LoaderCircle, Plus, Send, Trash2, X } from 'lucide-react'
import WorkspaceNav from './WorkspaceNav'
import API from '../../services/api'

const suggestions = [
  'Explain atomic structure.',
  'Help me balance a chemical equation.',
  'Explain chemical bonding.',
  'Help me understand organic chemistry.',
]

const defaultMessages = [{role: "ai", text: "Hello! How can I help you with chemistry?"}]

export default function Tutor({ admin = false }) {
  const storageKey = admin ? "chemOneAdminChats" : "chemOneStudentChats"
  const [chats, setChats] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        let parsed = JSON.parse(saved);
        const now = Date.now();
        return parsed.filter(c => now - c.timestamp < 86400000);
      }
    } catch (e) {
      console.error("Failed to load chats", e);
    }
    return [];
  });

  const [currentChatId, setCurrentChatId] = useState(() => {
    if (chats && chats.length > 0) return chats[0].id;
    return null;
  });

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState("gemini");
  const composer = useRef(null)
  const history = useRef(null);
  const chatEndRef = useRef(null);

  // Save chats to localStorage whenever they update
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(chats));
  }, [chats, storageKey]);

  const currentChat = chats.find(c => c.id === currentChatId);
  const messages = currentChat ? currentChat.messages : defaultMessages;

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    let chatId = currentChatId;
    let newChats = [...chats];
    let chatIndex = newChats.findIndex(c => c.id === chatId);

    const userMessage = { role: "user", text: input };
    const currentInput = input;

    setInput("");
    setLoading(true);

    if (chatIndex === -1) {
      // Create new chat
      chatId = Date.now().toString();
      const title = currentInput.split(" ").slice(0, 4).join(" ") + (currentInput.length > 20 ? "..." : "");
      const newChat = {
        id: chatId,
        title: title || "New Chat",
        timestamp: Date.now(),
        messages: [...defaultMessages, userMessage]
      };
      newChats.unshift(newChat);
      setCurrentChatId(chatId);
      chatIndex = 0;
    } else {
      newChats[chatIndex] = {
        ...newChats[chatIndex],
        messages: [...newChats[chatIndex].messages, userMessage],
        timestamp: Date.now()
      };
      // Move to top if it's not already
      if (chatIndex > 0) {
        const [movedChat] = newChats.splice(chatIndex, 1);
        newChats.unshift(movedChat);
      }
    }

    setChats(newChats);
    history.current?.close();

    try {
      const res = await API.post("/chat", {
        message: currentInput,
        model: selectedModel,
      });

      const aiMessage = {
        role: "ai",
        text: res.data.reply,
        model: res.data.model || selectedModel,
      };

      setChats(prev => {
        const updated = [...prev];
        const idx = updated.findIndex(c => c.id === chatId);
        if (idx !== -1) {
          updated[idx] = {
            ...updated[idx],
            messages: [...updated[idx].messages, aiMessage]
          };
        }
        return updated;
      });
    } catch (error) {
      const errorMsg = error.response?.data?.reply || "Error: Unable to get response";
      setChats(prev => {
        const updated = [...prev];
        const idx = updated.findIndex(c => c.id === chatId);
        if (idx !== -1) {
          updated[idx] = {
            ...updated[idx],
            messages: [...updated[idx].messages, { role: "ai", text: errorMsg, error: true }]
          };
        }
        return updated;
      });
    }

    setLoading(false);
  };

  const handleNewChat = () => {
    setCurrentChatId(null);
    history.current?.close();
  };

  const handleDeleteChat = (e, chatId) => {
    e.stopPropagation(); // Prevent selecting the chat
    const updatedChats = chats.filter((c) => c.id !== chatId);
    setChats(updatedChats);
    if (currentChatId === chatId) {
      setCurrentChatId(null);
    }
  };

  return <div className="lm-tutor">
    <WorkspaceNav admin={admin}/>
    <main>
      <div className="lm-chat-tools">
        <button className="lms-button" aria-haspopup="dialog" onClick={() => history.current.showModal()}><History size={17}/>History</button>
        <button className="lms-button lms-primary" onClick={handleNewChat}><Plus size={17}/>New chat</button>
        <div role="group" aria-label="Select model">
          {['gemini','llama'].map(model => <button key={model} aria-pressed={selectedModel === model}
            onClick={() => setSelectedModel(model)}>{model === 'gemini' ? 'Gemini' : 'Llama'}</button>)}
        </div>
      </div>
      <dialog className="lm-dialog lm-history" ref={history} aria-label="Chat history">
        <header><h2>Chat history</h2>
          <button className="lms-icon" aria-label="Close history" onClick={() => history.current.close()}><X/></button>
        </header>
        {!chats.length && <p className="lms-note">No conversations yet. Send a question to start a chat.</p>}
        {chats.map(chat => <div key={chat.id}>
          <button className="lms-button" aria-current={chat.id === currentChatId} onClick={() => {
            setCurrentChatId(chat.id)
            history.current.close()
          }}>{chat.title}</button>
          {!admin && <button aria-label={'Delete ' + chat.title} className="lms-icon" onClick={e => handleDeleteChat(e, chat.id)}><Trash2 size={18}/></button>}
        </div>)}
      </dialog>
      <div className="lm-messages" role="log" aria-label="Conversation">
        {messages.length === 1 && !loading ? <section>
          <div className="lm-orbit"><Atom size={40}/></div>
          <h1>How can I help you learn today?</h1>
          <p>Ask ChemFriend a question or edit one of these suggestions.</p>
          <div className="lm-prompts">
            {suggestions.map(prompt => <button key={prompt} type="button"
              onClick={() => { setInput(prompt); composer.current?.focus() }}>
              {prompt}<ArrowUpRight size={17}/>
            </button>)}
          </div>
        </section> : messages.map((msg,index) => <article key={index} data-role={msg.error ? 'error' : msg.role}>
          <strong>{msg.error ? 'Couldn’t get a reply' : msg.role === 'user' ? 'You' : 'ChemFriend'}{msg.model && ' · '+msg.model}</strong>
          <p>{msg.text}</p>
        </article>)}
        {loading && <span role="status"><LoaderCircle className="animate-spin"/>Thinking…</span>}
        <div ref={chatEndRef}/>
      </div>
      <div className="lm-compose">
        <input ref={composer} enterKeyHint="send" value={input} onChange={e => setInput(e.target.value)} aria-label="Message ChemFriend"
          placeholder="Ask about chemistry…" onKeyDown={e => e.key === 'Enter' && !e.nativeEvent.isComposing && handleSend()}/>
        <button className="lms-button lms-primary" aria-label="Send message" disabled={!input.trim() || loading} aria-busy={loading} onClick={handleSend}>
          {loading ? <LoaderCircle className="animate-spin" size={19}/> : <Send size={19}/>}
        </button>
      </div>
    </main>
  </div>
}
