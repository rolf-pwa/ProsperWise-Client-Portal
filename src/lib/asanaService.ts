/**
 * ASANA INTEGRATION SERVICE CLIENT
 * Handles bi-directional communication with Asana developer APIs using Personal Access Tokens (PATs).
 */

export interface AsanaWorkspace {
  gid: string;
  name: string;
  resource_type: string;
}

export interface AsanaProject {
  gid: string;
  name: string;
  resource_type: string;
}

export interface AsanaTask {
  gid: string;
  name: string;
  notes?: string;
  due_on?: string | null;
  completed: boolean;
  assignee?: { gid: string; name: string } | null;
  permalink_url?: string;
  custom_fields?: Array<{
    gid: string;
    name: string;
    type: string;
    text_value?: string;
    enum_value?: { gid: string; name: string } | null;
    enum_options?: Array<{ gid: string; name: string }>;
  }>;
}

export interface AsanaComment {
  gid: string;
  text: string;
  created_at: string;
  created_by: { gid: string; name: string };
  type: string;
}

// REST helper that queries official Asana endpoints
async function asanaFetch(url: string, token: string, options: RequestInit = {}) {
  const headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  const response = await fetch(url, { ...options, headers });
  
  if (!response.ok) {
    let errText = "";
    try {
      const errJson = await response.json();
      errText = errJson.errors ? errJson.errors.map((e: any) => e.message).join(", ") : JSON.stringify(errJson);
    } catch {
      errText = await response.text();
    }
    throw new Error(`Asana API ${response.status} Error: ${errText || response.statusText}`);
  }

  // Asana wraps all response payloads in a "data" property
  const payload = await response.json();
  return payload.data;
}

/**
 * Fetch list of all active workspaces the token can access
 */
export async function getAsanaWorkspaces(token: string): Promise<AsanaWorkspace[]> {
  const url = "https://app.asana.com/api/1.0/workspaces";
  return asanaFetch(url, token);
}

/**
 * Fetch projects within a selected workspace
 */
export async function getAsanaProjects(token: string, workspaceId: string): Promise<AsanaProject[]> {
  const url = `https://app.asana.com/api/1.0/projects?workspace=${workspaceId}`;
  return asanaFetch(url, token);
}

/**
 * Fetch tasks in a project (using opt_fields to capture crucial metadata)
 */
export async function getAsanaProjectTasks(token: string, projectId: string): Promise<AsanaTask[]> {
  const url = `https://app.asana.com/api/1.0/tasks?project=${projectId}&opt_fields=name,notes,due_on,completed,assignee.name,permalink_url,custom_fields`;
  return asanaFetch(url, token);
}

/**
 * Fetch general user tasks in a workspace (using opt_fields)
 */
export async function getAsanaWorkspaceTasks(token: string, workspaceId: string): Promise<AsanaTask[]> {
  const url = `https://app.asana.com/api/1.0/tasks?workspace=${workspaceId}&assignee=me&opt_fields=name,notes,due_on,completed,assignee.name,permalink_url,custom_fields`;
  return asanaFetch(url, token);
}

/**
 * Create a task in Asana using direct user input parameters
 */
export async function createAsanaTask(
  token: string,
  workspaceId: string,
  task: { title: string; notes?: string; dueDate?: string; projectId?: string }
): Promise<AsanaTask> {
  const url = "https://app.asana.com/api/1.0/tasks";
  
  // Format body correctly according to Asana payload norms (nested inside "data" object)
  const bodyData: any = {
    name: task.title,
    notes: task.notes || "",
    workspace: workspaceId,
  };

  if (task.dueDate) {
    // Asana expects Standard ISO Date Format (YYYY-MM-DD) for due_on
    bodyData.due_on = task.dueDate;
  }

  if (task.projectId) {
    bodyData.projects = [task.projectId];
  }

  // Force assignee allocation to current authorized user
  bodyData.assignee = "me";

  return asanaFetch(url, token, {
    method: "POST",
    body: JSON.stringify({ data: bodyData }),
  });
}

/**
 * Toggle completed state of a task
 */
export async function updateAsanaTaskCompletion(token: string, taskId: string, completed: boolean): Promise<AsanaTask> {
  const url = `https://app.asana.com/api/1.0/tasks/${taskId}`;
  const body = {
    data: {
      completed,
    },
  };
  return asanaFetch(url, token, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

/**
 * Remove task completely
 */
export async function deleteAsanaTask(token: string, taskId: string): Promise<void> {
  const url = `https://app.asana.com/api/1.0/tasks/${taskId}`;
  await asanaFetch(url, token, { method: "DELETE" });
}

/**
 * Fetch comments / stories for an Asana task (filtering for user-added comments)
 */
export async function getAsanaTaskStories(token: string, taskId: string): Promise<AsanaComment[]> {
  const url = `https://app.asana.com/api/1.0/tasks/${taskId}/stories?opt_fields=text,created_by.name,created_at,type,resource_subtype`;
  const stories = await asanaFetch(url, token);
  return (stories || []).filter((s: any) => s.resource_subtype === "comment_added");
}

/**
 * Post a comment to an Asana task
 */
export async function postAsanaTaskComment(token: string, taskId: string, text: string): Promise<any> {
  const url = `https://app.asana.com/api/1.0/tasks/${taskId}/stories`;
  return asanaFetch(url, token, {
    method: "POST",
    body: JSON.stringify({ data: { text } })
  });
}

/**
 * Fetch subtasks for a parent Asana task
 */
export async function getAsanaSubtasks(token: string, taskId: string): Promise<AsanaTask[]> {
  const url = `https://app.asana.com/api/1.0/tasks/${taskId}/subtasks?opt_fields=name,completed,due_on,notes,assignee.name,permalink_url,custom_fields`;
  return asanaFetch(url, token);
}

/**
 * Create a subtask under a parent task
 */
export async function createAsanaSubtask(
  token: string,
  parentTaskId: string,
  subtask: { title: string; notes?: string; dueDate?: string }
): Promise<AsanaTask> {
  const url = `https://app.asana.com/api/1.0/tasks/${parentTaskId}/subtasks`;
  const bodyData: any = {
    name: subtask.title,
    notes: subtask.notes || "",
  };

  if (subtask.dueDate) {
    bodyData.due_on = subtask.dueDate;
  }

  return asanaFetch(url, token, {
    method: "POST",
    body: JSON.stringify({ data: bodyData })
  });
}

/**
 * Update general task details in Asana (name, notes, due_on, custom fields like PW_Visibility)
 */
export async function updateAsanaTaskDetails(
  token: string,
  taskId: string,
  updates: {
    name?: string;
    notes?: string;
    due_on?: string | null;
    completed?: boolean;
    custom_fields?: Record<string, string>;
  }
): Promise<AsanaTask> {
  const url = `https://app.asana.com/api/1.0/tasks/${taskId}`;
  return asanaFetch(url, token, {
    method: "PUT",
    body: JSON.stringify({ data: updates })
  });
}
