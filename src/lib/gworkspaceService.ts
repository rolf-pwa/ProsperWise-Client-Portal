import { getAccessToken } from "./gworkspaceAuth";

// Core Interface declarations to match crmData.ts structure
export interface LiveGEvent {
  id: string;
  summary: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
  htmlLink?: string;
}

export interface LiveGFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime: string;
  webViewLink?: string;
}

export interface LiveGMail {
  id: string;
  sender: string;
  subject: string;
  body: string;
  timestamp: string;
  isRead: boolean;
}

// REST request wrapper that automatically injects the active memory access token
async function googleFetch(url: string, options: RequestInit = {}) {
  const token = await getAccessToken();
  if (!token) {
    throw new Error("No active Google OAuth access token found. Please sign in.");
  }

  const headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const response = await fetch(url, { ...options, headers });
  
  if (!response.ok) {
    const errText = await response.text();
    console.error(`Google API Error on ${url}:`, errText);
    throw new Error(`Google API: ${response.status} ${response.statusText}. ${errText}`);
  }

  // Some operations (like DELETE or empty response triggers) might returned 204 or no content
  if (response.status === 204) return null;
  return response.json();
}

/**
 * GOOGLE CALENDAR ACTIONS
 */
export async function getCalendarEvents(): Promise<LiveGEvent[]> {
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=10&orderBy=startTime&singleEvents=true&timeMin=${new Date().toISOString()}`;
  try {
    const data = await googleFetch(url);
    return data.items || [];
  } catch (error) {
    console.warn("Failed to fetch Google Calendar Events, falling back:", error);
    throw error;
  }
}

export async function createCalendarEvent(summary: string, description: string, startTime: string, endTime: string): Promise<LiveGEvent> {
  const url = "https://www.googleapis.com/calendar/v3/calendars/primary/events";
  const body = {
    summary,
    description,
    start: {
      dateTime: startTime, // ISO format (e.g. 2026-05-24T10:00:00Z)
      timeZone: "UTC",
    },
    end: {
      dateTime: endTime,
      timeZone: "UTC",
    },
  };

  return googleFetch(url, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/**
 * GMAIL ACTIONS
 */
export async function fetchUnreadMails(): Promise<LiveGMail[]> {
  // Fetch message headers list
  const listUrl = "https://www.googleapis.com/gmail/v1/users/me/messages?maxResults=10&q=is:unread";
  const listData = await googleFetch(listUrl);
  if (!listData.messages || listData.messages.length === 0) {
    return [];
  }

  const detailedMails: LiveGMail[] = [];

  // Fetch detail for each message
  for (const msg of listData.messages) {
    try {
      const detailUrl = `https://www.googleapis.com/gmail/v1/users/me/messages/${msg.id}`;
      const detail = await googleFetch(detailUrl);
      
      const headers = detail.payload.headers;
      const getHeader = (name: string) => headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase())?.value || "";
      
      const sender = getHeader("from");
      const subject = getHeader("subject") || "(No Subject)";
      const dateStr = getHeader("date");

      // Extract body snippet safely
      let bodySnippet = detail.snippet || "";
      if (!bodySnippet && detail.payload.parts) {
        const textPart = detail.payload.parts.find((p: any) => p.mimeType === "text/plain");
        if (textPart && textPart.body && textPart.body.data) {
          bodySnippet = atob(textPart.body.data.replace(/-/g, "+").replace(/_/g, "/")).substring(0, 500);
        }
      }

      detailedMails.push({
        id: msg.id,
        sender,
        subject,
        body: bodySnippet,
        timestamp: dateStr ? new Date(dateStr).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "Recently",
        isRead: false,
      });
    } catch (err) {
      console.error(`Error loading email message details for ID ${msg.id}`, err);
    }
  }

  return detailedMails;
}

// Encodes text messages for RFC822 transport over the Gmail API securely
function makeRawEmail(to: string, subject: string, bodyText: string) {
  const emailLines = [
    `To: ${to}`,
    "Content-Type: text/html; charset=utf-8",
    "MIME-Version: 1.0",
    `Subject: ${subject}`,
    "",
    `<div>${bodyText.replace(/\n/g, "<br />")}</div>`,
  ];
  const emailStr = emailLines.join("\r\n");
  
  // Base64url encode with support for UTF-8 characters safely
  const utf8Bytes = new TextEncoder().encode(emailStr);
  let binary = "";
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export async function sendSecureGMail(to: string, subject: string, messageBody: string): Promise<any> {
  const url = "https://www.googleapis.com/gmail/v1/users/me/messages/send";
  const raw = makeRawEmail(to, subject, messageBody);
  
  return googleFetch(url, {
    method: "POST",
    body: JSON.stringify({ raw }),
  });
}

/**
 * GOOGLE DRIVE ACTIONS
 */
export async function getDriveFiles(): Promise<LiveGFile[]> {
  const url = "https://www.googleapis.com/drive/v3/files?pageSize=15&fields=files(id,name,mimeType,size,createdTime,webViewLink)&q=trashed=false";
  const data = await googleFetch(url);
  return data.files || [];
}

export async function uploadDriveFile(name: string, content: string, mimeType: string = "text/plain"): Promise<LiveGFile> {
  const url = "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart";
  
  // Create multipart payload
  const metadata = { name, mimeType };
  const boundary = "314159265358979323846";
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;
  
  const payload = [
    delimiter,
    "Content-Type: application/json; charset=UTF-8\r\n\r\n",
    JSON.stringify(metadata),
    delimiter,
    `Content-Type: ${mimeType}\r\n\r\n`,
    content,
    closeDelimiter,
  ].join("");

  const token = await getAccessToken();
  if (!token) throw new Error("Authentication missing");

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": `multipart/related; boundary=${boundary}`,
    },
    body: payload,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Drive Upload Error: ${response.statusText}. ${text}`);
  }

  return response.json();
}

export async function deleteDriveFile(fileId: string): Promise<void> {
  const url = `https://www.googleapis.com/drive/v3/files/${fileId}`;
  await googleFetch(url, { method: "DELETE" });
}

/**
 * GOOGLE SHEETS ENCLAVE STORAGE INTEGRATION
 */
export async function findOrCreateCrmSpreadsheet(): Promise<string> {
  const driveFilesUrl = "https://www.googleapis.com/drive/v3/files?q=name='ProsperWise Private CRM Ledger' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false";
  const results = await googleFetch(driveFilesUrl);
  
  if (results.files && results.files.length > 0) {
    return results.files[0].id; // Return existing spreadsheet ID
  }

  // Create a brand new Spreadsheet
  const createSheetsUrl = "https://sheets.googleapis.com/v4/spreadsheets";
  const body = {
    properties: {
      title: "ProsperWise Private CRM Ledger",
    },
  };
  const spreadsheet = await googleFetch(createSheetsUrl, {
    method: "POST",
    body: JSON.stringify(body),
  });

  const spreadsheetId = spreadsheet.spreadsheetId;

  // Initialize spreadsheet sheet values with a clean column header row
  const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:G1?valueInputOption=USER_ENTERED`;
  const initValues = {
    values: [
      ["Client ID", "Name", "Role", "Email ID", "Liquid AUM GUID (CA$)", "Jurisdiction Secure", "Onboarding Status"]
    ],
  };

  await googleFetch(updateUrl, {
    method: "PUT",
    body: JSON.stringify(initValues),
  });

  return spreadsheetId;
}

export async function syncClientsToSheets(clientsData: any[]): Promise<string> {
  const spreadsheetId = await findOrCreateCrmSpreadsheet();
  
  const headers = ["Client ID", "Name", "Role", "Email ID", "Liquid AUM GUID (CA$)", "Jurisdiction Secure", "Onboarding Status"];
  const rows = clientsData.map(c => [
    c.id, 
    c.name, 
    c.role, 
    c.email, 
    c.liquidManaged, 
    c.jurisdiction, 
    c.onboardingStatus
  ]);

  const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:G${rows.length + 1}?valueInputOption=USER_ENTERED`;
  const payload = {
    values: [headers, ...rows],
  };

  await googleFetch(updateUrl, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

  return spreadsheetId;
}
