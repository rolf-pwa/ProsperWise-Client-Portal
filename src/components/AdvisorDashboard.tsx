import React, { useState, useEffect } from "react";
import { initAuth, googleSignIn, getAccessToken } from "../lib/gworkspaceAuth";
import {
  getCalendarEvents,
  createCalendarEvent,
  fetchUnreadMails,
  sendSecureGMail,
  getDriveFiles,
  uploadDriveFile,
  deleteDriveFile,
  syncClientsToSheets
} from "../lib/gworkspaceService";
import {
  getAsanaWorkspaces,
  getAsanaProjects,
  getAsanaProjectTasks,
  getAsanaWorkspaceTasks,
  createAsanaTask,
  updateAsanaTaskCompletion,
  deleteAsanaTask,
  AsanaWorkspace,
  AsanaProject,
  AsanaTask,
  getAsanaTaskStories,
  postAsanaTaskComment,
  getAsanaSubtasks,
  createAsanaSubtask,
  updateAsanaTaskDetails
} from "../lib/asanaService";
import { 
  BarChart3, 
  FileText, 
  ShieldAlert, 
  Lock, 
  LogOut, 
  Sparkles, 
  CheckCircle, 
  Compass, 
  HelpCircle, 
  Download, 
  Upload, 
  FileCheck, 
  ShieldCheck, 
  Send, 
  Clock, 
  TrendingUp, 
  MessageSquare, 
  ChevronRight, 
  ChevronDown,
  User, 
  Layers, 
  Check, 
  Plus, 
  ArrowLeft,
  Briefcase,
  LayoutDashboard,
  Inbox,
  ClipboardList,
  FolderOpen,
  Settings,
  Megaphone,
  Bell,
  Pencil,
  X,
  Mail,
  Calendar,
  AlertTriangle,
  RefreshCw,
  Power,
  Search,
  ExternalLink,
  ChevronUp,
  Activity,
  Users
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ProsperWiseLogo } from "./ProsperWiseLogo";
import { 
  ClientProfile, 
  AdvisorTask, 
  AdvisorEvent, 
  AdvisorMail, 
  IntegrationItem,
  INITIAL_CLIENT_PROFILES,
  INITIAL_TASKS,
  INITIAL_EVENTS,
  INITIAL_EMAILS,
  INITIAL_INTEGRATIONS
} from "./crmData";
import { ClientCrmHub } from "./ClientCrmHub";
import { PipelineWorkspace } from "./PipelineWorkspace";
import { CfoNodeSettings } from "./CfoNodeSettings";
import { MarketingWorkspace } from "./MarketingWorkspace";

interface AdvisorDashboardProps {
  userEmail: string;
  onLogout: () => void;
  onSwitchToClientWorkspace: () => void;
}

export function AdvisorDashboard({ userEmail, onLogout, onSwitchToClientWorkspace }: AdvisorDashboardProps) {
  // Sidebar states
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [expandedSideMenus, setExpandedSideMenus] = useState({
    growth: true,
    directory: false,
    admin: false,
    marketing: false,
    integrations: true,
  });

  // Active view controller
  const [activeMenu, setActiveMenu] = useState<"dashboard" | "inbox" | "clients" | "integrations" | "growth" | "admin" | "marketing">("dashboard");

  // Core Unified State Engines
  const [clients, setClients] = useState<ClientProfile[]>(INITIAL_CLIENT_PROFILES);
  const [tasks, setTasks] = useState<AdvisorTask[]>(INITIAL_TASKS);
  const [upcomingEvents, setUpcomingEvents] = useState<AdvisorEvent[]>(INITIAL_EVENTS);
  const [emails, setEmails] = useState<AdvisorMail[]>(INITIAL_EMAILS);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(INITIAL_INTEGRATIONS);

  // Google Workspace Dynamic Integration States
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [isSyncingSheets, setIsSyncingSheets] = useState(false);
  const [syncedSheetId, setSyncedSheetId] = useState<string | null>(null);
  
  // Gmail Live communications
  const [liveGmails, setLiveGmails] = useState<any[]>([]);
  const [isSendingMail, setIsSendingMail] = useState(false);
  const [composeMailTo, setComposeMailTo] = useState("");
  const [composeMailSubject, setComposeMailSubject] = useState("");
  const [composeMailBody, setComposeMailBody] = useState("");
  const [isDraftingEmail, setIsDraftingEmail] = useState(false);
  const [selectedMailBody, setSelectedMailBody] = useState<any | null>(null);
  
  // Google Calendar Live meetings
  const [liveEvents, setLiveEvents] = useState<any[]>([]);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [newEventTime, setNewEventTime] = useState("");
  const [newEventClient, setNewEventClient] = useState("");
  const [calendarError, setCalendarError] = useState("");

  // Google Drive Secure File Vault
  const [liveDriveFiles, setLiveDriveFiles] = useState<any[]>([]);
  const [isUploadingToDrive, setIsUploadingToDrive] = useState(false);
  const [driveUploadName, setDriveUploadName] = useState("");
  const [driveUploadContent, setDriveUploadContent] = useState("");
  const [driveError, setDriveError] = useState("");

  // ====== ASANA TASK MANAGEMENT STATUS ENGINE ======
  const [isAsanaConnected, setIsAsanaConnected] = useState<boolean>(() => {
    return localStorage.getItem("isAsanaConnected") === "true";
  });
  const [asanaToken, setAsanaToken] = useState<string>(() => {
    return localStorage.getItem("asanaPAT") || "";
  });
  const [isAsanaSandbox, setIsAsanaSandbox] = useState<boolean>(() => {
    return localStorage.getItem("isAsanaSandbox") === "true";
  });
  const [asanaWorkspaces, setAsanaWorkspaces] = useState<AsanaWorkspace[]>([]);
  const [asanaProjects, setAsanaProjects] = useState<AsanaProject[]>([]);
  const [selectedAsanaWorkspaceId, setSelectedAsanaWorkspaceId] = useState<string>(() => {
    return localStorage.getItem("asanaWorkspaceId") || "";
  });
  const [selectedAsanaProjectId, setSelectedAsanaProjectId] = useState<string>(() => {
    return localStorage.getItem("asanaProjectId") || "my-tasks"; // fallback to virtual or my-tasks
  });
  const [asanaLoading, setAsanaLoading] = useState<boolean>(false);
  const [asanaError, setAsanaError] = useState<string>("");
  const [isAsanaConfigOpen, setIsAsanaConfigOpen] = useState<boolean>(false);
  const [isSyncingAsana, setIsSyncingAsana] = useState<boolean>(false);

  // General sync status
  const [workspaceMessage, setWorkspaceMessage] = useState("");

  // Auto-connect and live data hydration effect
  useEffect(() => {
    const checkGoogleSession = async () => {
      const token = await getAccessToken();
      if (token) {
        setIsGoogleConnected(true);
        loadAllGoogleData();
      }
    };

    checkGoogleSession();

    const checkAsanaSession = () => {
      const isConnected = localStorage.getItem("isAsanaConnected") === "true";
      const token = localStorage.getItem("asanaPAT") || "";
      const isSandbox = localStorage.getItem("isAsanaSandbox") === "true";
      if (isConnected) {
        loadAsanaMetadata(token, isSandbox);
      }
    };
    checkAsanaSession();

    const unsubscribe = initAuth(
      (user, token) => {
        setIsGoogleConnected(true);
        loadAllGoogleData();
      },
      () => {
        setIsGoogleConnected(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const loadAllGoogleData = async () => {
    setWorkspaceMessage("Hydrating securely from Google Cloud...");
    try {
      // 1. Fetch Calendar
      const gEvents = await getCalendarEvents();
      if (gEvents) {
        setLiveEvents(gEvents);
      }
    } catch (e) {
      console.warn("Failed calendar hydration", e);
    }

    try {
      // 2. Fetch Gmail
      const gMails = await fetchUnreadMails();
      if (gMails) {
        setLiveGmails(gMails);
      }
    } catch (e) {
      console.warn("Failed Gmail hydration", e);
    }

    try {
      // 3. Fetch Drive Vault
      const gFiles = await getDriveFiles();
      if (gFiles) {
        setLiveDriveFiles(gFiles);
      }
    } catch (e) {
      console.warn("Failed Drive hydration", e);
    }
    setWorkspaceMessage("");
  };

  // ====== ASANA TASK MANAGEMENT API METHODS ======
  const loadAsanaMetadata = async (token: string, isSandbox: boolean) => {
    if (isSandbox) {
      setAsanaWorkspaces([
        { gid: "ws-991", name: "ProsperWise Family Office Workspace", resource_type: "workspace" },
        { gid: "ws-992", name: "Sterling Private Holdings Workspace", resource_type: "workspace" }
      ]);
      setAsanaProjects([
         { gid: "my-tasks", name: "My Assigned Active Tasks", resource_type: "project" },
         { gid: "proj-881", name: "Q3 Strategy Onboarding Audit", resource_type: "project" },
         { gid: "proj-882", name: "Jersey Trust Tax Structuring", resource_type: "project" },
         { gid: "proj-883", name: "Asset Protection Compliance", resource_type: "project" }
      ]);
      return;
    }

    try {
      setAsanaLoading(true);
      setAsanaError("");
      const workspaces = await getAsanaWorkspaces(token);
      setAsanaWorkspaces(workspaces);
      
      if (workspaces.length > 0) {
        const defaultWs = workspaces[0].gid;
        setSelectedAsanaWorkspaceId(defaultWs);
        localStorage.setItem("asanaWorkspaceId", defaultWs);
        
        const projects = await getAsanaProjects(token, defaultWs);
        const projectsWithMyTasks = [
          { gid: "my-tasks", name: "My Assigned Active Tasks", resource_type: "project" },
          ...projects
        ];
        setAsanaProjects(projectsWithMyTasks);
      }
    } catch (err: any) {
      console.error("Failed loading Asana, defaulting metadata list. Error:", err);
      setAsanaError(err.message || "Failed to load Asana workspaces. Double-check your PAT token.");
    } finally {
      setAsanaLoading(false);
    }
  };

  const handleAsanaConnect = async (token: string, useSandbox: boolean) => {
    setAsanaLoading(true);
    setAsanaError("");
    try {
      if (useSandbox) {
        setIsAsanaConnected(true);
        setIsAsanaSandbox(true);
        localStorage.setItem("isAsanaConnected", "true");
        localStorage.setItem("isAsanaSandbox", "true");
        localStorage.removeItem("asanaPAT");
        setAsanaToken("");
        loadAsanaMetadata("", true);
        
        // Mark asana integration item as connected in integrations tab
        setIntegrations(prev => prev.map(item => {
          if (item.id === "int-asana") {
            return { ...item, isConnected: true, lastSync: "Never synced" };
          }
          return item;
        }));
        
        alert("Success: Connected to Asana Workspace in Interactive Demo/Sandbox mode!");
      } else {
        if (!token) {
          throw new Error("Personal Access Token cannot be blank.");
        }
        // Verify PAT by trying to fetch workspaces
        const wsList = await getAsanaWorkspaces(token);
        if (!wsList || wsList.length === 0) {
          throw new Error("No workspaces found for this token. Verify your developer console selections.");
        }

        setIsAsanaConnected(true);
        setIsAsanaSandbox(false);
        setAsanaToken(token);
        localStorage.setItem("isAsanaConnected", "true");
        localStorage.setItem("isAsanaSandbox", "false");
        localStorage.setItem("asanaPAT", token);
        
        // Hydrate from real account
        setAsanaWorkspaces(wsList);
        const defaultWs = wsList[0].gid;
        setSelectedAsanaWorkspaceId(defaultWs);
        localStorage.setItem("asanaWorkspaceId", defaultWs);

        const projects = await getAsanaProjects(token, defaultWs);
        const projectsWithMyTasks = [
          { gid: "my-tasks", name: "My Assigned Active Tasks", resource_type: "project" },
          ...projects
        ];
        setAsanaProjects(projectsWithMyTasks);

        // Mark asana integration item as connected in integrations tab
        setIntegrations(prev => prev.map(item => {
          if (item.id === "int-asana") {
            return { ...item, isConnected: true, lastSync: "Staged" };
          }
          return item;
        }));

        alert("Success: Authenticated and Connected live to Asana Workspace!");
      }
      setIsAsanaConfigOpen(false);
    } catch (err: any) {
      console.error(err);
      setAsanaError(err.message || "Failed verifying Asana connection.");
      alert(`Connection failed: ${err.message}`);
    } finally {
      setAsanaLoading(false);
    }
  };

  const handleAsanaDisconnect = () => {
    const confirmation = window.confirm("Are you sure you want to disconnect other active Asana task management pools?");
    if (!confirmation) return;

    setIsAsanaConnected(false);
    setIsAsanaSandbox(false);
    setAsanaToken("");
    setAsanaWorkspaces([]);
    setAsanaProjects([]);
    setSelectedAsanaWorkspaceId("");
    setSelectedAsanaProjectId("my-tasks");
    
    localStorage.removeItem("isAsanaConnected");
    localStorage.removeItem("asanaPAT");
    localStorage.removeItem("isAsanaSandbox");
    localStorage.removeItem("asanaWorkspaceId");
    localStorage.removeItem("asanaProjectId");

    // Remove synced Asana tasks from local list to avoid stale clutter
    setTasks(prev => prev.filter(t => !t.asanaGid));

    // Update integration item status
    setIntegrations(prev => prev.map(item => {
      if (item.id === "int-asana") {
        return { ...item, isConnected: false, lastSync: "Never synced" };
      }
      return item;
    }));

    alert("Asana Task System fully detached.");
  };

  const handleAsanaWorkspaceChange = async (wsId: string) => {
    setSelectedAsanaWorkspaceId(wsId);
    localStorage.setItem("asanaWorkspaceId", wsId);
    
    if (isAsanaSandbox) {
      return;
    }

    try {
      setAsanaLoading(true);
      const projects = await getAsanaProjects(asanaToken, wsId);
      const projectsWithMyTasks = [
        { gid: "my-tasks", name: "My Assigned Active Tasks", resource_type: "project" },
        ...projects
      ];
      setAsanaProjects(projectsWithMyTasks);
      setSelectedAsanaProjectId("my-tasks");
      localStorage.setItem("asanaProjectId", "my-tasks");
    } catch (err: any) {
      console.error(err);
      setAsanaError(err.message || "Failed to load projects for this workspace.");
    } finally {
      setAsanaLoading(false);
    }
  };

  const handleAsanaProjectChange = (projId: string) => {
    setSelectedAsanaProjectId(projId);
    localStorage.setItem("asanaProjectId", projId);
  };

  const syncAsanaTasks = async () => {
    if (!isAsanaConnected) return;
    
    setIsSyncingAsana(true);
    setAsanaError("");
    
    try {
      if (isAsanaSandbox) {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        
        const mockAsanaTasks: AdvisorTask[] = [
          {
            id: "asana-task-9001",
            title: "Assess foreign trust declaration with compliance team",
            client: "Patricia Sterling",
            assignee: "Rolf",
            dueDate: "May 29",
            section: "Compliance",
            isCompleted: false,
            notes: "Imported via Asana workspace. Tracking ID: ast-9001.",
            asanaGid: "ast-9001",
            asanaPermalink: "https://app.asana.com/0/ws-991/ast-9001/f"
          },
          {
            id: "asana-task-9002",
            title: "AUM settlement validation against custody balance",
            client: "Erica Pilcher",
            assignee: "Rolf",
            dueDate: "Jun 02",
            section: "Staging",
            isCompleted: false,
            notes: "Direct live reference from connected Asana boards.",
            asanaGid: "ast-9002",
            asanaPermalink: "https://app.asana.com/0/ws-991/ast-9002/f"
          },
          {
            id: "asana-task-9003",
            title: "Draft child tuition transfer schedule",
            client: "Lucas Sterling-Young",
            assignee: "Rolf",
            dueDate: "Jun 14",
            section: "Administration",
            isCompleted: true,
            notes: "Closed item synced from task desk.",
            asanaGid: "ast-9003",
            asanaPermalink: "https://app.asana.com/0/ws-991/ast-9003/f"
          }
        ];

        setTasks((prevTasks) => {
          const nonAsanaTasks = prevTasks.filter((t) => !t.asanaGid);
          return [...nonAsanaTasks, ...mockAsanaTasks];
        });

        setIntegrations(prev => prev.map(item => {
          if (item.id === "int-asana") {
            return { ...item, lastSync: "Just now" };
          }
          return item;
        }));

        alert("Bi-directional Sync completed in Sandbox! Merged 3 tasks successfully.");
        return;
      }

      if (!asanaToken) {
        throw new Error("Asana Token missing. Please reconnect.");
      }

      if (!selectedAsanaWorkspaceId) {
        throw new Error("No active Workspace selected.");
      }

      let fetchedAsanaTasks: AsanaTask[] = [];
      if (selectedAsanaProjectId && selectedAsanaProjectId !== "my-tasks") {
        fetchedAsanaTasks = await getAsanaProjectTasks(asanaToken, selectedAsanaProjectId);
      } else {
        fetchedAsanaTasks = await getAsanaWorkspaceTasks(asanaToken, selectedAsanaWorkspaceId);
      }

      const convertedTasks: AdvisorTask[] = fetchedAsanaTasks.map((at) => {
        const matchedClient = clients.find(c => 
          at.name.toLowerCase().includes(c.name.toLowerCase()) || 
          (at.notes && at.notes.toLowerCase().includes(c.name.toLowerCase()))
        );
        return {
          id: `asana-${at.gid}`,
          title: at.name,
          client: matchedClient ? matchedClient.name : "General Client Portfolio",
          assignee: at.assignee?.name || "Rolf",
          dueDate: at.due_on ? new Date(at.due_on + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "No due date",
          section: "Asana Pool",
          isCompleted: at.completed,
          notes: at.notes || "Imported directly from Asana server.",
          asanaGid: at.gid,
          asanaPermalink: at.permalink_url || `https://app.asana.com/0/0/${at.gid}/f`,
          custom_fields: at.custom_fields
        };
      });

      setTasks((prevTasks) => {
        const nonAsanaTasks = prevTasks.filter((t) => !t.asanaGid);
        return [...nonAsanaTasks, ...convertedTasks];
      });

      setIntegrations(prev => prev.map(item => {
        if (item.id === "int-asana") {
          return { ...item, lastSync: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
        }
        return item;
      }));

      alert(`Successfully synchronized ${convertedTasks.length} active tasks from your live Asana account!`);
    } catch (err: any) {
      console.error("Asana Synchronization Failed:", err);
      setAsanaError(err.message || "Failed to sync. Ensure your PAT scope has active rights.");
      alert(`Asana sync failed: ${err.message}`);
    } finally {
      setIsSyncingAsana(false);
    }
  };

  // Sync clients with user consent
  const handleClientSyncToSheets = async () => {
    setIsSyncingSheets(true);
    setWorkspaceMessage("Compiling family records and initializing secure Google Sheet...");
    try {
      const sheetId = await syncClientsToSheets(clients);
      setSyncedSheetId(sheetId);
      setWorkspaceMessage("CRM records successfully synchronized to private Google Sheet.");
      alert(`Synchronized successfully! Live ledger Sheet populated inside your Google Drive secure area.`);
    } catch (err: any) {
      console.error(err);
      setWorkspaceMessage(`Sync failed: ${err.message || err}`);
    } finally {
      setIsSyncingSheets(false);
    }
  };

  const handleCreateLiveCalendarMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle || !newEventDate || !newEventTime) {
      setCalendarError("Please provide all event parameters.");
      return;
    }

    setIsCreatingEvent(true);
    setCalendarError("");
    try {
      const isoStart = new Date(`${newEventDate}T${newEventTime}:00`).toISOString();
      const isoEnd = new Date(new Date(`${newEventDate}T${newEventTime}:00`).getTime() + 60 * 60 * 1000).toISOString();
      
      const details = newEventClient ? `Private consultation with family constituent: ${newEventClient}` : "Comprehensive Wealth Audit Consulting Session";
      await createCalendarEvent(newEventTitle, details, isoStart, isoEnd);
      
      setNewEventTitle("");
      setNewEventDate("");
      setNewEventTime("");
      setNewEventClient("");
      
      // Reload Calendar data from target
      const gEvents = await getCalendarEvents();
      setLiveEvents(gEvents);
      alert("Consultation booked and successfully written to your Google Calendar.");
    } catch (err: any) {
      console.error(err);
      setCalendarError("Failed to register meeting: " + (err.message || err));
    } finally {
      setIsCreatingEvent(false);
    }
  };

  const handleDeliverSecureEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeMailTo || !composeMailSubject || !composeMailBody) {
      alert("Please enter a valid recipient, subject header, and message body.");
      return;
    }

    const confirmed = window.confirm(`Authorize dispatcher to transmit this secure private ledger email on your behalf to ${composeMailTo}?`);
    if (!confirmed) return;

    setIsSendingMail(true);
    try {
      await sendSecureGMail(composeMailTo, composeMailSubject, composeMailBody);
      setComposeMailTo("");
      setComposeMailSubject("");
      setComposeMailBody("");
      setIsDraftingEmail(false);
      
      // Reload mails
      const gMails = await fetchUnreadMails();
      setLiveGmails(gMails);
      alert("Secure notice dispatched successfully via Gmail REST relay.");
    } catch (err: any) {
      console.error(err);
      alert("Transport failure: " + (err.message || err));
    } finally {
      setIsSendingMail(false);
    }
  };

  const handleUploadVaultDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driveUploadName || !driveUploadContent) {
      setDriveError("Please clarify file name and secure payload data.");
      return;
    }

    setIsUploadingToDrive(true);
    setDriveError("");
    try {
      await uploadDriveFile(driveUploadName, driveUploadContent, "text/plain");
      setDriveUploadName("");
      setDriveUploadContent("");
      
      // Reload Drive explorer files
      const gFiles = await getDriveFiles();
      setLiveDriveFiles(gFiles);
      alert("Encrypted audit deed successfully saved in your private Google Drive.");
    } catch (err: any) {
      console.error(err);
      setDriveError("Failed uploading: " + (err.message || err));
    } finally {
      setIsUploadingToDrive(false);
    }
  };

  // Google Drive File deletion requires confirmation dialog (MANDATORY in Workspace Integration skill)
  const handleDeleteVaultDoc = async (fileId: string, fileName: string) => {
    const confirmed = window.confirm(
      `CRITICAL ACTION ALERT: Are you sure you want to permanently delete '${fileName}' from Google Drive? This operation is irreversible.`
    );
    if (!confirmed) return;

    try {
      await deleteDriveFile(fileId);
      // Reload Drive explorer files
      const gFiles = await getDriveFiles();
      setLiveDriveFiles(gFiles);
      alert("File successfully purged from Google Drive archive.");
    } catch (err: any) {
      console.error(err);
      alert("Failed deleting file: " + (err.message || err));
    }
  };

  const handleIntegrationsHubAuthToggle = async (itemId: string) => {
    if (itemId === "int-google") {
      if (isGoogleConnected) {
        const confirmDisconnect = window.confirm("Disconnect your Google Workspace enclaves? Active live integrations will pause.");
        if (confirmDisconnect) {
          setIsGoogleConnected(false);
          setLiveEvents([]);
          setLiveGmails([]);
          setLiveDriveFiles([]);
        }
      } else {
        try {
          const result = await googleSignIn();
          if (result) {
            setIsGoogleConnected(true);
            loadAllGoogleData();
          }
        } catch (e) {
          console.error("Popup activation failure", e);
          alert("Popup window was intercepted or closed prematurely. Ensure cookies are enabled.");
        }
      }
    } else if (itemId === "int-asana") {
      if (isAsanaConnected) {
        handleAsanaDisconnect();
      } else {
        setIsAsanaConfigOpen(true);
      }
    } else {
      // standard mock toggles for other item ids
      handleToggleIntegration(itemId);
    }
  };

  // Search configurations for general list view of tasks inside the Dashboard home
  const [searchQuery, setSearchQuery] = useState("");
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [isTaskDetailsOpen, setIsTaskDetailsOpen] = useState<AdvisorTask | null>(null);
  
  // Advanced Asana detail states for premium 2-way sync
  const [asanaSubtasks, setAsanaSubtasks] = useState<any[]>([]);
  const [asanaComments, setAsanaComments] = useState<any[]>([]);
  const [isLoadingAsanaDetails, setIsLoadingAsanaDetails] = useState<boolean>(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [newCommentText, setNewCommentText] = useState("");
  const [asanaVisibility, setAsanaVisibility] = useState<string>("");
  const [isUpdatingVisibility, setIsUpdatingVisibility] = useState<boolean>(false);

  // Synchronize detailed task child records when task model is opened
  useEffect(() => {
    if (!isTaskDetailsOpen || !isTaskDetailsOpen.asanaGid || !isAsanaConnected) {
      setAsanaSubtasks([]);
      setAsanaComments([]);
      setAsanaVisibility("");
      return;
    }

    const loadAsanaDetails = async () => {
      setIsLoadingAsanaDetails(true);
      try {
        if (isAsanaSandbox) {
          await new Promise(r => setTimeout(r, 400));
          // Mock data for sandbox demonstration
          setAsanaSubtasks([
            { id: "sub-1", title: "Complete initial trust compliance assessment", isCompleted: true, assignee: "Rolf Issler" },
            { id: "sub-2", title: "Review offshore structures with tax attorneys", isCompleted: false, assignee: "Rolf Issler" },
          ]);
          setAsanaComments([
            { gid: "c-1", text: "Please verify internal compliance on this trust before releasing.", created_at: new Date(Date.now() - 36000000).toISOString(), created_by: { name: "Rolf Issler" } },
            { gid: "c-2", text: "Will do. Initial checklists have been compiled.", created_at: new Date(Date.now() - 18000000).toISOString(), created_by: { name: "Jane Sterling" } }
          ]);
          setAsanaVisibility(localStorage.getItem(`asana_vis_${isTaskDetailsOpen.asanaGid}`) || "Client Visible");
        } else {
          // Live Asana connection data loads in real-time
          const stories = await getAsanaTaskStories(asanaToken, isTaskDetailsOpen.asanaGid);
          const subs = await getAsanaSubtasks(asanaToken, isTaskDetailsOpen.asanaGid);
          
          setAsanaComments(stories);
          setAsanaSubtasks(subs.map(s => ({
            id: s.gid,
            title: s.name,
            isCompleted: s.completed,
            assignee: s.assignee?.name || "Rolf"
          })));

          // Look for visibility custom field
          const cf = isTaskDetailsOpen.custom_fields || [];
          const visField = cf.find((f: any) => f.name === "PW_Visibility" || f.name?.toLowerCase().includes("visibility"));
          const visVal = visField?.enum_value?.name || "Client Visible";
          setAsanaVisibility(visVal);
        }
      } catch (err) {
        console.error("Failed to load Asana task details:", err);
      } finally {
        setIsLoadingAsanaDetails(false);
      }
    };

    loadAsanaDetails();
  }, [isTaskDetailsOpen, isAsanaConnected, isAsanaSandbox, asanaToken]);

  // Handle toggling subtask completion
  const toggleAsanaSubtask = async (subtaskId: string, currentCompleted: boolean) => {
    if (isAsanaSandbox) {
      setAsanaSubtasks(prev => prev.map(s => s.id === subtaskId ? { ...s, isCompleted: !s.isCompleted } : s));
      return;
    }

    try {
      await updateAsanaTaskCompletion(asanaToken, subtaskId, !currentCompleted);
      setAsanaSubtasks(prev => prev.map(s => s.id === subtaskId ? { ...s, isCompleted: !s.isCompleted } : s));
    } catch (err: any) {
      console.error(err);
      alert("Failed to modify subtask on Asana: " + err.message);
    }
  };

  // Create a subtask under parental task
  const handleAddAsanaSubtask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim() || !isTaskDetailsOpen || !isTaskDetailsOpen.asanaGid) return;

    const title = newSubtaskTitle.trim();
    setNewSubtaskTitle("");

    if (isAsanaSandbox) {
      const newSub = {
        id: `sub-sim-${Date.now()}`,
        title,
        isCompleted: false,
        assignee: "Rolf Issler"
      };
      setAsanaSubtasks(prev => [...prev, newSub]);
      return;
    }

    try {
      const res = await createAsanaSubtask(asanaToken, isTaskDetailsOpen.asanaGid, { title });
      setAsanaSubtasks(prev => [...prev, {
        id: res.gid,
        title: res.name,
        isCompleted: res.completed,
        assignee: res.assignee?.name || "Rolf"
      }]);
    } catch (err: any) {
      console.error(err);
      alert("Failed to add subtask on Asana: " + err.message);
    }
  };

  // Add Comment/Story and sync it
  const handleAddAsanaComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !isTaskDetailsOpen || !isTaskDetailsOpen.asanaGid) return;

    const text = newCommentText.trim();
    setNewCommentText("");

    if (isAsanaSandbox) {
      const newC = {
        gid: `c-sim-${Date.now()}`,
        text,
        created_at: new Date().toISOString(),
        created_by: { name: "Rolf Issler" }
      };
      setAsanaComments(prev => [...prev, newC]);
      return;
    }

    try {
      await postAsanaTaskComment(asanaToken, isTaskDetailsOpen.asanaGid, text);
      const stories = await getAsanaTaskStories(asanaToken, isTaskDetailsOpen.asanaGid);
      setAsanaComments(stories);
    } catch (err: any) {
      console.error(err);
      alert("Failed to post comment to Asana: " + err.message);
    }
  };

  // Toggle or select visibility custom fields of Asana
  const handleVisibilityChange = async (newVal: string) => {
    if (!isTaskDetailsOpen || !isTaskDetailsOpen.asanaGid) return;
    setAsanaVisibility(newVal);

    if (isAsanaSandbox) {
      localStorage.setItem(`asana_vis_${isTaskDetailsOpen.asanaGid}`, newVal);
      return;
    }

    setIsUpdatingVisibility(true);
    try {
      const cf = isTaskDetailsOpen.custom_fields || [];
      const visField = cf.find((f: any) => f.name === "PW_Visibility" || f.name?.toLowerCase().includes("visibility"));
      
      if (visField) {
        const option = visField.enum_options?.find((o: any) => o.name === newVal);
        if (option) {
          await updateAsanaTaskDetails(asanaToken, isTaskDetailsOpen.asanaGid, {
            custom_fields: { [visField.gid]: option.gid }
          });
          
          setTasks(prev => prev.map(t => {
            if (t.id === isTaskDetailsOpen.id) {
              const updatedCfs = (t.custom_fields || []).map((f: any) => {
                if (f.gid === visField.gid) {
                  return { ...f, enum_value: { gid: option.gid, name: newVal } };
                }
                return f;
              });
              return { ...t, custom_fields: updatedCfs };
            }
            return t;
          }));
        }
      } else {
        alert("This workspace board does not have a 'PW_Visibility' field setup. Simulated locally.");
      }
    } catch (err: any) {
      console.error(err);
      alert("Failed to update visibility tag on Asana: " + err.message);
    } finally {
      setIsUpdatingVisibility(false);
    }
  };

  const [nodeConnected, setNodeConnected] = useState(true);

  // Task creation helper inputs
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskClient, setNewTaskClient] = useState("");
  const [newTaskSection, setNewTaskSection] = useState("");
  const [pushToAsana, setPushToAsana] = useState(false);

  // DYNAMIC HEADER CALCULATIONS FROM CORE CLIENT DATABASE
  // Assets Under Guidance (AUG) is calculated as sum of all liquid holdings, private trusts, and cold vaults
  const calcAug = clients.reduce((acc, c) => acc + c.liquidManaged + c.privateTrustLocked + c.coldVaultIsolated, 0);
  
  // Staging Assets calculated from onboarding / lead enroute clients
  const calcNewAum = clients
    .filter(c => c.pipelineStage === "lead" || c.pipelineStage === "onboarding")
    .reduce((acc, c) => acc + c.liquidManaged, 0);

  // Holding Tank stage count (clients not settled yet)
  const calcHoldingTank = clients
    .filter(c => c.pipelineStage !== "settled")
    .reduce((acc, c) => acc + c.liquidManaged + c.privateTrustLocked + c.coldVaultIsolated, 0);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle) return;

    let asanaGid: string | undefined = undefined;
    let asanaPermalink: string | undefined = undefined;

    const baseNotes = "Manually registered in Command Center task log.";
    let fullNotes = baseNotes;

    if (pushToAsana && isAsanaConnected) {
      if (isAsanaSandbox) {
        asanaGid = `ast-${Math.floor(Math.random() * 1000000)}`;
        asanaPermalink = `https://app.asana.com/0/ws-991/${asanaGid}/f`;
        fullNotes += ` [SIMULATED Sync with Asana Workspace]`;
      } else {
        try {
          if (!asanaToken) {
            alert("Warning: Asana connection missing Token.");
          } else if (!selectedAsanaWorkspaceId) {
            alert("Warning: No Asana workspace selected.");
          } else {
            const targetProjId = (selectedAsanaProjectId && selectedAsanaProjectId !== "my-tasks") ? selectedAsanaProjectId : undefined;
            const responseTask = await createAsanaTask(asanaToken, selectedAsanaWorkspaceId, {
              title: newTaskTitle,
              notes: `${baseNotes} Target Client: ${newTaskClient || "General Client Portfolio"}`,
              projectId: targetProjId,
            });
            if (responseTask) {
              asanaGid = responseTask.gid;
              asanaPermalink = responseTask.permalink_url || `https://app.asana.com/0/0/${asanaGid}/f`;
              fullNotes += ` [SYNCED LIVE Asana ID: ${asanaGid}]`;
            }
          }
        } catch (err: any) {
          console.error("Asana task creation error", err);
          alert(`Could not push task to Asana. Adding locally only. Reason: ${err.message || err}`);
        }
      }
    }

    const added: AdvisorTask = {
      id: asanaGid ? `asana-${asanaGid}` : `task-${Date.now()}`,
      title: newTaskTitle,
      client: newTaskClient || "General Client Portfolio",
      assignee: "Rolf",
      dueDate: "Due today",
      section: newTaskSection || "Compliance",
      isCompleted: false,
      notes: fullNotes,
      asanaGid,
      asanaPermalink
    };

    setTasks([added, ...tasks]);
    setNewTaskTitle("");
    setNewTaskClient("");
    setNewTaskSection("");
    setPushToAsana(false);
    setIsNewTaskModalOpen(false);
  };

  const toggleTaskCompleted = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const targetTask = tasks.find(t => t.id === id);
    if (!targetTask) return;
    
    const newCompletedState = !targetTask.isCompleted;

    setTasks(prev => prev.map(t => t.id === id ? { ...t, isCompleted: newCompletedState } : t));

    if (targetTask.asanaGid && isAsanaConnected) {
      if (isAsanaSandbox) {
        console.log(`[Asana Sandbox] Updated task ${targetTask.asanaGid} completion -> ${newCompletedState}`);
        return;
      }
      try {
        await updateAsanaTaskCompletion(asanaToken, targetTask.asanaGid, newCompletedState);
        console.log(`[Asana LIVE] Updated task ${targetTask.asanaGid} completion in Asana Workspace`);
      } catch (err: any) {
        console.error("Failed to update task completion in Asana:", err);
        alert(`Asana sync warning: Could not update completion state on Asana: ${err.message || err}`);
      }
    }
  };

  const handleToggleIntegration = (id: string) => {
    setIntegrations(integrations.map(item => {
      if (item.id === id) {
        return {
          ...item,
          isConnected: !item.isConnected,
          lastSync: !item.isConnected ? "Just now synced" : "Never synced"
        };
      }
      return item;
    }));
  };

  const toggleSideMenu = (menu: keyof typeof expandedSideMenus) => {
    setExpandedSideMenus(prev => ({ ...prev, [menu]: !prev[menu] }));
  };

  const filteredTasks = tasks.filter(task => 
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    task.client.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#FDFCF9] text-stone-850 font-sans flex relative overflow-x-hidden">
      
      {/* Decorative Brand Accent Grid Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(42,64,52,0.012),transparent_45%)] pointer-events-none" />

      {/* LEFT SIDEBAR AREA */}
      <aside 
        className={`bg-[#FAF8F5] border-r border-[#EBE6DC] shrink-0 transition-all duration-300 z-30 flex flex-col justify-between ${
          sidebarCollapsed ? "w-16" : "w-64"
        }`}
      >
        <div className="py-5 px-3 space-y-5 overflow-y-auto max-h-[calc(100vh-120px)] scrollbar-thin">
          
          {/* Brand Logo Header */}
          <div className="flex items-center justify-between px-1">
            {!sidebarCollapsed ? (
              <div className="flex items-center gap-2">
                <ProsperWiseLogo size="sm" />
              </div>
            ) : (
              <div className="mx-auto text-[#2A4034] font-bold text-center text-lg">P</div>
            )}

            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-1 px-1.5 rounded-lg border border-[#E9E1D2]/80 hover:bg-[#F3ECE0] text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
              title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              <svg className="h-4.5 w-4.5 text-stone-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h10M4 18h16" />
              </svg>
            </button>
          </div>

          {/* CRM CORE CHANNELS */}
          <div className="space-y-1">
            <span className="px-3 text-[9px] font-mono font-bold text-stone-400 block uppercase tracking-wider mb-1.5">
              {!sidebarCollapsed ? "Operations Desk" : "Ops"}
            </span>

            {/* Dashboard / Command link */}
            <button
              onClick={() => setActiveMenu("dashboard")}
              className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-left transition-all text-xs font-semibold uppercase tracking-wider ${
                activeMenu === "dashboard"
                  ? "bg-[#2A4034] text-white font-bold shadow-sm"
                  : "text-stone-600 hover:bg-[#F3ECE0] hover:text-[#2A4034]"
              }`}
            >
              <LayoutDashboard className="h-4 w-4 shrink-0" />
              {!sidebarCollapsed && <span>Dashboard</span>}
            </button>

            {/* Client CRM Hub Link */}
            <button
              onClick={() => setActiveMenu("clients")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left transition-all text-xs font-semibold uppercase tracking-wider ${
                activeMenu === "clients"
                  ? "bg-[#2A4034] text-white font-bold shadow-sm"
                  : "text-stone-600 hover:bg-[#F3ECE0] hover:text-[#2A4034]"
              }`}
            >
              <span className="flex items-center gap-3.5">
                <Users className="h-4 w-4 shrink-0" />
                {!sidebarCollapsed && <span>Client CRM Hub</span>}
              </span>
            </button>

            {/* Inbox Link */}
            <button
              onClick={() => setActiveMenu("inbox")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left transition-all text-xs font-semibold uppercase tracking-wider ${
                activeMenu === "inbox"
                  ? "bg-[#2A4034] text-white font-bold shadow-sm"
                  : "text-stone-600 hover:bg-[#F3ECE0] hover:text-[#2A4034]"
              }`}
            >
              <span className="flex items-center gap-3.5">
                <Inbox className="h-4 w-4 shrink-0" />
                {!sidebarCollapsed && <span>Secure Inbox</span>}
              </span>
              {!sidebarCollapsed && (
                <span className="bg-red-700 text-white rounded-full px-2 py-0.5 text-[9px] font-bold">1</span>
              )}
            </button>

            {/* Collapsible Section 1: Growth */}
            <div className="space-y-0.5 pt-1">
              <button
                onClick={() => !sidebarCollapsed && toggleSideMenu("growth")}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-stone-600 hover:bg-[#F3ECE0] text-xs font-semibold uppercase tracking-wider text-left"
              >
                <span className="flex items-center gap-3.5">
                  <TrendingUp className="h-4 w-4 text-stone-500 shrink-0" />
                  {!sidebarCollapsed && <span>Growth Desk</span>}
                </span>
                {!sidebarCollapsed && (
                  expandedSideMenus.growth ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                )}
              </button>
              
              {!sidebarCollapsed && expandedSideMenus.growth && (
                <div className="pl-8 space-y-1 mt-0.5 font-mono text-[10.5px]">
                  <button 
                    onClick={() => setActiveMenu("growth")} 
                    className={`block w-full text-left py-1.5 font-bold transition-colors ${
                      activeMenu === "growth" ? "text-[#D1A054]" : "text-stone-500 hover:text-stone-850"
                    }`}
                  >
                    Pipeline Stages
                  </button>
                </div>
              )}
            </div>

            {/* Collapsible Section 3: Admin CFO Settings */}
            <div className="space-y-0.5">
              <button
                onClick={() => !sidebarCollapsed && toggleSideMenu("admin")}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-stone-600 hover:bg-[#F3ECE0] text-xs font-semibold uppercase tracking-wider text-left"
              >
                <span className="flex items-center gap-3.5">
                  <Settings className="h-4 w-4 text-stone-500 shrink-0" />
                  {!sidebarCollapsed && <span>Audit & Admin</span>}
                </span>
                {!sidebarCollapsed && (
                  expandedSideMenus.admin ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                )}
              </button>
              {!sidebarCollapsed && expandedSideMenus.admin && (
                <div className="pl-8 space-y-1 mt-0.5 font-mono text-[10.5px]">
                  <button 
                    onClick={() => setActiveMenu("admin")} 
                    className={`block w-full text-left py-1.5 transition-colors ${
                      activeMenu === "admin" ? "text-[#D1A054] font-bold" : "text-stone-500 hover:text-stone-850"
                    }`}
                  >
                    CFO Node Compliance
                  </button>
                </div>
              )}
            </div>

            {/* Collapsible Section 4: Marketing Campaigns */}
            <div className="space-y-0.5">
              <button
                onClick={() => !sidebarCollapsed && toggleSideMenu("marketing")}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-stone-600 hover:bg-[#F3ECE0] text-xs font-semibold uppercase tracking-wider text-left"
              >
                <span className="flex items-center gap-3.5">
                  <Megaphone className="h-4 w-4 text-stone-500 shrink-0" />
                  {!sidebarCollapsed && <span>Campaigns</span>}
                </span>
                {!sidebarCollapsed && (
                  expandedSideMenus.marketing ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                )}
              </button>
              {!sidebarCollapsed && expandedSideMenus.marketing && (
                <div className="pl-8 space-y-1 mt-0.5 font-mono text-[10.5px]">
                  <button 
                    onClick={() => setActiveMenu("marketing")} 
                    className={`block w-full text-left py-1.5 transition-colors ${
                      activeMenu === "marketing" ? "text-[#D1A054] font-bold" : "text-stone-500 hover:text-stone-850"
                    }`}
                  >
                    Email Dispatcher
                  </button>
                </div>
              )}
            </div>

          </div>

          {/* INTEGRATIONS HUB LIST */}
          {!sidebarCollapsed && (
            <div className="pt-3 border-t border-[#EBE6DC] space-y-1.5">
              <button
                onClick={() => toggleSideMenu("integrations")}
                className="w-full flex items-center justify-between text-left text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 pb-0.5"
              >
                <span>INTEGRATIONS FEEDS</span>
                {expandedSideMenus.integrations ? <ChevronUp className="h-2.5 w-2.5" /> : <ChevronDown className="h-2.5 w-2.5" />}
              </button>

              {expandedSideMenus.integrations && (
                <div className="space-y-1.5 pt-1">
                  {integrations.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveMenu("integrations")}
                      className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-left text-[11px] font-mono text-stone-600 hover:bg-[#F3ECE0] transition-colors"
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <span className={`h-1.5 w-1.5 rounded-full ${item.isConnected ? "bg-emerald-500 animate-pulse" : "bg-stone-300"}`} />
                        <span className="truncate">{item.name.split(" ")[0]}</span>
                      </span>
                      <span className={`text-[8px] border font-bold uppercase px-1 rounded ${
                        item.isConnected ? "text-emerald-800 bg-emerald-50 border-emerald-100" : "text-stone-400 bg-stone-50 border-stone-100"
                      }`}>
                        {item.isConnected ? "LIVE" : "STAGED"}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* LOGOUT / SWITCH CLIENT MODE */}
        <div className="p-4 border-t border-[#EBE6DC] space-y-2.5 bg-[#F6F3ED] shrink-0">
          {!sidebarCollapsed && (
            <div className="bg-[#FCFAF7] border border-[#E9E1D2]/80 p-3 rounded-xl flex flex-col space-y-2">
              <span className="text-[9px] font-mono text-stone-400 uppercase tracking-widest font-bold">Control Portal Switching</span>
              <button
                onClick={onSwitchToClientWorkspace}
                className="w-full text-center py-2 bg-[#FAF3E5] hover:bg-brand-gold hover:text-white rounded-lg text-[10px] font-mono text-[#A98C5A] font-bold border border-brand-gold/25 transition-all duration-150 cursor-pointer"
              >
                Client Portals Workspace
              </button>
            </div>
          )}

          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 border border-rose-200 hover:bg-rose-50 text-rose-700 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            {!sidebarCollapsed && <span>Sign Out Node</span>}
          </button>
        </div>
      </aside>

      {/* CORE WORKSPACE PANEL */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        
        {/* TOP STATUS HEADER WITH MASTER REAL-TIME CALCULATED METRICS */}
        <header className="border-b border-[#EBE6DC] bg-[#FAF8F5]/90 backdrop-blur-md sticky top-0 z-20 flex flex-col xl:flex-row xl:h-20 justify-between items-stretch">
          
          <div className="px-4 md:px-8 py-3.5 xl:py-0 flex items-center justify-between border-b xl:border-b-0 xl:border-r border-[#EBE6DC]">
            <div className="flex flex-col text-left">
              <span className="text-[12px] font-mono font-bold text-stone-500 uppercase">
                Saturday, May 23, 2026
              </span>
              <span className="text-[9.5px] text-stone-400 font-sans tracking-wide block mt-0.5">
                Private Advisor Portal · UTC Node Enclave
              </span>
            </div>
          </div>

          {/* CHIP PANEL REAL-TIME SYNCED FROM CURRENT CLIENT STATE DATABASE */}
          <div className="flex-1 flex flex-wrap items-center px-4 md:px-8 gap-5 py-3 xl:py-0 my-auto text-left">
            
            {/* dynamic AUG */}
            <div className="flex items-center gap-2" title="Dynamic sum across all registered family enclaves">
              <span className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-emerald-600" /> AUG (Total Guided)
              </span>
              <span className="text-sm font-sans font-extrabold text-[#2A4034]">
                ${calcAug.toLocaleString()}
              </span>
            </div>

            <div className="h-5 w-px bg-stone-200" />

            {/* dynamic Staged / New AUM */}
            <div className="flex items-center gap-2" title="Assets currently in Prospect or Auditing enroute phase">
              <span className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider flex items-center gap-1">
                <CheckCircle className="h-3 w-3 text-emerald-600" /> New AUM Staging
              </span>
              <span className="text-sm font-sans font-extrabold text-[#2A4034]">
                ${calcNewAum.toLocaleString()}
              </span>
            </div>

            <div className="h-5 w-px bg-stone-200" />

            {/* dynamic Holding Tank */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider flex items-center gap-1">
                <Clock className="h-3 w-3 text-amber-500" /> Holding Tank
              </span>
              <span className="text-sm font-sans font-extrabold text-[#A98C5A]">
                ${calcHoldingTank.toLocaleString()}
              </span>
            </div>

          </div>

          {/* USER PROFILE INFO */}
          <div className="px-4 md:px-8 py-3 xl:py-0 border-t xl:border-t-0 xl:border-l border-[#EBE6DC] flex items-center justify-between xl:justify-end gap-4 bg-[#FAF8F5]/40 shrink-0 select-none">
            <button className="relative p-2 text-stone-500 hover:text-[#2A4034] bg-white border border-[#E9E1D2] rounded-xl cursor-not-allowed">
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-red-800 text-white font-bold rounded-full text-[8.5px] flex items-center justify-center border border-white">
                1
              </span>
            </button>

            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 bg-[#EBE5D9] border border-[#E9E1D2] rounded-full flex items-center justify-center font-sans text-xs font-extrabold text-[#2A4034]">
                RI
              </div>
              <div className="text-left leading-none">
                <span className="text-xs font-sans font-extrabold text-stone-850 block">Rolf Issler</span>
                <span className="text-[9px] font-mono text-stone-400 block mt-1">Lead Executive CFO</span>
              </div>
            </div>
          </div>

        </header>

        {/* SCREEN PORTVIEW INTERCHANGES */}
        <main className="flex-1 p-5 md:p-8 space-y-8 max-w-7xl w-full mx-auto z-10">
          
          <AnimatePresence mode="wait">
            
            {/* SCREEN 1: OPERATIONAL TODAY DASHBOARD */}
            {activeMenu === "dashboard" && (
              <motion.div
                key="dashboard-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
                className="space-y-8"
              >
                {/* SECTION: TODAY STATUS */}
                <div className="space-y-3 text-left">
                  <h2 className="text-base font-display font-semibold tracking-tight text-[#2A4034]">
                    Today's Activities
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    
                    {/* Card 1: Compliance */}
                    <div className="bg-white border border-[#E9E1D2] p-4.5 rounded-2xl flex flex-col justify-between h-[110px] shadow-xs relative">
                      <div>
                        <div className="flex items-center gap-1.5 text-stone-400">
                          <CheckCircle className="h-4 w-4 text-[#A98C5A]" />
                          <h3 className="text-xs font-sans text-stone-500 font-bold">Today's Tasks</h3>
                        </div>
                        <p className="text-xs text-stone-400 mt-3 font-sans">
                          {tasks.filter(t => !t.isCompleted).length} tasks en-route in database logs.
                        </p>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-800 bg-[#EAF5EC] absolute top-3 right-3 px-2 py-0.5 rounded border border-emerald-100 font-medium font-bold">OPERATING</span>
                    </div>

                    {/* Card 2: Upcoming Briefs */}
                    <div className="bg-white border border-[#E9E1D2] p-4.5 rounded-2xl flex flex-col justify-between h-[110px] shadow-xs">
                      <div>
                        <div className="flex items-center gap-1.5 text-stone-400">
                          <Calendar className="h-4 w-4 text-[#A98C5A]" />
                          <h3 className="text-xs font-sans text-stone-500 font-bold">Today's Events</h3>
                        </div>
                        <p className="text-xs text-stone-400 mt-3 font-sans">
                          {upcomingEvents.length} committee reviews scheduled.
                        </p>
                      </div>
                    </div>

                    {/* Card 3: Secure Logs */}
                    <div className="bg-white border border-[#E9E1D2] p-4.5 rounded-2xl flex flex-col justify-between h-[110px] shadow-xs">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-1.5 text-stone-400">
                          <Compass className="h-4 w-4 text-[#A98C5A]" />
                          <h3 className="text-xs font-sans text-stone-500 font-bold">GTM Mainnet Logs</h3>
                        </div>
                      </div>
                      <p className="text-xs text-stone-400 font-sans mt-3">
                        Operational node network verified. Security indicator 100%.
                      </p>
                    </div>

                  </div>
                </div>

                {/* COMMAND MASTER BOARD CONTAINER */}
                <div className="space-y-4 text-left">
                  
                  <div className="flex flex-wrap items-center justify-between border-b border-[#E9E1D2] pb-3.5 gap-3">
                    <div className="flex items-center gap-3">
                      <h2 className="text-lg font-display font-semibold tracking-tight text-[#2A4034]">
                        Local Operations Log Desk
                      </h2>
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#FAF7F2] border border-[#E9E1D2] text-[#A98C5A] font-mono text-[9px] font-bold rounded-full select-none uppercase tracking-wide">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#A98C5A] animate-pulse" />
                        MAINNET CONNECTED
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="relative w-44 shrink-0">
                        <span className="absolute inset-y-0 left-2.5 flex items-center pointer-events-none text-slate-400">
                          <Search className="h-3.5 w-3.5" />
                        </span>
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search task logs..."
                          className="w-full pl-8.5 pr-2.5 py-1 text-[11px] font-mono bg-white border border-[#E9E1D2] rounded-xl focus:outline-none focus:border-brand-gold focus:ring-0 placeholder-stone-400 text-xs"
                        />
                      </div>

                      <button
                        onClick={() => setNodeConnected(!nodeConnected)}
                        className={`text-[11px] font-mono font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                          nodeConnected ? "text-stone-400 hover:text-stone-600" : "text-emerald-700 hover:text-emerald-900"
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" />
                        <span>{nodeConnected ? "Disconnect" : "Reconnect"}</span>
                      </button>
                    </div>
                  </div>

                  {/* DOUBLE COLUMN MASTER GRID */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    
                    {/* LEFT TASK CONTROL LIST */}
                    <div className="lg:col-span-8 bg-white border border-[#EBE6DC] rounded-xl overflow-hidden flex flex-col shadow-xs">
                      
                      <div className="p-4 border-b border-[#EBE6DC] flex justify-between items-center bg-[#FAF8F5]/30">
                        <div className="flex items-center gap-2">
                          <ClipboardList className="h-4 w-4 text-[#A98C5A]" />
                          <h3 className="text-xs font-mono text-slate-500 uppercase font-bold">Staged CFO Directives</h3>
                          <span className="bg-[#EBE5D9] text-stone-700 text-[10px] font-mono font-bold rounded-full px-2 py-0.2">
                            {tasks.filter(t => !t.isCompleted).length}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {isAsanaConnected && (
                            <button
                              onClick={syncAsanaTasks}
                              disabled={isSyncingAsana}
                              type="button"
                              className={`px-2.5 py-1 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-mono font-bold flex items-center gap-1 shadow-xs transition-behaviors transition-colors cursor-pointer mr-1 ${
                                isSyncingAsana ? "animate-pulse" : ""
                              }`}
                              title="Pull details from connected Asana list"
                            >
                              <RefreshCw className={`h-3 w-3 ${isSyncingAsana ? "animate-spin" : ""}`} />
                              <span>{isSyncingAsana ? "Syncing..." : "Asana Pull"}</span>
                            </button>
                          )}

                          <button
                            onClick={() => setIsNewTaskModalOpen(true)}
                          className="px-3.5 py-1 bg-[#2A4034] hover:bg-[#1f3027] text-white border border-[#2A4034] rounded-xl text-xs font-mono font-bold flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Dispatch Action</span>
                        </button>
                      </div>
                    </div>

                    <div className="divide-y divide-[#EBE6DC]/40">
                        {filteredTasks.length === 0 ? (
                          <div className="p-8 text-center text-stone-400 font-sans text-xs">
                            No directives correspond to search.
                          </div>
                        ) : (
                          filteredTasks.map((task) => (
                            <div
                              key={task.id}
                              onClick={() => setIsTaskDetailsOpen(task)}
                              className={`p-4 flex items-center justify-between hover:bg-[#FAF9F5]/30 cursor-pointer transition-colors group ${
                                task.isCompleted ? "opacity-60 bg-stone-50/50" : ""
                              }`}
                            >
                              <div className="flex items-center gap-3.5 min-w-0">
                                <button
                                  type="button"
                                  onClick={(e) => toggleTaskCompleted(task.id, e)}
                                  className={`h-4.5 w-4.5 rounded-md border flex items-center justify-center shrink-0 duration-100 transition-colors cursor-pointer ${
                                    task.isCompleted 
                                      ? "bg-[#2A4034] border-[#2A4034] text-white" 
                                      : "border-[#D3C5B7] hover:border-[#2A4034]"
                                  }`}
                                >
                                  {task.isCompleted && <Check className="h-3 w-3" />}
                                </button>

                                <div className="min-w-0 text-left">
                                  <h4 className={`text-xs font-sans font-bold text-[#2A4034] tracking-tight group-hover:text-[#A98C5A] leading-tight ${
                                    task.isCompleted ? "line-through text-stone-400" : ""
                                  }`}>
                                    {task.title}
                                  </h4>
                                  
                                  <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px] font-mono text-slate-400">
                                    <span className="text-[#A98C5A] font-sans font-bold">{task.client}</span>
                                    <span>•</span>
                                    <span className="bg-stone-50 px-1.5 rounded text-stone-600 font-medium">
                                      {task.assignee}
                                    </span>
                                    <span>•</span>
                                    <span className="font-semibold text-stone-400">
                                      {task.dueDate}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 shrink-0 pl-1.5">
                                {task.section && (
                                  <span className="bg-[#FAF7F2] border border-[#E9E1D2] text-[#81725E] font-mono text-[8.5px] font-bold px-2 py-0.5 rounded-md uppercase select-none">
                                    {task.section}
                                  </span>
                                )}
                                <ChevronRight className="h-3.5 w-3.5 text-stone-400 group-hover:translate-x-0.5 duration-150" />
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                    </div>
                    {/* RIGHT COLUMN MEETINGS & EMAILS */}
                    <div className="lg:col-span-4 space-y-6">
                      
                      {/* UPCOMING BRIEF COMMITTEE REVIEWS */}
                      <div className="bg-white border border-[#EBE6DC] rounded-xl overflow-hidden shadow-xs">
                        <div className="p-3.5 bg-[#FAF8F5]/30 border-b border-[#EBE6DC] flex justify-between items-center">
                          <span className="text-[10px] font-mono text-slate-500 uppercase font-bold flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-[#A98C5A]" /> Reviews & Meetings
                          </span>
                          {isGoogleConnected && (
                            <span className="text-[8px] font-mono text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded uppercase font-bold">
                              Google Sync Active
                            </span>
                          )}
                        </div>

                        <div className="p-3.5 space-y-3">
                          {isGoogleConnected && liveEvents.length > 0 ? (
                            liveEvents.map((evt) => {
                              const evDate = evt.start?.dateTime ? new Date(evt.start.dateTime) : (evt.start?.date ? new Date(evt.start.date) : new Date());
                              const day = evDate.getDate();
                              const month = evDate.toLocaleString("en-US", { month: "short" });
                              return (
                                <a 
                                  href={evt.htmlLink} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  key={evt.id} 
                                  className="flex items-start gap-3 p-2 rounded-xl border border-dashed border-[#FAF7F2] hover:border-[#EBE6DC] hover:bg-stone-50/50 transition-colors cursor-pointer block"
                                >
                                  <div className="bg-[#FAF7F2] border border-[#EBE6DC] text-center p-1.5 rounded-lg shrink-0 min-w-[38px] font-mono">
                                    <span className="text-[8.5px] block text-stone-400 uppercase leading-none font-semibold">{month}</span>
                                    <span className="text-xs font-sans font-extrabold text-[#2A4034] block mt-0.5 leading-none">{day}</span>
                                  </div>
                                  <div className="min-w-0 text-left">
                                    <h4 className="text-xs font-sans font-bold text-stone-800 leading-snug truncate">
                                      {evt.summary || "(No Title)"}
                                    </h4>
                                    <span className="text-[9.5px] font-mono text-slate-400 block mt-0.5">
                                      {evt.start?.dateTime ? new Date(evt.start.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "All Day"}
                                    </span>
                                  </div>
                                </a>
                              );
                            })
                          ) : (
                            <>
                              {upcomingEvents.map((evt) => (
                                <div key={evt.id} className="flex items-start gap-3 p-2 rounded-xl border border-dashed border-[#FAF7F2] hover:border-[#E9E1D2] hover:bg-stone-50/50 transition-colors">
                                  <div className="bg-[#FAF7F2] border border-[#EBE6DC] text-center p-1.5 rounded-lg shrink-0 min-w-[38px] font-mono">
                                    <span className="text-[8.5px] block text-stone-400 uppercase leading-none font-semibold">Thu</span>
                                    <span className="text-xs font-sans font-extrabold text-[#2A4034] block mt-0.5 leading-none">28</span>
                                  </div>
                                  <div className="min-w-0 text-left">
                                    <h4 className="text-xs font-sans font-bold text-stone-800 leading-snug truncate">
                                      {evt.title}
                                    </h4>
                                    <span className="text-[9.5px] font-mono text-slate-400 block mt-0.5">
                                      {evt.timeStr} · Client: {evt.clientName}
                                    </span>
                                  </div>
                                </div>
                              ))}
                              {!isGoogleConnected && (
                                <div className="text-[10px] font-mono text-stone-400 p-2 text-center bg-[#FCFAF7] border border-[#E9E1D2]/50 rounded-xl space-y-1">
                                  <span>Sync real Google Calendar events</span>
                                  <button 
                                    onClick={() => handleIntegrationsHubAuthToggle("int-google")}
                                    className="block mx-auto text-[9px] text-[#A98C5A] uppercase hover:underline cursor-pointer"
                                  >
                                    Enable Sync →
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      {/* QUICK COMPACT RECENT INBOX */}
                      <div className="bg-white border border-[#EBE6DC] rounded-xl overflow-hidden shadow-xs">
                        <div className="p-3.5 bg-[#FAF8F5]/30 border-b border-[#EBE6DC] flex justify-between items-center">
                          <span className="text-[10px] font-mono text-slate-500 uppercase font-bold flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5 text-[#A98C5A]" /> Recent Secure Mails
                          </span>
                          {isGoogleConnected && (
                            <span className="text-[8px] font-mono text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded uppercase font-bold">
                              Gmail Real-time
                            </span>
                          )}
                        </div>

                        <div className="divide-y divide-stone-100">
                          {isGoogleConnected && liveGmails.length > 0 ? (
                            liveGmails.slice(0, 3).map((mail) => (
                              <div 
                                key={mail.id} 
                                onClick={() => setActiveMenu("inbox")}
                                className="p-3 hover:bg-[#FAF9F5]/30 transition-colors cursor-pointer text-left relative"
                              >
                                <div className="flex justify-between items-center">
                                  <span className="text-xs font-sans font-extrabold text-[#2A4034] truncate pr-2 block max-w-[150px]">
                                    {mail.sender}
                                  </span>
                                  <span className="text-[7.5px] font-mono text-emerald-700 bg-emerald-50 px-1 rounded uppercase">Live</span>
                                </div>
                                <p className="text-[10.5px] text-stone-500 font-sans truncate mt-1 leading-snug">{mail.subject}</p>
                                <span className="text-[9px] text-stone-400 block mt-1.5 font-mono">{mail.timestamp}</span>
                              </div>
                            ))
                          ) : (
                            <>
                              {emails.slice(0, 2).map((mail) => (
                                <div 
                                  key={mail.id} 
                                  onClick={() => setActiveMenu("inbox")}
                                  className="p-3 hover:bg-[#FAF9F5]/30 transition-colors cursor-pointer text-left relative"
                                >
                                  <div className="flex justify-between items-center">
                                    <span className="text-xs font-sans font-extrabold text-[#2A4034] truncate pr-2 block">
                                      {mail.sender}
                                    </span>
                                    {mail.label && (
                                      <span className={`text-[7px] font-mono font-bold uppercase px-1 rounded ${
                                        mail.label === "Failed" ? "text-red-800 bg-red-50" : "text-emerald-800 bg-emerald-50"
                                      }`}>
                                        {mail.label}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[10.5px] text-stone-500 font-sans truncate mt-1 leading-snug">{mail.subject}</p>
                                  <span className="text-[9px] text-stone-400 block mt-1.5 font-mono">{mail.timestamp}</span>
                                </div>
                              ))}
                              {!isGoogleConnected && (
                                <div className="p-3.5 text-center bg-[#FCFAF7] space-y-1">
                                  <p className="text-[10px] font-mono text-stone-400">Read & reply to Google Mail directly</p>
                                  <button
                                    onClick={() => handleIntegrationsHubAuthToggle("int-google")}
                                    className="text-[9px] font-bold text-[#A98C5A] uppercase tracking-wider hover:underline cursor-pointer"
                                  >
                                    Authorize Gmail Desk
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

              </motion.div>
            )}

            {/* SCREEN 2: DYNAMIC CRM CLIENT HUB CONSOLE */}
            {activeMenu === "clients" && (
              <motion.div
                key="crm-client-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
                className="h-full"
              >
                <ClientCrmHub 
                  clients={clients} 
                  onUpdateClients={setClients} 
                  onSwitchToClientWorkspace={onSwitchToClientWorkspace} 
                  tasks={tasks}
                  toggleTaskCompleted={toggleTaskCompleted}
                />
              </motion.div>
            )}

            {/* SCREEN 3: DYNAMIC WEALTH PIPELINE KANBAN STAGES */}
            {activeMenu === "growth" && (
              <motion.div
                key="pipeline-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <PipelineWorkspace 
                  clients={clients} 
                  onUpdateClients={setClients} 
                />
              </motion.div>
            )}

            {/* SCREEN 4: ADVANCED SECURITY CFO NODE COMPLIANCE */}
            {activeMenu === "admin" && (
              <motion.div
                key="compliance-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <CfoNodeSettings />
              </motion.div>
            )}

            {/* SCREEN 5: CAMPAIGNS & EMAIL DISPATCHER */}
            {activeMenu === "marketing" && (
              <motion.div
                key="marketing-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
              >
                <MarketingWorkspace />
              </motion.div>
            )}

            {/* SCREEN 6: SECURE ADVISOR MAILBOX INBOX PANEL */}
            {activeMenu === "inbox" && (
              <motion.div
                key="inbox-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
                className="space-y-6 text-left"
              >
                <div className="border-b border-[#E9E1D2] pb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-display font-semibold tracking-tight text-[#2A4034]">Secure Advisor Inbox Desk</h2>
                    <p className="text-stone-500 text-xs mt-1">
                      Client communications routed through secure PII-compliant Montreal proxies.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {isGoogleConnected && (
                      <button
                        onClick={loadAllGoogleData}
                        className="p-2 bg-[#FCFAF7] hover:bg-stone-100 border border-[#E9E1D2] text-stone-700 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer"
                      >
                        Refresh Mail
                      </button>
                    )}
                    <button
                      onClick={() => setIsDraftingEmail(!isDraftingEmail)}
                      className="p-2 px-4 bg-[#2A4034] text-white hover:bg-[#1D2E24] rounded-xl text-xs font-mono font-bold uppercase cursor-pointer"
                    >
                      {isDraftingEmail ? "View Inbox" : "Compose Secure Dispatch"}
                    </button>
                  </div>
                </div>

                {isDraftingEmail ? (
                  /* COMPOSE EMAIL FORM */
                  <div className="bg-white border border-[#EBE6DC] rounded-xl p-6 shadow-xs max-w-2xl mx-auto space-y-4">
                    <h3 className="text-sm font-bold uppercase text-[#2A4034] tracking-wider">New Encrypted Dispatch Notice</h3>
                    <form onSubmit={handleDeliverSecureEmail} className="space-y-4">
                      <div>
                        <label className="block text-[11px] font-mono text-stone-500 uppercase font-bold mb-1">To (Client/Partner Email)</label>
                        <input
                          type="email"
                          required
                          value={composeMailTo}
                          onChange={(e) => setComposeMailTo(e.target.value)}
                          placeholder="client@sterlingsoff.ch"
                          className="w-full bg-[#FCFAF7] border border-[#EBEBEB] p-2.5 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:border-[#2A4034]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-stone-500 uppercase font-bold mb-1">Subject Header</label>
                        <input
                          type="text"
                          required
                          value={composeMailSubject}
                          onChange={(e) => setComposeMailSubject(e.target.value)}
                          placeholder="Sovereignty lock status execution verification"
                          className="w-full bg-[#FCFAF7] border border-[#EBEBEB] p-2.5 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:border-[#2A4034]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-stone-500 uppercase font-bold mb-1">Secure Message Body</label>
                        <textarea
                          rows={6}
                          required
                          value={composeMailBody}
                          onChange={(e) => setComposeMailBody(e.target.value)}
                          placeholder="Please provide complete secure instruction guidelines..."
                          className="w-full bg-[#FCFAF7] border border-[#EBEBEB] p-2.5 rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:border-[#2A4034] font-mono"
                        />
                      </div>

                      <div className="flex justify-end gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsDraftingEmail(false)}
                          className="p-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isSendingMail}
                          className="p-2.5 px-5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          {isSendingMail ? "Transmitting..." : "Send Secure Dispatch"}
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  /* INBOX VIEWPORT GRID */
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    
                    {/* Left Mail Lists */}
                    <div className="lg:col-span-5 bg-white border border-[#E9E1D2] rounded-xl shadow-xs divide-y divide-[#EBE6DC]/40 max-h-[500px] overflow-y-auto">
                      {isGoogleConnected && liveGmails.length > 0 ? (
                        liveGmails.map((mail) => (
                          <div 
                            key={mail.id} 
                            onClick={() => setSelectedMailBody(mail)}
                            className={`p-3.5 hover:bg-stone-50/50 cursor-pointer transition-all border-l-2 text-left ${
                              (selectedMailBody?.id === mail.id) ? "border-l-emerald-600 bg-stone-50/30" : "border-l-transparent"
                            }`}
                          >
                            <div className="flex justify-between items-center font-mono">
                              <span className="text-xs font-sans font-bold text-[#2A4034] truncate max-w-[150px]">{mail.sender}</span>
                              <span className="text-[9px] text-stone-400">{mail.timestamp}</span>
                            </div>
                            <h4 className="text-xs font-bold text-stone-700 mt-1 truncate">{mail.subject}</h4>
                            <p className="text-[10px] text-stone-400 truncate mt-1 leading-snug">{mail.body}</p>
                          </div>
                        ))
                      ) : (
                        emails.map((mail) => (
                          <div 
                            key={mail.id} 
                            onClick={() => setSelectedMailBody(mail)}
                            className={`p-3.5 hover:bg-stone-50/50 cursor-pointer transition-all border-l-2 text-left ${
                              (!selectedMailBody && mail.id === "mail-01") || (selectedMailBody?.id === mail.id) ? "border-l-[#A98C5A] bg-stone-50/30" : "border-l-transparent"
                            }`}
                          >
                            <div className="flex justify-between items-center font-mono">
                              <span className="text-xs font-sans font-bold text-[#2A4034]">{mail.sender}</span>
                              <span className="text-[9px] text-stone-400">{mail.timestamp}</span>
                            </div>
                            <h4 className="text-xs font-bold text-stone-700 mt-1 truncate">{mail.subject}</h4>
                            <p className="text-[10px] text-stone-400 truncate mt-1 leading-snug">{mail.body}</p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Right Viewport Letter */}
                    <div className="lg:col-span-7 bg-white border border-[#EBE6DC] rounded-xl p-5 shadow-xs space-y-4 text-left">
                      {(() => {
                        const activeMail = selectedMailBody || (isGoogleConnected && liveGmails.length > 0 ? liveGmails[0] : emails[0]);
                        if (!activeMail) return <p className="text-xs text-stone-400">Select an email to inspect.</p>;
                        
                        return (
                          <>
                            <div className="border-b border-stone-100 pb-3">
                              <div className="flex justify-between items-start gap-2">
                                <div>
                                  <h3 className="text-xs font-sans font-extrabold text-stone-850">
                                    {activeMail.subject}
                                  </h3>
                                  <p className="text-[10.5px] text-[#A98C5A] font-mono mt-1">From: {activeMail.sender}</p>
                                </div>
                                <span className={`text-[8.5px] font-mono border px-2 py-0.5 rounded font-bold uppercase ${
                                  isGoogleConnected ? "text-emerald-800 bg-emerald-50 border-emerald-100" : "text-amber-800 bg-amber-50 border-amber-100"
                                }`}>
                                  {isGoogleConnected ? "Live Decoded" : "Simulated"}
                                </span>
                              </div>
                            </div>

                            <div className="text-xs text-stone-600 space-y-3 font-mono leading-relaxed bg-[#FAF9F5] p-4 rounded-xl border border-dashed border-[#E9E1D2] max-h-72 overflow-y-auto">
                              <p>{activeMail.body}</p>
                            </div>

                            {/* Action buttons */}
                            <div className="flex justify-between items-center pt-2">
                              {isGoogleConnected && (
                                <span className="text-[9px] font-mono text-stone-400">Verified via Secure OAuth Enclave.</span>
                              )}
                              <div className="flex gap-2.5 ml-auto">
                                <button
                                  onClick={() => {
                                    setComposeMailTo(activeMail.sender.replace(/<.*?>/, "").trim());
                                    setComposeMailSubject("RE: " + activeMail.subject);
                                    setIsDraftingEmail(true);
                                  }}
                                  className="px-4 py-2 bg-[#2A4034] hover:bg-[#1D2E24] text-white rounded-xl text-xs font-mono font-bold transition-all shadow-xs cursor-pointer uppercase tracking-tight"
                                >
                                  Reply Securely
                                </button>
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>

                  </div>
                )}
              </motion.div>
            )}

            {/* SCREEN 7: INTEGRATIONS HUB MANAGEMENT */}
            {activeMenu === "integrations" && (
              <motion.div
                key="integrations-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
                className="space-y-6 text-left"
              >
                <div className="border-b border-[#E9E1D2] pb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-display font-semibold tracking-tight text-[#2A4034]">Secure Integrated Network Enclaves</h2>
                    <p className="text-stone-500 text-xs mt-1">
                      Manage cryptographic secure connections with custody APIs, Stripe, and partner networks.
                    </p>
                  </div>
                  
                  <div className="bg-[#EAF5EC] border border-[#B3D6BB] text-[#2A4034] px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 select-none">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Endpoints Active</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {integrations.map((item) => {
                    const isGoogle = item.id === "int-google";
                    const isConnected = isGoogle ? isGoogleConnected : item.isConnected;
                    return (
                      <div 
                        key={item.id}
                        className="bg-white border border-[#E9E1D2] rounded-2xl p-4.5 shadow-xs space-y-4 hover:border-[#A98C5A] duration-150 transition-all flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex justify-between items-start">
                            <span className={`p-1 px-1.5 text-[8.5px] text-white font-mono font-bold rounded uppercase ${isGoogle ? 'bg-[#2A4034]' : item.logoColor}`}>
                              {isGoogle ? "Google Workspace" : item.provider}
                            </span>
                            <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                              isConnected ? "text-emerald-800 bg-emerald-50" : "text-stone-400 bg-stone-100"
                            }`}>
                              {isConnected ? "Live" : "Staged"}
                            </span>
                          </div>

                          <h4 className="text-xs font-sans font-bold text-stone-850 pt-1 leading-snug">
                            {item.name}
                          </h4>
                          
                          <p className="text-[11px] text-stone-500 font-sans leading-normal">
                            {isGoogle ? "Direct live-writing sync to secure Google Sheets, real-time Gmail inbox management, calendar consultations, and encrypted audit vaults." : item.description}
                          </p>
                        </div>

                        <div className="border-t border-[#FAF7F2] pt-3 flex items-center justify-between font-mono text-[9px] shrink-0 font-bold">
                          <span className="text-stone-400 font-normal">Last sync: {isGoogle && isConnected ? "Just now" : item.lastSync}</span>
                          
                          <button
                            onClick={() => handleIntegrationsHubAuthToggle(item.id)}
                            className={`px-3 py-1.5 rounded-lg border text-[9px] uppercase transition-colors duration-150 cursor-pointer ${
                              isConnected 
                                ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100" 
                                : "bg-emerald-50 text-emerald-850 border-emerald-300 hover:bg-emerald-100/50"
                            }`}
                          >
                            {isConnected ? "Disconnect" : "Connect"}
                          </button>
                        </div>

                      </div>
                    );
                  })}
                </div>

                {isGoogleConnected && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-[#E9E1D2] bg-[#FCFAF7] rounded-3xl p-6 mt-8 space-y-8"
                  >
                    <div className="border-b border-[#E9E1D2] pb-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <span className="text-[9px] font-mono text-[#A98C5A] uppercase tracking-widest font-extrabold">Active Google Cloud Workspace Enclave</span>
                        <h3 className="text-base font-sans font-extrabold text-[#2A4034] mt-1">Unified Command Center</h3>
                      </div>
                      <button
                        onClick={loadAllGoogleData}
                        className="p-2 bg-white hover:bg-stone-55 border border-[#E9E1D2] text-stone-700 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer"
                      >
                        Synched Refresh
                      </button>
                    </div>

                    {/* TWO COLUMN INTERACTION PANEL */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      
                      {/* Left Interaction forms: Google Sheets Sync & Google Calendar creator */}
                      <div className="lg:col-span-5 space-y-6">
                        
                        {/* 1. Google Sheets sync */}
                        <div className="bg-white border border-[#E9E1D2] p-5 rounded-xl space-y-3 shadow-xs">
                          <span className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider block">1. CRM Google Sheets Synchronization</span>
                          <h4 className="text-xs font-bold text-stone-850">ProsperWise CRM Private Ledger</h4>
                          <p className="text-[11px] text-stone-500 font-sans leading-relaxed">
                            Generate a physical, fully synchronized corporate spreadsheet in your secure Google Drive from active clients.
                          </p>
                          <button
                            onClick={handleClientSyncToSheets}
                            disabled={isSyncingSheets}
                            className="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-mono font-bold uppercase transition-all tracking-tight cursor-pointer"
                          >
                            {isSyncingSheets ? "Writing Ledger Sheet..." : "Sync clients to Google Sheets"}
                          </button>
                          {syncedSheetId && (
                            <div className="bg-[#EAF5EC] border border-[#B3D6BB] p-2.5 rounded-lg text-[10.5px] font-mono text-[#2A4034] leading-snug text-left">
                              ✓ Live spreadsheet established! <br />
                              <a 
                                href={`https://docs.google.com/spreadsheets/d/${syncedSheetId}/edit`} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="underline font-bold text-emerald-800 hover:text-emerald-990 block mt-1"
                              >
                                View CRM Sheet Online ↗
                              </a>
                            </div>
                          )}
                        </div>

                        {/* 2. Google Calendar Consultation creator */}
                        <div className="bg-white border border-[#E9E1D2] p-5 rounded-xl space-y-3 shadow-xs">
                          <span className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider block">2. Google Calendar Event Desk</span>
                          <h4 className="text-xs font-bold text-stone-850">Book Premium Family Consultation</h4>
                          
                          <form onSubmit={handleCreateLiveCalendarMeeting} className="space-y-3">
                            <input
                              type="text"
                              required
                              placeholder="Session Title (e.g., Q3 Family Strategy)"
                              value={newEventTitle}
                              onChange={(e) => setNewEventTitle(e.target.value)}
                              className="w-full bg-[#FCFAF7] border border-[#EBEBEB] p-2 rounded-lg text-xs placeholder-slate-400 focus:outline-none"
                            />
                            
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="date"
                                required
                                value={newEventDate}
                                onChange={(e) => setNewEventDate(e.target.value)}
                                className="bg-[#FCFAF7] border border-[#EBEBEB] p-2 rounded-lg text-xs focus:outline-none"
                              />
                              <input
                                type="time"
                                required
                                value={newEventTime}
                                onChange={(e) => setNewEventTime(e.target.value)}
                                className="bg-[#FCFAF7] border border-[#EBEBEB] p-2 rounded-lg text-xs focus:outline-none"
                              />
                            </div>

                            <input
                              type="text"
                              placeholder="Constituent Client Name"
                              value={newEventClient}
                              onChange={(e) => setNewEventClient(e.target.value)}
                              className="w-full bg-[#FCFAF7] border border-[#EBEBEB] p-2 rounded-lg text-xs placeholder-slate-400 focus:outline-none"
                            />

                            {calendarError && (
                              <p className="text-[10px] text-red-600 font-mono">{calendarError}</p>
                            )}

                            <button
                              type="submit"
                              disabled={isCreatingEvent}
                              className="w-full py-2 bg-[#2A4034] hover:bg-[#1D2E24] text-white rounded-xl text-xs font-mono font-bold uppercase transition-all tracking-tight cursor-pointer"
                            >
                              {isCreatingEvent ? "Creating Meeting..." : "Schedule Meeting"}
                            </button>
                          </form>
                        </div>

                      </div>

                      {/* Right Google Drive File explorer */}
                      <div className="lg:col-span-7 space-y-6">
                        
                        {/* 3. Google Drive file explorer */}
                        <div className="bg-white border border-[#E9E1D2] p-5 rounded-xl space-y-4 shadow-xs">
                          <div className="flex justify-between items-center border-b border-[#FAF7F2] pb-2">
                            <div>
                              <span className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider block text-left">3. Google Drive Vault</span>
                              <h4 className="text-xs font-bold text-stone-850 text-left">Secure Vault File Storage</h4>
                            </div>
                            <span className="text-[10px] font-mono bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded font-extrabold uppercase">OAuth Encryption</span>
                          </div>

                          {/* File list */}
                          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                            {liveDriveFiles.length > 0 ? (
                              liveDriveFiles.map((file) => (
                                <div 
                                  key={file.id} 
                                  className="flex items-center justify-between p-2.5 rounded-lg border border-[#FCFAF7] bg-stone-50/50 hover:bg-stone-55 transition-colors"
                                >
                                  <div className="min-w-0 flex-1 pr-3 text-left">
                                    <a 
                                      href={file.webViewLink} 
                                      target="_blank" 
                                      rel="noopener noreferrer" 
                                      className="text-xs font-sans font-bold text-stone-850 hover:text-[#A98C5A] truncate block"
                                    >
                                      📄 {file.name}
                                    </a>
                                    <span className="text-[9px] font-mono text-stone-400 block mt-0.5">
                                      Created: {file.createdTime ? new Date(file.createdTime).toLocaleDateString() : "Unknown"} · size: {file.size ? (parseInt(file.size) / 1024).toFixed(1) + " KB" : "Secret size"}
                                    </span>
                                  </div>
                                  <button
                                    onClick={() => handleDeleteVaultDoc(file.id, file.name)}
                                    className="p-1.5 hover:bg-rose-50 rounded text-rose-600 transition-colors cursor-pointer text-xs uppercase font-mono font-bold"
                                    title="Purge permanently from drive"
                                  >
                                    Purge
                                  </button>
                                </div>
                              ))
                            ) : (
                              <p className="text-[11px] text-stone-400 font-mono text-center py-4">No vault documents registered. Create one below to initialize secure enclaves.</p>
                            )}
                          </div>

                          {/* File deposition Form */}
                          <form onSubmit={handleUploadVaultDoc} className="border-t border-[#FAF7F2] pt-4 mt-3 space-y-3">
                            <h5 className="text-[10px] text-[#A98C5A] font-mono uppercase tracking-wider font-extrabold pr-2 text-left text-left">Deposit Encrypted Deed</h5>
                            
                            <input
                              type="text"
                              required
                              placeholder="File Name (e.g., sterling_trustee.txt)"
                              value={driveUploadName}
                              onChange={(e) => setDriveUploadName(e.target.value)}
                              className="w-full bg-[#FCFAF7] border border-[#EBEBEB] p-2 rounded-lg text-xs placeholder-slate-400 focus:outline-none text-left"
                            />

                            <textarea
                              rows={3}
                              required
                              placeholder="Secure Deed text payload (encrypted internally)..."
                              value={driveUploadContent}
                              onChange={(e) => setDriveUploadContent(e.target.value)}
                              className="w-full bg-[#FCFAF7] border border-[#EBEBEB] p-2 rounded-lg text-xs placeholder-slate-400 focus:outline-none font-mono text-left"
                            />

                            {driveError && (
                              <p className="text-[10px] text-red-600 font-mono text-left">{driveError}</p>
                            )}

                            <button
                              type="submit"
                              disabled={isUploadingToDrive}
                              className="py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-mono font-bold uppercase transition-all tracking-tight cursor-pointer w-full"
                            >
                              {isUploadingToDrive ? "Uploading Document to Cloud..." : "Deposit Document in Drive"}
                            </button>
                          </form>
                        </div>

                      </div>

                    </div>
                  </motion.div>
                )}

                {isAsanaConnected && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-[#E9E1D2] bg-[#FAF8F8] rounded-3xl p-6 mt-8 space-y-8"
                  >
                    <div className="border-b border-[#E9E1D2] pb-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <span className="text-[9px] font-mono text-rose-500 uppercase tracking-widest font-extrabold flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                          Authenticated Asana Pipeline
                        </span>
                        <h3 className="text-base font-sans font-extrabold text-[#2A4034] mt-1">Asana Synchronization Control Panel</h3>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {isAsanaSandbox && (
                          <span className="text-[9px] font-mono px-2 py-1 bg-rose-50 border border-rose-200 text-rose-600 rounded-lg font-bold select-none uppercase">
                            Sandbox Emulator Active
                          </span>
                        )}
                        <button
                          onClick={syncAsanaTasks}
                          disabled={isSyncingAsana}
                          className="px-3 py-1.5 bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <RefreshCw className={`h-3 w-3 ${isSyncingAsana ? 'animate-spin' : ''}`} />
                          {isSyncingAsana ? "Syncing Workspace..." : "Fetch/Pull Tasks Now"}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      
                      {/* Left side: Workspace & list settings */}
                      <div className="lg:col-span-5 space-y-5 text-left">
                        <div className="bg-white border border-[#E9E1D2] p-5 rounded-xl space-y-4 shadow-xs">
                          <span className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider block">Workspace Configuration</span>
                          
                          {/* Workspace select */}
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono font-bold text-stone-500 block">Active Asana Workspace</label>
                            <select
                              value={selectedAsanaWorkspaceId}
                              onChange={(e) => handleAsanaWorkspaceChange(e.target.value)}
                              className="w-full bg-[#FCFAF7] border border-[#EBEBEB] p-2 rounded-lg text-xs font-medium text-stone-700 focus:outline-none focus:border-rose-400 cursor-pointer"
                            >
                              {asanaWorkspaces.length > 0 ? (
                                asanaWorkspaces.map(ws => (
                                  <option key={ws.gid} value={ws.gid}>{ws.name}</option>
                                ))
                              ) : (
                                <option value="">No Workspaces available</option>
                              )}
                            </select>
                          </div>

                          {/* Project list select */}
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-mono font-bold text-stone-500 block">List/Task Board Segment</label>
                            <select
                              value={selectedAsanaProjectId}
                              onChange={(e) => handleAsanaProjectChange(e.target.value)}
                              className="w-full bg-[#FCFAF7] border border-[#EBEBEB] p-2 rounded-lg text-xs font-medium text-stone-700 focus:outline-none focus:border-rose-400 cursor-pointer"
                            >
                              {asanaProjects.map(proj => (
                                <option key={proj.gid} value={proj.gid}>{proj.name}</option>
                              ))}
                            </select>
                            <p className="text-[10px] text-stone-400 font-mono mt-1">
                              Selecting boards restricts sync queries to specific client folders or general triage.
                            </p>
                          </div>

                          {/* Quick facts list */}
                          <div className="border-t border-[#FAF7F2] pt-3 mt-3 text-[11px] font-mono text-stone-500 space-y-1">
                            <div className="flex justify-between">
                              <span>Connection Pool:</span>
                              <span className="font-bold text-stone-700">{isAsanaSandbox ? "Simulated Sandboxed DB" : "Live OAuth Enclave"}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Registered list count:</span>
                              <span className="font-bold text-stone-700">{asanaProjects.length} lists/boards</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Pipeline merged tasks:</span>
                              <span className="font-bold text-[#2A4034]">{tasks.filter(t => t.asanaGid).length} synced tasks</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right side: Sync Ledger task items currently pulled & permalink lists */}
                      <div className="lg:col-span-7 space-y-5 text-left">
                        <div className="bg-white border border-[#E9E1D2] p-5 rounded-xl space-y-4 shadow-xs">
                          <div className="border-b border-[#FAF7F2] pb-2 flex justify-between items-center">
                            <div>
                              <span className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider block">Live Task Registry Ledger</span>
                              <h4 className="text-xs font-bold text-stone-850">Asana Tasks Active in ProsperWise Pipeline</h4>
                            </div>
                            <span className="text-[10px] font-mono bg-rose-50 text-rose-700 px-2.5 py-0.5 rounded-full font-bold">
                              {tasks.filter(t => t.asanaGid).length} Active Pool
                            </span>
                          </div>

                          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                            {tasks.filter(t => t.asanaGid).length > 0 ? (
                              tasks.filter(t => t.asanaGid).map((task) => (
                                <div 
                                  key={task.id} 
                                  className="p-3 bg-[#FCFBFB] border border-[#EBEBEB] rounded-xl flex items-start justify-between hover:bg-stone-50/50 transition-all"
                                >
                                  <div className="min-w-0 flex-1 pr-3 text-left">
                                    <div className="flex items-center gap-1.5">
                                      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${task.isCompleted ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                      <h5 className={`text-xs font-sans font-bold text-stone-800 leading-snug truncate ${task.isCompleted ? 'line-through text-stone-400' : ''}`}>
                                        {task.title}
                                      </h5>
                                    </div>
                                    <span className="text-[9px] font-mono text-stone-400 block mt-1">
                                      Client: {task.client} · Due: {task.dueDate} · Status: {task.isCompleted ? "Closed" : "Unresolved"}
                                    </span>
                                  </div>

                                  {task.asanaPermalink && (
                                    <a 
                                      href={task.asanaPermalink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[9.5px] font-mono font-bold bg-white border border-rose-100 text-rose-600 hover:bg-rose-50 px-2 py-1 rounded-lg shadow-2xs transition-all shrink-0 cursor-pointer duration-100 select-none"
                                    >
                                      External Link ↗
                                    </a>
                                  )}
                                </div>
                              ))
                            ) : (
                              <div className="py-8 text-center bg-[#FAFBFB] rounded-xl border border-dashed border-[#EBEBEB]">
                                <p className="text-xs text-stone-400 font-mono">No Asana tasks logged. Click 'Fetch/Pull Tasks Now' above or construct a new directive tagged for Asana.</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                    </div>
                  </motion.div>
                )}

              </motion.div>
            )}

          </AnimatePresence>

        </main>

      </div>

      {/* NEW DISPATCH DIRECTIVES MODAL FOR HOME SCREEN */}
      <AnimatePresence>
        {isNewTaskModalOpen && (
          <div className="fixed inset-0 bg-stone-900/10 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="bg-[#FCFAF7] border border-[#E9E1D2] rounded-2xl p-6 max-w-md w-full shadow-lg relative text-left"
            >
              <button
                onClick={() => setIsNewTaskModalOpen(false)}
                className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 cursor-pointer focus:outline-none"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <div className="space-y-4">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-mono text-[#A98C5A] uppercase tracking-widest font-bold">Consolidated Dispatch</span>
                  <h3 className="text-base font-display font-extrabold text-[#2A4034] tracking-tight">Register Command Task</h3>
                </div>

                <form onSubmit={handleCreateTask} className="space-y-4 pt-1">
                  <div className="space-y-1">
                    <label className="text-[9.5px] font-mono font-bold text-stone-400 uppercase">Directive Action</label>
                    <input
                      type="text"
                      required
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="e.g. Disburse Swiss Retainer"
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9.5px] font-mono font-bold text-stone-400 uppercase">Target Client Node</label>
                    <select
                      value={newTaskClient}
                      onChange={(e) => setNewTaskClient(e.target.value)}
                      className="w-full bg-white border border-[#E9E1D2]/75 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brand-gold cursor-pointer font-sans"
                    >
                      <option value="">General Client Portfolio</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9.5px] font-mono font-bold text-stone-400 uppercase">Operational Tag</label>
                    <input
                      type="text"
                      value={newTaskSection}
                      onChange={(e) => setNewTaskSection(e.target.value)}
                      placeholder="e.g. Compliance (leave blank for General)"
                      className="w-full bg-white border border-[#E9E1D2] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  {isAsanaConnected && (
                    <div className="flex items-center gap-2 py-1 select-none">
                      <input
                        type="checkbox"
                        id="pushToAsana"
                        checked={pushToAsana}
                        onChange={(e) => setPushToAsana(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-[#E9E1D2] text-[#2A4034] focus:ring-[#2A4034] cursor-pointer"
                      />
                      <label htmlFor="pushToAsana" className="text-[11px] font-sans font-medium text-stone-600 cursor-pointer">
                        Push this directive to Asana {isAsanaSandbox ? "(Simulated)" : ""}
                      </label>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full bg-[#2A4034] hover:bg-[#1a2c22] text-white py-2.5 rounded-xl font-mono text-xs font-bold uppercase cursor-pointer transition-colors"
                    >
                      Commit Directive
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DETAILED TASK DIRECTIVE DRAWER */}
      <AnimatePresence>
        {isTaskDetailsOpen && (
          <div className="fixed inset-0 bg-stone-900/10 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className={`bg-white border border-[#E9E1D2] rounded-3xl p-6.5 w-full shadow-xl relative text-left transition-all max-h-[90vh] overflow-y-auto ${
                isTaskDetailsOpen.asanaGid && isAsanaConnected ? "max-w-4xl" : "max-w-md"
              }`}
            >
              <button
                onClick={() => setIsTaskDetailsOpen(null)}
                className="absolute top-5 right-5 text-stone-400 hover:text-stone-700 cursor-pointer focus:outline-none"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <div className="space-y-6">
                <div className="flex items-center gap-2 border-b border-[#FAF7F2] pb-3">
                  <span className="bg-[#FAF7F2] border border-[#E9E1D2] text-[#81725E] font-mono text-[8.5px] font-bold px-2 py-0.5 rounded uppercase font-sans">
                    {isTaskDetailsOpen.section || "General Ops"}
                  </span>
                  
                  <span className={`text-[9px] font-mono font-bold uppercase ${
                    isTaskDetailsOpen.isCompleted ? "text-[#2A4034]" : "text-amber-800"
                  }`}>
                    {isTaskDetailsOpen.isCompleted ? "● Executed & Staged" : "● Active Pending Action"}
                  </span>

                  {isTaskDetailsOpen.asanaGid && isAsanaConnected && (
                    <span className="ml-auto text-[9px] font-mono bg-rose-50 border border-rose-100 text-rose-600 px-2 py-0.5 rounded-full font-bold uppercase flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                      Asana Pipeline Active
                    </span>
                  )}
                </div>

                {isTaskDetailsOpen.asanaGid && isAsanaConnected ? (
                  /* EXTREMELY HIGH POLISHED DUAL COLUMN INTERACTION PANEL */
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    
                    {/* LEFT PANEL: Task core status details */}
                    <div className="md:col-span-6 space-y-5">
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider block">Directive Core Title</span>
                        <h3 className="text-sm font-sans font-extrabold text-[#2A4034] leading-snug">
                          {isTaskDetailsOpen.title}
                        </h3>
                      </div>

                      <div className="bg-[#FCFAF5] border border-[#E9E1D2]/60 p-4 rounded-2xl space-y-2.5 text-xs font-mono">
                        <div className="flex justify-between border-b border-stone-100 pb-1.5">
                          <span className="text-stone-400">Principal Account</span>
                          <strong className="text-[#2A4034] font-sans font-bold">{isTaskDetailsOpen.client}</strong>
                        </div>
                        
                        <div className="flex justify-between border-b border-stone-100 pb-1.5">
                          <span className="text-stone-400">CFO Representative</span>
                          <span className="font-medium text-stone-800">Rolf Issler</span>
                        </div>

                        <div className="flex justify-between border-b border-stone-100 pb-1.5">
                          <span className="text-stone-400">Deadline Status</span>
                          <span className="font-semibold text-rose-700">{isTaskDetailsOpen.dueDate}</span>
                        </div>

                        {isTaskDetailsOpen.asanaPermalink && (
                          <div className="flex justify-between pt-1">
                            <span className="text-stone-400 animate-pulse font-bold">Asana Link</span>
                            <a
                              href={isTaskDetailsOpen.asanaPermalink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold text-rose-600 hover:text-rose-800 underline flex items-center gap-1 font-sans"
                            >
                              Open in Asana ↗
                            </a>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono font-bold text-stone-400 uppercase block">Directive Dossier memos</span>
                        <p className="text-xs text-stone-600 bg-stone-50/50 p-4 rounded-xl border border-[#EBE6DC] leading-relaxed">
                          {isTaskDetailsOpen.notes || "No supplemental directives recorded."}
                        </p>
                      </div>
                    </div>

                    {/* RIGHT PANEL: Live Asana 2-way sync data pipeline */}
                    <div className="md:col-span-6 border-t md:border-t-0 md:border-l border-stone-100 pt-5 md:pt-0 pl-0 md:pl-6 space-y-5">
                      
                      {/* 1. Visibility (Representing custom fields) */}
                      <div className="bg-[#FAF8F8] border border-rose-100 rounded-xl p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono text-rose-500 font-bold uppercase tracking-wider block">CRM Portal Visibility</span>
                          {isUpdatingVisibility && <span className="text-[9px] font-mono text-stone-400 animate-pulse">Saving...</span>}
                        </div>
                        
                        <div className="space-y-1.5 text-left">
                          <select
                            value={asanaVisibility || "Client Visible"}
                            onChange={(e) => handleVisibilityChange(e.target.value)}
                            className="w-full bg-white border border-rose-200/70 p-2 rounded-lg text-xs font-bold text-rose-700 focus:outline-none focus:border-rose-400 cursor-pointer font-mono shadow-2xs"
                          >
                            <option value="Client Visible">👁 Client Visible (Shared to Client app)</option>
                            <option value="Internal Only">🔒 Internal Only (Staff eyes only)</option>
                          </select>
                          <p className="text-[10px] text-stone-400 leading-normal font-sans">
                            Bi-directional custom field (PW_Visibility) on Asana server. Determines if client can view this task on their portal dashboard.
                          </p>
                        </div>
                      </div>

                      {/* 2. Subtasks (2-way checklist) */}
                      <div className="space-y-2.5">
                        <div className="flex justify-between items-center text-left">
                          <span className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider">Related Task Checklists</span>
                          <span className="text-[9px] font-mono bg-stone-100 text-stone-605 px-2 py-0.5 rounded-full">
                            {asanaSubtasks.length} items
                          </span>
                        </div>

                        {/* List subtasks */}
                        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                          {isLoadingAsanaDetails ? (
                            <div className="py-4 text-center text-xs text-stone-400 font-mono animate-pulse">Loading checklist...</div>
                          ) : asanaSubtasks.length > 0 ? (
                            asanaSubtasks.map(sub => (
                              <div key={sub.id} className="flex items-center gap-2 p-2 bg-stone-50 border border-stone-200/60 rounded-lg text-xs hover:bg-stone-100/50 transition-colors">
                                <button
                                  type="button"
                                  onClick={() => toggleAsanaSubtask(sub.id, sub.isCompleted)}
                                  className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 duration-75 text-white cursor-pointer ${
                                    sub.isCompleted ? "bg-[#2A4034] border-[#2A4034]" : "border-stone-300 bg-white hover:border-[#2A4034]"
                                  }`}
                                >
                                  {sub.isCompleted && <Check className="h-2.5 w-2.5" />}
                                </button>
                                <span className={`truncate leading-none text-[11px] font-medium font-sans ${sub.isCompleted ? 'line-through text-stone-400' : 'text-stone-700'}`}>
                                  {sub.title}
                                </span>
                              </div>
                            ))
                          ) : (
                            <p className="text-[10.5px] text-stone-400 font-mono italic">No subtasks recorded.</p>
                          )}
                        </div>

                        {/* Add subtask */}
                        <form onSubmit={handleAddAsanaSubtask} className="flex gap-2">
                          <input
                            type="text"
                            value={newSubtaskTitle}
                            onChange={(e) => setNewSubtaskTitle(e.target.value)}
                            placeholder="Add sub-directive memo..."
                            className="bg-white border border-stone-200 rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-[#2A4034] flex-1 font-sans"
                          />
                          <button
                            type="submit"
                            className="p-1 px-2.5 bg-[#2A4034] text-white rounded-lg hover:bg-[#1a2c22] transition-colors font-mono font-bold text-xs cursor-pointer"
                          >
                            ADD
                          </button>
                        </form>
                      </div>

                      {/* 3. Activity / Comments Log */}
                      <div className="space-y-2 text-left">
                        <span className="text-[10px] font-mono text-stone-400 font-bold uppercase tracking-wider block">Handshake Activity Logs & Comments</span>
                        
                        <div className="bg-[#FAF9F5] border border-stone-200/70 p-3 rounded-xl space-y-2 max-h-36 overflow-y-auto pr-1">
                          {isLoadingAsanaDetails ? (
                            <div className="py-6 text-center text-xs text-stone-400 font-mono animate-pulse font-mono">Loading handshake logs...</div>
                          ) : asanaComments.length > 0 ? (
                            asanaComments.map((com, index) => (
                              <div key={com.gid || index} className="space-y-0.5 border-b border-stone-150 pb-2 last:border-b-0 last:pb-0 font-sans">
                                <div className="flex items-center gap-1.5 text-[9px] font-mono">
                                  <span className="font-bold text-stone-605">{com.created_by?.name || "Collaborator"}</span>
                                  <span className="text-stone-400">·</span>
                                  <span className="text-stone-400">
                                    {new Date(com.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                                <p className="text-[10.5px] text-stone-700 leading-normal pl-0.5">
                                  {com.text}
                                </p>
                              </div>
                            ))
                          ) : (
                            <p className="text-[10.5px] text-stone-450 italic font-mono text-center py-4">No comments posted yet. Start 2-way conversation below.</p>
                          )}
                        </div>

                        {/* Comment form */}
                        <form onSubmit={handleAddAsanaComment} className="flex gap-1.5">
                          <input
                            type="text"
                            value={newCommentText}
                            onChange={(e) => setNewCommentText(e.target.value)}
                            placeholder="Post message to Asana..."
                            className="bg-white border border-stone-200 rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-[#2A4034] flex-1 font-sans"
                          />
                          <button
                            type="submit"
                            className="p-1 px-2.5 bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-colors uppercase font-mono text-xs font-bold cursor-pointer"
                          >
                            SEND
                          </button>
                        </form>
                      </div>

                    </div>

                  </div>
                ) : (
                  /* Standard clean template view */
                  <div className="pt-1.5">
                    <h3 className="text-sm font-sans font-extrabold text-[#2A4034] leading-snug">
                      {isTaskDetailsOpen.title}
                    </h3>
                    
                    <div className="mt-3 bg-[#FCFAF5] border border-[#E9E1D2]/60 p-3.5 rounded-xl space-y-1.5 text-[11px] font-mono">
                      <div className="flex justify-between border-b border-stone-100 pb-1">
                        <span>Principal Account</span>
                        <strong className="text-[#2A4034] font-sans font-bold">{isTaskDetailsOpen.client}</strong>
                      </div>
                      
                      <div className="flex justify-between border-b border-stone-100 pb-1">
                        <span>CFO Representative</span>
                        <span>Rolf Issler</span>
                      </div>

                      <div className="flex justify-between border-b border-stone-100 pb-1">
                        <span>Deadline Status</span>
                        <span>{isTaskDetailsOpen.dueDate}</span>
                      </div>
                    </div>

                    <div className="mt-4 space-y-1">
                      <span className="text-[9.5px] font-mono font-bold text-stone-400 uppercase block">Directive Dossier memos</span>
                      <p className="text-xs text-stone-600 bg-stone-50 p-3 rounded-xl border border-[#EBE6DC] leading-relaxed">
                        {isTaskDetailsOpen.notes || "No supplemental directives recorded."}
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-stone-100 flex justify-between gap-3 font-mono text-[10.5px]">
                  <button
                    onClick={async () => {
                      const idToDelete = isTaskDetailsOpen.id;
                      const isAsana = !!isTaskDetailsOpen.asanaGid;
                      const asanaGid = isTaskDetailsOpen.asanaGid;
                      
                      setTasks(tasks.filter(t => t.id !== idToDelete));
                      setIsTaskDetailsOpen(null);

                      if (isAsana && asanaGid && isAsanaConnected) {
                        if (isAsanaSandbox) {
                          console.log(`[Asana Sandbox] Deleting task: ${asanaGid}`);
                        } else {
                          try {
                            await deleteAsanaTask(asanaToken, asanaGid);
                            console.log(`[Asana LIVE] Deleted task ${asanaGid}`);
                          } catch (err: any) {
                            console.error("Failed to delete Asana task:", err);
                            alert(`Asana delete warning: Could not delete task on Asana: ${err.message || err}`);
                          }
                        }
                      }
                    }}
                    className="px-3.5 py-1.5 border border-rose-200 hover:bg-rose-50 text-rose-700 rounded-xl transition-colors cursor-pointer font-bold uppercase text-[9px]"
                  >
                    Delete Entry
                  </button>

                  <button
                    onClick={(e) => {
                      toggleTaskCompleted(isTaskDetailsOpen.id, e);
                      setIsTaskDetailsOpen(null);
                    }}
                    className="px-4.5 py-1.5 bg-[#2A4034] hover:bg-[#1a2c22] text-white rounded-xl shadow-xs transition-colors cursor-pointer font-bold uppercase text-[9px]"
                  >
                    {isTaskDetailsOpen.isCompleted ? "Mark Pending" : "Mark Executed"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ASANA CONNECTOR CONFIGURATION MODAL */}
      <AnimatePresence>
        {isAsanaConfigOpen && (
          <div className="fixed inset-0 bg-stone-900/10 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="bg-white border border-[#E9E1D2] rounded-3xl p-6.5 max-w-md w-full shadow-lg relative text-left space-y-5"
            >
              <button
                onClick={() => setIsAsanaConfigOpen(false)}
                className="absolute top-5 right-5 text-stone-400 hover:text-stone-700 cursor-pointer focus:outline-none"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <div className="space-y-1">
                <span className="text-[9px] font-mono text-rose-500 uppercase tracking-widest font-extrabold flex items-center gap-1.5">
                  Secure API Handshake
                </span>
                <h3 className="text-base font-display font-extrabold text-[#2A4034] tracking-tight">Connect Asana Task Management</h3>
                <p className="text-stone-500 text-[11px] leading-relaxed">
                  Bridge your ProsperWise Family Office CRM workflow directly with external Asana project boards.
                </p>
              </div>

              <div className="space-y-4">
                {/* Real API Connection Input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono font-bold text-stone-400 uppercase">Asana Developer PAT (Personal Access Token)</label>
                  <input
                    type="password"
                    id="asana_pat_input"
                    placeholder="Enter your personal access token (starts with 0/ or 1/)"
                    className="w-full bg-[#FCFAF7] border border-[#EBEBEB] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-rose-400 font-mono"
                  />
                  <div className="text-[9.5px] text-stone-400 leading-normal flex flex-col gap-0.5">
                    <span>How to generate:</span>
                    <span>1. Log in to Asana, go to your <strong>Profile Settings / Apps / Developer Console</strong>.</span>
                    <span>2. Generate a new Personal Access Token with read/write access.</span>
                  </div>
                </div>

                {asanaError && (
                  <div className="p-3 bg-red-50 text-red-700 font-mono text-[10px] rounded-lg border border-red-200">
                    Error: {asanaError}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 pt-2">
                  {/* Sandbox button */}
                  <button
                    onClick={() => handleAsanaConnect("", true)}
                    disabled={asanaLoading}
                    type="button"
                    className="py-2.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-mono font-bold uppercase transition-all tracking-tight cursor-pointer flex flex-col items-center justify-center gap-1 text-center"
                  >
                    <span className="text-[10px] font-bold">Demo Sandbox</span>
                    <span className="text-[8.5px] font-normal text-rose-505 lowercase normal-case">Fast non-auth mock test</span>
                  </button>

                  {/* Connect live button */}
                  <button
                    onClick={() => {
                      const input = document.getElementById("asana_pat_input") as HTMLInputElement;
                      const val = input ? input.value.trim() : "";
                      handleAsanaConnect(val, false);
                    }}
                    disabled={asanaLoading}
                    type="button"
                    className="py-2.5 px-3 bg-stone-900 hover:bg-stone-850 text-white rounded-xl text-xs font-mono font-bold uppercase transition-all tracking-tight cursor-pointer flex flex-col items-center justify-center gap-1 text-center"
                  >
                    <span className="text-[10px] font-bold">{asanaLoading ? "Authorizing..." : "Authorize Live Token"}</span>
                    <span className="text-[8.5px] font-normal text-stone-400 lowercase normal-case font-mono">Verify & sync live boards</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
