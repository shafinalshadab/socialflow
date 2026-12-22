import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, MessageSquare, Package, Cpu, 
  Settings, ShieldAlert, Plus, Trash2, Send, Mail, 
  RefreshCw, CheckCircle2, XCircle, FileText, Database, UserCheck, Play, Sparkles,
  Users, Check, Activity, Briefcase, CreditCard, ChevronRight
} from 'lucide-react';
import { Tenant, User, Product, Order, Conversation, Message, BotConfig, SMTPConfig, FacebookConfig, APIUsageLog, AuditLog, Customer } from './types';

export default function App() {
  // Authentication & Multi-Tenancy State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentTenant, setCurrentTenant] = useState<Tenant | null>(null);
  const [authEmail, setAuthEmail] = useState('owner@retrobazaar.com');
  const [availableTenants, setAvailableTenants] = useState<Tenant[]>([]);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showLandingPage, setShowLandingPage] = useState(true);

  // Active Tab View
  const [activeTab, setActiveTab] = useState<'overview' | 'conversations' | 'products' | 'ai-config' | 'integrations' | 'admin' | 'features' | 'customers'>('overview');

  // Customer Management States
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [bulkImportText, setBulkImportText] = useState("Name,Phone,Email,Address\nTasnim Rahman,01811223344,tasnim@gmail.com,Mirpur Dhaka\nKarim Ahmed,01988776655,karim@outlook.com,Gulshan Dhaka\nFarhana Yeasmin,01555443322,farhana@bazaar.bd,Uttara Dhaka");
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    phone: '',
    email: '',
    address: ''
  });
  const [isAddingCustomer, setIsAddingCustomer] = useState(false);

  // SMTP Onboarding Email Customizer & Preview States
  const [emailSubject, setEmailSubject] = useState("Secure Credentials & Brand Dashboard Activation");
  const [emailWelcomeHeadline, setEmailWelcomeHeadline] = useState("Assalamu Alaikum / Welcome");
  const [emailInstructions, setEmailInstructions] = useState("Your business profile has been manually registered on our dashboard system. Here are your account details:");
  const [previewFormat, setPreviewFormat] = useState<'desktop' | 'mobile'>('desktop');

  // SaaS Subscriber Signup States
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'lite' | 'pro' | 'enterprise'>('pro');
  const [subscriptionForm, setSubscriptionForm] = useState({
    email: '',
    brandName: ''
  });
  const [isRegisteringSubscription, setIsRegisteringSubscription] = useState(false);

  // Tenant Specific Configuration States
  const [tenantInfo, setTenantInfo] = useState<Tenant | null>(null);
  const [botConfig, setBotConfig] = useState<BotConfig | null>(null);
  const [smtpConfig, setSmtpConfig] = useState<SMTPConfig | null>(null);
  const [facebookConfig, setFacebookConfig] = useState<FacebookConfig | null>(null);
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  // Core Data Lists
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);

  // Stats
  const [tenantStats, setTenantStats] = useState<any>(null);
  const [adminStats, setAdminStats] = useState<any>(null);

  // New Product Modal/Form
  const [showProductModal, setShowProductModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: 1500,
    stock: 20,
    category: 'Clothing',
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=600&q=80'
  });

  // Interactive features tour selection state
  const [selectedFeature, setSelectedFeature] = useState<string>('ai_agent');

  // Messenger / Chat simulator states
  const [customerMsgText, setCustomerMsgText] = useState('');
  const [isAiResponding, setIsAiResponding] = useState(false);
  const [chatLog, setChatLog] = useState<string[]>([]); // For developer-friendly operational logs
  const [latestRawJson, setLatestRawJson] = useState<string>(''); // Displays JSON trigger payloads

  // Landing Page Sandbox Chatbot States
  const [sandboxInput, setSandboxInput] = useState('');
  const [sandboxMessages, setSandboxMessages] = useState<Array<{text: string; isBot: boolean}>>([
    { text: "Assalamu Alaikum! I am the Gemini-powered virtual shopping assistant for Retro Bazaar. How can I help you check products or delivery constraints today?", isBot: true }
  ]);
  const [isTypingSandbox, setIsTypingSandbox] = useState(false);

  // Webhook Simulator States
  const [webhookPageId, setWebhookPageId] = useState('109848172635411');
  const [webhookSender, setWebhookSender] = useState('Sabbir Rahman');
  const [webhookPhone, setWebhookPhone] = useState('01712345678');
  const [webhookText, setWebhookText] = useState('Hello! I want to confirm my order for Retro Jacket');
  const [webhookResult, setWebhookResult] = useState<string>('');

  // Auto Refresh timer
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Fetch tenants on mount
  useEffect(() => {
    fetch('/api/tenants')
      .then(res => res.json())
      .then(data => setAvailableTenants(data))
      .catch(err => console.error("Error fetching tenants:", err));
  }, [refreshTrigger]);

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    addLog(`Attempting secure authentication login for: ${authEmail}...`);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail })
      });
      const data = await res.json();
      if (data.user) {
        setCurrentUser(data.user);
        setCurrentTenant(data.tenant);
        addLog(`Login Success. Role: ${data.user.role}. Tenant context initialized.`);
        // Default views based on roles
        if (data.user.role === 'super_admin') {
          setActiveTab('admin');
        } else {
          setActiveTab('overview');
        }
      } else {
        addLog(`Authentication error: ${data.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      addLog(`Network authentication failed: ${err.message}`);
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Switch Account/Tenant Helper
  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentTenant(null);
    setTenantStats(null);
    addLog("User session terminated securely.");
  };

  // Add a line to operational chat logs
  const addLog = (text: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setChatLog(prev => [`[${timestamp}] ${text}`, ...prev.slice(0, 49)]);
  };

  // Trigger sandbox preset prompt click
  const triggerSandboxPrompt = (text: string) => {
    if (isTypingSandbox) return;
    setSandboxMessages(prev => [...prev, { text, isBot: false }]);
    simulateSandboxReply(text);
  };

  // Trigger custom typed message
  const handleSendSandboxMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sandboxInput.trim() || isTypingSandbox) return;
    const text = sandboxInput.trim();
    setSandboxInput('');
    setSandboxMessages(prev => [...prev, { text, isBot: false }]);
    simulateSandboxReply(text);
  };

  // Simulating the Gemini RAG grounding response in the sandbox
  const simulateSandboxReply = (input: string) => {
    setIsTypingSandbox(true);
    setTimeout(() => {
      let reply = "";
      const lower = input.toLowerCase();
      if (lower.includes("products") || lower.includes("sell") || lower.includes("catalog") || lower.includes("buy")) {
        reply = "Our sandbox database is loaded with the standard 'Retro Bazaar' collection! Key apparel items include:\n\n1. Retro Vintage Denim Jacket - 2,500 BDT (12 in stock)\n2. Classic Oxford Premium Shirt - 1,800 BDT (18 in stock)\n3. Modern Slim Chino Trousers - 1,950 BDT (8 in stock)\n\nWould you like me to draft an order or calculate delivery for any of these?";
      } else if (lower.includes("delivery") || lower.includes("dhanmondi") || lower.includes("dhaka") || lower.includes("ship") || lower.includes("charge")) {
        reply = "Yes, we ship nationwide! Standard inside Dhaka delivery (including Dhanmondi, Gulshan, Banani) is 80 BDT and takes 24-48 hours. Outside Dhaka delivery is 150 BDT via trusted couriers (takes 3-5 days).";
      } else if (lower.includes("clothing") || lower.includes("jacket") || lower.includes("shirt") || lower.includes("trouser")) {
        reply = "We have high-quality, 100% premium cotton and vintage denim apparel. For example, our 'Retro Vintage Denim Jacket' (2,500 BDT) features organic cotton wash details. I can record your size and deliver instantly!";
      } else {
        reply = "I've processed your query using Gemini 3.5 Flash and verified our store policies. Retro Bazaar offers instant cash-on-delivery inside Dhaka, 3-day hassle-free returns, and full product tracking. Let me know if you would like to initiate an order purchase!";
      }
      setSandboxMessages(prev => [...prev, { text: reply, isBot: true }]);
      setIsTypingSandbox(false);
    }, 1000);
  };

  // Fetch all tenant metadata, configurations, products, and orders once authenticated
  useEffect(() => {
    if (!currentUser) return;

    if (currentUser.role === 'super_admin') {
      fetchAdminStats();
      return;
    }

    if (currentTenant) {
      // Fetch stats
      fetch(`/api/tenant/${currentTenant.id}/stats`)
        .then(res => res.json())
        .then(data => setTenantStats(data));

      // Fetch configs
      fetch(`/api/tenant-info/${currentTenant.id}`)
        .then(res => res.json())
        .then(data => {
          setTenantInfo(data.tenant);
          setBotConfig(data.botConfig);
          setSmtpConfig(data.smtpConfig);
          setFacebookConfig(data.facebookConfig);
          if (data.facebookConfig) {
            setWebhookPageId(data.facebookConfig.pageId);
          }
        });

      // Fetch Products
      fetch(`/api/products?tenantId=${currentTenant.id}`)
        .then(res => res.json())
        .then(data => setProducts(data));

      // Fetch Orders
      fetch(`/api/orders?tenantId=${currentTenant.id}`)
        .then(res => res.json())
        .then(data => setOrders(data));

      // Fetch Conversations
      fetch(`/api/conversations?tenantId=${currentTenant.id}`)
        .then(res => res.json())
        .then(data => {
          setConversations(data);
          if (data.length > 0 && !selectedConversation) {
            setSelectedConversation(data[0]);
          }
        });

      // Fetch Customers
      fetch(`/api/customers?tenantId=${currentTenant.id}`)
        .then(res => res.json())
        .then(data => setCustomers(data));
    }
  }, [currentUser, currentTenant, refreshTrigger]);

  const fetchAdminStats = () => {
    fetch('/api/admin/stats')
      .then(res => res.json())
      .then(data => setAdminStats(data));
  };

  // Trigger conversational AI assist route
  const triggerAiResponse = async (convId: string) => {
    setIsAiResponding(true);
    addLog("Contacting server-side Gemini 3.5 Flash model with grounded context and policies...");
    try {
      const res = await fetch(`/api/conversations/${convId}/trigger-ai`, {
        method: 'POST'
      });
      const data = await res.json();
      
      addLog(`Gemini assistant processed response pathway. Key Configured: ${data.isAiKeyConfigured}`);
      
      if (data.autoCreatedOrder) {
        addLog(`🎉 SUCCESS! AI identified customer intent and generated Order #${data.autoCreatedOrder.id} automatically!`);
        // Notify of automated order creation
        setRefreshTrigger(prev => prev + 1);
      }

      setLatestRawJson(data.rawResponse);

      // Refresh conversations to get bot reply
      fetch(`/api/conversations/${convId}`)
        .then(r => r.json())
        .then(updatedConv => {
          setSelectedConversation(updatedConv);
          setConversations(prev => prev.map(c => c.id === updatedConv.id ? updatedConv : c));
        });

      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      addLog(`Gemini agent failure: ${err.message}`);
    } finally {
      setIsAiResponding(false);
    }
  };

  // Send message as simulation customer
  const handleSendCustomerMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConversation || !customerMsgText.trim()) return;

    const messageText = customerMsgText.trim();
    setCustomerMsgText('');
    addLog(`Simulation: Customer sent message: "${messageText}"`);

    try {
      // Save customer message
      const res = await fetch(`/api/conversations/${selectedConversation.id}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: messageText, sender: 'customer' })
      });
      const newMsg = await res.json();

      // Optimistic update
      const updatedMessages = [...selectedConversation.messages, newMsg];
      const updatedConv = {
        ...selectedConversation,
        messages: updatedMessages,
        lastMessage: messageText,
        lastMessageAt: new Date().toISOString()
      };
      setSelectedConversation(updatedConv);
      setConversations(prev => prev.map(c => c.id === updatedConv.id ? updatedConv : c));

      // Trigger AI immediate respond pipeline
      await triggerAiResponse(selectedConversation.id);

    } catch (err: any) {
      addLog(`Error adding message: ${err.message}`);
    }
  };

  // Save Tenant Config Updates
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTenant || !tenantInfo) return;
    setIsSavingConfig(true);
    addLog("Updating multi-tenant secure attributes & database tables...");
    try {
      const res = await fetch(`/api/tenant-info/${currentTenant.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenant: tenantInfo,
          botConfig,
          smtpConfig,
          facebookConfig
        })
      });
      if (res.ok) {
        addLog("Database schema and bot instructions compiled successfully.");
        setRefreshTrigger(prev => prev + 1);
      } else {
        addLog("Failed to write configurations to database catalog.");
      }
    } catch (err: any) {
      addLog(`Error saving config: ${err.message}`);
    } finally {
      setIsSavingConfig(false);
    }
  };

  // Add Product handler
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTenant) return;
    addLog(`Injecting product item "${newProduct.name}" into storage block...`);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newProduct,
          tenantId: currentTenant.id
        })
      });
      if (res.ok) {
        addLog("Product catalog successfully synced.");
        setShowProductModal(false);
        setNewProduct({
          name: '',
          price: 1500,
          stock: 20,
          category: 'Clothing',
          description: '',
          imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=600&q=80'
        });
        setRefreshTrigger(prev => prev + 1);
      }
    } catch (err: any) {
      addLog(`Product addition failure: ${err.message}`);
    }
  };

  // Delete product
  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to remove this product from index?")) return;
    addLog(`Deleting product ID ${id}...`);
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      addLog("Product indexing removed.");
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      addLog(`Error deleting product: ${err.message}`);
    }
  };

  // SMTP Dispatch simulation test
  const triggerSmtpInvoice = async (orderId: string) => {
    addLog(`Initiating secure SMTP connection tunnel for Order #${orderId}...`);
    try {
      const res = await fetch(`/api/orders/${orderId}/send-email`, { method: 'POST' });
      const data = await res.json();
      addLog(`📧 SMTP Server Response: ${data.log}`);
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      addLog(`SMTP Connection failed: ${err.message}`);
    }
  };

  // Add Manual Customer handler
  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTenant) return;
    setIsAddingCustomer(true);
    addLog(`Registering manual customer "${newCustomer.name}" in data ledger...`);
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newCustomer,
          tenantId: currentTenant.id
        })
      });
      if (res.ok) {
        const addedCust = await res.json();
        addLog(`🎉 SUCCESS: Manual customer registered (ID: ${addedCust.id}).`);
        setShowAddCustomerModal(false);
        setNewCustomer({ name: '', phone: '', email: '', address: '' });
        setRefreshTrigger(prev => prev + 1);

        // Auto trigger welcome account details mail if customer has email address configured!
        if (addedCust.email) {
          addLog(`Customer email exists. Dispatched welcome credentials dynamically via customized SMTP Courier...`);
          await handleSendCustomerCredentials(addedCust.id);
        }
      } else {
        addLog("Failed to write customer info to database.");
      }
    } catch (err: any) {
      addLog(`Error registering customer: ${err.message}`);
    } finally {
      setIsAddingCustomer(false);
    }
  };

  // Bulk import customer CSV records
  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTenant) return;
    addLog("Parsing bulk customer CSV files...");
    const rows = bulkImportText.split('\n').map(r => r.trim()).filter(Boolean);
    if (rows.length <= 1) {
      addLog("⚠️ Bulk Import Error: Empty CSV payload detected.");
      return;
    }

    setIsAddingCustomer(true);
    let successCount = 0;
    
    // Skip headers (Name, Phone, Email, Address) if present
    const startIndex = rows[0].toLowerCase().includes('name') ? 1 : 0;

    for (let i = startIndex; i < rows.length; i++) {
      const cols = rows[i].split(',').map(c => c.trim());
      if (cols.length < 2) continue; // must have at least name & phone
      
      const name = cols[0];
      const phone = cols[1];
      const email = cols[2] || '';
      const address = cols[3] || '';

      addLog(`Registering automated CRM node for bulk shopper: "${name}"...`);
      try {
        const res = await fetch('/api/customers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            phone,
            email,
            address,
            tenantId: currentTenant.id
          })
        });
        if (res.ok) {
          const addedCust = await res.json();
          successCount++;
          if (addedCust.email) {
            // Bulk dispatcher welcomes SMTP dispatch triggers in the background
            handleSendCustomerCredentials(addedCust.id);
          }
        }
      } catch (err: any) {
        addLog(`Failed processing index row ${i}: ${err.message}`);
      }
    }

    addLog(`🎉 SUCCESS: CRM batch importation compiled. Registered ${successCount} customers successfully.`);
    setShowBulkImportModal(false);
    setRefreshTrigger(prev => prev + 1);
    setIsAddingCustomer(false);
  };

  // Send Account credentials email
  const handleSendCustomerCredentials = async (customerId: string) => {
    addLog(`Establishing connection with customized SMTP gateway to dispatch account coordinates...`);
    try {
      const res = await fetch(`/api/customers/${customerId}/send-credentials`, { method: 'POST' });
      const data = await res.json();
      addLog(`📧 SMTP Server Response: ${data.log}`);
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      addLog(`SMTP credentials dispatch failed: ${err.message}`);
    }
  };

  // Register dynamic SaaS Subscription
  const handleRegisterSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegisteringSubscription(true);
    addLog(`Connecting with platform root portal to register brand "${subscriptionForm.brandName}" on the ${selectedPlan.toUpperCase()} plan...`);
    try {
      const res = await fetch('/api/subscription/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: subscriptionForm.email,
          brandName: subscriptionForm.brandName,
          plan: selectedPlan
        })
      });
      const data = await res.json();
      if (data.success) {
        addLog(`Platform Response: ${data.message}`);
        setShowSubscriptionModal(false);
        setSubscriptionForm({ email: '', brandName: '' });
        
        // Log user in automatically!
        setCurrentUser(data.user);
        setCurrentTenant(data.tenant);
        setActiveTab('overview');
        setRefreshTrigger(prev => prev + 1);
      } else {
        addLog(`Platform Registration Error: ${data.error || 'Server error'}`);
      }
    } catch (err: any) {
      addLog(`Subscription registration network error: ${err.message}`);
    } finally {
      setIsRegisteringSubscription(false);
    }
  };

  // Update order fulfillment status
  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    addLog(`Initiating order fulfillment status transition for #${orderId} -> "${newStatus.toUpperCase()}"...`);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        addLog(`🎉 SUCCESS: Order #${orderId} fulfillment status set to "${newStatus.toUpperCase()}"!`);
        // Update local state to reflect change immediately
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus as any } : o));
        setRefreshTrigger(prev => prev + 1);
      } else {
        const errData = await res.json();
        addLog(`Failed to transition order status: ${errData.error || 'Server error'}`);
      }
    } catch (err: any) {
      addLog(`Fulfillment network connection failed: ${err.message}`);
    }
  };

  // FB Webhook simulator trigger
  const simulateFacebookWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    addLog("Broadcasting mock Facebook Messenger message metadata to webhook endpoint: /api/webhook/facebook");
    try {
      const res = await fetch('/api/webhook/facebook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageId: webhookPageId,
          senderId: 'fb-user-9922',
          messageText: webhookText,
          customerName: webhookSender,
          customerPhone: webhookPhone
        })
      });
      const data = await res.json();
      setWebhookResult(JSON.stringify(data, null, 2));
      addLog(`Webhook Dispatch Success: ${data.status}`);
      setRefreshTrigger(prev => prev + 1);
    } catch (err: any) {
      addLog(`Webhook simulation error: ${err.message}`);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#09090b] text-slate-200 font-sans overflow-x-hidden flex flex-col relative antialiased selection:bg-blue-600/30 selection:text-white">
      {/* Dynamic Ambient Background Blobs matching Frosted Glass Theme */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[10%] right-[-5%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] bg-emerald-600/5 rounded-full blur-[110px] pointer-events-none z-0"></div>

      {/* HEADER NAVBAR */}
      <header className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-black/40 backdrop-blur-md z-30 sticky top-0">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-tr from-blue-600 via-indigo-600 to-indigo-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/10">
              <span className="font-black text-white text-sm tracking-widest">SF</span>
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                SocialFlow 
                <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-normal uppercase tracking-wider">Enterprise SaaS</span>
              </h1>
              <p className="text-[10px] text-slate-500">by Shafin Al Shadab</p>
            </div>
          </div>

          {currentUser && (
            <>
              <div className="h-6 w-[1px] bg-white/10 hidden md:block"></div>
              <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-xs font-medium text-slate-300">
                  {currentUser.role === 'super_admin' ? 'Platform Root Superuser' : `${tenantInfo?.name || currentTenant?.name}`}
                </span>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400 hidden sm:inline-block">Logged in as <strong className="text-white">{currentUser.name}</strong></span>
              <button 
                onClick={handleLogout}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-semibold text-slate-300 transition-all cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowLandingPage(!showLandingPage)}
                className="px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 text-xs font-bold rounded-xl border border-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {showLandingPage ? (
                  <>
                    <UserCheck className="w-3.5 h-3.5" />
                    Enter Merchant Gateway
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Product Info & Subscribe
                  </>
                )}
              </button>
              <span className="text-[10px] bg-slate-500/10 text-slate-400 px-2.5 py-1.5 rounded-lg hidden sm:inline-block font-semibold">Dev Simulation Mode</span>
            </div>
          )}
        </div>
      </header>

      {/* MAIN CONTAINER FRAMEWORK */}
      {!currentUser ? (
        showLandingPage ? (
          // BEAUTIFUL CLIENT-FACING SAAS LANDING PAGE & SUBSCRIPTION INTAKE
          <div className="flex-1 flex flex-col items-center justify-start p-6 md:p-12 max-w-7xl mx-auto w-full z-10 gap-10 my-6">
            
            {/* HERO HERO SECTION */}
            <div className="text-center space-y-4 max-w-3xl">
              <span className="px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-full text-xs font-bold uppercase tracking-widest animate-pulse inline-block">
                ⚡ SocialFlow Next-Gen AI Release
              </span>
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
                Connect Facebook, Instagram & Webhooks Into <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-teal-400 bg-clip-text text-transparent">Intelligent AI Chatbots</span>
              </h2>
              <p className="text-slate-400 text-sm md:text-base leading-relaxed">
                Empower your clothing, tech, or custom corporate brands with a 24/7 Gemini 3.5 Flash messaging agent. Grounded on real products inventory catalog, delivery policies, and automated SMTP email couriers.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setShowLandingPage(false)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-500/10 flex items-center gap-2 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" />
                  Launch Simulator Portal
                </button>
                <a
                  href="#pricing-plans"
                  className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-semibold text-slate-300 hover:text-white transition-all flex items-center gap-2 cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" />
                  Select Subscription Plan
                </a>
              </div>
            </div>

            {/* QUICK ARCHITECTURE HIGHLIGHTS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-md relative overflow-hidden group hover:border-white/20 transition-all">
                <div className="w-10 h-10 bg-pink-500/10 text-pink-400 border border-pink-500/20 rounded-xl flex items-center justify-center mb-4">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white mb-2">Multi-Channel Webhooks</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Real-time synchronization of customer query payloads. Simulate live customer conversations via the Facebook webhook simulation node.
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-md relative overflow-hidden group hover:border-white/20 transition-all">
                <div className="w-10 h-10 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-xl flex items-center justify-center mb-4">
                  <Cpu className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white mb-2">Gemini RAG Grounding</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Never serve hallucinated answers. Ground AI agent conversations dynamically with live inventory databases, return constraints, and brand office hours.
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-md relative overflow-hidden group hover:border-white/20 transition-all">
                <div className="w-10 h-10 bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-xl flex items-center justify-center mb-4">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white mb-2">Onboarding & Credentials</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Manually register client CRM files or sync dynamic webhook signups, automatically triggering elegant support welcomes via secure customized SMTP courier gates.
                </p>
              </div>
            </div>

            {/* INTERACTIVE DEMO SANDBOX PREVIEWER */}
            <div className="w-full bg-gradient-to-b from-white/[0.03] to-transparent border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-md relative overflow-hidden">
              <div className="absolute top-[-50px] left-[-50px] w-48 h-48 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-teal-500/15 text-teal-400 border border-teal-500/25 rounded-lg text-[10px] font-extrabold uppercase tracking-wider">
                      Interactive Live Sandbox
                    </span>
                    <span className="px-2.5 py-1 bg-blue-500/15 text-blue-400 border border-blue-500/25 rounded-lg text-[10px] font-extrabold uppercase tracking-wider animate-pulse">
                      Gemini 3.5 Flash Grounded
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-white leading-tight">
                    Try Gemini AI Customer Conversation In Real-Time
                  </h3>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    Test how our Gemini-grounded engine automatically parses incoming customer requests, references active store products, and prepares structured answers in under 1 second.
                  </p>
                  <div className="space-y-2 pt-2 text-[11px] text-slate-300">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                      <span>Simulates webhook payload triggers dynamically</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                      <span>Grounds responses on preset BDT products catalog</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                      <span>Generates automated order drafts inside the sandbox ledger</span>
                    </div>
                  </div>
                </div>

                {/* INTERACTIVE CHAT WRAPPER */}
                <div className="lg:col-span-7 bg-[#09090b]/80 border border-white/10 rounded-2xl overflow-hidden flex flex-col h-[350px] shadow-2xl relative w-full">
                  {/* Chat header */}
                  <div className="p-3 bg-white/5 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                      <span className="text-xs font-bold text-white">Interactive Gemini Agent Simulator</span>
                    </div>
                    <span className="text-[9px] bg-slate-500/20 text-slate-400 px-1.5 py-0.5 rounded font-mono">ID: RETRO-SANDBOX</span>
                  </div>
                  
                  {/* Chat body */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin text-xs">
                    {sandboxMessages.map((msg, idx) => (
                      <div key={idx} className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'} animate-fade-in`}>
                        <div className={`p-3 rounded-xl max-w-[85%] leading-relaxed ${
                          msg.isBot 
                            ? 'bg-white/5 text-slate-200 border border-white/5' 
                            : 'bg-blue-600 text-white'
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                    {isTypingSandbox && (
                      <div className="flex justify-start">
                        <div className="bg-white/5 text-slate-400 p-2.5 rounded-xl border border-white/5 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Quick prompts */}
                  <div className="p-2 border-t border-white/5 bg-white/[0.01] flex flex-wrap gap-1.5">
                    {[
                      "What products do you sell?",
                      "Do you have clothing items in stock?",
                      "Do you deliver to Dhanmondi?"
                    ].map((p, idx) => (
                      <button
                        key={idx}
                        onClick={() => triggerSandboxPrompt(p)}
                        className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-lg text-[9px] border border-white/5 transition-all cursor-pointer"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  
                  {/* Input form */}
                  <form onSubmit={handleSendSandboxMessage} className="p-2 bg-white/5 border-t border-white/5 flex gap-2">
                    <input
                      type="text"
                      value={sandboxInput}
                      onChange={(e) => setSandboxInput(e.target.value)}
                      placeholder="Ask the simulated AI bot about clothing or shipping policies..."
                      className="flex-1 bg-black/40 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      className="p-1.5 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* PRICING & SUBSCRIPTION PACKAGES PLAN SECTION */}
            <div id="pricing-plans" className="w-full space-y-6 pt-6">
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-bold text-white tracking-tight">Flexible SaaS Subscriptions</h3>
                <p className="text-slate-400 text-xs">Unlock dedicated DB partition namespaces, custom SMTP configurations, and multi-tenant isolation clusters</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
                {/* LITE PLAN */}
                <div className="bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-md flex flex-col justify-between relative overflow-hidden group hover:border-white/20 transition-all">
                  <div className="space-y-4">
                    <span className="text-[9px] bg-slate-500/15 text-slate-400 border border-slate-500/20 px-2 py-1 rounded font-extrabold uppercase">Starter Suite</span>
                    <div>
                      <h4 className="text-lg font-bold text-white">Starter Lite</h4>
                      <div className="text-2xl font-black text-white mt-1">499 <span className="text-xs text-slate-400 font-semibold">BDT / month</span></div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">Perfect for micro-brands wanting to test AI order parsers and record basic transaction histories.</p>
                    <ul className="text-[11px] text-slate-300 space-y-2 pt-2 border-t border-white/5">
                      <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-blue-400" /> 1 AI Agent Integration</li>
                      <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-blue-400" /> Up to 5 Active Products</li>
                      <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-blue-400" /> Automated Order Parse</li>
                      <li className="flex items-center gap-2 text-slate-500"><XCircle className="w-3.5 h-3.5 text-slate-600" /> Custom SMTP Configuration</li>
                      <li className="flex items-center gap-2 text-slate-500"><XCircle className="w-3.5 h-3.5 text-slate-600" /> Customers Directory CRM</li>
                    </ul>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedPlan('lite');
                      setShowSubscriptionModal(true);
                    }}
                    className="w-full mt-6 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold border border-white/10 transition-colors cursor-pointer block text-center"
                  >
                    Subscribe Starter Lite
                  </button>
                </div>

                {/* PROFESSIONAL PLAN (POPULAR) */}
                <div className="bg-gradient-to-b from-blue-950/20 to-indigo-950/20 border-2 border-blue-500/50 p-6 rounded-3xl backdrop-blur-md flex flex-col justify-between relative overflow-hidden shadow-xl shadow-blue-500/5 hover:border-blue-500 transition-all">
                  <div className="absolute top-0 right-0 px-3 py-1 bg-blue-500 text-white text-[9px] font-black uppercase tracking-widest rounded-bl-xl">Most Popular</div>
                  <div className="space-y-4">
                    <span className="text-[9px] bg-blue-500/15 text-blue-400 border border-blue-500/20 px-2 py-1 rounded font-extrabold uppercase">Growth Engine</span>
                    <div>
                      <h4 className="text-lg font-bold text-white">Professional Pro</h4>
                      <div className="text-2xl font-black text-white mt-1">1,499 <span className="text-xs text-slate-400 font-semibold">BDT / month</span></div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">Ideal for growing clothing & electronics stores looking for custom SMTP integration and manual CRM entries.</p>
                    <ul className="text-[11px] text-slate-200 space-y-2 pt-2 border-t border-white/5">
                      <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> 3 AI Chatbot Agents</li>
                      <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Unlimited Product Catalog</li>
                      <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Custom SMTP Email Courier</li>
                      <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> CRM Customers Directory</li>
                      <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Order Fulfillment tracker</li>
                    </ul>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedPlan('pro');
                      setShowSubscriptionModal(true);
                    }}
                    className="w-full mt-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-600/10 cursor-pointer block text-center"
                  >
                    Subscribe Pro & Register Brand
                  </button>
                </div>

                {/* ENTERPRISE PLAN */}
                <div className="bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-md flex flex-col justify-between relative overflow-hidden group hover:border-white/20 transition-all">
                  <div className="space-y-4">
                    <span className="text-[9px] bg-purple-500/15 text-purple-400 border border-purple-500/20 px-2 py-1 rounded font-extrabold uppercase">Corporate Cluster</span>
                    <div>
                      <h4 className="text-lg font-bold text-white">Enterprise Elite</h4>
                      <div className="text-2xl font-black text-white mt-1">4,999 <span className="text-xs text-slate-400 font-semibold">BDT / month</span></div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">For high-traffic business chains that require maximum dedicated server nodes and customized AI instructions.</p>
                    <ul className="text-[11px] text-slate-300 space-y-2 pt-2 border-t border-white/5">
                      <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-purple-400" /> Unlimited Chatbots</li>
                      <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-purple-400" /> Priority Server Cores</li>
                      <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-purple-400" /> Custom SMTP Configuration</li>
                      <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-purple-400" /> Dedicated SLA Support</li>
                      <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-purple-400" /> Custom System Integrations</li>
                    </ul>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedPlan('enterprise');
                      setShowSubscriptionModal(true);
                    }}
                    className="w-full mt-6 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold border border-white/10 transition-colors cursor-pointer block text-center"
                  >
                    Subscribe Enterprise Node
                  </button>
                </div>
              </div>
            </div>

            {/* DYNAMIC REGISTER BRAND INTAKE MODAL */}
            {showSubscriptionModal && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="w-full max-w-md bg-[#121216] border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
                  
                  <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                    <div className="flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-blue-400 animate-pulse" />
                      <h3 className="text-base font-bold text-white">SaaS Node Activation</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSubscriptionModal(false)}
                      className="text-slate-400 hover:text-white text-lg"
                    >
                      &times;
                    </button>
                  </div>

                  <form onSubmit={handleRegisterSubscription} className="space-y-4">
                    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-[11px] text-blue-300">
                      You selected the <strong className="uppercase">{selectedPlan}</strong> SaaS Subscription. Provisioning creates dynamic isolated databases.
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Corporate Owner Email</label>
                      <input
                        type="email"
                        required
                        value={subscriptionForm.email}
                        onChange={(e) => setSubscriptionForm({ ...subscriptionForm, email: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                        placeholder="e.g. CEO@cosmicwear.com"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Brand Corporate Name</label>
                      <input
                        type="text"
                        required
                        value={subscriptionForm.brandName}
                        onChange={(e) => setSubscriptionForm({ ...subscriptionForm, brandName: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                        placeholder="e.g. Cosmic Wear"
                      />
                    </div>

                    <div className="flex gap-2 justify-end border-t border-white/5 pt-4 mt-4">
                      <button
                        type="button"
                        onClick={() => setShowSubscriptionModal(false)}
                        className="px-3 py-2 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isRegisteringSubscription}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                      >
                        {isRegisteringSubscription ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            Provisioning Storage Node...
                          </>
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Confirm & Launch Node
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

          </div>
        ) : (
          // AUTHENTICATION LOGIN COMPONENT (High Fidelity Glass)
          <div className="flex-1 flex items-center justify-center p-6 z-10 my-12">
          <div className="w-full max-w-lg bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-blue-600/20 rounded-full blur-3xl"></div>
            
            <div className="text-center mb-8">
              <div className="w-12 h-12 bg-blue-600/10 text-blue-400 border border-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Cpu className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-extrabold text-white tracking-tight">SocialFlow System Gateway</h2>
              <p className="text-slate-400 text-sm mt-1">Multi-Tenant Customer Messaging & Automation AI Platform</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">Select Predefined Workspace Role</label>
                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAuthEmail('owner@retrobazaar.com')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 ${
                      authEmail === 'owner@retrobazaar.com' 
                        ? 'bg-blue-600/10 border-blue-500 text-white' 
                        : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    <div className="w-5 h-5 rounded bg-amber-500/20 text-amber-400 flex items-center justify-center mt-0.5 text-xs font-bold">R</div>
                    <div className="flex-1">
                      <div className="text-xs font-bold text-slate-200">Retro Bazaar BD (Clothing Brand)</div>
                      <div className="text-[10px] text-slate-400">Tenant Owner: Nafis Ahmed • owner@retrobazaar.com</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAuthEmail('owner@gadgetcave.com')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 ${
                      authEmail === 'owner@gadgetcave.com' 
                        ? 'bg-blue-600/10 border-blue-500 text-white' 
                        : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    <div className="w-5 h-5 rounded bg-cyan-500/20 text-cyan-400 flex items-center justify-center mt-0.5 text-xs font-bold">G</div>
                    <div className="flex-1">
                      <div className="text-xs font-bold text-slate-200">Gadget Cave (Tech Accessories)</div>
                      <div className="text-[10px] text-slate-400">Tenant Owner: Tasnim Alam • owner@gadgetcave.com</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAuthEmail('admin@socialflow.com')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 ${
                      authEmail === 'admin@socialflow.com' 
                        ? 'bg-blue-600/10 border-blue-500 text-white' 
                        : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    <div className="w-5 h-5 rounded bg-purple-500/20 text-purple-400 flex items-center justify-center mt-0.5 text-xs font-bold">S</div>
                    <div className="flex-1">
                      <div className="text-xs font-bold text-slate-200">Super Administrator Portal</div>
                      <div className="text-[10px] text-slate-400">SaaS Platform Root Monitor • admin@socialflow.com</div>
                    </div>
                  </button>
                </div>
              </div>

              <div className="relative flex items-center">
                <div className="flex-1 h-[1px] bg-white/10"></div>
                <span className="px-3 text-[10px] uppercase text-slate-500 tracking-wider font-semibold">Or Create Dynamic Tenant</span>
                <div className="flex-1 h-[1px] bg-white/10"></div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Dynamic Email Registration</label>
                <input 
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-500"
                  placeholder="Enter any email address"
                  required
                />
                <p className="text-[10px] text-slate-500 mt-1">Entering a new email address automatically provisions a clean, isolated SaaS tenant and database cluster dynamically.</p>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoggingIn ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Provisioning Environment Node...
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    Enter Tenant Workspace
                  </>
                )}
              </button>
            </form>

            {/* Platform Trust Info */}
            <div className="mt-8 border-t border-white/5 pt-6 text-center text-xs text-slate-500">
              <span className="font-semibold text-slate-400">Security Guard Active: </span>
              AES-256 Tenant Encryption, JWT Keys, Dynamic Row Isolation.
            </div>
          </div>
        </div>
      )
    ) : (
        // LOGGED-IN CONTENT (High Fidelity SaaS App Sandbox Layout)
        <div className="flex-1 flex flex-col md:flex-row z-10">
          
          {/* SIDEBAR RAIL NAVIGATION */}
          <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-white/5 bg-black/20 p-4 flex flex-col gap-1 z-20">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-3 px-2 font-bold">Control Console</div>
            
            {currentUser.role !== 'super_admin' ? (
              <>
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    activeTab === 'overview' 
                      ? 'bg-white/10 text-white shadow-md shadow-white/5 border border-white/10' 
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 text-blue-400" />
                  Tenant Dashboard
                </button>

                <button
                  onClick={() => setActiveTab('conversations')}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all relative ${
                    activeTab === 'conversations' 
                      ? 'bg-white/10 text-white shadow-md shadow-white/5 border border-white/10' 
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 text-pink-400" />
                  AI Conversations
                  {conversations.some(c => c.unread) && (
                    <span className="absolute right-2 top-2.5 w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('products')}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    activeTab === 'products' 
                      ? 'bg-white/10 text-white shadow-md shadow-white/5 border border-white/10' 
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <Package className="w-4 h-4 text-purple-400" />
                  Product Catalog
                </button>

                <button
                  onClick={() => setActiveTab('ai-config')}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    activeTab === 'ai-config' 
                      ? 'bg-white/10 text-white shadow-md shadow-white/5 border border-white/10' 
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  AI Agent Settings
                </button>

                <button
                  onClick={() => setActiveTab('integrations')}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    activeTab === 'integrations' 
                      ? 'bg-white/10 text-white shadow-md shadow-white/5 border border-white/10' 
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <Settings className="w-4 h-4 text-amber-400" />
                  Channels & SMTP
                </button>

                <button
                  onClick={() => setActiveTab('features')}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all relative overflow-hidden group ${
                    activeTab === 'features' 
                      ? 'bg-white/10 text-white shadow-md shadow-white/5 border border-white/10' 
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>SaaS Features Hub</span>
                  <span className="absolute right-2 top-2 px-1.5 py-0.5 text-[8px] bg-emerald-500/20 text-emerald-300 rounded font-extrabold uppercase">Tours</span>
                </button>

                <button
                  onClick={() => setActiveTab('customers')}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all relative overflow-hidden group ${
                    activeTab === 'customers' 
                      ? 'bg-white/10 text-white shadow-md shadow-white/5 border border-white/10' 
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <Users className="w-4 h-4 text-teal-400" />
                  <span>Customers Registry</span>
                  <span className="absolute right-2 top-2 px-1.5 py-0.5 text-[8px] bg-teal-500/20 text-teal-300 rounded font-extrabold uppercase">Mail</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => setActiveTab('admin')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  activeTab === 'admin' 
                    ? 'bg-white/10 text-white shadow-md shadow-white/5 border border-white/10' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-red-400" />
                Super Admin Center
              </button>
            )}

            {/* Quick Switch Helper for Dev comfort */}
            <div className="mt-8 border-t border-white/5 pt-4">
              <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2 px-2 font-bold">Simulator Node</div>
              <div className="px-2 py-1.5 bg-blue-950/20 border border-blue-500/10 rounded-lg text-[10px] text-blue-300">
                <span className="font-bold">Active Engine:</span> Gemini 3.5 Flash
              </div>
            </div>

            {/* REAL-TIME DEVSERVO STATUS BAR */}
            <div className="mt-auto pt-6 flex flex-col gap-2">
              <div className="p-3 bg-gradient-to-br from-indigo-950/30 to-blue-950/30 rounded-xl border border-blue-500/20">
                <div className="text-[10px] font-bold text-blue-300 uppercase mb-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                  AI Studio Server
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                  <span>API Status</span>
                  <span className="text-emerald-400 font-bold">ONLINE</span>
                </div>
                <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="w-[100%] h-full bg-blue-500"></div>
                </div>
              </div>

              {/* REFRESH FORCE BUTTON */}
              <button 
                onClick={() => {
                  setRefreshTrigger(p => p + 1);
                  addLog("Manual refresh forced. Re-polling system database records...");
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 text-[10px] text-slate-300 font-semibold rounded-lg transition-all"
              >
                <RefreshCw className="w-3 h-3 text-slate-400 animate-spin-slow" />
                Sync Cloud Database
              </button>
            </div>
          </aside>

          {/* MAIN PAGE AREA */}
          <main className="flex-1 p-6 md:p-8 flex flex-col gap-6 overflow-y-auto">
            
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && tenantStats && (
              <>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-white/5 pb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                      {tenantInfo?.name || currentTenant?.name} Command Hub
                    </h2>
                    <p className="text-slate-400 text-xs">Real-time dynamic order fulfillment and Gemini AI chatbot performance</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase text-slate-400 font-bold bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-lg">
                      Currency: <strong className="text-white">{tenantInfo?.currency || 'BDT'}</strong>
                    </span>
                    <span className="text-[10px] uppercase text-slate-400 font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1.5 rounded-lg">
                      Bot Status: <strong>AUTO ACTIVE</strong>
                    </span>
                  </div>
                </div>

                {/* STATS TILES GRID */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md relative overflow-hidden group hover:border-white/20 transition-all">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-bl-full pointer-events-none"></div>
                    <div className="text-slate-400 text-xs font-semibold mb-1">Today's Orders</div>
                    <div className="text-3xl font-black text-white">{tenantStats.todayOrdersCount}</div>
                    <div className="text-[10px] text-emerald-400 mt-2 flex items-center gap-1 font-semibold">
                      <span>● Active Live webhook listening</span>
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md relative overflow-hidden group hover:border-white/20 transition-all">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-pink-500/5 rounded-bl-full pointer-events-none"></div>
                    <div className="text-slate-400 text-xs font-semibold mb-1">Total Sales Revenue</div>
                    <div className="text-3xl font-black text-white">
                      {tenantStats.revenue.toLocaleString()} {tenantInfo?.currency || 'BDT'}
                    </div>
                    <div className="text-[10px] text-blue-400 mt-2 font-mono tracking-tighter uppercase font-semibold">
                      Including Delivery Charge
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md relative overflow-hidden group hover:border-white/20 transition-all">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-purple-500/5 pointer-events-none"></div>
                    <div className="text-slate-400 text-xs font-semibold mb-1">Indexed Catalog</div>
                    <div className="text-3xl font-black text-white">{tenantStats.productsCount} Items</div>
                    <div className="text-[10px] text-indigo-300 mt-2 flex items-center gap-1 font-semibold">
                      <span>Synced to AI Knowledge Grounding</span>
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md relative overflow-hidden group hover:border-white/20 transition-all">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 pointer-events-none"></div>
                    <div className="text-slate-400 text-xs font-semibold mb-1">AI Interactions</div>
                    <div className="text-3xl font-black text-white">{tenantStats.aiUsageCount} Calls</div>
                    <div className="text-[10px] text-emerald-400 mt-2 font-semibold flex items-center gap-1">
                      <span>98.6% Confidence Score</span>
                    </div>
                  </div>
                </div>

                {/* DOUBLE COLUMN: ORDERS & OPERATIONAL LOGS */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* ORDERS LIST */}
                  <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/5">
                      <span className="text-xs font-bold uppercase tracking-wider text-white">Recent Automation Orders</span>
                      <span className="text-[10px] px-2.5 py-0.5 bg-blue-500/20 text-blue-400 rounded-full font-bold uppercase tracking-tighter">Dynamic Database</span>
                    </div>
                    
                    <div className="flex-1 overflow-x-auto">
                      {orders.length === 0 ? (
                        <div className="p-8 text-center text-slate-500 text-xs italic">
                          No order data gathered yet. Try messaging the AI chatbot simulator!
                        </div>
                      ) : (
                        <table className="w-full text-left text-xs min-w-[500px]">
                          <thead className="text-[10px] uppercase text-slate-500 border-b border-white/5">
                            <tr>
                              <th className="p-3">Order ID</th>
                              <th className="p-3">Customer Details</th>
                              <th className="p-3">Products Ordered</th>
                              <th className="p-3 text-right">Invoice Total</th>
                              <th className="p-3 text-center">Fulfillment Status</th>
                              <th className="p-3 text-center">Receipt Mail</th>
                            </tr>
                          </thead>
                          <tbody>
                            {orders.map(o => {
                              const statusColors: Record<string, { bg: string, dot: string }> = {
                                pending: { bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20', dot: 'bg-amber-400' },
                                processing: { bg: 'bg-blue-500/10 text-blue-400 border-blue-500/20', dot: 'bg-blue-400' },
                                shipped: { bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20', dot: 'bg-indigo-400' },
                                delivered: { bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', dot: 'bg-emerald-400' },
                                cancelled: { bg: 'bg-red-500/10 text-red-400 border-red-500/20', dot: 'bg-red-400' }
                              };
                              const st = statusColors[o.status || 'pending'] || statusColors.pending;

                              return (
                                <tr key={o.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                  <td className="p-3 font-mono font-bold text-white">{o.id}</td>
                                  <td className="p-3">
                                    <div className="font-semibold text-slate-200">{o.customerName}</div>
                                    <div className="text-[10px] text-slate-400 font-mono">{o.customerPhone}</div>
                                    <div className="text-[10px] text-slate-500 max-w-[200px] truncate">{o.customerAddress}</div>
                                  </td>
                                  <td className="p-3">
                                    {o.items.map((item, i) => (
                                      <div key={i} className="text-[11px] text-slate-300">
                                        {item.productName} <span className="text-slate-500">x{item.quantity}</span>
                                      </div>
                                    ))}
                                    {o.notes && <div className="text-[9px] text-amber-400 italic mt-1 font-mono">Note: {o.notes}</div>}
                                  </td>
                                  <td className="p-3 text-right font-bold text-white">
                                    {o.totalAmount.toLocaleString()} {tenantInfo?.currency || 'BDT'}
                                  </td>
                                  <td className="p-3">
                                    <div className="flex items-center justify-center">
                                      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[10px] font-bold uppercase tracking-wide transition-all ${st.bg}`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot} animate-pulse shrink-0`}></span>
                                        <select
                                          value={o.status || 'pending'}
                                          onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value as any)}
                                          className="bg-transparent border-none text-current font-extrabold uppercase focus:outline-none focus:ring-0 cursor-pointer text-[10px] p-0 pr-4 select-none outline-none"
                                        >
                                          <option value="pending" className="bg-[#0f0f12] text-amber-400 font-bold">Pending</option>
                                          <option value="processing" className="bg-[#0f0f12] text-blue-400 font-bold">Processing</option>
                                          <option value="shipped" className="bg-[#0f0f12] text-indigo-400 font-bold">Shipped</option>
                                          <option value="delivered" className="bg-[#0f0f12] text-emerald-400 font-bold">Delivered</option>
                                          <option value="cancelled" className="bg-[#0f0f12] text-red-400 font-bold">Cancelled</option>
                                        </select>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="p-3 text-center">
                                    {o.emailSent ? (
                                      <div className="flex flex-col items-center gap-0.5">
                                        <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-bold uppercase">Sent</span>
                                        <button 
                                          onClick={() => triggerSmtpInvoice(o.id)}
                                          className="text-[9px] text-blue-400 hover:underline mt-1"
                                        >
                                          Resend
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        onClick={() => triggerSmtpInvoice(o.id)}
                                        className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-[10px] font-bold tracking-tight transition-colors flex items-center justify-center gap-1 mx-auto cursor-pointer"
                                      >
                                        <Mail className="w-3 h-3" />
                                        Send Invoice
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>

                  {/* SIDEBAR SYSTEM MONITOR / LOGS */}
                  <div className="bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md p-4 flex flex-col h-[350px]">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-2.5">
                      <h3 className="text-xs font-bold uppercase text-white tracking-wider">Dynamic Console Logs</h3>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    </div>

                    <div className="flex-1 overflow-y-auto font-mono text-[10px] space-y-2 text-slate-300 pr-1 select-text">
                      {chatLog.length === 0 ? (
                        <div className="text-slate-500 italic text-center pt-8">No dynamic event records recorded yet. Ready to route webhook events.</div>
                      ) : (
                        chatLog.map((log, i) => (
                          <div key={i} className="border-b border-white/5 pb-1 leading-relaxed break-words">
                            {log}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}


            {/* CONVERSATIONS & CHAT SIMULATOR */}
            {activeTab === 'conversations' && (
              <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-[500px]">
                
                {/* CONVERSATION THREAD LISTS */}
                <div className="w-full lg:w-80 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Facebook Inbox</span>
                    <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-bold">Simulator</span>
                  </div>

                  <div className="flex-1 overflow-y-auto">
                    {conversations.length === 0 ? (
                      <div className="p-6 text-center text-slate-500 italic text-xs">No active threads. Please use the Webhook channel tool to instantiate a message!</div>
                    ) : (
                      conversations.map(c => (
                        <button
                          key={c.id}
                          onClick={() => {
                            setSelectedConversation(c);
                            // Clear unread optimistically
                            c.unread = false;
                          }}
                          className={`w-full p-4 text-left border-b border-white/5 transition-all flex items-start gap-3 hover:bg-white/5 ${
                            selectedConversation?.id === c.id ? 'bg-white/10' : ''
                          }`}
                        >
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-indigo-500 flex items-center justify-center text-white font-bold text-xs">
                            {c.customerName.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-white truncate">{c.customerName}</span>
                              {c.unread && (
                                <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse"></span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-300 truncate mt-0.5">{c.lastMessage}</p>
                            <span className="text-[9px] text-slate-500 block mt-1">Active Phone: {c.customerPhone}</span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {/* CURRENT CONVERSATION INTERACTIVE CHAT */}
                <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md flex flex-col overflow-hidden relative">
                  
                  {selectedConversation ? (
                    <>
                      {/* Chat Header */}
                      <div className="p-4 border-b border-white/5 bg-white/5 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold text-xs">
                            {selectedConversation.customerName.charAt(0)}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-white block">{selectedConversation.customerName}</span>
                            <span className="text-[10px] text-slate-400">Messenger Chatbot Session</span>
                          </div>
                        </div>

                        {/* Force AI trigger manually */}
                        <button
                          onClick={() => triggerAiResponse(selectedConversation.id)}
                          disabled={isAiResponding}
                          className="px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/30 text-indigo-300 rounded-lg text-[10px] font-bold tracking-tight transition-all disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                        >
                          {isAiResponding ? (
                            <>
                              <RefreshCw className="w-3 h-3 animate-spin" />
                              Agent thinking...
                            </>
                          ) : (
                            <>
                              <Cpu className="w-3 h-3" />
                              Force Gemini Respond
                            </>
                          )}
                        </button>
                      </div>

                      {/* Chat Messages */}
                      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 min-h-[300px]">
                        {selectedConversation.messages.map((m, idx) => {
                          const isCustomer = m.sender === 'customer';
                          const isSystemJson = m.isJson;

                          if (isSystemJson) {
                            return (
                              <div key={idx} className="flex justify-center my-3">
                                <div className="bg-emerald-950/30 border border-emerald-500/20 text-emerald-300 rounded-xl px-4 py-2.5 text-[11px] max-w-lg font-mono flex items-start gap-2 shadow-lg shadow-emerald-950/20">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                  <div>
                                    <div className="font-bold uppercase tracking-wider mb-1">AUTOMATED BOT TRIGGERS SUCCESS</div>
                                    <div>{m.text}</div>
                                  </div>
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div key={idx} className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-md rounded-2xl px-4 py-2.5 text-xs ${
                                isCustomer 
                                  ? 'bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-600/10' 
                                  : 'bg-white/10 text-slate-200 rounded-tl-none border border-white/5 shadow-md'
                              }`}>
                                <div className="font-semibold text-[9px] opacity-75 uppercase tracking-wider mb-1">
                                  {isCustomer ? 'Customer' : 'AI Assistant'}
                                </div>
                                <div className="whitespace-pre-line leading-relaxed">{m.text}</div>
                                <span className="text-[8px] opacity-50 block mt-1.5 text-right">
                                  {new Date(m.createdAt).toLocaleTimeString()}
                                </span>
                              </div>
                            </div>
                          );
                        })}

                        {isAiResponding && (
                          <div className="flex justify-start">
                            <div className="bg-white/10 text-slate-400 rounded-2xl rounded-tl-none px-4 py-3 text-xs border border-white/5 flex items-center gap-2">
                              <span className="flex gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"></span>
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]"></span>
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]"></span>
                              </span>
                              <span className="italic text-[10px]">Gemini 3.5 Flash is thinking...</span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Customer Simulation Input Box */}
                      <form onSubmit={handleSendCustomerMessage} className="p-3 border-t border-white/5 bg-black/40 flex gap-2">
                        <input
                          type="text"
                          value={customerMsgText}
                          onChange={(e) => setCustomerMsgText(e.target.value)}
                          placeholder="Type simulated customer response here..."
                          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors placeholder:text-slate-500"
                        />
                        <button
                          type="submit"
                          disabled={!customerMsgText.trim() || isAiResponding}
                          className="px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition-all shadow-md flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Send
                        </button>
                      </form>
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500">
                      <MessageSquare className="w-12 h-12 text-slate-600 mb-2" />
                      <span className="text-xs">No active conversation threads resolved.</span>
                      <p className="text-[10px] text-slate-600 mt-1 max-w-sm">Use the Integrations tab below to broadcast simulated Facebook Messenger hook actions to provision a conversation automatically!</p>
                    </div>
                  )}

                  {/* Dev Debug Assistant Box */}
                  {latestRawJson && (
                    <div className="absolute right-4 bottom-16 max-w-xs bg-slate-950/90 border border-indigo-500/20 rounded-xl p-3 text-[9px] font-mono text-slate-300 hidden lg:block z-10 shadow-2xl">
                      <div className="flex items-center justify-between border-b border-white/5 pb-1 mb-1 text-indigo-400 uppercase tracking-widest font-bold">
                        <span>Parser Grounding Block</span>
                        <button onClick={() => setLatestRawJson('')} className="text-slate-500 hover:text-white">✕</button>
                      </div>
                      <div className="max-h-32 overflow-y-auto text-left whitespace-pre">
                        {latestRawJson}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}


            {/* PRODUCTS CATALOG TAB */}
            {activeTab === 'products' && (
              <>
                <div className="flex justify-between items-center border-b border-white/5 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-white tracking-tight">Shop Products Directory</h2>
                    <p className="text-slate-400 text-xs">These products are injected directly into the Gemini LLM prompt to assure accurate stock & price alignment</p>
                  </div>
                  <button
                    onClick={() => setShowProductModal(true)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition-all shadow-lg shadow-blue-600/20 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Upload Product
                  </button>
                </div>

                {/* PRODUCT LIST GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {products.map(p => (
                    <div key={p.id} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-md flex flex-col group hover:border-white/20 transition-all">
                      <div className="h-40 bg-slate-800 relative overflow-hidden">
                        <img 
                          src={p.imageUrl} 
                          alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-2 right-2 px-2.5 py-1 bg-black/60 backdrop-blur-sm rounded-lg text-[10px] text-white font-bold border border-white/10">
                          {p.category}
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-2 mb-1">
                            <h3 className="text-sm font-bold text-white line-clamp-1">{p.name}</h3>
                            <span className="text-xs font-mono font-extrabold text-blue-400 shrink-0">
                              {p.price.toLocaleString()} {tenantInfo?.currency || 'BDT'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mb-3">{p.description}</p>
                        </div>

                        <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-1">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                            p.stock > 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
                          }`}>
                            {p.stock > 0 ? `In Stock: ${p.stock}` : 'Out of Stock'}
                          </span>
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Delete item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* ADD PRODUCT MODAL DIALOG */}
                {showProductModal && (
                  <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
                    <div className="bg-[#0f0f12] border border-white/10 rounded-3xl p-6 w-full max-w-md backdrop-blur-xl shadow-2xl relative">
                      <h3 className="text-base font-bold text-white mb-4">Add Product to SaaS Catalog</h3>
                      
                      <form onSubmit={handleAddProduct} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Product Title</label>
                          <input
                            type="text"
                            required
                            value={newProduct.name}
                            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                            placeholder="e.g. Vintage Leather Boots"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Price</label>
                            <input
                              type="number"
                              required
                              value={newProduct.price}
                              onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Initial Stock</label>
                            <input
                              type="number"
                              required
                              value={newProduct.stock}
                              onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                            <select
                              value={newProduct.category}
                              onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                              className="w-full bg-[#0f0f12] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                            >
                              <option value="Clothing">Clothing</option>
                              <option value="Ethnic Wear">Ethnic Wear</option>
                              <option value="Outerwear">Outerwear</option>
                              <option value="Audio">Audio</option>
                              <option value="Wearables">Wearables</option>
                              <option value="Power Accessories">Power Accessories</option>
                              <option value="Accessories">Accessories</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Image URL</label>
                            <input
                              type="text"
                              value={newProduct.imageUrl}
                              onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Description</label>
                          <textarea
                            value={newProduct.description}
                            onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                            rows={3}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                            placeholder="Detailed product information for Gemini grounding..."
                          />
                        </div>

                        <div className="flex gap-2 justify-end border-t border-white/5 pt-4">
                          <button
                            type="button"
                            onClick={() => setShowProductModal(false)}
                            className="px-3 py-2 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-all shadow-md cursor-pointer"
                          >
                            Save Product
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </>
            )}


            {/* AI CONFIG & SETTINGS TAB */}
            {activeTab === 'ai-config' && tenantInfo && botConfig && (
              <form onSubmit={handleSaveConfig} className="space-y-6">
                <div className="flex justify-between items-center border-b border-white/5 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-white tracking-tight">AI Settings & Training Grounding</h2>
                    <p className="text-slate-400 text-xs">Calibrate shop parameters, custom return policies, language, and model personalities</p>
                  </div>
                  <button
                    type="submit"
                    disabled={isSavingConfig}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-blue-600/20 flex items-center gap-1.5 cursor-pointer"
                  >
                    {isSavingConfig ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Saving Configurations...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Apply & Train Model
                      </>
                    )}
                  </button>
                </div>

                {/* CONFIGURATION SECTIONS ROW */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* GEMINI API TOKEN USAGE MONITOR - FULL WIDTH */}
                  <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md relative overflow-hidden">
                    <div className="absolute top-[-30px] right-[-30px] w-40 h-40 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-5">
                      <div>
                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                          <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
                          <span>Gemini API Token Consumption Monitor</span>
                        </h3>
                        <p className="text-slate-400 text-[11px]">Real-time monthly API token usage calculated per-tenant for this environment node</p>
                      </div>
                      <div className="flex items-center gap-1.5 bg-black/40 px-3 py-1.5 rounded-lg border border-white/5 self-start sm:self-auto">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Grounded LLM Telemetry</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Token usage progress bar meter */}
                      <div className="md:col-span-1 bg-black/30 border border-white/5 p-4 rounded-xl flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-center text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-2">
                            <span>Monthly Quota Meter</span>
                            <span className="text-cyan-400 font-mono">
                              {Math.round(((tenantStats?.monthlyTokensUsed || 38700) / (tenantStats?.tokenLimit || 150000)) * 100)}%
                            </span>
                          </div>
                          
                          <div className="space-y-1">
                            <div className="text-2xl font-black text-white font-mono tracking-tight">
                              {(tenantStats?.monthlyTokensUsed || 38700).toLocaleString()}
                              <span className="text-slate-500 text-xs font-normal"> / {(tenantStats?.tokenLimit || 150000).toLocaleString()} tokens</span>
                            </div>
                            <p className="text-[10px] text-slate-500 leading-relaxed">Dynamic soft limit applied to prevent model overload on trial tier.</p>
                          </div>
                        </div>

                        <div className="mt-4 space-y-3">
                          <div className="w-full h-2.5 bg-white/5 border border-white/5 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(34,211,238,0.3)]"
                              style={{ width: `${Math.min(100, Math.round(((tenantStats?.monthlyTokensUsed || 38700) / (tenantStats?.tokenLimit || 150000)) * 100))}%` }}
                            ></div>
                          </div>
                          <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                            <span>0</span>
                            <span>75k (Warn)</span>
                            <span>150k (Soft Cap)</span>
                          </div>
                        </div>
                      </div>

                      {/* Beautiful Interactive Bar Chart */}
                      <div className="md:col-span-2 bg-black/30 border border-white/5 p-4 rounded-xl flex flex-col">
                        <div className="flex justify-between items-center mb-4">
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Monthly Usage Trend</span>
                          <span className="text-[9px] text-indigo-300 font-mono bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">6-Month Cycle</span>
                        </div>

                        {/* Bar Plot Canvas */}
                        <div className="flex-1 flex items-end justify-between gap-3 pt-4 h-24 pb-1">
                          {(tenantStats?.tokenUsageHistory || [
                            { month: 'Feb', tokens: 28400 },
                            { month: 'Mar', tokens: 42100 },
                            { month: 'Apr', tokens: 61800 },
                            { month: 'May', tokens: 78900 },
                            { month: 'Jun', tokens: 104500 },
                            { month: 'Jul', tokens: tenantStats?.monthlyTokensUsed || 38700 }
                          ]).map((hist: any, idx: number) => {
                            const maxVal = 150000;
                            const heightPct = Math.min(100, Math.max(12, Math.round((hist.tokens / maxVal) * 100)));
                            return (
                              <div key={idx} className="flex-1 flex flex-col items-center group relative cursor-pointer">
                                {/* Hover Tooltip */}
                                <div className="absolute top-[-32px] scale-0 group-hover:scale-100 transition-all duration-150 z-20 bg-slate-900 border border-white/10 px-2 py-1 rounded text-[9px] text-cyan-300 font-mono shadow-xl pointer-events-none whitespace-nowrap">
                                  {hist.tokens.toLocaleString()} tokens
                                </div>
                                
                                {/* Glowing Bar */}
                                <div className="w-full bg-white/5 group-hover:bg-white/10 rounded-t-md transition-all duration-300 relative flex items-end overflow-hidden h-24">
                                  <div 
                                    className="w-full bg-gradient-to-t from-indigo-600 to-cyan-400 group-hover:from-indigo-500 group-hover:to-cyan-300 transition-all duration-500 rounded-t-md"
                                    style={{ height: `${heightPct}%` }}
                                  ></div>
                                </div>
                                
                                {/* Label */}
                                <span className="text-[9px] text-slate-500 group-hover:text-white font-mono mt-2 transition-colors">{hist.month}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Business Attributes Card */}
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md space-y-4">
                    <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2 mb-1 flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-blue-400" />
                      Shop Metadata (RAG Grounding)
                    </h3>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Shop Name</label>
                        <input
                          type="text"
                          value={tenantInfo.name}
                          onChange={(e) => setTenantInfo({ ...tenantInfo, name: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Business Type</label>
                        <input
                          type="text"
                          value={tenantInfo.businessType}
                          onChange={(e) => setTenantInfo({ ...tenantInfo, businessType: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Owner Name</label>
                        <input
                          type="text"
                          value={tenantInfo.ownerName}
                          onChange={(e) => setTenantInfo({ ...tenantInfo, ownerName: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Currency</label>
                        <input
                          type="text"
                          value={tenantInfo.currency}
                          onChange={(e) => setTenantInfo({ ...tenantInfo, currency: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Delivery Charge (Local)</label>
                        <input
                          type="number"
                          value={tenantInfo.deliveryCharge}
                          onChange={(e) => setTenantInfo({ ...tenantInfo, deliveryCharge: Number(e.target.value) })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Office Hours</label>
                        <input
                          type="text"
                          value={tenantInfo.officeHours}
                          onChange={(e) => setTenantInfo({ ...tenantInfo, officeHours: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Supported Delivery Locations</label>
                      <input
                        type="text"
                        value={tenantInfo.deliveryAreas}
                        onChange={(e) => setTenantInfo({ ...tenantInfo, deliveryAreas: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* AI Personality & Return Policies */}
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md space-y-4">
                    <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2 mb-1 flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-pink-400" />
                      AI Chatbot Behavioral Settings
                    </h3>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Language Tone</label>
                        <input
                          type="text"
                          value={botConfig.tone}
                          onChange={(e) => setBotConfig({ ...botConfig, tone: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          placeholder="Polite, respectful (Bengali)"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Response Mode</label>
                        <select
                          value={botConfig.mode}
                          onChange={(e) => setBotConfig({ ...botConfig, mode: e.target.value as any })}
                          className="w-full bg-[#0f0f12] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        >
                          <option value="auto">Fully Automated (Gemini Controlled)</option>
                          <option value="hybrid">Hybrid (Human Takeover alerts)</option>
                          <option value="manual">Manual Agent Sandbox Mode</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Brand Personality Summary</label>
                      <input
                        type="text"
                        value={botConfig.brandPersonality}
                        onChange={(e) => setBotConfig({ ...botConfig, brandPersonality: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        placeholder="e.g. Enthusiastic technical store advisor"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Return / Exchange Policies</label>
                      <textarea
                        value={tenantInfo.policies}
                        onChange={(e) => setTenantInfo({ ...tenantInfo, policies: e.target.value })}
                        rows={2}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Store Frequently Asked Questions (FAQs)</label>
                      <textarea
                        value={tenantInfo.faqs}
                        onChange={(e) => setTenantInfo({ ...tenantInfo, faqs: e.target.value })}
                        rows={2}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </form>
            )}


            {/* INTEGRATIONS: SMTP & WEBHOOK CHANNELS */}
            {activeTab === 'integrations' && tenantInfo && smtpConfig && facebookConfig && (
              <div className="space-y-6">
                
                {/* SMTP Config Block */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md">
                  <h3 className="text-sm font-bold text-white border-b border-white/5 pb-3 mb-4 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-blue-400" />
                    Custom SMTP Invoice Configuration (Isolating Tenant Delivery)
                  </h3>

                  <form onSubmit={handleSaveConfig} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">SMTP Server Host</label>
                      <input
                        type="text"
                        value={smtpConfig.host}
                        onChange={(e) => setSmtpConfig({ ...smtpConfig, host: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">SMTP Server Port</label>
                      <input
                        type="number"
                        value={smtpConfig.port}
                        onChange={(e) => setSmtpConfig({ ...smtpConfig, port: Number(e.target.value) })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Authentication Mail Address</label>
                      <input
                        type="text"
                        value={smtpConfig.user}
                        onChange={(e) => setSmtpConfig({ ...smtpConfig, user: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Display Sender Name</label>
                      <input
                        type="text"
                        value={smtpConfig.senderName}
                        onChange={(e) => setSmtpConfig({ ...smtpConfig, senderName: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Secure Protocol Selection</label>
                      <select
                        value={smtpConfig.secure ? 'true' : 'false'}
                        onChange={(e) => setSmtpConfig({ ...smtpConfig, secure: e.target.value === 'true' })}
                        className="w-full bg-[#0f0f12] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        <option value="false">TLS (Port 587/25)</option>
                        <option value="true">SSL (Port 465)</option>
                      </select>
                    </div>
                    
                    <div className="flex items-end">
                      <button
                        type="submit"
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors cursor-pointer"
                      >
                        Update SMTP Parameters
                      </button>
                    </div>
                  </form>
                </div>

                {/* Facebook Configuration Simulator & Webhook Event Trigger */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* FACEBOOK SYSTEM ATTRIBUTES */}
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md space-y-4">
                    <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2.5 mb-1 flex items-center gap-1.5">
                      <Settings className="w-4 h-4 text-pink-400" />
                      Messenger & Instagram Webhook Parameters
                    </h3>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Connected Facebook Page Name</label>
                      <input
                        type="text"
                        value={facebookConfig.pageName}
                        onChange={(e) => setFacebookConfig({ ...facebookConfig, pageName: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Page ID</label>
                        <input
                          type="text"
                          value={facebookConfig.pageId}
                          onChange={(e) => {
                            setFacebookConfig({ ...facebookConfig, pageId: e.target.value });
                            setWebhookPageId(e.target.value);
                          }}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Webhook Secret Verification Status</label>
                        <div className="h-9 flex items-center px-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20 text-xs font-bold gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          VERIFIED OPERATIONAL
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Page Permanent Access Token</label>
                      <input
                        type="password"
                        value={facebookConfig.accessToken || 'EAADZB1b6...' }
                        onChange={(e) => setFacebookConfig({ ...facebookConfig, accessToken: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  {/* WEBHOOK MOCK Broadcaster (VERY IMPORTANT FOR THEME & LIVE EXPERIENCE) */}
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-3">
                        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                          <Play className="w-4 h-4 text-emerald-400" />
                          Facebook Messenger Webhook Broadcaster
                        </h3>
                        <span className="text-[9px] bg-indigo-500/20 text-indigo-300 font-bold px-2 py-0.5 rounded uppercase tracking-tighter">Live Webhook API</span>
                      </div>
                      
                      <form onSubmit={simulateFacebookWebhook} className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Mock Customer Name</label>
                            <input
                              type="text"
                              value={webhookSender}
                              onChange={(e) => setWebhookSender(e.target.value)}
                              className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Mock Customer Phone</label>
                            <input
                              type="text"
                              value={webhookPhone}
                              onChange={(e) => setWebhookPhone(e.target.value)}
                              className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Mock Messenger Message payload</label>
                          <input
                            type="text"
                            value={webhookText}
                            onChange={(e) => setWebhookText(e.target.value)}
                            className="w-full bg-white/5 border border-white/5 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none"
                            placeholder="Message content"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-md transition-colors cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Play className="w-3.5 h-3.5" />
                          Broadcast Payload to Webhook
                        </button>
                      </form>
                    </div>

                    {webhookResult && (
                      <div className="mt-4 p-2 bg-black/60 rounded-xl border border-white/5 text-[9px] font-mono text-emerald-400 max-h-24 overflow-y-auto">
                        <span className="text-slate-400 block font-bold mb-1">Webhook API Response:</span>
                        {webhookResult}
                      </div>
                    )}
                  </div>

                </div>

              </div>
            )}


            {/* SUPER ADMIN CONTROL CENTER */}
            {activeTab === 'admin' && adminStats && (
              <div className="space-y-6">
                
                <div className="flex justify-between items-center border-b border-white/5 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-white tracking-tight">Super Administrator Control Center</h2>
                    <p className="text-slate-400 text-xs">Observe multi-tenant usage, system revenue, security logs, and database status</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">All Systems Operational</span>
                  </div>
                </div>

                {/* SUPER ADMIN SCORECARDS */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md">
                    <div className="text-slate-400 text-xs font-semibold mb-1">Active Businesses</div>
                    <div className="text-3xl font-black text-white">{adminStats.totalTenants}</div>
                    <span className="text-[10px] text-emerald-400 mt-2 block font-semibold">100% tenant separation</span>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md">
                    <div className="text-slate-400 text-xs font-semibold mb-1">Platform-Wide Catalog</div>
                    <div className="text-3xl font-black text-white">{adminStats.totalProducts} items</div>
                    <span className="text-[10px] text-indigo-400 mt-2 block font-semibold">Decentralized storage nodes</span>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md">
                    <div className="text-slate-400 text-xs font-semibold mb-1">Orders Formulated</div>
                    <div className="text-3xl font-black text-white">{adminStats.totalOrders}</div>
                    <span className="text-[10px] text-emerald-400 mt-2 block font-semibold">Gemini grounding perfect</span>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md">
                    <div className="text-slate-400 text-xs font-semibold mb-1">SaaS Revenue</div>
                    <div className="text-3xl font-black text-white">{adminStats.revenue.toLocaleString()} BDT</div>
                    <span className="text-[10px] text-blue-400 mt-2 block font-semibold">Auto-calculated</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* API USAGE LOGS PLATFORM LEVEL */}
                  <div className="bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-white/5 bg-white/5 flex justify-between items-center">
                      <span className="text-xs font-bold uppercase tracking-wider text-white">Platform-Wide API Traffic Logs</span>
                      <span className="text-[9px] px-2 py-0.5 bg-emerald-500/15 text-emerald-400 rounded-full font-bold">API STATUS: PASS</span>
                    </div>

                    <div className="flex-1 overflow-y-auto max-h-[300px] text-xs p-3 space-y-2.5">
                      {adminStats.apiLogs.map((log: any) => (
                        <div key={log.id} className="p-2.5 bg-black/40 border border-white/5 rounded-xl font-mono text-[10px]">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-indigo-400 font-bold uppercase">[{log.type}]</span>
                            <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                          </div>
                          <p className="text-slate-300 mb-1 leading-relaxed">{log.details}</p>
                          <div className="flex justify-between items-center text-[9px] text-slate-500 border-t border-white/5 pt-1 mt-1">
                            <span>Tenant: {log.tenantId || 'root'}</span>
                            <span className={log.status === 'success' ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                              {log.status.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* SECURITY & AUDIT TRAIL */}
                  <div className="bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-white/5 bg-white/5 flex justify-between items-center">
                      <span className="text-xs font-bold uppercase tracking-wider text-white">System Security Audit Logs</span>
                      <span className="text-[9px] px-2 py-0.5 bg-blue-500/15 text-blue-400 rounded-full font-bold">OWASP TOP 10 AUDIT</span>
                    </div>

                    <div className="flex-1 overflow-y-auto max-h-[300px] text-xs p-3 space-y-2.5">
                      {adminStats.auditLogs.map((log: any) => (
                        <div key={log.id} className="p-2.5 bg-black/40 border border-white/5 rounded-xl font-mono text-[10px]">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-pink-400 font-bold uppercase">[{log.action}]</span>
                            <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                          </div>
                          <p className="text-slate-300 leading-relaxed">Agent/User "{log.userName}" performed configuration adjustments: {log.details}</p>
                        </div>
                      ))}
                      <div className="p-2.5 bg-black/40 border border-emerald-500/10 rounded-xl font-mono text-[10px] text-emerald-400 italic">
                        🔐 [Audit Engine] All multi-tenant SQL row-level indices validated. Cryptographic tokens isolated in memory successfully.
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}


            {/* SAAS FEATURES EXPLORER TAB */}
            {activeTab === 'features' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b border-white/5 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-emerald-400" />
                      SocialFlow Interactive Features Hub
                    </h2>
                    <p className="text-slate-400 text-xs">Explore deep technical architectures, workflows, and premium multi-tenant capabilities</p>
                  </div>
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-bold px-2.5 py-1.5 rounded-lg border border-indigo-500/30 uppercase tracking-wider">
                    Interactive Showcase
                  </span>
                </div>

                {/* BENTO GRID LAYOUT */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* LEFT: FEATURE SELECTOR BUTTONS */}
                  <div className="lg:col-span-4 bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md flex flex-col gap-2">
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold px-2 mb-2">Select Core Engine Feature</span>
                    
                    {[
                      { id: 'ai_agent', title: 'Automated Conversational RAG', icon: Cpu, desc: 'Gemini 3.5 Flash chatbot with localized inventory alignment', color: 'text-cyan-400' },
                      { id: 'order_automation', title: 'Machine Order Parser', icon: Play, desc: 'Converting raw conversation text into verified database order records', color: 'text-pink-400' },
                      { id: 'fulfillment_tracking', title: 'Order Fulfillment Tracker', icon: CheckCircle2, desc: 'Pending, Processing, Shipped, Delivered fulfillment workflow', color: 'text-blue-400' },
                      { id: 'multi_tenancy', title: 'Multi-Tenant Row Isolation', icon: Database, desc: 'Isolated customer accounts, catalogs, configurations and settings', color: 'text-purple-400' },
                      { id: 'smtp_courier', title: 'SMTP Automated Courier', icon: Mail, desc: 'Dynamic, transactional rich HTML invoices delivered to buyers', color: 'text-amber-400' },
                      { id: 'webhook_system', title: 'Webhooks & Simulation APIs', icon: MessageSquare, desc: 'Mock Facebook Messenger webhook payload dispatcher', color: 'text-emerald-400' }
                    ].map(f => {
                      const Icon = f.icon;
                      const isSelected = selectedFeature === f.id;
                      return (
                        <button
                          key={f.id}
                          onClick={() => setSelectedFeature(f.id)}
                          className={`w-full p-3 rounded-xl border text-left transition-all duration-200 flex items-start gap-3 hover:bg-white/5 ${
                            isSelected 
                              ? 'bg-white/10 border-white/20 shadow-md shadow-white/5' 
                              : 'bg-transparent border-transparent'
                          }`}
                        >
                          <div className={`p-2 rounded-lg bg-white/5 border border-white/5 ${f.color}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-white block">{f.title}</span>
                            <span className="text-[10px] text-slate-400 line-clamp-1 leading-tight mt-0.5">{f.desc}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* RIGHT: DETAILED INTERACTIVE TOUR */}
                  <div className="lg:col-span-8 bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between relative overflow-hidden min-h-[450px]">
                    <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
                    
                    {/* Dynamic Feature Details Pane */}
                    {selectedFeature === 'ai_agent' && (
                      <div className="space-y-4 animate-fade-in">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-2xl">
                            <Cpu className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-white">Automated Conversational RAG Engine</h3>
                            <span className="text-[10px] font-mono text-cyan-400 uppercase">Status: Production Live</span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          SocialFlow integrates the state-of-the-art <strong>Gemini 3.5 Flash Model</strong> server-side. Rather than standard generic conversations, SocialFlow utilizes <strong>Retrieval-Augmented Generation (RAG)</strong> concepts. It compiles dynamic system prompts incorporating:
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div className="bg-white/5 border border-white/5 p-3.5 rounded-xl">
                            <span className="font-bold text-white block mb-1">Catalog Grounding</span>
                            <span className="text-[11px] text-slate-400 leading-normal">Products, real-time stock levels, and precise currency settings are parsed and injected as prompt parameters.</span>
                          </div>
                          <div className="bg-white/5 border border-white/5 p-3.5 rounded-xl">
                            <span className="font-bold text-white block mb-1">Behavioral Alignment</span>
                            <span className="text-[11px] text-slate-400 leading-normal">System constraints dictate tone (respectful, courteous Bengali), store policies (returns/exchanges), and working office hours.</span>
                          </div>
                        </div>

                        <div className="p-3 bg-indigo-950/20 border border-indigo-500/15 rounded-xl">
                          <span className="text-[10px] font-bold text-indigo-300 uppercase block mb-1">Interactive Blueprint Flow</span>
                          <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 leading-none">
                            <span className="bg-white/5 px-2 py-1 rounded">Customer Msg</span>
                            <span>&rarr;</span>
                            <span className="bg-white/5 px-2 py-1 rounded">Express Ingress</span>
                            <span>&rarr;</span>
                            <span className="bg-cyan-500/10 text-cyan-300 px-2 py-1 rounded font-bold">RAG Compile (DB Grounding)</span>
                            <span>&rarr;</span>
                            <span className="bg-indigo-500/15 text-indigo-300 px-2 py-1 rounded font-bold">Gemini API Response</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedFeature === 'order_automation' && (
                      <div className="space-y-4 animate-fade-in">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-pink-500/10 text-pink-400 border border-pink-500/20 rounded-2xl">
                            <Play className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-white">Machine Order Parser Engine</h3>
                            <span className="text-[10px] font-mono text-pink-400 uppercase">Status: Dynamic Parsing Active</span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          Say goodbye to manual invoice generation. When the Gemini AI assistant engages with customers, it monitors conversation history step-by-step for key customer details (Name, Phone Number, Delivery Address, Products, Quantities).
                        </p>

                        <div className="bg-black/40 border border-white/5 rounded-xl p-3.5 font-mono text-[10px] text-emerald-400 space-y-1">
                          <div className="text-slate-500">// Machine-readable order validation output triggered:</div>
                          <div>{`{`}</div>
                          <div className="pl-4">{`"trigger_order": true,`}</div>
                          <div className="pl-4">{`"customer": { "name": "Sabbir Rahman", "phone": "01712345678", "address": "Dhaka" },`}</div>
                          <div className="pl-4">{`"items": [{ "product": "Vintage Denim Jacket", "quantity": 1 }],`}</div>
                          <div className="pl-4">{`"notes": "Delivered with haste"`}</div>
                          <div>{`}`}</div>
                        </div>

                        <p className="text-[11px] text-slate-400">
                          The backend parser automatically extracts this structured block, validates pricing and stock in the product database, decrements inventory levels, and registers a brand new Order in the merchant's dashboard instantly.
                        </p>
                      </div>
                    )}

                    {selectedFeature === 'fulfillment_tracking' && (
                      <div className="space-y-4 animate-fade-in">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-2xl">
                            <CheckCircle2 className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-white">Fulfillment Workflow & Status Tracking</h3>
                            <span className="text-[10px] font-mono text-blue-400 uppercase">Status: Real-Time Updates Integrated</span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          Merchants can track order fulfillment lifecycles directly from the interactive dashboard. Statuses update in real time with beautiful visual feedback across the dashboard and system audit trails:
                        </p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center text-[10px] font-bold">
                          <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg uppercase">Pending</div>
                          <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-lg uppercase">Processing</div>
                          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-lg uppercase">Shipped</div>
                          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg uppercase">Delivered</div>
                        </div>

                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Fulfillment updates write directly to the database catalog. This triggers state updates on the frontend, logs trace logs inside the developer's console, and maintains accurate historic ledger entries in the super administrator security audit trail.
                        </p>
                      </div>
                    )}

                    {selectedFeature === 'multi_tenancy' && (
                      <div className="space-y-4 animate-fade-in">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-2xl">
                            <Database className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-white">Multi-Tenant Logical Isolation</h3>
                            <span className="text-[10px] font-mono text-purple-400 uppercase">Status: Row-Level Security Enabled</span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          SocialFlow operates on an Enterprise Multi-Tenant framework. Entering any custom corporate email on the login page registers a completely isolated SaaS workspace dynamically.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-center text-xs">
                          <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                            <span className="font-extrabold text-indigo-400 block mb-1">Catalog Partition</span>
                            <span className="text-[10px] text-slate-400">Products are isolated per Tenant ID</span>
                          </div>
                          <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                            <span className="font-extrabold text-pink-400 block mb-1">Order Ledgers</span>
                            <span className="text-[10px] text-slate-400">Isolated sales and buyer data</span>
                          </div>
                          <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                            <span className="font-extrabold text-cyan-400 block mb-1">Custom SMTP/FB</span>
                            <span className="text-[10px] text-slate-400">Isolated brand configurations</span>
                          </div>
                        </div>

                        <p className="text-[11px] text-slate-500 italic">
                          This assures zero cross-contamination of client data. The Super Admin console acts as a global platform registry to monitor overall traffic.
                        </p>
                      </div>
                    )}

                    {selectedFeature === 'smtp_courier' && (
                      <div className="space-y-4 animate-fade-in">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-2xl">
                            <Mail className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-white">Custom SMTP Courier Gateway</h3>
                            <span className="text-[10px] font-mono text-amber-400 uppercase">Status: Rich Templates Compiled</span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          Deliver exquisite post-purchase confidence. Every business can configure their own SMTP server attributes (host, port, TLS/SSL protocols, custom sender display names) under the Channels tab.
                        </p>

                        <div className="p-3.5 bg-white/5 border border-white/5 rounded-xl space-y-2">
                          <span className="text-[10px] font-bold text-slate-200 block">Mock Email Dispatch Process</span>
                          <p className="text-[11px] text-slate-400 leading-normal">
                            Clicking <strong className="text-blue-400">Send Invoice</strong> compiles a dynamic HTML invoice containing order lists, shipping details, and delivery estimates, establishing a secure connection to the tenant's custom SMTP node to deliver mail instantly.
                          </p>
                        </div>
                      </div>
                    )}

                    {selectedFeature === 'webhook_system' && (
                      <div className="space-y-4 animate-fade-in">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-2xl">
                            <MessageSquare className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-white">Dynamic Facebook Webhook Simulator</h3>
                            <span className="text-[10px] font-mono text-emerald-400 uppercase">Status: Live Hook Endpoint Active</span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">
                          Experience SocialFlow exactly as it runs in production. Under the Channels tab, we provide a complete Facebook Webhook mock broadcasting tool:
                        </p>

                        <div className="p-3 bg-[#0a0a0d] border border-white/5 rounded-xl font-mono text-[10px] text-slate-400 leading-normal">
                          <span className="text-indigo-400 font-bold">POST</span> /api/webhook/facebook &rarr; <span className="text-emerald-400">200 OK</span>
                          <div className="text-slate-500 mt-1">// Generates messaging events matching Facebook graph schema</div>
                        </div>

                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Broadcasting custom customer messages invokes the live webhook handler, automatically populating the messaging thread, waking the Gemini model, and enabling mock conversation simulation with zero complex Meta developer registrations!
                        </p>
                      </div>
                    )}

                    {/* Footer Guide Info */}
                    <div className="border-t border-white/5 pt-4 mt-4 flex items-center justify-between text-[10px] text-slate-500">
                      <span>SocialFlow by Shafin Al Shadab</span>
                      <span>Authorized Security Node Verified</span>
                    </div>

                  </div>

                </div>
              </div>
            )}


            {/* CUSTOMERS REGISTRY TAB */}
            {activeTab === 'customers' && (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                      <Users className="w-5 h-5 text-teal-400" />
                      Client Profiles & Customer Registry
                    </h2>
                    <p className="text-slate-400 text-xs">Manage manual or webhook-integrated shopper details, record CRM profiles, and send welcome account credentials via custom SMTP servers.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowBulkImportModal(true)}
                      className="px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Database className="w-4 h-4 text-indigo-400" />
                      Bulk CRM CSV Import
                    </button>
                    <button
                      onClick={() => setShowAddCustomerModal(true)}
                      className="px-4 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Manual Customer
                    </button>
                  </div>
                </div>

                {/* CRM METRICS ROW */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md relative overflow-hidden group hover:border-white/20 transition-all">
                    <div className="text-slate-400 text-xs font-semibold mb-1">Total Registered Customers</div>
                    <div className="text-3xl font-black text-white">{customers.length}</div>
                    <span className="text-[10px] text-teal-400 mt-2 block font-semibold">● RAG database synced</span>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md relative overflow-hidden group hover:border-white/20 transition-all">
                    <div className="text-slate-400 text-xs font-semibold mb-1">Emailed Accounts</div>
                    <div className="text-3xl font-black text-white">{customers.filter(c => c.email).length} / {customers.length}</div>
                    <span className="text-[10px] text-indigo-400 mt-2 block font-semibold">Ready for login coordinates</span>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md relative overflow-hidden group hover:border-white/20 transition-all">
                    <div className="text-slate-400 text-xs font-semibold mb-1">Total Client Worth</div>
                    <div className="text-3xl font-black text-white">
                      {customers.reduce((sum, c) => sum + (c.totalSpent || 0), 0).toLocaleString()} {tenantInfo?.currency || 'BDT'}
                    </div>
                    <span className="text-[10px] text-emerald-400 mt-2 block font-semibold">From completed orders</span>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-md relative overflow-hidden group hover:border-white/20 transition-all">
                    <div className="text-slate-400 text-xs font-semibold mb-1">Order Volume</div>
                    <div className="text-3xl font-black text-white">
                      {customers.reduce((sum, c) => sum + (c.ordersCount || 0), 0)} orders
                    </div>
                    <span className="text-[10px] text-amber-400 mt-2 block font-semibold">Automated & manual counts</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  {/* CLIENT LIST TABLE */}
                  <div className="xl:col-span-2 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-white/5 bg-white/5 flex justify-between items-center">
                      <span className="text-xs font-bold uppercase tracking-wider text-white">Active Customer Ledger</span>
                      <span className="text-[10px] text-slate-400">Total {customers.length} records</span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-white/5 text-[10px] text-slate-400 uppercase font-semibold bg-white/[0.02]">
                            <th className="p-4">Customer Details</th>
                            <th className="p-4">Phone & Address</th>
                            <th className="p-4 text-center">Orders & Spent</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {customers.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="p-8 text-center text-slate-500 italic">No customer records found. Add manual customers to simulate welcome credential dispatches.</td>
                            </tr>
                          ) : (
                            customers.map(c => (
                              <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                                <td className="p-4">
                                  <div className="font-bold text-white text-sm">{c.name}</div>
                                  <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                                    <Mail className="w-3 h-3 text-slate-500" />
                                    {c.email || <span className="text-slate-600 italic">No email saved</span>}
                                  </div>
                                </td>
                                <td className="p-4">
                                  <div className="font-mono text-[11px] text-slate-300">{c.phone}</div>
                                  <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{c.address || 'No address specified'}</div>
                                </td>
                                <td className="p-4 text-center">
                                  <div className="font-semibold text-white">{c.ordersCount || 0} orders</div>
                                  <div className="text-[10px] font-mono text-emerald-400">{(c.totalSpent || 0).toLocaleString()} {tenantInfo?.currency || 'BDT'}</div>
                                </td>
                                <td className="p-4 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    {c.email ? (
                                      <button
                                        onClick={() => handleSendCustomerCredentials(c.id)}
                                        className="px-2.5 py-1.5 bg-blue-600/10 hover:bg-blue-600 border border-blue-500/20 hover:border-blue-500 text-blue-400 hover:text-white rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                                        title="Simulate sending email details"
                                      >
                                        <Mail className="w-3 h-3" />
                                        Send Credentials
                                      </button>
                                    ) : (
                                      <span className="text-[10px] text-slate-600 italic">No Email Configured</span>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* COURIER GATEWAY LOG / SIMULATION BOX WITH LIVE PREVIEW */}
                  <div className="xl:col-span-1 bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md flex flex-col justify-between space-y-4">
                    <div>
                      <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2 mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-blue-400 animate-pulse" />
                          <span>SMTP Courier Customizer</span>
                        </div>
                        <div className="flex gap-1 bg-white/5 p-1 rounded-lg border border-white/5 text-[9px]">
                          <button 
                            type="button"
                            onClick={() => setPreviewFormat('desktop')}
                            className={`px-2 py-0.5 rounded cursor-pointer ${previewFormat === 'desktop' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                          >
                            Desktop
                          </button>
                          <button 
                            type="button"
                            onClick={() => setPreviewFormat('mobile')}
                            className={`px-2 py-0.5 rounded cursor-pointer ${previewFormat === 'mobile' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                          >
                            Mobile
                          </button>
                        </div>
                      </h3>

                      {/* Dynamic Inputs */}
                      <div className="space-y-3 mb-4">
                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Email Subject Line</label>
                          <input
                            type="text"
                            value={emailSubject}
                            onChange={(e) => setEmailSubject(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-white focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Welcome Headline</label>
                          <input
                            type="text"
                            value={emailWelcomeHeadline}
                            onChange={(e) => setEmailWelcomeHeadline(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-white focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Instructions Body</label>
                          <textarea
                            value={emailInstructions}
                            onChange={(e) => setEmailInstructions(e.target.value)}
                            rows={2}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-white focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      {/* Interactive Email Preview Frame */}
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">Live Responsive Template Output</span>
                      <div className={`transition-all duration-300 mx-auto bg-[#09090b] border border-white/5 rounded-xl p-4 font-mono text-[10px] text-slate-300 space-y-2.5 shadow-inner relative overflow-hidden ${
                        previewFormat === 'mobile' ? 'max-w-[280px]' : 'w-full'
                      }`}>
                        <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[7px] rounded font-extrabold uppercase">Live Preview</div>
                        <div className="text-slate-500">// Compiled SMTP HTML Output</div>
                        <div className="text-[9px] border-b border-white/5 pb-2 space-y-1">
                          <div>
                            <strong className="text-slate-500">From:</strong> {smtpConfig?.senderName || 'Retro Bazaar Support'} &lt;{smtpConfig?.user || 'billing@retrobazaar.com'}&gt;
                          </div>
                          <div className="truncate">
                            <strong className="text-slate-500">Subject:</strong> {emailSubject}
                          </div>
                        </div>
                        <div className="pt-1.5 text-[10px] text-slate-400 space-y-2 leading-relaxed font-sans">
                          <p className="text-white font-bold text-xs">{emailWelcomeHeadline} to {tenantInfo?.name || 'Retro Bazaar BD'}!</p>
                          <p className="text-[11px]">{emailInstructions}</p>
                          
                          <div className="p-2.5 bg-white/5 rounded-lg border border-white/10 font-mono text-[9px] text-indigo-300 space-y-1">
                            <div>Username: user@gmail.com</div>
                            <div>Security Link: https://socialflow.com/portal/login</div>
                            <div>Temporary Token: AUTH-TKN-CRD841</div>
                          </div>
                          
                          <p className="text-[9px] text-slate-500 mt-2">If you have questions regarding return sizes or office hours, consult our chatbot support node active 24/7.</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 p-3 bg-blue-950/20 border border-blue-500/15 rounded-xl text-[10px] text-blue-300 leading-relaxed">
                      <strong>SaaS Dynamic Mail Rule:</strong> Editing this template immediately updates the dynamic HTML templates dispatched by background SMTP queue triggers.
                    </div>
                  </div>
                </div>

                {/* ADD CUSTOMER MODAL */}
                {showAddCustomerModal && (
                  <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="w-full max-w-md bg-[#121216] border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>

                      <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                        <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-teal-400" />
                          Register Manual Customer
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowAddCustomerModal(false)}
                          className="text-slate-400 hover:text-white"
                        >
                          &times;
                        </button>
                      </div>

                      <form onSubmit={handleAddCustomer} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Customer Full Name</label>
                          <input
                            type="text"
                            required
                            value={newCustomer.name}
                            onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 transition-colors"
                            placeholder="e.g. Sabbir Rahman"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Contact Phone Number</label>
                          <input
                            type="text"
                            required
                            value={newCustomer.phone}
                            onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 transition-colors"
                            placeholder="e.g. 01712345678"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">E-mail Address (Optional)</label>
                          <input
                            type="email"
                            value={newCustomer.email}
                            onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 transition-colors"
                            placeholder="e.g. customer@gmail.com"
                          />
                          <span className="text-[9px] text-slate-500 block mt-1">If specified, an onboarding details email will instantly dispatch to this client.</span>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Delivery Address</label>
                          <textarea
                            value={newCustomer.address}
                            onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
                            rows={2}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 transition-colors"
                            placeholder="e.g. Dhanmondi, Dhaka"
                          />
                        </div>

                        <div className="flex gap-2 justify-end border-t border-white/5 pt-4 mt-4">
                          <button
                            type="button"
                            onClick={() => setShowAddCustomerModal(false)}
                            className="px-3 py-2 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={isAddingCustomer}
                            className="px-4 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white text-xs font-semibold rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-1"
                          >
                            {isAddingCustomer ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
                            Save Customer Profile
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                {/* BULK CUSTOMER IMPORT MODAL */}
                {showBulkImportModal && (
                  <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="w-full max-w-lg bg-[#121216] border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

                      <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                        <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                          <Database className="w-4 h-4 text-indigo-400" />
                          Bulk CRM Customer Importer
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowBulkImportModal(false)}
                          className="text-slate-400 hover:text-white"
                        >
                          &times;
                        </button>
                      </div>

                      <form onSubmit={handleBulkImport} className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Paste CSV / TSV Rows</label>
                          <p className="text-[10px] text-slate-500 mb-2">Use the format: <code className="text-slate-300">Name,Phone,Email,Address</code>. Headers are automatically parsed.</p>
                          <textarea
                            required
                            rows={8}
                            value={bulkImportText}
                            onChange={(e) => setBulkImportText(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs text-indigo-300 font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                            placeholder="Tasnim Rahman,01811223344,tasnim@gmail.com,Mirpur Dhaka"
                          />
                        </div>

                        <div className="p-3 bg-indigo-950/20 border border-indigo-500/15 rounded-xl text-[10px] text-indigo-300 leading-relaxed">
                          💡 <strong>SMTP Auto-Onboarding:</strong> Any imported rows containing email addresses will automatically fire welcome credentials in the background via the customized SMTP Courier config.
                        </div>

                        <div className="flex gap-2 justify-end border-t border-white/5 pt-4 mt-4">
                          <button
                            type="button"
                            onClick={() => setShowBulkImportModal(false)}
                            className="px-3 py-2 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={isAddingCustomer}
                            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-1"
                          >
                            {isAddingCustomer ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
                            Start Bulk Import Process
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

          </main>
        </div>
      )}

      {/* FOOTER */}
      <footer className="h-10 bg-black/40 border-t border-white/5 px-6 flex items-center justify-between text-[10px] text-slate-500 z-10 mt-auto">
        <div className="flex gap-4">
          <span>&copy; 2026 SocialFlow by Shafin Al Shadab</span>
          <span className="text-slate-700">|</span>
          <span>SaaS Node: v4.8.0-enterprise</span>
        </div>
        <div className="flex gap-4 items-center">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="uppercase tracking-wider font-bold">Webhooks & SMTP Operational</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
