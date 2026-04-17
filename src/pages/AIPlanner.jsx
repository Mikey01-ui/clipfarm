import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { useSavedClips } from "../context/SavedClipsContext";
import Sidebar from "../components/shared/Sidebar";
import BottomNav from "../components/shared/BottomNav";
import PageTransition from "../components/shared/PageTransition";

const formatViews = (views) => {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M views`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(0)}K views`;
  return `${views} views`;
};

const formatDuration = (iso) => {
  if (!iso) return "0:00";
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return "0:00";
  const h = parseInt(match[1] || 0);
  const m = parseInt(match[2] || 0);
  const s = parseInt(match[3] || 0);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
};

const groupChatsByDate = (chats) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const last7 = new Date(today);
  last7.setDate(last7.getDate() - 7);

  return {
    today: chats.filter((c) => new Date(c.updated_at) >= today),
    yesterday: chats.filter((c) => {
      const d = new Date(c.updated_at);
      return d >= yesterday && d < today;
    }),
    last7Days: chats.filter((c) => {
      const d = new Date(c.updated_at);
      return d >= last7 && d < yesterday;
    }),
    older: chats.filter((c) => new Date(c.updated_at) < last7),
  };
};

const SUGGESTIONS = [
  "Sad anime AMV 🌧️",
  "Epic fight montage ⚔️",
  "Lofi city aesthetic 🌆",
  "Cinematic short film 🎬",
];

const VideoResultCard = ({ video, accentClass, toggleSave, isSaved, navigate }) => (
  <div
    className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-[#00f2ff]/20 transition-all group cursor-pointer"
    onClick={() => navigate(`/preview/${video.id}`, { state: { clip: video } })}
  >
    <div className="w-24 h-14 rounded-lg overflow-hidden flex-shrink-0 relative bg-[#1a1a2e]">
      <img
        src={video.thumbnail}
        alt={video.title}
        className="w-full h-full object-cover"
        onError={(e) => {
          e.target.style.display = "none";
          e.target.parentNode.style.background = "#1a1a2e";
        }}
      />
      <div className="absolute bottom-1 right-1 bg-black/70 text-[9px] font-mono px-1 rounded text-white">
        {formatDuration(video.duration)}
      </div>
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs font-semibold text-white line-clamp-2 group-hover:text-[#00f2ff] transition-colors">
        {video.title}
      </p>
      <p className="text-[10px] text-slate-500 mt-0.5 truncate">{video.channel}</p>
      <p className="text-[10px] text-slate-600 mt-0.5">{formatViews(video.views)}</p>
    </div>
    <div className="flex flex-col gap-1.5 flex-shrink-0">
      <button
        onClick={(e) => {
          e.stopPropagation();
          window.open(`${window.location.origin}/preview/${video.id}`, "_blank");
        }}
        className={`text-[10px] border rounded-lg px-2 py-1 font-bold transition-all whitespace-nowrap ${accentClass}`}
      >
        Preview →
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleSave(video);
        }}
        className={isSaved(video.id) ? "text-[10px] font-bold text-[#00f2ff]" : "text-[10px] text-slate-500 hover:text-[#00f2ff] font-bold"}
      >
        {isSaved(video.id) ? "✓ Saved" : "+ Save"}
      </button>
    </div>
  </div>
);

const PlanCard = ({ message }) => {
  const navigate = useNavigate();
  const { toggleSaveClip, isSaved } = useSavedClips();
  const plan = message?.plan || {};

  const clipsData = plan.clips;
  const audioData = plan.audio;

  const clipsResults = clipsData?.results || [];
  const audioResults = audioData?.results || [];

  const clipsQueries = Array.isArray(clipsData) ? clipsData : (clipsData?.queries || []);
  const audioQueries = Array.isArray(audioData) ? audioData : (audioData?.queries || []);

  const hasResults = clipsResults.length > 0 || audioResults.length > 0;
  const totalAssets = hasResults
    ? clipsResults.length + audioResults.length
    : clipsQueries.length + audioQueries.length;

  const searchAll = () => {
    if (hasResults) {
      const allVideos = [...clipsResults, ...audioResults];
      allVideos.forEach((v, i) => {
        setTimeout(() => {
          window.open(`${window.location.origin}/preview/${v.id}`, "_blank");
        }, i * 300);
      });
    } else {
      const all = [...clipsQueries, ...audioQueries];
      all.forEach((q, i) => {
        setTimeout(() => {
          window.open(`${window.location.origin}/search?q=${encodeURIComponent(q)}`, "_blank");
        }, i * 300);
      });
    }
  };

  return (
    <div className="pt-2">
      <div className="glass-panel rounded-2xl overflow-hidden border-[#00f2ff]/20 shadow-[0_0_40px_rgba(0,242,255,0.05)]">
        <div className="p-5 border-b border-white/5 bg-gradient-to-r from-[#00f2ff]/10 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#00f2ff] rounded-lg">
              <i className="fa-solid fa-clipboard-list text-black text-lg" />
            </div>
            <div>
              <h4 className="text-sm font-bold">Edit Plan Ready</h4>
              <p className="text-[10px] text-gray-500 font-medium">{message.content || "EDIT_PLAN"}</p>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-1 bg-white/5 text-gray-400 rounded-md">
            {totalAssets} ASSETS
          </span>
        </div>
        <div className="p-6 space-y-6">
          {(clipsResults.length > 0 || clipsQueries.length > 0) && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <i className="fa-solid fa-film text-[#00f2ff]" />
                <h5 className="text-xs font-bold uppercase tracking-widest text-[#00f2ff]">Clips</h5>
              </div>
              <div className="space-y-2">
                {clipsResults.length > 0
                  ? clipsResults.map((video) => (
                      <VideoResultCard
                        key={video.id}
                        video={video}
                        accentClass="text-[#00f2ff] border-[#00f2ff]/20 hover:bg-[#00f2ff]/10"
                        toggleSave={toggleSaveClip}
                        isSaved={isSaved}
                        navigate={navigate}
                      />
                    ))
                  : clipsQueries.map((query, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/5 rounded-xl"
                      >
                        <p className="text-xs font-medium">{query}</p>
                        <button
                          onClick={() =>
                            window.open(`${window.location.origin}/search?q=${encodeURIComponent(query)}`, "_blank")
                          }
                          className="text-xs font-bold hover:text-[#00f2ff] transition-colors"
                        >
                          Search →
                        </button>
                      </div>
                    ))}
              </div>
            </div>
          )}
          {(audioResults.length > 0 || audioQueries.length > 0) && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <i className="fa-solid fa-music text-[#7C3AED]" />
                <h5 className="text-xs font-bold uppercase tracking-widest text-[#7C3AED]">Audio</h5>
              </div>
              <div className="space-y-2">
                {audioResults.length > 0
                  ? audioResults.map((video) => (
                      <VideoResultCard
                        key={video.id}
                        video={video}
                        accentClass="text-[#7C3AED] border-[#7C3AED]/20 hover:bg-[#7C3AED]/10"
                        toggleSave={toggleSaveClip}
                        isSaved={isSaved}
                        navigate={navigate}
                      />
                    ))
                  : audioQueries.map((query, i) => (
                      <div
                        key={i}
                        className="p-3 bg-white/[0.02] border border-white/5 rounded-xl flex items-center justify-between"
                      >
                        <p className="text-xs font-medium italic">&quot;{query}&quot;</p>
                        <button
                          onClick={() =>
                            window.open(`${window.location.origin}/search?q=${encodeURIComponent(query)}`, "_blank")
                          }
                          className="text-xs font-bold hover:text-[#7C3AED] transition-colors"
                        >
                          Listen →
                        </button>
                      </div>
                    ))}
              </div>
            </div>
          )}
        </div>
        <div className="px-6 py-4 bg-white/5 border-t border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-4 text-[10px] text-gray-500">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />{" "}
              {totalAssets} Assets Found
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00f2ff]" /> HQ Sourced
            </span>
          </div>
          <button
            onClick={searchAll}
            className="px-4 py-2 bg-[#00f2ff] text-black font-bold text-xs rounded-lg hover:shadow-[0_0_15px_rgba(0,242,255,0.4)] transition-all"
          >
            Search All →
          </button>
        </div>
      </div>
    </div>
  );
};

const AIPlanner = () => {
  const { user, profile } = useAuth();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchChats = async () => {
    if (!user) return;
    const { data, error: err } = await supabase
      .from("ai_chats")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

    if (!err && data) setChats(data);
  };

  useEffect(() => {
    if (user) fetchChats();
  }, [user]);

  const loadChat = async (chatId) => {
    setActiveChatId(chatId);
    setMessages([]);

    const { data, error: err } = await supabase
      .from("ai_messages")
      .select("*")
      .eq("chat_id", chatId)
      .order("created_at", { ascending: true });

    if (!err && data) setMessages(data);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const startNewChat = async () => {
    if (!user) return;
    const { data, error: err } = await supabase
      .from("ai_chats")
      .insert({ user_id: user.id, title: "New Chat" })
      .select()
      .single();

    if (!err && data) {
      setChats((prev) => [data, ...prev]);
      setActiveChatId(data.id);
      setMessages([]);

      const openingContent =
        "Hey! I'm ClipAI 👋 Tell me about the edit you're working on. What's the vibe — the style, the mood, the story? The more detail the better!";

      const { data: msg } = await supabase
        .from("ai_messages")
        .insert({
          chat_id: data.id,
          role: "assistant",
          content: openingContent,
        })
        .select()
        .single();

      if (msg) setMessages([msg]);
    }
  };

  const startNewChatWithSuggestion = async (text) => {
    await startNewChat();
    setInput(text);
    inputRef.current?.focus();
  };

  const sendMessage = async () => {
    if (!input.trim() || loading || !activeChatId) return;

    const userText = input.trim();
    const isFirstMessage = messages.filter((m) => m.role === "user").length === 0;

    setInput("");
    setLoading(true);
    setIsTyping(true);
    setError("");

    const { data: userMsg } = await supabase
      .from("ai_messages")
      .insert({
        chat_id: activeChatId,
        role: "user",
        content: userText,
      })
      .select()
      .single();

    if (userMsg) setMessages((prev) => [...prev, userMsg]);

    await supabase
      .from("ai_chats")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", activeChatId);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const apiUrl = import.meta.env.VITE_API_URL;
      if (!apiUrl) throw new Error("API URL not configured");

      const history = messages
        .filter((m) => m.role === "assistant" || m.role === "user")
        .map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.content,
        }));

      history.push({ role: "user", content: userText });

      const response = await fetch(`${apiUrl}/api/ai/chat`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          chatId: activeChatId,
          history,
          userMessage: userText,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || "AI failed");
      }

      setIsTyping(false);

      if (data.type === "plan") {
        const { data: planMsg } = await supabase
          .from("ai_messages")
          .insert({
            chat_id: activeChatId,
            role: "assistant",
            content: data.message || "Here's your edit plan:",
          })
          .select()
          .single();

        const { data: planCard } = await supabase
          .from("ai_messages")
          .insert({
            chat_id: activeChatId,
            role: "plan",
            content: "Edit Plan Ready",
            plan: data.enrichedPlan || data.plan,
          })
          .select()
          .single();

        if (planMsg && planCard) {
          setMessages((prev) => [...prev, planMsg, planCard]);
        }

        if (isFirstMessage) {
          const title = userText.slice(0, 40).trim();
          await supabase
            .from("ai_chats")
            .update({ title, updated_at: new Date().toISOString() })
            .eq("id", activeChatId);
          await fetchChats();
        }
      } else {
        const { data: aiMsg } = await supabase
          .from("ai_messages")
          .insert({
            chat_id: activeChatId,
            role: "assistant",
            content: data.message || "",
          })
          .select()
          .single();

        if (aiMsg) setMessages((prev) => [...prev, aiMsg]);

        if (isFirstMessage) {
          const title = userText.slice(0, 40).trim();
          await supabase
            .from("ai_chats")
            .update({ title, updated_at: new Date().toISOString() })
            .eq("id", activeChatId);
          await fetchChats();
        }
      }
    } catch (err) {
      setIsTyping(false);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const deleteChat = async (chatId, e) => {
    e.stopPropagation();
    await supabase.from("ai_chats").delete().eq("id", chatId);
    setChats((prev) => prev.filter((c) => c.id !== chatId));
    if (activeChatId === chatId) {
      setActiveChatId(null);
      setMessages([]);
    }
  };

  const grouped = groupChatsByDate(chats);
  const activeChat = chats.find((c) => c.id === activeChatId);

  const [sidebarOpen, setSidebarOpen] = useState(
    () => (typeof window !== "undefined" ? window.innerWidth >= 1024 : true)
  );

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a0f]">
        <p className="text-slate-400">Please log in to use AI Chat.</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0f]">
      <Sidebar />

      {/* Dark overlay behind sidebar on mobile when open */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Chat History Sidebar - overlay on mobile, inline on desktop */}
      <aside
        className={`${sidebarOpen ? "translate-x-0" : "-translate-x-full"} fixed lg:relative top-0 left-0 h-full z-40 w-[260px] lg:translate-x-0 ${sidebarOpen ? "lg:w-[260px]" : "lg:w-0 lg:overflow-hidden"} transition-all duration-300 bg-[#16161d] border-r border-white/5 flex flex-col`}
      >
        <div className="px-4 pt-4 pb-2 flex-shrink-0">
          <p className="text-[10px] uppercase tracking-widest font-bold text-slate-600">
            Recent Chats
          </p>
        </div>
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {grouped.today.length > 0 && (
            <div className="mb-6">
              <h3 className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-3 px-2">
                Today
              </h3>
              <div className="space-y-1">
                {grouped.today.map((chat) => (
                  <div
                    key={chat.id}
                    className={`p-2 rounded-lg cursor-pointer flex items-center gap-3 group transition-colors ${
                      activeChatId === chat.id
                        ? "bg-white/5 border border-white/10"
                        : "hover:bg-white/5"
                    }`}
                    onClick={() => loadChat(chat.id)}
                  >
                    <i
                      className={`fa-solid fa-comments flex-shrink-0 ${
                        activeChatId === chat.id ? "text-[#00f2ff]" : "text-gray-600 group-hover:text-gray-400"
                      }`}
                    />
                    <span
                      className={`text-xs truncate flex-1 min-w-0 ${
                        activeChatId === chat.id ? "font-medium text-white" : "text-gray-400 group-hover:text-gray-200"
                      }`}
                    >
                      {chat.title}
                    </span>
                    <button
                      onClick={(e) => deleteChat(chat.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400 transition-all"
                    >
                      <i className="fa-solid fa-trash-can text-[10px]" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {grouped.yesterday.length > 0 && (
            <div className="mb-6">
              <h3 className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-3 px-2">
                Yesterday
              </h3>
              <div className="space-y-1">
                {grouped.yesterday.map((chat) => (
                  <div
                    key={chat.id}
                    className={`p-2 rounded-lg cursor-pointer flex items-center gap-3 group ${
                      activeChatId === chat.id ? "bg-white/5 border border-white/10" : "hover:bg-white/5"
                    }`}
                    onClick={() => loadChat(chat.id)}
                  >
                    <i
                      className={`fa-solid fa-comments flex-shrink-0 ${
                        activeChatId === chat.id ? "text-[#00f2ff]" : "text-gray-600 group-hover:text-gray-400"
                      }`}
                    />
                    <span
                      className={`text-xs truncate ${
                        activeChatId === chat.id ? "text-white" : "text-gray-400 group-hover:text-gray-200"
                      }`}
                    >
                      {chat.title}
                    </span>
                    <button
                      onClick={(e) => deleteChat(chat.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400"
                    >
                      <i className="fa-solid fa-trash-can text-[10px]" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {grouped.last7Days.length > 0 && (
            <div className="mb-6">
              <h3 className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-3 px-2">
                Last 7 Days
              </h3>
              <div className="space-y-1">
                {grouped.last7Days.map((chat) => (
                  <div
                    key={chat.id}
                    className={`p-2 rounded-lg cursor-pointer flex items-center gap-3 group ${
                      activeChatId === chat.id ? "bg-white/5 border border-white/10" : "hover:bg-white/5"
                    }`}
                    onClick={() => loadChat(chat.id)}
                  >
                    <i
                      className={`fa-solid fa-comments flex-shrink-0 ${
                        activeChatId === chat.id ? "text-[#00f2ff]" : "text-gray-600 group-hover:text-gray-400"
                      }`}
                    />
                    <span
                      className={`text-xs truncate ${
                        activeChatId === chat.id ? "text-white" : "text-gray-400 group-hover:text-gray-200"
                      }`}
                    >
                      {chat.title}
                    </span>
                    <button
                      onClick={(e) => deleteChat(chat.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400"
                    >
                      <i className="fa-solid fa-trash-can text-[10px]" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {grouped.older.length > 0 && (
            <div className="mb-6">
              <h3 className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-3 px-2">
                Older
              </h3>
              <div className="space-y-1">
                {grouped.older.map((chat) => (
                  <div
                    key={chat.id}
                    className={`p-2 rounded-lg cursor-pointer flex items-center gap-3 group ${
                      activeChatId === chat.id ? "bg-white/5 border border-white/10" : "hover:bg-white/5"
                    }`}
                    onClick={() => loadChat(chat.id)}
                  >
                    <i
                      className={`fa-solid fa-comments flex-shrink-0 ${
                        activeChatId === chat.id ? "text-[#00f2ff]" : "text-gray-600 group-hover:text-gray-400"
                      }`}
                    />
                    <span
                      className={`text-xs truncate ${
                        activeChatId === chat.id ? "text-white" : "text-gray-400 group-hover:text-gray-200"
                      }`}
                    >
                      {chat.title}
                    </span>
                    <button
                      onClick={(e) => deleteChat(chat.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400"
                    >
                      <i className="fa-solid fa-trash-can text-[10px]" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[#0a0a0f] min-w-0">
        {/* Grid background */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0,242,255,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,242,255,0.03) 1px, transparent 1px)
            `,
            backgroundSize: "32px 32px",
          }}
        />
        {/* Cyan glow orb — top right */}
        <div
          className="absolute top-0 right-0 w-[500px] h-[500px] pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(0,242,255,0.06) 0%, transparent 70%)",
          }}
        />
        {/* Violet glow orb — bottom left */}
        <div
          className="absolute bottom-0 left-0 w-[400px] h-[400px] pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(124,58,237,0.06) 0%, transparent 70%)",
          }}
        />
        {/* Top Bar - always visible */}
        <header className="relative z-10 h-14 border-b border-white/5 flex items-center justify-between px-4 flex-shrink-0 bg-[#0a0a0f]/80 backdrop-blur-sm sticky top-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen((p) => !p)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all flex-shrink-0"
            >
              <i className="fa-solid fa-bars text-sm" />
            </button>
            <span className="text-sm font-semibold text-white truncate">
              {chats.find((c) => c.id === activeChatId)?.title || "AI Chat"}
            </span>
            <span className="hidden sm:block text-[10px] font-bold px-2 py-0.5 bg-[#7C3AED]/20 text-[#7C3AED] border border-[#7C3AED]/30 rounded-full flex-shrink-0">
              Llama 3.3 70B
            </span>
          </div>
          <button
            onClick={startNewChat}
            className="flex items-center gap-2 px-3 py-2 bg-[#00f2ff]/10 border border-[#00f2ff]/30 text-[#00f2ff] rounded-xl text-xs font-bold flex-shrink-0 hover:bg-[#00f2ff]/20 transition-all"
          >
            <i className="fa-solid fa-plus" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        </header>

        {/* Empty State */}
        {!activeChatId && (
          <PageTransition>
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center pt-8 pb-20">
              <h2 className="text-xl lg:text-2xl font-bold text-white mb-2">
                What are we editing today?
              </h2>

              <p className="text-slate-500 text-sm max-w-xs mb-6">
                Start a new chat and describe your edit to ClipAI
              </p>

              <button
                onClick={startNewChat}
                className="bg-[#00f2ff] text-black font-bold px-6 py-2.5 rounded-xl text-sm mb-6 hover:brightness-110 transition-all"
              >
                New Chat
              </button>

              {/* Suggestion pills — 2x2 grid */}
              <div className="grid grid-cols-2 gap-2 w-full max-w-xs">
                {[
                  "Sad anime AMV 🌧️",
                  "Epic fight montage ⚔️",
                  "Lofi city aesthetic 🌆",
                  "Cinematic short film 🎬",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => {
                      startNewChat();
                      setTimeout(() => {
                        setInput(
                          suggestion
                            .replace(/[\u{1F300}-\u{1F9FF}]/gu, "")
                            .trim()
                        );
                      }, 500);
                    }}
                    className="glass-panel rounded-xl p-3 text-xs text-slate-300 hover:border-[#00f2ff]/30 hover:text-white transition-all text-center cursor-pointer"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </PageTransition>
        )}

        {/* Chat View */}
        {activeChatId && (
          <>
            {/* Message Viewport - extra pb on mobile for bottom nav */}
            <section className="relative z-10 flex-1 overflow-y-auto custom-scrollbar pt-6 pb-56 lg:pb-40 min-h-0">
              <div className="max-w-3xl mx-auto px-4 md:px-6 space-y-8">
                <AnimatePresence initial={false}>
                  {messages.map((msg) =>
                    msg.role === "assistant" ? (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 16, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className="flex flex-col gap-2"
                      >
                        <span className="text-[11px] font-bold text-[#00f2ff] uppercase tracking-tighter">
                          ClipAI
                        </span>
                        <div className="glass-panel rounded-2xl p-4 max-w-[85%] text-sm leading-relaxed text-slate-200">
                          {msg.content}
                        </div>
                      </motion.div>
                    ) : msg.role === "user" ? (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 16, x: 20, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="flex flex-col items-end gap-2"
                      >
                        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-tighter">
                          You
                        </span>
                        <div className="bg-[#00f2ff]/5 border border-[#00f2ff]/20 rounded-2xl rounded-tr-sm px-4 py-3 max-w-[70%] ml-auto text-sm leading-relaxed text-slate-200">
                          {msg.content}
                        </div>
                      </motion.div>
                    ) : msg.role === "plan" ? (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 24, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                      >
                        <PlanCard message={msg} />
                      </motion.div>
                    ) : null
                  )}

                  {isTyping && (
                    <motion.div
                      key="typing-indicator"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-3"
                    >
                      <div className="flex space-x-1">
                        <span className="typing-dot w-1.5 h-1.5 bg-[#00f2ff] rounded-full inline-block" />
                        <span className="typing-dot w-1.5 h-1.5 bg-[#00f2ff] rounded-full inline-block" />
                        <span className="typing-dot w-1.5 h-1.5 bg-[#00f2ff] rounded-full inline-block" />
                      </div>
                      <span className="text-[10px] font-medium text-gray-600 italic">
                        ClipAI is thinking...
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {error && (
                  <div className="text-red-400 text-sm">{error}</div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </section>

            {/* Input Bar */}
            <footer className="relative z-10 sticky bottom-0 left-0 right-0 px-4 lg:px-8 pb-24 lg:pb-6 pt-4 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/95 to-transparent pointer-events-none">
              <div className="max-w-3xl mx-auto glass-panel p-2 rounded-2xl shadow-2xl pointer-events-auto border border-white/10 mb-0 focus-within:border-white/20 transition-colors">
                <div className="flex items-center gap-2">
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    className="flex-1 bg-transparent outline-none focus:outline-none focus:ring-0 border-none focus:border-none text-sm placeholder:text-gray-600 py-3 px-3"
                    placeholder="Ask ClipAI to refine the plan, find clips, or edit..."
                    disabled={loading}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={loading || !input.trim()}
                    className="w-10 h-10 bg-[#00f2ff] rounded-xl flex items-center justify-center text-black hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100"
                  >
                    <i className="fa-solid fa-arrow-right" />
                  </button>
                </div>
                <div className="flex items-center justify-between px-3 py-2 border-t border-white/5">
                  <div className="flex gap-2">
                    <span className="text-[9px] font-bold text-gray-500 flex items-center gap-1 uppercase">
                      <span className="w-1 h-1 bg-[#00f2ff] rounded-full" /> Clip Search
                    </span>
                    <span className="text-[9px] font-bold text-gray-500 flex items-center gap-1 uppercase">
                      <span className="w-1 h-1 bg-[#7C3AED] rounded-full" /> Audio Sourcing
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-600 font-medium">
                    Enter to send
                  </span>
                </div>
              </div>
            </footer>
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
};

export default AIPlanner;
