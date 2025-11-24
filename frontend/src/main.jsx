import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { Calendar, MapPin, Clock, Activity, Trophy, Radio, ChevronRight } from 'lucide-react';
import './index.css';

// --- MOCK DATA FOR PREVIEW (Fallback if API is down) ---
const MOCK_EVENTS = [
  {
    _id: "evt_1",
    title: "TechnoGrand Prix 2025",
    description: "The ultimate coding sprint. 24 hours to build the fastest algorithms. Drivers ready?",
    startTime: "2025-11-20T09:00:00.000Z",
    endTime: "2025-11-21T09:00:00.000Z",
    venue: "Main Auditorium Paddock",
    category: "technical",
    isOnline: false,
    bannerImageUrl: "https://images.unsplash.com/photo-1511882150382-421056ac8d89?auto=format&fit=crop&q=80&w=1000",
    tags: ["coding", "sprint", "f1"]
  },
  {
    _id: "evt_2",
    title: "Neon Cultural Night",
    description: "Music, lights, and high energy performances from the best crews on campus.",
    startTime: "2025-12-05T18:00:00.000Z",
    endTime: "2025-12-05T23:00:00.000Z",
    venue: "Open Air Arena",
    category: "cultural",
    isOnline: false,
    bannerImageUrl: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=1000",
    tags: ["music", "dance"]
  },
  {
    _id: "evt_3",
    title: "Esports Championship",
    description: "Sim racing and tactical shooters. Join the lobby and claim the trophy.",
    startTime: "2025-10-15T10:00:00.000Z",
    endTime: "2025-10-15T18:00:00.000Z",
    venue: "Discord / Lab 4",
    category: "esports",
    isOnline: true,
    bannerImageUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1000",
    tags: ["gaming", "valorant", "f1sim"]
  }
];

// --- UTILITIES ---
const formatDate = (isoString) => {
  if (!isoString) return 'TBA';
  const date = new Date(isoString);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase();
};

const formatTime = (isoString) => {
  if (!isoString) return '00:00';
  const date = new Date(isoString);
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
};

// --- SUB-COMPONENT: EVENT CARD ---
function EventCard({ event }) {
  const isPast = new Date(event.endTime) < new Date();
  
  return (
    <div className="group relative bg-[#121212] border border-white/5 hover:border-[#ccff00] transition-all duration-700 ease-out flex flex-col h-full overflow-hidden rounded-lg">
      
      {/* Hover Glow */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#ccff00]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>

      {/* Image Section */}
      <div className="relative h-48 w-full overflow-hidden bg-gray-800">
        <div className="absolute top-0 left-0 bg-[#ccff00] text-black text-xs font-bold px-3 py-1 z-10 uppercase tracking-wider" style={{ clipPath: 'polygon(0 0, 100% 0, 90% 100%, 0% 100%)' }}>
          {event.category}
        </div>
        
        {event.bannerImageUrl ? (
          <img src={event.bannerImageUrl} alt={event.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-in-out grayscale group-hover:grayscale-0" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#1a1a1a]">
            <Trophy className="text-white/10 w-16 h-16 group-hover:text-[#ccff00]/20 transition-colors duration-500" />
          </div>
        )}
        
        {/* Date Overlay */}
        <div className="absolute bottom-0 left-0 bg-black/80 backdrop-blur-md px-4 py-2 border-t border-[#ccff00]/50 flex items-center gap-2">
          <Calendar size={14} className="text-[#ccff00]" />
          <span className="font-mono text-sm font-bold text-white">{formatDate(event.startTime)}</span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-6 flex-1 flex flex-col relative z-10">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-black italic uppercase leading-none text-white group-hover:text-[#ccff00] transition-colors duration-500 line-clamp-2">
            {event.title}
          </h3>
          {event.isOnline && <Activity size={16} className="text-blue-400 mt-1" />}
        </div>
        
        <div className="flex items-center gap-2 text-white/50 text-xs font-mono mb-4 uppercase">
          <Clock size={12} />
          {formatTime(event.startTime)} - {formatTime(event.endTime)}
        </div>

        <p className="text-white/70 text-sm mb-6 line-clamp-3 font-light leading-relaxed">
          {event.description}
        </p>

        <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white/60">
            <MapPin size={16} className="text-[#ccff00]" />
            <span className="text-xs font-bold uppercase truncate max-w-[120px]">{event.venue || "Online"}</span>
          </div>

          <a 
            href={event.registrationLink || "#"} 
            className={`flex items-center gap-1 text-sm font-bold uppercase tracking-wider group/btn ${isPast ? 'text-gray-500 cursor-not-allowed' : 'text-white hover:text-[#ccff00]'}`}
            onClick={(e) => isPast && e.preventDefault()}
          >
            {isPast ? 'Race Finished' : 'Enter'}
            {!isPast && <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform duration-300" />}
          </a>
        </div>
      </div>
      
      {/* Decorative slant lines */}
      <div className="absolute bottom-0 right-0 w-24 h-1 bg-[#ccff00] translate-y-1 group-hover:translate-y-0 transition-transform duration-500"></div>
    </div>
  );
}

// --- MAIN APP COMPONENT ---
function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const apiBaseUrl = "http://localhost:4000/api/events";

  // Fetch Events
  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await fetch(apiBaseUrl);
      if (!response.ok) throw new Error("Failed to connect to Race Control");
      const data = await response.json();
      setEvents(data);
      setIsDemoMode(false);
    } catch (err) {
      console.warn("API Unreachable, switching to Demo Mode", err);
      setEvents(MOCK_EVENTS);
      setIsDemoMode(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-[#ccff00] selection:text-black overflow-x-hidden">
      
      {/* --- BACKGROUND GRAPHICS --- */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-20">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#ccff00] blur-[150px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-600 blur-[150px] rounded-full -translate-x-1/3 translate-y-1/3"></div>
      </div>

      {/* --- NAVBAR --- */}
      <nav className="relative z-50 border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            <span className="text-4xl font-black italic tracking-tighter text-white group-hover:text-[#ccff00] transition-colors duration-500">
              CLG<span className="text-[#ccff00]">.</span>EVTS
            </span>
            <div className="h-6 w-[2px] bg-white/20 rotate-12 mx-2"></div>
            <span className="text-xs font-bold tracking-widest text-white/50 uppercase">Official Schedule</span>
          </div>

          <div className="flex items-center gap-6">
            {isDemoMode && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-mono text-red-400">DEMO MODE</span>
              </div>
            )}
            
            <button 
              onClick={() => fetchEvents()}
              className="p-2 text-white/50 hover:text-white transition-colors duration-300"
              title="Refresh Telemetry"
            >
              <Activity size={20} />
            </button>
          </div>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <header className="relative z-10 pt-20 pb-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-end justify-between gap-8 border-b border-white/10 pb-8">
            <div>
              <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.9]">
                Race <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ccff00] to-white/50">Weekends</span>
              </h1>
              <p className="mt-6 text-xl text-white/60 max-w-xl font-light">
                Full telemetry on all upcoming campus activities. 
                <span className="text-[#ccff00] font-bold"> It's lights out and away we go.</span>
              </p>
            </div>
            
            <div className="flex gap-4">
              <div className="bg-white/5 border border-white/10 p-6 w-40 backdrop-blur-sm">
                <div className="text-[#ccff00] font-mono text-xs mb-1">UPCOMING</div>
                <div className="text-4xl font-black italic">{events.filter(e => new Date(e.startTime) > new Date()).length}</div>
              </div>
              <div className="bg-white/5 border border-white/10 p-6 w-40 backdrop-blur-sm">
                <div className="text-blue-400 font-mono text-xs mb-1">SEASON</div>
                <div className="text-4xl font-black italic">2025</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* --- EVENTS GRID --- */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pb-24">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <div className="w-16 h-16 border-4 border-[#ccff00] border-t-transparent rounded-full animate-spin"></div>
            <p className="font-mono text-[#ccff00] animate-pulse">FETCHING TELEMETRY...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
            {events.map((event, idx) => (
              <EventCard key={event._id || idx} event={event} />
            ))}
          </div>
        )}

        {!loading && events.length === 0 && (
          <div className="text-center py-32 text-white/30">
            <Radio size={48} className="mx-auto mb-4 opacity-50" />
            <h3 className="text-2xl font-bold uppercase italic">No Events Scheduled</h3>
            <p className="font-mono mt-2">Pit lane is quiet.</p>
          </div>
        )}
      </main>

    </div>
  );
}

// --- RENDER APP ---
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);