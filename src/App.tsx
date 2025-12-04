// @ts-nocheck
import React, { useState, useEffect, useRef } from 'react';
import { Send, Shield, Lock, Zap, CheckCircle, AlertTriangle, Terminal, CreditCard, User, ChevronRight, Activity } from 'lucide-react';

/**
 * MOCKED MTN BACKEND LOGIC
 * This simulates the "Invisible Rail" logic running on the server/blockchain.
 */
const MTN_CONSTANTS = {
  AGENT_ID: "agent_aura_007",
  USER_LIMIT: 1000,
  ALLOWED_CATEGORIES: ["travel", "hotel", "dining"],
  VELOCITY_LIMIT: 3
};

class MTNPolicyEngine {
  constructor() {
    this.txCount = 0;
  }

  async verifyKYA(agentId) {
    await new Promise(r => setTimeout(r, 800)); // Network latency
    return agentId === MTN_CONSTANTS.AGENT_ID;
  }

  async checkPolicy(amount, category) {
    await new Promise(r => setTimeout(r, 800));
    if (amount > MTN_CONSTANTS.USER_LIMIT) return { ok: false, reason: "Exceeds Spending Limit" };
    if (!MTN_CONSTANTS.ALLOWED_CATEGORIES.includes(category)) return { ok: false, reason: "Merchant Category Not Allowed" };
    return { ok: true };
  }

  async checkVelocity() {
    await new Promise(r => setTimeout(r, 600));
    this.txCount++;
    if (this.txCount > MTN_CONSTANTS.VELOCITY_LIMIT) return { ok: false, reason: "Velocity Circuit Breaker Triggered" };
    return { ok: true };
  }

  async executeAtomicSettlement(amount) {
    await new Promise(r => setTimeout(r, 1200)); // Simulation of Lock & Mint
    return { txId: "0x" + Math.random().toString(16).substr(2, 8).toUpperCase() };
  }
}

const mtnEngine = new MTNPolicyEngine();

/**
 * MAIN APP COMPONENT
 */
export default function AuraApp() {
  // UI State
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { id: 1, sender: 'agent', text: "Hello, I'm Aura. I can book travel and dining using your Mastercard Agent Wallet. What can I do for you?" }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [devMode, setDevMode] = useState(false); // Toggles the "VP Technical View"
  
  // MTN Rail State (For Visualization)
  const [railStatus, setRailStatus] = useState('idle'); // idle, checking, settling, success, error
  const [logs, setLogs] = useState([]);
  const [steps, setSteps] = useState({
    kya: 'pending',    // pending, active, success, error
    policy: 'pending',
    velocity: 'pending',
    settlement: 'pending'
  });

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, logs]);

  const addLog = (msg) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: userMsg }]);
    
    // Simulate AI Intent Parsing
    setIsProcessing(true);
    setRailStatus('checking');
    addLog(`Received Intent: "${userMsg}"`);
    
    // Simple mock "Intent Parsing" logic
    let intent = { amount: 0, category: 'unknown', merchant: 'unknown' };
    
    if (userMsg.toLowerCase().includes("hotel") || userMsg.toLowerCase().includes("book")) {
        // Happy Path Scenario
        intent = { amount: 850, category: 'hotel', merchant: 'Grand Hotel' };
        setMessages(prev => [...prev, { 
            id: Date.now() + 1, 
            sender: 'agent', 
            text: `I found a Deluxe Room at the Grand Hotel for $850. Initiating secure booking...` 
        }]);
    } else if (userMsg.toLowerCase().includes("crypto") || userMsg.toLowerCase().includes("bitcoin")) {
        // Policy Violation Scenario
        intent = { amount: 500, category: 'crypto', merchant: 'Coinbase' };
        setMessages(prev => [...prev, { 
            id: Date.now() + 1, 
            sender: 'agent', 
            text: `Buying $500 of Bitcoin. Initiating...` 
        }]);
    } else {
        // Fallback
        setIsProcessing(false);
        setRailStatus('idle');
        setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'agent', text: "I can help you book hotels or dining. Try 'Book a hotel for tonight'." }]);
        return;
    }

    // --- EXECUTE MTN RAILS FLOW ---
    
    // Step 1: KYA
    setSteps(s => ({ ...s, kya: 'active' }));
    addLog("MTN Layer A: Verifying Agent Signature (TEE Attestation)...");
    const kyaValid = await mtnEngine.verifyKYA(MTN_CONSTANTS.AGENT_ID);
    
    if (kyaValid) {
        setSteps(s => ({ ...s, kya: 'success', policy: 'active' }));
        addLog("KYA Verified: Agent 'aura_007' is trusted.");
    } else {
        setSteps(s => ({ ...s, kya: 'error' }));
        failTransaction("KYA Verification Failed");
        return;
    }

    // Step 2: Policy Engine
    addLog(`MTN Layer B: Policy Check for Category '${intent.category}' & Limit $${intent.amount}...`);
    const policyResult = await mtnEngine.checkPolicy(intent.amount, intent.category);
    
    if (policyResult.ok) {
        setSteps(s => ({ ...s, policy: 'success', velocity: 'active' }));
        addLog("Policy Engine: APPROVED. Within limits & category.");
    } else {
        setSteps(s => ({ ...s, policy: 'error' }));
        failTransaction(`Policy Violation: ${policyResult.reason}`);
        return;
    }

    // Step 3: Velocity Check
    addLog("MTN Layer B: Checking Circuit Breaker (Velocity)...");
    const velocityResult = await mtnEngine.checkVelocity();
    
    if (velocityResult.ok) {
        setSteps(s => ({ ...s, velocity: 'success', settlement: 'active' }));
        addLog("Velocity Check: PASSED.");
    } else {
        setSteps(s => ({ ...s, velocity: 'error' }));
        failTransaction(`Circuit Breaker: ${velocityResult.reason}`);
        return;
    }

    // Step 4: Atomic Settlement
    setRailStatus('settling');
    addLog("MTN Layer C: Locking Funds (JPM) -> Minting TCBM -> Atomic Swap...");
    const settlement = await mtnEngine.executeAtomicSettlement(intent.amount);
    
    setSteps(s => ({ ...s, settlement: 'success' }));
    addLog(`Settlement Finalized. TxHash: ${settlement.txId}`);
    addLog("Burning TCBM Tokens -> Releasing Fiat to Merchant.");
    
    // Final Success Message
    setRailStatus('success');
    setIsProcessing(false);
    setMessages(prev => [...prev, { 
        id: Date.now() + 2, 
        sender: 'agent', 
        type: 'receipt',
        data: { merchant: intent.merchant, amount: intent.amount, txId: settlement.txId },
        text: "Booking confirmed!" 
    }]);
    
    // Reset rail visualization after a delay
    setTimeout(() => {
        if (!devMode) setRailStatus('idle'); 
        resetSteps();
    }, 8000);
  };

  const failTransaction = (reason) => {
      setRailStatus('error');
      setIsProcessing(false);
      addLog(`TRANSACTION BLOCKED: ${reason}`);
      setMessages(prev => [...prev, { 
          id: Date.now() + 2, 
          sender: 'agent', 
          type: 'error',
          text: `I couldn't complete that transaction. The MTN Policy Engine blocked it: ${reason}` 
      }]);
      setTimeout(() => {
          if (!devMode) setRailStatus('idle');
          resetSteps();
      }, 5000);
  };

  const resetSteps = () => {
      setSteps({ kya: 'pending', policy: 'pending', velocity: 'pending', settlement: 'pending' });
  };

  // --- RENDER HELPERS ---

  const StepIcon = ({ status, activeIcon: Icon }) => {
      if (status === 'success') return <CheckCircle className="w-5 h-5 text-green-500" />;
      if (status === 'error') return <AlertTriangle className="w-5 h-5 text-red-500" />;
      if (status === 'active') return <Activity className="w-5 h-5 text-blue-500 animate-pulse" />;
      return <Icon className="w-5 h-5 text-gray-400" />;
  };

  const StepLine = ({ status }) => (
      <div className={`h-8 w-0.5 ml-2.5 my-1 ${status === 'success' ? 'bg-green-500' : status === 'error' ? 'bg-red-500' : 'bg-gray-200'}`}></div>
  );

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-gray-800 overflow-hidden">
      
      {/* LEFT: MAIN CHAT INTERFACE */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${devMode ? 'w-2/3' : 'w-full'}`}>
        
        {/* Header */}
        <header className="bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-orange-400 to-rose-500 flex items-center justify-center text-white font-bold text-lg shadow-md">
                A
            </div>
            <div>
                <h1 className="font-bold text-lg leading-tight">Aura Concierge</h1>
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    Powered by Mastercard Agent Pay
                </div>
            </div>
          </div>
          
          <button 
            onClick={() => setDevMode(!devMode)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${devMode ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
          >
            <Terminal className="w-3 h-3" />
            {devMode ? 'Dev Mode: ON' : 'Dev Mode: OFF'}
          </button>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm ${msg.sender === 'user' ? 'bg-gray-900 text-white rounded-br-none' : 'bg-white border border-gray-100 rounded-bl-none'}`}>
                
                {msg.type === 'receipt' ? (
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 text-green-600 font-bold border-b pb-2 border-gray-100">
                            <CheckCircle className="w-5 h-5" />
                            Booking Confirmed
                        </div>
                        <p className="text-gray-600 text-sm">Payment successfully processed via MTN Rails.</p>
                        <div className="bg-gray-50 p-3 rounded-lg text-xs space-y-1 border border-gray-100">
                            <div className="flex justify-between"><span>Merchant:</span> <span className="font-medium">{msg.data.merchant}</span></div>
                            <div className="flex justify-between"><span>Total:</span> <span className="font-medium">${msg.data.amount}</span></div>
                            <div className="flex justify-between text-gray-400"><span>TxID:</span> <span className="font-mono">{msg.data.txId}</span></div>
                        </div>
                    </div>
                ) : msg.type === 'error' ? (
                    <div className="flex items-start gap-3 text-red-600">
                        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                        <div>{msg.text}</div>
                    </div>
                ) : (
                    <div>{msg.text}</div>
                )}
                
              </div>
            </div>
          ))}
          {isProcessing && (
             <div className="flex justify-start">
               <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-none p-4 shadow-sm flex items-center gap-2">
                 <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                 <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                 <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
               </div>
             </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t">
          <div className="max-w-4xl mx-auto relative">
             <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask Aura to book something (e.g., 'Book a hotel for $850')..."
                className="w-full pl-5 pr-12 py-3.5 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-200 transition-all text-sm"
                disabled={isProcessing}
             />
             <button 
                onClick={handleSend}
                disabled={isProcessing || !input.trim()}
                className={`absolute right-2 top-2 p-1.5 rounded-lg transition-all ${isProcessing || !input.trim() ? 'text-gray-400' : 'text-orange-500 hover:bg-orange-50'}`}
             >
                <Send className="w-5 h-5" />
             </button>
          </div>
          <div className="text-center mt-2">
              <span className="text-[10px] text-gray-400">Try phrases like: "Book hotel $850" or "Buy crypto" (to see it fail)</span>
          </div>
        </div>
      </div>

      {/* RIGHT: MTN TRUST CENTER (Visualizer) */}
      <div className={`border-l bg-white flex flex-col transition-all duration-500 ease-in-out ${devMode ? 'w-96 translate-x-0' : 'w-0 translate-x-full opacity-0 overflow-hidden'}`}>
        
        <div className="p-5 border-b bg-gray-50">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">
                <Shield className="w-5 h-5 text-orange-500" />
                MTN Trust Center
            </h2>
            <p className="text-xs text-gray-500 mt-1">Real-time visualization of the Agentic Policy Engine & Settlement Rails.</p>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
            
            {/* Steps Visualization */}
            <div className="space-y-0 relative">
                
                {/* Step 1: KYA */}
                <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${steps.kya === 'active' ? 'border-blue-500 bg-blue-50' : steps.kya === 'success' ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
                            <StepIcon status={steps.kya} activeIcon={User} />
                        </div>
                        <StepLine status={steps.kya} />
                    </div>
                    <div className={`pt-1 transition-opacity duration-300 ${steps.kya === 'pending' ? 'opacity-40' : 'opacity-100'}`}>
                        <h3 className="text-sm font-semibold">Know Your Agent (KYA)</h3>
                        <p className="text-xs text-gray-500">Verifying Agent Identity & TEE Signature</p>
                    </div>
                </div>

                {/* Step 2: Policy */}
                <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${steps.policy === 'active' ? 'border-blue-500 bg-blue-50' : steps.policy === 'success' ? 'border-green-500 bg-green-50' : steps.policy === 'error' ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}>
                            <StepIcon status={steps.policy} activeIcon={Lock} />
                        </div>
                        <StepLine status={steps.policy} />
                    </div>
                    <div className={`pt-1 transition-opacity duration-300 ${steps.policy === 'pending' ? 'opacity-40' : 'opacity-100'}`}>
                        <h3 className="text-sm font-semibold">Policy Engine</h3>
                        <p className="text-xs text-gray-500">Checking Spending Limits & Merchant Category</p>
                    </div>
                </div>

                {/* Step 3: Velocity */}
                <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${steps.velocity === 'active' ? 'border-blue-500 bg-blue-50' : steps.velocity === 'success' ? 'border-green-500 bg-green-50' : steps.velocity === 'error' ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}>
                            <StepIcon status={steps.velocity} activeIcon={Zap} />
                        </div>
                        <StepLine status={steps.velocity} />
                    </div>
                    <div className={`pt-1 transition-opacity duration-300 ${steps.velocity === 'pending' ? 'opacity-40' : 'opacity-100'}`}>
                        <h3 className="text-sm font-semibold">Circuit Breaker</h3>
                        <p className="text-xs text-gray-500">Analyzing Transaction Velocity (Fraud)</p>
                    </div>
                </div>

                {/* Step 4: Settlement */}
                <div className="flex gap-4">
                    <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${steps.settlement === 'active' ? 'border-blue-500 bg-blue-50' : steps.settlement === 'success' ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
                            <StepIcon status={steps.settlement} activeIcon={CreditCard} />
                        </div>
                    </div>
                    <div className={`pt-1 transition-opacity duration-300 ${steps.settlement === 'pending' ? 'opacity-40' : 'opacity-100'}`}>
                        <h3 className="text-sm font-semibold">Atomic Settlement</h3>
                        <p className="text-xs text-gray-500">Lock JPM Funds → Mint TCBM → Burn</p>
                    </div>
                </div>

            </div>

            {/* Live Logs Console */}
            <div className="mt-8 bg-gray-900 rounded-lg p-3 font-mono text-[10px] text-green-400 h-64 overflow-y-auto shadow-inner">
                <div className="sticky top-0 bg-gray-900 pb-2 mb-2 border-b border-gray-800 font-bold text-gray-400 flex justify-between">
                    <span>MTN_NODE_LOGS</span>
                    <Activity className="w-3 h-3 animate-pulse" />
                </div>
                {logs.length === 0 ? (
                    <span className="text-gray-600 italic">Waiting for transaction intent...</span>
                ) : (
                    logs.map((log, i) => <div key={i} className="mb-1.5 break-words">{log}</div>)
                )}
                <div ref={chatEndRef}></div>
            </div>

        </div>
      </div>

    </div>
  );
}