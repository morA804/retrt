import { createClient } from '@supabase/supabase-js';

// Replace with your Supabase credentials
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Auth Functions
export const authService = {
  // Sign Up
  async signup(email: string, password: string, username: string, metadata: any) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          ...metadata
        }
      }
    });
    return { data, error };
  },

  // Sign In
  async login(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { data, error };
  },

  // Sign Out
  async logout() {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Get Current User
  async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    return { user, error };
  },

  // Listen to Auth Changes
  onAuthStateChange(callback: (event: any, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  }
};

// Users Table Functions
export const userService = {
  // Get user profile
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    return { data, error };
  },

  // Create user profile
  async createProfile(userId: string, userData: any) {
    const { data, error } = await supabase
      .from('users')
      .insert([{ id: userId, ...userData }])
      .select()
      .single();
    return { data, error };
  },

  // Update user profile
  async updateProfile(userId: string, updates: any) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
    return { data, error };
  },

  // Get all users (admin)
  async getAllUsers() {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Update user credits
  async updateCredits(userId: string, credits: number) {
    const { data, error } = await supabase
      .from('users')
      .update({ credits })
      .eq('id', userId)
      .select()
      .single();
    return { data, error };
  }
};

// Chat Sessions Functions
export const chatService = {
  // Create chat session
  async createSession(userId: string, title: string) {
    const { data, error } = await supabase
      .from('chat_sessions')
      .insert([{ user_id: userId, title }])
      .select()
      .single();
    return { data, error };
  },

  // Get user's chat sessions
  async getUserSessions(userId: string) {
    const { data, error } = await supabase
      .from('chat_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Get chat session with messages
  async getSessionWithMessages(sessionId: string) {
    const { data, error } = await supabase
      .from('chat_sessions')
      .select(`*, messages(*)`)
      .eq('id', sessionId)
      .single();
    return { data, error };
  },

  // Delete chat session
  async deleteSession(sessionId: string) {
    const { error } = await supabase
      .from('chat_sessions')
      .delete()
      .eq('id', sessionId);
    return { error };
  },

  // Delete all sessions for user
  async deleteAllUserSessions(userId: string) {
    const { error } = await supabase
      .from('chat_sessions')
      .delete()
      .eq('user_id', userId);
    return { error };
  }
};

// Messages Functions
export const messageService = {
  // Add message to session
  async addMessage(sessionId: string, message: any) {
    const { data, error } = await supabase
      .from('messages')
      .insert([{ session_id: sessionId, ...message }])
      .select()
      .single();
    return { data, error };
  },

  // Get session messages
  async getSessionMessages(sessionId: string) {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('timestamp', { ascending: true });
    return { data, error };
  },

  // Delete message
  async deleteMessage(messageId: string) {
    const { error } = await supabase
      .from('messages')
      .delete()
      .eq('id', messageId);
    return { error };
  },

  // Update message (for likes, etc)
  async updateMessage(messageId: string, updates: any) {
    const { data, error } = await supabase
      .from('messages')
      .update(updates)
      .eq('id', messageId)
      .select()
      .single();
    return { data, error };
  }
};

// Plan Requests Functions
export const planService = {
  // Create plan request
  async createPlanRequest(userId: string, planType: string, amount: number) {
    const { data, error } = await supabase
      .from('plan_requests')
      .insert([{ user_id: userId, plan_type: planType, amount, status: 'pending' }])
      .select()
      .single();
    return { data, error };
  },

  // Get user's plan requests
  async getUserPlanRequests(userId: string) {
    const { data, error } = await supabase
      .from('plan_requests')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Get all pending plan requests (admin)
  async getPendingPlanRequests() {
    const { data, error } = await supabase
      .from('plan_requests')
      .select('*, users(*)')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });
    return { data, error };
  },

  // Approve plan request
  async approvePlanRequest(requestId: string, userId: string, newPlan: string) {
    // Update request status
    const { error: updateError } = await supabase
      .from('plan_requests')
      .update({ status: 'approved' })
      .eq('id', requestId);

    // Update user plan
    const { data, error } = await supabase
      .from('users')
      .update({ plan: newPlan, plan_status: 'active' })
      .eq('id', userId)
      .select()
      .single();

    return { data, error: error || updateError };
  },

  // Reject plan request
  async rejectPlanRequest(requestId: string) {
    const { error } = await supabase
      .from('plan_requests')
      .update({ status: 'rejected' })
      .eq('id', requestId);
    return { error };
  }
};

// Code Generation Functions
export const codeService = {
  // Create code request
  async createCodeRequest(userId: string, prompt: string, plan: string) {
    const { data, error } = await supabase
      .from('code_requests')
      .insert([{ user_id: userId, prompt, plan, status: 'pending' }])
      .select()
      .single();
    return { data, error };
  },

  // Get user's code requests
  async getUserCodeRequests(userId: string) {
    const { data, error } = await supabase
      .from('code_requests')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  // Approve code request
  async approveCodeRequest(requestId: string, code: string) {
    const { data, error } = await supabase
      .from('code_requests')
      .update({ status: 'approved', code })
      .eq('id', requestId)
      .select()
      .single();
    return { data, error };
  },

  // Reject code request with feedback
  async rejectCodeRequest(requestId: string, feedback: string) {
    const { data, error } = await supabase
      .from('code_requests')
      .update({ status: 'rejected', feedback })
      .eq('id', requestId)
      .select()
      .single();
    return { data, error };
  }
};

// Contact Submissions Functions
export const contactService = {
  // Create contact submission
  async submitContact(contactData: any) {
    const { data, error } = await supabase
      .from('contact_submissions')
      .insert([contactData])
      .select()
      .single();
    return { data, error };
  },

  // Get all submissions (admin)
  async getAllSubmissions() {
    const { data, error } = await supabase
      .from('contact_submissions')
      .select('*')
      .order('created_at', { ascending: false });
    return { data, error };
  }
};
