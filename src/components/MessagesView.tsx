import { Send, Bot, CheckCircle2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { parseTaskCommand, getBotResponse } from '@/utils/chatParser';
import { supabase } from '@/lib/supabase';
import type { Task } from '@/types';

interface ChatMessage {
  id: number;
  text: string;
  sender: 'user' | 'system';
  time: string;
  taskCard?: { title: string; deadline: string; priority: string };
}

interface MessagesViewProps {
  tasks: Task[];
  stats: { total: number; completed: number };
  onAddTask: (title: string, description: string, deadline: string, tags: string[], projectId?: number | null) => Promise<boolean> | boolean;
  onDeleteTask: (id: number) => void;
  userId?: string;
}

export default function MessagesView({ tasks, stats, onAddTask, onDeleteTask, userId }: MessagesViewProps) {
  const storageKey = userId ? `tuduyu_chat_${userId}` : 'tuduyu_chat_guest';

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {}
    
    return [
      {
        id: 1,
        text: "Hey! I'm your tuduyu assistant.\n\nSay **\"add [task] in [time]\"** to create tasks quickly, or **\"delete [task]\"** to remove them.\nExamples:\n- \"add Buy groceries in 2 hours\"\n- \"delete Buy groceries\"\n\nOr say \"help\" for more options.",
        sender: 'system',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(messages));
  }, [messages, storageKey]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now(),
      text: input.trim(),
      sender: 'user',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, userMsg]);

    const userText = input.trim();
    setInput('');

    // Check for task creation command
    const parsed = parseTaskCommand(userText);

    if (parsed) {
      // Try to create the task
      const deadlineStr = parsed.deadline.toISOString().slice(0, 16);
      const success = await onAddTask(parsed.title, `Added via chatbot`, deadlineStr, ['Chatbot']);

      setTimeout(() => {
        if (success) {
          const now = new Date();
          const diff = (parsed.deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
          const priority = diff <= 24 ? 'HIGH' : diff <= 72 ? 'MEDIUM' : 'LOW';

          const botReply: ChatMessage = {
            id: Date.now() + 1,
            text: `Task added! Here's what I created:`,
            sender: 'system',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            taskCard: {
              title: parsed.title,
              deadline: parsed.deadline.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
              priority,
            },
          };
          setMessages(prev => [...prev, botReply]);
        } else {
          const botReply: ChatMessage = {
            id: Date.now() + 1,
            text: "Hmm, I couldn't add that task. Make sure you have a valid time format. Try: \"add [task] in [time]\"",
            sender: 'system',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          setMessages(prev => [...prev, botReply]);
        }
      }, 400);
      return;
    }

    // Check for task deletion command
    if (lower.startsWith('delete ') || lower.startsWith('remove ')) {
      const taskName = userText.replace(/^(delete|remove)\s+/i, '').trim();
      const taskToDelete = tasks.find(t => t.title.toLowerCase() === taskName.toLowerCase());

      if (taskToDelete) {
        onDeleteTask(taskToDelete.id);
        setTimeout(() => {
          const botReply: ChatMessage = {
            id: Date.now() + 1,
            text: `Task "${taskToDelete.title}" has been deleted! 🗑️`,
            sender: 'system',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          setMessages(prev => [...prev, botReply]);
        }, 400);
      } else {
        setTimeout(() => {
          const botReply: ChatMessage = {
            id: Date.now() + 1,
            text: `I couldn't find a task named "${taskName}". Please check your task board for the exact name.`,
            sender: 'system',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          setMessages(prev => [...prev, botReply]);
        }, 400);
      }
      return;
    }

    // Check for stats request
    const lower = userText.toLowerCase();
    if (lower.includes('how many') || lower.includes('task count') || lower.includes('stats')) {
      setTimeout(() => {
        const botReply: ChatMessage = {
          id: Date.now() + 1,
          text: `Here's your current status:\n\n**Total tasks:** ${stats.total}\n**Completed:** ${stats.completed}\n**Remaining:** ${stats.total - stats.completed}`,
          sender: 'system',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => [...prev, botReply]);
      }, 400);
      return;
    }

    // General bot response via Supabase Edge Function
    if (supabase) {
      setIsTyping(true);
      try {
        const groqApiKey = import.meta.env.VITE_GROQ_API_KEY;

        if (groqApiKey) {
          // Direct fallback for local development without Supabase CLI
          const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${groqApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'llama-3.1-8b-instant',
              messages: [
                { role: 'system', content: 'You are Tuduyu AI, a world-class productivity and task management assistant. Keep responses extremely concise. IMPORTANT: You CANNOT create or delete tasks yourself. If the user asks you to add a task, you MUST reply exactly with: "To add a task, type exactly: add [task] in [time]". If they ask to delete a task, reply exactly with: "To delete a task, type exactly: delete [task name]". Do NOT claim you have added or deleted a task.' },
                { role: 'user', content: userText }
              ]
            })
          });
          
          const data = await response.json();
          if (data.error) throw new Error(data.error.message);
          
          const botReply: ChatMessage = {
            id: Date.now() + 1,
            text: data.choices[0].message.content,
            sender: 'system',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          setMessages(prev => [...prev, botReply]);
        } else {
          // Use Edge function if no direct API key is set
          const { data, error } = await supabase.functions.invoke('chat', {
            body: { message: userText },
          });
          if (error) throw error;
          const botReply: ChatMessage = {
            id: Date.now() + 1,
            text: data.reply || "I didn't catch that.",
            sender: 'system',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          setMessages(prev => [...prev, botReply]);
        }
      } catch (err: any) {
        console.error("Chat error:", err);
        const errorReply: ChatMessage = {
          id: Date.now() + 1,
          text: `Connection Error: ${err?.message || "Failed to reach AI."}`,
          sender: 'system',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => [...prev, errorReply]);
      } finally {
        setIsTyping(false);
      }
    } else {
      // Local Mock Fallback
      const botResponse = getBotResponse(userText);

      setTimeout(() => {
        const replies = botResponse
          ? [botResponse]
          : [
              "I didn't catch that. Try saying \"add [task] in [time]\" to create a task.",
              "Say \"help\" to see what I can do!",
              "You can create tasks by saying \"add Buy groceries in 2 hours\"",
            ];
        const replyText = replies[0];
        const botReply: ChatMessage = {
          id: Date.now() + 1,
          text: replyText,
          sender: 'system',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => [...prev, botReply]);
      }, 400);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-220px)]">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center">
            <Bot className="w-5 h-5 text-void" />
          </div>
          <div>
            <h2 className="text-lg font-display font-bold text-white">tuduyu Assistant</h2>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-greenaccent animate-pulse" />
              <span className="text-[10px] text-mutedtext font-mono-data">Online</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-surface border border-subtle rounded-2xl flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className="max-w-[75%]">
                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-gradient-primary text-void rounded-br-md'
                      : 'bg-elevated text-white border border-subtle rounded-bl-md'
                  }`}
                >
                  {msg.text}

                  {/* Task confirmation card */}
                  {msg.taskCard && (
                    <div className="mt-3 p-3 rounded-xl bg-void/50 border border-subtle">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-greenaccent" />
                        <span className="text-xs font-semibold text-greenaccent">Task Created</span>
                      </div>
                      <p className="text-xs text-white font-medium">{msg.taskCard.title}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-[10px] text-mutedtext font-mono-data">{msg.taskCard.deadline}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-mono-data uppercase ${
                            msg.taskCard.priority === 'HIGH'
                              ? 'bg-redaccent/20 text-redaccent'
                              : msg.taskCard.priority === 'MEDIUM'
                              ? 'bg-amberaccent/20 text-amberaccent'
                              : 'bg-greenaccent/20 text-greenaccent'
                          }`}
                        >
                          {msg.taskCard.priority}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                <p className={`text-[10px] mt-1 ${msg.sender === 'user' ? 'text-right text-mutedtext/40' : 'text-mutedtext/40'}`}>
                  {msg.time}
                </p>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="max-w-[75%] px-4 py-2.5 rounded-2xl text-sm bg-elevated text-white border border-subtle rounded-bl-md">
                <span className="animate-pulse">Thinking...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t border-subtle flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder='Message AI to organize your day...'
            className="flex-1 bg-elevated border border-subtle rounded-xl px-4 py-2.5 text-sm text-white placeholder-mutedtext focus:outline-none focus:border-purple/50 transition-all"
          />
          <button
            onClick={handleSend}
            className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center text-void hover:shadow-glow-sm transition-all flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
