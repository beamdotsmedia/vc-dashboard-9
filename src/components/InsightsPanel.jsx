import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  Target, 
  Calendar, 
  Zap, 
  BrainCircuit,
  AlertTriangle,
  ArrowUpRight,
  MessageSquare,
  Settings,
  Bot,
  RefreshCcw
} from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

const InsightsPanel = ({ data, kpis }) => {
  const [selectedModel, setSelectedModel] = useState('gemini-1.5-flash');
  const [aiInsights, setAiInsights] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  // 1. Computed Local Insights
  const localInsights = useMemo(() => {
    if (!data.length) return [];

    // Best Product
    const productStats = {};
    data.forEach(item => {
      productStats[item.product] = (productStats[item.product] || 0) + item.revenue;
    });
    const bestProduct = Object.entries(productStats).sort((a,b) => b[1] - a[1])[0];

    // Best Channel
    const channelStats = {};
    data.forEach(item => {
      channelStats[item.channel] = (channelStats[item.channel] || 0) + item.revenue;
    });
    const bestChannel = Object.entries(channelStats).sort((a,b) => b[1] - a[1])[0];

    // Highest Revenue Day
    const dayStats = {};
    data.forEach(item => {
      dayStats[item.date] = (dayStats[item.date] || 0) + item.revenue;
    });
    const bestDay = Object.entries(dayStats).sort((a,b) => b[1] - a[1])[0];

    // Highest Conversion Rate Channel
    const channelCR = {};
    const channelVisitors = {};
    const channelOrders = {};
    data.forEach(item => {
      channelVisitors[item.channel] = (channelVisitors[item.channel] || 0) + item.visitors;
      channelOrders[item.channel] = (channelOrders[item.channel] || 0) + item.orders;
    });
    
    let bestCRChannel = { name: 'N/A', cr: 0 };
    Object.keys(channelVisitors).forEach(ch => {
      const cr = channelVisitors[ch] > 0 ? (channelOrders[ch] / channelVisitors[ch]) * 100 : 0;
      if (cr > bestCRChannel.cr) {
        bestCRChannel = { name: ch, cr };
      }
    });

    return [
      { 
        label: 'Star Performer', 
        value: bestProduct?.[0] || 'N/A', 
        sub: `Driving ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(bestProduct?.[1] || 0)} in revenue`,
        icon: Target,
        color: 'text-blue-500',
        bg: 'bg-blue-50'
      },
      { 
        label: 'Power Channel', 
        value: bestChannel?.[0] || 'N/A', 
        sub: 'Highest revenue contribution',
        icon: TrendingUp,
        color: 'text-emerald-500',
        bg: 'bg-emerald-50'
      },
      { 
        label: 'Peak Performance', 
        value: bestDay?.[0] || 'N/A', 
        sub: 'Day with maximum sales volume',
        icon: Calendar,
        color: 'text-amber-500',
        bg: 'bg-amber-50'
      },
      { 
        label: 'Conversion Hub', 
        value: bestCRChannel.name, 
        sub: `${bestCRChannel.cr.toFixed(1)}% conversion efficiency`,
        icon: Zap,
        color: 'text-purple-500',
        bg: 'bg-purple-50'
      }
    ];
  }, [data]);

  // 2. AI Insights Generation
  const generateAIInsights = async () => {
    // Debugging helpful for users
    console.log("Insights Module - API Key Loaded:", apiKey ? "Yes (Starts with " + apiKey.substring(0, 4) + "...)" : "No");

    if (!apiKey || apiKey === 'your_api_key_here' || apiKey === '') {
      alert("No API Key found. Please add your VITE_GEMINI_API_KEY to the .env file and RESTART the npm dev server.");
      return;
    }

    setIsGenerating(true);
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: selectedModel });

      const prompt = `
        Analyze this SaaS dashboard metrics summary and provide business insights.
        
        DATA SUMMARY:
        - Revenue: ${kpis.totalRevenue}
        - Orders: ${kpis.totalOrders}
        - Profit: ${kpis.totalProfit}
        - AOV: ${kpis.aov}
        - Top Product: ${localInsights[0].value}
        - Best Day: ${localInsights[2].value}

        Return ONLY a JSON object with this exact structure:
        {
          "alerts": ["string", "string"],
          "opportunities": ["string", "string"],
          "suggestions": ["string", "string"]
        }
        Insights must be under 15 words each. No markdown or explanation.
      `;

      const result = await model.generateContent(prompt);
      const text = await result.response.text();
      
      // Powerful extraction to handle markdown JSON wraps or extra text
      const startJson = text.indexOf('{');
      const endJson = text.lastIndexOf('}') + 1;
      
      if (startJson !== -1 && endJson !== -1) {
        const jsonStr = text.substring(startJson, endJson);
        setAiInsights(JSON.parse(jsonStr));
      } else {
        throw new Error("AI response was not in a valid JSON format");
      }
    } catch (error) {
      console.error("AI Insight Generation Failed:", error);
      let errorMsg = error.message;
      if (errorMsg.includes("403") || errorMsg.includes("API_KEY_INVALID")) {
        errorMsg = "Invalid API Key. Please check your key in the .env file.";
      } else if (errorMsg.includes("429")) {
        errorMsg = "Rate limit reached. Please wait a minute before trying again.";
      }
      alert(`Generation Error: ${errorMsg}`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Local Insights Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {localInsights.map((insight, idx) => (
          <div key={idx} className="flex items-center gap-4 rounded-xl border border-border bg-white p-4 shadow-sm dark:bg-card transition-hover hover:shadow-md">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${insight.bg} ${insight.color}`}>
              <insight.icon size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{insight.label}</p>
              <h4 className="text-sm font-bold text-foreground truncate max-w-[120px]">{insight.value}</h4>
              <p className="text-[10px] text-muted-foreground leading-tight">{insight.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* AI Insights Section */}
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 backdrop-blur-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <BrainCircuit size={22} />
            </div>
            <div>
              <h3 className="text-lg font-bold tracking-tight">AI Business Consultant</h3>
              <p className="text-xs text-muted-foreground font-medium">Fueled by Google Gemini</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
             <button 
              onClick={() => setShowSettings(!showSettings)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-white text-muted-foreground hover:bg-muted transition-colors"
            >
              <Settings size={18} />
            </button>
            <button 
              onClick={generateAIInsights}
              disabled={isGenerating}
              className="flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 disabled:opacity-50"
            >
              {isGenerating ? <RefreshCcw className="h-4 w-4 animate-spin" /> : <Zap size={16} />}
              {aiInsights ? 'Refresh Analysis' : 'Generate Insights'}
            </button>
          </div>
        </div>

        {showSettings && (
          <div className="mb-6 rounded-xl border border-border bg-white p-4 shadow-sm animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase text-muted-foreground">Consultant Settings</h4>
              <div className="flex items-center gap-2 px-2 py-1 rounded bg-emerald-50 text-emerald-600 border border-emerald-100">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] font-bold">.env Connected</span>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-muted-foreground">Model Selection</label>
                  <span className="text-[10px] text-amber-600 font-medium">Free Tier: ~15 RPM Limit</span>
                </div>
                <select 
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 appearance-none"
                >
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash (Recommended Default)</option>
                  <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash (Fast Experimental)</option>
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Optimized Stable)</option>
                  <option value="gemini-3.1-flash">Gemini 3.1 Flash (Latest Preview)</option>
                </select>
                <p className="mt-2 text-[10px] text-muted-foreground italic leading-tight">
                  Only highly efficient Flash models are shown to ensure compatibility with your **Google AI Studio Free Tier**.
                </p>
              </div>
            </div>
          </div>
        )}

        {aiInsights ? (
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-rose-100 bg-white p-4 shadow-sm transition-all hover:shadow-md">
              <div className="mb-3 flex items-center gap-2 text-rose-600">
                <AlertTriangle size={18} />
                <h5 className="text-sm font-bold">Alerts</h5>
              </div>
              <ul className="space-y-2">
                {aiInsights.alerts.map((msg, i) => (
                  <li key={i} className="flex gap-2 text-xs text-muted-foreground leading-relaxed">
                    <span className="mt-1.5 h-1 w-1 rounded-full bg-rose-400 shrink-0"></span>
                    {msg}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-white p-4 shadow-sm transition-all hover:shadow-md">
              <div className="mb-3 flex items-center gap-2 text-emerald-600">
                <ArrowUpRight size={18} />
                <h5 className="text-sm font-bold">Opportunities</h5>
              </div>
              <ul className="space-y-2">
                {aiInsights.opportunities.map((msg, i) => (
                  <li key={i} className="flex gap-2 text-xs text-muted-foreground leading-relaxed">
                    <span className="mt-1.5 h-1 w-1 rounded-full bg-emerald-400 shrink-0"></span>
                    {msg}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm transition-all hover:shadow-md">
              <div className="mb-3 flex items-center gap-2 text-blue-600">
                <MessageSquare size={18} />
                <h5 className="text-sm font-bold">Suggestions</h5>
              </div>
              <ul className="space-y-2">
                {aiInsights.suggestions.map((msg, i) => (
                  <li key={i} className="flex gap-2 text-xs text-muted-foreground leading-relaxed">
                    <span className="mt-1.5 h-1 w-1 rounded-full bg-blue-400 shrink-0"></span>
                    {msg}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Bot className="mb-3 h-12 w-12 text-primary/20" />
            <h4 className="text-sm font-bold text-primary/60">Ready for Intelligence?</h4>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">The consultant will analyze your business metrics via your secured .env API key.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InsightsPanel;
