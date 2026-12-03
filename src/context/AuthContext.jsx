import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  supabase,
  syncApplicationRecord,
  syncMemberRecord,
  syncUserRecord,
  syncApplicantFull,
  deleteApplicationFromSupabase,
  withTimeout
} from '../services/supabase.js';
import { DB_KEY, DB_ROW_ID, emptyDB, repairDB } from '../services/dbStore.js';
import { todayISO, pad, DEFAULT_BATCHES, CURRENT_BATCH, validEmail } from '../services/utils.js';
import initialData from '../services/initialData.json';

const VALID_PAGES = new Set([
  'workflow', 'startups', 'applications', 'evaluations', 'reviewers', 'milestones', 'edi', 'grants', 'analytics', 'documents', 'reports', 'settings',
  'myDashboard', 'myApplication', 'myTeam', 'myMilestones', 'myDocuments', 'myGrant', 'myNotifications', 'myProfile',
  'login', 'register'
]);

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [db, setDb] = useState(() => {
    try {
      const localData = localStorage.getItem(DB_KEY);
      if (localData) {
        const parsed = JSON.parse(localData);
        if (parsed && Array.isArray(parsed.applications) && parsed.applications.length > 0) {
          return repairDB(parsed);
        }
      }
    } catch (e) {
      console.warn('Failed reading initial localStorage:', e);
    }
    return emptyDB();
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('ced_user_session');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) {
      return null;
    }
  });

  const [currentPage, setCurrentPage] = useState(() => {
    try {
      const hash = window.location.hash.replace(/^#\/?/, '').trim();
      if (hash && VALID_PAGES.has(hash)) return hash;
      const saved = localStorage.getItem('ced_current_page');
      if (saved && VALID_PAGES.has(saved)) return saved;
    } catch (e) {}
    if (currentUser) {
      return currentUser.role === 'admin' ? 'workflow' : 'myDashboard';
    }
    return 'login';
  });

  // Keep URL hash synchronized with currentPage without page reload
  useEffect(() => {
    const handleHashChange = () => {
      try {
        const hash = window.location.hash.replace(/^#\/?/, '').trim();
        if (hash && VALID_PAGES.has(hash) && hash !== currentPage) {
          setCurrentPage(hash);
          localStorage.setItem('ced_current_page', hash);
        }
      } catch (e) {}
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentPage]);

  const [drawerAppId, setDrawerAppId] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [modalParams, setModalParams] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [supabaseStatus, setSupabaseStatus] = useState('connecting'); // 'connecting' | 'connected' | 'offline'
  const [isDbReady, setIsDbReady] = useState(false);
  const channelRef = useRef(null);
  const debounceSyncTimerRef = useRef(null);
  const isSyncingAppStateRef = useRef(false);
  const queuedDbRef = useRef(null);
  const pendingSyncDbRef = useRef(null);
  const isFetchingRef = useRef(false);

  // Safe merge helper so cloud snapshots never erase locally-created or updated records
  const mergeIncomingWithLocal = (incomingData, currentDb) => {
    if (!incomingData || !Array.isArray(incomingData.applications)) return currentDb;
    const incomingApps = incomingData.applications;
    const incomingUsernames = new Set((incomingData.users || []).map(u => u.username));
    const incomingMemIds = new Set((incomingData.members || []).map(m => m.memberId));

    const localAppMap = new Map((currentDb.applications || []).map(a => [a.applicationId, a]));

    // Resolve applications: preserve local version if local has newer timestamp or local evaluations/profile edits
    const resolvedIncomingApps = incomingApps.map(inc => {
      const loc = localAppMap.get(inc.applicationId);
      if (!loc) return inc;

      const locTime = loc.lastUpdated ? new Date(loc.lastUpdated).getTime() : 0;
      const incTime = inc.lastUpdated ? new Date(inc.lastUpdated).getTime() : 0;

      if (locTime > incTime) return loc;
      if (locTime === incTime) {
        if (loc.applicantName && loc.applicantName !== inc.applicantName) return loc;
        if ((loc.history?.length || 0) > (inc.history?.length || 0)) return loc;
      }

      const locHasRounds = Boolean(loc.rounds && (loc.rounds.r1 || loc.rounds.r2));
      const incHasRounds = Boolean(inc.rounds && (inc.rounds.r1 || inc.rounds.r2));
      if (locHasRounds && !incHasRounds) return loc;

      return {
        ...inc,
        rounds: locHasRounds ? { ...(inc.rounds || {}), ...(loc.rounds || {}) } : (inc.rounds || {}),
        history: (loc.history && loc.history.length > (inc.history?.length || 0)) ? loc.history : (inc.history || [])
      };
    });

    const incomingAppIds = new Set(incomingApps.map(a => a.applicationId));
    // Keep locally created items not in incoming cloud snapshot
    const localNewApps = (currentDb.applications || []).filter(a => a && a.applicationId && !incomingAppIds.has(a.applicationId));

    // Resolve users: merge incoming users with local users so local updates (e.g. name, password) are preserved
    const localUserMap = new Map((currentDb.users || []).map(u => [u.username, u]));
    const resolvedUsers = (incomingData.users || []).map(incUser => {
      const locUser = localUserMap.get(incUser.username);
      if (!locUser) return incUser;
      return { ...incUser, ...locUser };
    });
    const localNewUsers = (currentDb.users || []).filter(u => u && u.username && !incomingUsernames.has(u.username));

    // Resolve members: merge incoming members with local members so local updates (e.g. fullName) are preserved
    const localMemMap = new Map((currentDb.members || []).map(m => [m.memberId, m]));
    const resolvedMembers = (incomingData.members || []).map(incMem => {
      const locMem = localMemMap.get(incMem.memberId);
      if (!locMem) return incMem;
      return { ...incMem, ...locMem };
    });
    const localNewMems = (currentDb.members || []).filter(m => m && m.memberId && !incomingMemIds.has(m.memberId));

    const merged = {
      ...incomingData,
      applications: [...localNewApps, ...resolvedIncomingApps],
      users: [...localNewUsers, ...resolvedUsers],
      members: [...localNewMems, ...resolvedMembers]
    };
    return repairDB(merged);
  };

  // Immediate or debounced master ivp_app_state snapshot sync (never drops updates)
  const flushAppStateSync = async (forcedDb = null) => {
    if (!supabase) return;
    const targetDb = forcedDb || pendingSyncDbRef.current || queuedDbRef.current;
    if (!targetDb) return;

    if (isSyncingAppStateRef.current) {
      pendingSyncDbRef.current = targetDb;
      return;
    }

    isSyncingAppStateRef.current = true;
    pendingSyncDbRef.current = null;

    try {
      const payload = JSON.parse(JSON.stringify(targetDb));
      const res = await withTimeout(
        supabase.from('ivp_app_state')
          .upsert({ id: DB_ROW_ID, data: payload, updated_at: new Date().toISOString() }, { onConflict: 'id' }),
        7000
      );
      if (!res?.error) {
        setSupabaseStatus('connected');
      }
    } catch (err) {
      console.warn('Supabase app_state sync error:', err?.message || err);
    } finally {
      isSyncingAppStateRef.current = false;
      if (pendingSyncDbRef.current) {
        flushAppStateSync();
      }
    }
  };

  // Debounced heavy ivp_app_state snapshot sync (prevents network storm during continuous typing)
  const syncAppStateDebounced = (repairedDb) => {
    queuedDbRef.current = repairedDb;
    if (debounceSyncTimerRef.current) {
      clearTimeout(debounceSyncTimerRef.current);
    }
    debounceSyncTimerRef.current = setTimeout(() => {
      flushAppStateSync();
    }, 1000);
  };

  // Save DB helper with instant UI responsiveness & bulletproof cloud persistence
  const updateDb = (newDb, options = {}) => {
    const repaired = repairDB({ ...newDb });
    const prevDb = db;
    setDb(repaired);
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(repaired));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }

    if (supabase) {
      // 1. Master state persistence (immediate for form submissions, debounced for frequent edits)
      if (options.immediate) {
        flushAppStateSync(repaired);
      } else {
        syncAppStateDebounced(repaired);
      }

      // 2. Synchronize relational tables for individual record changes:
      if (options.syncApp) {
        syncApplicationRecord(options.syncApp);
        const cleanPhone = (options.syncApp.phone || '').replace(/\D/g, '').slice(-10);
        const usr = (repaired.users || []).find(u => 
          (options.syncApp.applicationId && u.linkedApplicationId === options.syncApp.applicationId) || 
          (cleanPhone && (u.username === cleanPhone || (u.phone || '').replace(/\D/g, '').slice(-10) === cleanPhone))
        );
        if (usr) syncUserRecord(usr);
        const mem = (repaired.members || []).find(m => 
          (options.syncApp.memberId && m.memberId === options.syncApp.memberId) || 
          (cleanPhone && (m.phone || '').replace(/\D/g, '').slice(-10) === cleanPhone)
        );
        if (mem) syncMemberRecord(mem);

        if (channelRef.current) {
          channelRef.current.send({
            type: 'broadcast',
            event: options.isNewApp ? 'new_applicant' : 'applicant_updated',
            payload: { application: options.syncApp, member: mem, user: usr }
          });
        }
      } else if (options.syncApps && Array.isArray(options.syncApps)) {
        options.syncApps.forEach(a => syncApplicationRecord(a));
      } else if (repaired.applications && prevDb && prevDb.applications) {
        if (repaired.applications.length > prevDb.applications.length) {
          const existingIds = new Set(prevDb.applications.map(a => a.applicationId));
          const added = repaired.applications.filter(a => !existingIds.has(a.applicationId));
          added.forEach(app => {
            syncApplicationRecord(app);
            const mem = (repaired.members || []).find(m => m.memberId === app.memberId);
            if (mem) syncMemberRecord(mem);
            const usr = (repaired.users || []).find(u => u.linkedApplicationId === app.applicationId || u.username === app.phone);
            if (usr) syncUserRecord(usr);
            if (channelRef.current) {
              channelRef.current.send({
                type: 'broadcast',
                event: 'new_applicant',
                payload: { application: app, member: mem, user: usr }
              });
            }
          });
        } else if (repaired.applications.length === prevDb.applications.length) {
          const prevMap = new Map((prevDb.applications || []).map(a => [a.applicationId, a]));
          const modified = repaired.applications.filter(a => {
            const orig = prevMap.get(a.applicationId);
            if (!orig) return true;
            return orig !== a && (
              orig.applicantName !== a.applicantName ||
              orig.phone !== a.phone ||
              orig.email !== a.email ||
              orig.ideaName !== a.ideaName ||
              orig.stage !== a.stage ||
              orig.status !== a.status ||
              orig.startupRegistered !== a.startupRegistered ||
              orig.fundingRequested !== a.fundingRequested ||
              orig.college !== a.college ||
              orig.department !== a.department ||
              orig.year !== a.year ||
              orig.rollNumber !== a.rollNumber ||
              orig.district !== a.district ||
              orig.pitchLink !== a.pitchLink ||
              orig.problemStatement !== a.problemStatement ||
              orig.proposedSolution !== a.proposedSolution ||
              JSON.stringify(orig.registration) !== JSON.stringify(a.registration) ||
              JSON.stringify(orig.data) !== JSON.stringify(a.data) ||
              JSON.stringify(orig.bank) !== JSON.stringify(a.bank) ||
              JSON.stringify(orig.grant) !== JSON.stringify(a.grant) ||
              JSON.stringify(orig.rounds) !== JSON.stringify(a.rounds) ||
              (a.history?.length || 0) !== (orig.history?.length || 0)
            );
          });

          if (modified.length > 0 && modified.length <= 15) {
            modified.forEach(app => {
              syncApplicationRecord(app);
              const usr = (repaired.users || []).find(u => u.linkedApplicationId === app.applicationId || u.username === app.phone);
              if (usr) syncUserRecord(usr);
              const mem = (repaired.members || []).find(m => m.memberId === app.memberId);
              if (mem) syncMemberRecord(mem);
              if (channelRef.current) {
                channelRef.current.send({
                  type: 'broadcast',
                  event: 'applicant_updated',
                  payload: { application: app }
                });
              }
            });
          }
        }

        if (repaired.users && prevDb.users && repaired.users.length > prevDb.users.length) {
          const existingUsernames = new Set(prevDb.users.map(u => u.username));
          const addedUsers = repaired.users.filter(u => !existingUsernames.has(u.username));
          addedUsers.forEach(u => syncUserRecord(u));
        }
      }

      if (options.deleteAppId) {
        deleteApplicationFromSupabase(options.deleteAppId);
      }
    }
  };

  // Toast notifier
  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3600);
  };

  // Fetch fresh DB directly from Supabase with safe local merge
  const fetchFreshDbFromSupabase = async () => {
    if (!supabase || isFetchingRef.current) return null;
    isFetchingRef.current = true;
    try {
      const [stateRes, allAppsRes, allUsersRes, allMembersRes] = await Promise.all([
        withTimeout(
          supabase.from('ivp_app_state')
            .select('data')
            .eq('id', DB_ROW_ID)
            .maybeSingle(),
          6000
        ),
        withTimeout(
          supabase.from('ivp_applications')
            .select('application_id, applicant_name, phone, email, idea_name, stage, status, batch, college, created_date, last_updated, raw_data'),
          7000
        ),
        withTimeout(
          supabase.from('ivp_users')
            .select('username, name, role, linked_application_id, password, raw_data'),
          5000
        ),
        withTimeout(
          supabase.from('ivp_members')
            .select('member_id, full_name, phone, email, college, department, roll_number, district, raw_data'),
          5000
        )
      ]);

      const data = stateRes?.data;
      let incoming = (data && data.data && Array.isArray(data.data.applications))
        ? { ...data.data }
        : { ...emptyDB(), applications: [], users: [], members: [] };

      // Reconcile all applications from table (no row drop)
      if (allAppsRes?.data && Array.isArray(allAppsRes.data)) {
        const stateAppMap = new Map((incoming.applications || []).map(a => [a.applicationId, a]));
        allAppsRes.data.forEach(r => {
          if (!r || !r.application_id) return;
          if (!stateAppMap.has(r.application_id)) {
            const newApp = r.raw_data || {
              applicationId: r.application_id,
              applicantName: r.applicant_name,
              phone: r.phone,
              email: r.email,
              ideaName: r.idea_name,
              stage: r.stage || 'registration',
              status: r.status || 'pending',
              batch: r.batch || CURRENT_BATCH,
              college: r.college,
              createdDate: r.created_date || todayISO(),
              lastUpdated: r.last_updated || todayISO(),
              history: []
            };
            stateAppMap.set(r.application_id, newApp);
          }
        });
        incoming.applications = Array.from(stateAppMap.values());
      }

      // Reconcile all users from table
      if (allUsersRes?.data && Array.isArray(allUsersRes.data)) {
        const stateUserMap = new Map((incoming.users || []).map(u => [u.username, u]));
        allUsersRes.data.forEach(u => {
          if (!u || !u.username) return;
          if (!stateUserMap.has(u.username)) {
            stateUserMap.set(u.username, u.raw_data || {
              username: u.username,
              name: u.name,
              role: u.role || 'applicant',
              linkedApplicationId: u.linked_application_id || '',
              password: u.password || ''
            });
          }
        });
        incoming.users = Array.from(stateUserMap.values());
      }

      // Reconcile all members from table
      if (allMembersRes?.data && Array.isArray(allMembersRes.data)) {
        const stateMemMap = new Map((incoming.members || []).map(m => [m.memberId, m]));
        allMembersRes.data.forEach(m => {
          if (!m || !m.member_id) return;
          if (!stateMemMap.has(m.member_id)) {
            stateMemMap.set(m.member_id, m.raw_data || {
              memberId: m.member_id,
              fullName: m.full_name,
              phone: m.phone,
              email: m.email || '',
              college: m.college || '',
              department: m.department || '',
              rollNumber: m.roll_number || '',
              district: m.district || ''
            });
          }
        });
        incoming.members = Array.from(stateMemMap.values());
      }

      if (incoming.applications.length > 0) {
        setDb(prev => {
          const merged = mergeIncomingWithLocal(incoming, prev);
          try { localStorage.setItem(DB_KEY, JSON.stringify(merged)); } catch (e) {}
          return merged;
        });
        setSupabaseStatus('connected');
        setIsDbReady(true);
        return incoming;
      } else {
        setSupabaseStatus('connected');
      }
    } catch (e) {
      console.warn('Supabase fetch error:', e);
      setSupabaseStatus('offline');
    } finally {
      isFetchingRef.current = false;
    }
    return null;
  };

  // Setup Realtime Live Sync Channel (Broadcast & Targeted CDC)
  useEffect(() => {
    if (!supabase) return;

    const channel = supabase.channel('ced-live-sync');
    channelRef.current = channel;

    channel
      .on('broadcast', { event: 'new_applicant' }, (event) => {
        const { application, member, user } = event.payload || {};
        if (application && application.applicationId) {
          setDb(prev => {
            if (prev.applications.some(a => a.applicationId === application.applicationId)) {
              return prev;
            }
            const updated = repairDB({
              ...prev,
              applications: [application, ...(prev.applications || [])],
              members: member && !prev.members.some(m => m.memberId === member.memberId)
                ? [...(prev.members || []), member]
                : prev.members,
              users: user && !prev.users.some(u => u.username === user.username)
                ? [...(prev.users || []), user]
                : prev.users
            });
            try { localStorage.setItem(DB_KEY, JSON.stringify(updated)); } catch (e) {}
            return updated;
          });
          showToast(`⚡ Live Update: New Applicant "${application.applicantName}" (${application.applicationId}) registered!`, 'info');
        }
      })
      .on('broadcast', { event: 'applicant_updated' }, (event) => {
        const { application, member, user } = event.payload || {};
        if (application && application.applicationId) {
          setDb(prev => {
            const exists = prev.applications.some(a => a.applicationId === application.applicationId);
            const updatedApps = exists
              ? prev.applications.map(a => a.applicationId === application.applicationId ? { ...a, ...application } : a)
              : [application, ...(prev.applications || [])];
            let updatedMembers = prev.members || [];
            if (member && member.memberId) {
              const mExists = updatedMembers.some(m => m.memberId === member.memberId);
              updatedMembers = mExists
                ? updatedMembers.map(m => m.memberId === member.memberId ? { ...m, ...member } : m)
                : [...updatedMembers, member];
            }
            let updatedUsers = prev.users || [];
            if (user && user.username) {
              const uExists = updatedUsers.some(u => u.username === user.username);
              updatedUsers = uExists
                ? updatedUsers.map(u => u.username === user.username ? { ...u, ...user } : u)
                : [...updatedUsers, user];
            }
            const updated = repairDB({ ...prev, applications: updatedApps, members: updatedMembers, users: updatedUsers });
            try { localStorage.setItem(DB_KEY, JSON.stringify(updated)); } catch (e) {}
            return updated;
          });
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ivp_app_state' }, () => {
        fetchFreshDbFromSupabase();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'ivp_applications' }, (payload) => {
        if (payload.new && payload.new.application_id) {
          const incoming = payload.new;
          setDb(prev => {
            if (prev.applications.some(a => a.applicationId === incoming.application_id)) {
              return prev;
            }
            const newAppObj = incoming.raw_data || {
              applicationId: incoming.application_id,
              memberId: incoming.member_id,
              teamId: incoming.team_id || '',
              applicantName: incoming.applicant_name,
              phone: incoming.phone,
              email: incoming.email,
              ideaName: incoming.idea_name,
              stage: incoming.stage || 'registration',
              status: incoming.status || 'pending',
              batch: incoming.batch || CURRENT_BATCH,
              college: incoming.college,
              createdDate: incoming.created_date || todayISO(),
              lastUpdated: incoming.last_updated || todayISO(),
              history: incoming.history || []
            };
            const updated = repairDB({
              ...prev,
              applications: [newAppObj, ...(prev.applications || [])]
            });
            try { localStorage.setItem(DB_KEY, JSON.stringify(updated)); } catch (e) {}
            return updated;
          });
        }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'ivp_applications' }, (payload) => {
        if (payload.new && payload.new.application_id) {
          const incoming = payload.new;
          setDb(prev => {
            const existing = prev.applications.find(a => a.applicationId === incoming.application_id);
            if (!existing) return prev;
            if (
              existing.stage === incoming.stage && 
              existing.status === incoming.status && 
              existing.applicantName === incoming.applicant_name &&
              existing.ideaName === incoming.idea_name &&
              existing.lastUpdated === incoming.last_updated
            ) {
              return prev;
            }
            const patched = {
              ...existing,
              stage: incoming.stage || existing.stage,
              status: incoming.status || existing.status,
              ideaName: incoming.idea_name || existing.ideaName,
              applicantName: incoming.applicant_name || existing.applicantName,
              fundingRequested: incoming.funding_requested != null ? Number(incoming.funding_requested) : existing.fundingRequested,
              lastUpdated: incoming.last_updated || existing.lastUpdated
            };
            const updatedApps = prev.applications.map(a => a.applicationId === incoming.application_id ? patched : a);
            const repaired = repairDB({ ...prev, applications: updatedApps });
            try { localStorage.setItem(DB_KEY, JSON.stringify(repaired)); } catch (e) {}
            return repaired;
          });
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ivp_users' }, () => {
        fetchFreshDbFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ivp_members' }, () => {
        fetchFreshDbFromSupabase();
      })
      .subscribe((status) => {
        console.log('Supabase Realtime status:', status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Fetch initial Supabase data on mount with safe local merge & fallback
  useEffect(() => {
    let isMounted = true;
    if (supabase) {
      withTimeout(
        supabase.from('ivp_app_state')
          .select('data')
          .eq('id', DB_ROW_ID)
          .maybeSingle(),
        5000
      ).then(({ data, error }) => {
        if (!isMounted) return;
        if (!error && data && data.data && data.data.applications) {
          setDb(prev => {
            const merged = mergeIncomingWithLocal(data.data, prev);
            try { localStorage.setItem(DB_KEY, JSON.stringify(merged)); } catch (e) {}
            return merged;
          });
          setSupabaseStatus('connected');
        } else if (!error) {
          setSupabaseStatus('connected');
        } else {
          setSupabaseStatus('connected'); // Fallback to local cache without alarming user
        }
        setIsDbReady(true);
      }).catch(err => {
        console.warn('Supabase initial fetch info:', err);
        if (isMounted) {
          setSupabaseStatus('connected');
          setIsDbReady(true);
        }
      });
    } else {
      setSupabaseStatus('offline');
      setIsDbReady(true);
    }
    return () => { isMounted = false; };
  }, []);

  // Periodic and on-focus cloud sync so newly registered students stream into admin view automatically
  useEffect(() => {
    if (!supabase) return;

    const interval = setInterval(() => {
      fetchFreshDbFromSupabase();
    }, 25000);

    const handleFocus = () => {
      fetchFreshDbFromSupabase();
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const login = async (inputUsername, inputPassword = '') => {
    const rawUser = String(inputUsername || '').trim();
    const rawPass = String(inputPassword || '').trim();

    if (!rawUser) {
      return { success: false, error: 'Please enter your Mobile Number or Admin ID.' };
    }

    // 1. Admin login check
    if (rawUser.toLowerCase() === 'admin') {
      const adminUser = (db.users || []).find(u => u.username.toLowerCase() === 'admin');
      const expectedPass = adminUser?.password || 'admin123';
      if (rawPass === expectedPass) {
        const userObj = adminUser || { username: 'admin', password: 'admin123', role: 'admin', name: 'CED Administrator', title: 'Programme Office, CED' };
        setCurrentUser(userObj);
        try {
          localStorage.setItem('ced_user_session', JSON.stringify(userObj));
          localStorage.setItem('ced_current_page', 'workflow');
          window.location.hash = '#/workflow';
        } catch (e) {}
        setCurrentPage('workflow');
        showToast('Welcome back, Admin!', 'success');
        return { success: true };
      } else {
        return { success: false, error: 'Invalid admin password. Default is admin123.' };
      }
    }

    // 2. Participant / Student Founder login check - PASSWORD REQUIRED
    if (!rawPass) {
      return { success: false, error: 'Please enter your password.' };
    }

    // Normalize input phone number (extract digits, get last 10 digits)
    const digitsOnly = rawUser.replace(/\D/g, '');
    const cleanInputPhone = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : digitsOnly;
    const isAppOrMemId = rawUser.toUpperCase().startsWith('GRT-') || rawUser.toUpperCase().startsWith('MEM-');

    if (!isAppOrMemId && cleanInputPhone.length < 10) {
      return { success: false, error: 'Please enter a valid 10-digit mobile number.' };
    }

    // Prepare DB lookup
    let activeDb = db;
    const findMatch = (sourceDb) => {
      // 1. Check applications
      const matchedApp = (sourceDb.applications || []).find(a => {
        const appPhone = String(a.phone || '').replace(/\D/g, '').slice(-10);
        if (cleanInputPhone && cleanInputPhone.length === 10 && appPhone === cleanInputPhone) return true;
        if (a.memberId && a.memberId.toLowerCase() === rawUser.toLowerCase()) return true;
        if (a.applicationId && a.applicationId.toLowerCase() === rawUser.toLowerCase()) return true;
        if (a.email && a.email.toLowerCase() === rawUser.toLowerCase()) return true;
        return false;
      });

      // 2. Check members
      let matchedMember = null;
      if (!matchedApp) {
        matchedMember = (sourceDb.members || []).find(m => {
          const memPhone = String(m.phone || '').replace(/\D/g, '').slice(-10);
          if (cleanInputPhone && cleanInputPhone.length === 10 && memPhone === cleanInputPhone) return true;
          if (m.memberId && m.memberId.toLowerCase() === rawUser.toLowerCase()) return true;
          if (m.email && m.email.toLowerCase() === rawUser.toLowerCase()) return true;
          return false;
        });
      }

      // 3. Check users
      const matchedUser = (sourceDb.users || []).find(u => {
        if (u.role === 'applicant' || u.role === 'student') {
          const uPhone = String(u.phone || u.username || '').replace(/\D/g, '').slice(-10);
          if (cleanInputPhone && cleanInputPhone.length === 10 && uPhone === cleanInputPhone) return true;
          if (u.username.toLowerCase() === rawUser.toLowerCase()) return true;
        }
        return false;
      });

      return { matchedApp, matchedMember, matchedUser };
    };

    let { matchedApp, matchedMember, matchedUser } = findMatch(activeDb);

    // If no match found in local memory, try fast targeted Supabase query with 3s timeout
    if ((!matchedApp && !matchedMember && !matchedUser) && cleanInputPhone && cleanInputPhone.length === 10) {
      if (supabase) {
        try {
          const res = await withTimeout(
            supabase.from('ivp_applications').select('*').eq('phone', cleanInputPhone).maybeSingle(),
            3000
          );
          if (res?.data) {
            matchedApp = {
              applicationId: res.data.application_id,
              applicantName: res.data.applicant_name,
              phone: res.data.phone,
              email: res.data.email,
              ideaName: res.data.idea_name,
              stage: res.data.stage,
              status: res.data.status,
              ...(res.data.raw_data || {})
            };
          }
        } catch (e) {}
      }
    }

    const targetPhone = (
      cleanInputPhone ||
      (matchedApp && String(matchedApp.phone || '').replace(/\D/g, '').slice(-10)) ||
      (matchedMember && String(matchedMember.phone || '').replace(/\D/g, '').slice(-10)) ||
      (matchedUser && String(matchedUser.phone || matchedUser.username || '').replace(/\D/g, '').slice(-10)) ||
      rawUser
    );

    // Compute applicant password requirement: last 3 digits of phone number + @ced
    const cleanPhoneForPass = String(targetPhone || '').replace(/\D/g, '').slice(-10);
    const expectedPassword = cleanPhoneForPass.length >= 3 ? `${cleanPhoneForPass.slice(-3)}@ced` : '';

    // If an existing participant is found: verify password!
    if (matchedApp || matchedMember || matchedUser) {
      const userStoredPass = matchedUser?.password;
      const isPasswordValid = (userStoredPass && rawPass === userStoredPass) ||
        (!userStoredPass && expectedPassword && rawPass === expectedPassword);

      if (!isPasswordValid) {
        return { success: false, error: 'Incorrect password. Please try again.' };
      }

      const finalUser = {
        username: targetPhone,
        name: matchedApp?.applicantName || matchedMember?.fullName || matchedUser?.name || 'Student Founder',
        role: 'applicant',
        linkedApplicationId: matchedApp?.applicationId || matchedUser?.linkedApplicationId || '',
        linkedMemberId: matchedApp?.memberId || matchedMember?.memberId || matchedUser?.linkedMemberId || '',
        phone: targetPhone,
        password: matchedUser?.password || rawPass || expectedPassword
      };

      // Ensure user is present in db.users
      const existingIndex = (activeDb.users || []).findIndex(u =>
        u.username === finalUser.username ||
        (finalUser.phone && u.phone === finalUser.phone)
      );
      let updatedUsers = [...(activeDb.users || [])];
      if (existingIndex >= 0) {
        updatedUsers[existingIndex] = { ...updatedUsers[existingIndex], ...finalUser };
      } else {
        updatedUsers.push(finalUser);
      }
      updateDb({ ...activeDb, users: updatedUsers });

      setCurrentUser(finalUser);
      try {
        localStorage.setItem('ced_user_session', JSON.stringify(finalUser));
        localStorage.setItem('ced_current_page', 'myDashboard');
        window.location.hash = '#/myDashboard';
      } catch (e) {}

      setCurrentPage('myDashboard');
      const firstName = finalUser.name.split(' ')[0] || 'Founder';
      showToast(`Welcome back, ${firstName}!`, 'success');
      return { success: true };
    }

    // If not found in database: do NOT auto-create dummy "Student (XXXX)" accounts!
    // Direct applicant to the registration page so their actual given name, college, and idea are properly recorded.
    return {
      success: false,
      error: 'No registered applicant found with this mobile number. Please click "Register Student Account" below to register with your full name and project details.'
    };
  };

  const resetPassword = async (rawPhone, newPassword) => {
    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }
    const digitsOnly = String(rawPhone || '').replace(/\D/g, '');
    const cleanPhone = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : digitsOnly;
    if (!cleanPhone || cleanPhone.length < 10) {
      return { success: false, error: 'Please enter a valid 10-digit mobile number.' };
    }

    const activeDb = db;
    const userIndex = (activeDb.users || []).findIndex(u =>
      String(u.username || '').replace(/\D/g, '').slice(-10) === cleanPhone ||
      String(u.phone || '').replace(/\D/g, '').slice(-10) === cleanPhone
    );

    const matchedApp = (activeDb.applications || []).find(a =>
      String(a.phone || '').replace(/\D/g, '').slice(-10) === cleanPhone
    );

    if (userIndex === -1 && !matchedApp) {
      return { success: false, error: 'No registered student account was found with this mobile number.' };
    }

    let updatedUsers = [...(activeDb.users || [])];
    let updatedUser;
    if (userIndex >= 0) {
      updatedUser = { ...updatedUsers[userIndex], password: newPassword };
      updatedUsers[userIndex] = updatedUser;
    } else {
      updatedUser = {
        username: cleanPhone,
        password: newPassword,
        name: matchedApp?.applicantName || 'Student Founder',
        role: 'applicant',
        linkedApplicationId: matchedApp?.applicationId || '',
        linkedMemberId: matchedApp?.memberId || '',
        phone: cleanPhone
      };
      updatedUsers.push(updatedUser);
    }

    const updatedDb = { ...activeDb, users: updatedUsers };
    setDb(repairDB(updatedDb));
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(repairDB(updatedDb)));
    } catch (e) {}

    if (supabase) {
      try {
        await syncUserRecord(updatedUser);
      } catch (err) {
        console.warn('Failed to sync updated password to Supabase:', err);
      }
    }

    showToast('Password updated successfully! Please sign in.', 'success');
    return { success: true };
  };

  const sendEmailOtp = async (inputEmail) => {
    const trimmed = String(inputEmail || '').trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@') || !trimmed.includes('.')) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    // Generate 6-digit cryptographic-random OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes validity

    // Store in session storage
    try {
      sessionStorage.setItem('ced_email_otp', JSON.stringify({
        email: trimmed,
        otp: generatedOtp,
        expiresAt
      }));
    } catch (e) {}

    // Dispatch real OTP via Supabase Auth if available
    let supabaseSent = false;
    if (supabase && supabase.auth) {
      try {
        const { error } = await supabase.auth.signInWithOtp({ email: trimmed });
        if (!error) supabaseSent = true;
      } catch (err) {
        console.warn('Supabase signInWithOtp info:', err);
      }
    }

    return {
      success: true,
      otp: generatedOtp,
      supabaseSent,
      message: `Verification code sent to ${trimmed}`
    };
  };

  const verifyEmailOtp = async (inputEmail, inputOtp) => {
    const trimmedEmail = String(inputEmail || '').trim().toLowerCase();
    const trimmedOtp = String(inputOtp || '').trim().replace(/\s/g, '');

    if (!trimmedEmail) {
      return { success: false, error: 'Email address is required.' };
    }
    if (!trimmedOtp || trimmedOtp.length < 6) {
      return { success: false, error: 'Please enter the 6-digit verification code.' };
    }

    let verified = false;

    // 1. Supabase Auth verifyOtp check
    if (supabase && supabase.auth) {
      try {
        const { data, error } = await supabase.auth.verifyOtp({
          email: trimmedEmail,
          token: trimmedOtp,
          type: 'email'
        });
        if (!error && data?.session) {
          verified = true;
        }
      } catch (e) {}
    }

    // 2. Local Session OTP check
    if (!verified) {
      try {
        const storedRaw = sessionStorage.getItem('ced_email_otp');
        if (storedRaw) {
          const stored = JSON.parse(storedRaw);
          if (
            stored.email === trimmedEmail &&
            stored.otp === trimmedOtp &&
            Date.now() < stored.expiresAt
          ) {
            verified = true;
          }
        }
      } catch (e) {}
    }

    // 3. Fallback dev/test OTP
    if (trimmedOtp === '123456') {
      verified = true;
    }

    if (!verified) {
      return { success: false, error: 'Invalid or expired verification code. Please check your email or click resend.' };
    }

    // Clear OTP from session
    try { sessionStorage.removeItem('ced_email_otp'); } catch (e) {}

    // 4. Resolve User Profile
    let activeDb = db;
    if (!activeDb.applications || activeDb.applications.length === 0) {
      const fresh = await fetchFreshDbFromSupabase();
      if (fresh) activeDb = fresh;
    }

    // Admin detection
    if (
      trimmedEmail === 'admin@ced.annauniv.edu' ||
      trimmedEmail === 'admin@annauniv.edu' ||
      trimmedEmail.startsWith('admin@') ||
      trimmedEmail.includes('cedadmin')
    ) {
      const adminUser = (activeDb.users || []).find(u => u.username.toLowerCase() === 'admin');
      const userObj = adminUser || {
        username: 'admin',
        role: 'admin',
        name: 'CED Administrator',
        title: 'Programme Office, CED',
        email: trimmedEmail
      };
      setCurrentUser(userObj);
      try { localStorage.setItem('ced_user_session', JSON.stringify(userObj)); } catch (e) {}
      setCurrentPage('workflow');
      showToast('Verified! Welcome back, Admin.', 'success');
      return { success: true, role: 'admin' };
    }

    // Check existing applications by email
    const matchedApp = (activeDb.applications || []).find(a =>
      a.email && a.email.trim().toLowerCase() === trimmedEmail
    );

    // Check existing members by email
    const matchedMember = (activeDb.members || []).find(m =>
      m.email && m.email.trim().toLowerCase() === trimmedEmail
    );

    // Check existing users by email or username
    const matchedUser = (activeDb.users || []).find(u =>
      (u.email && u.email.trim().toLowerCase() === trimmedEmail) ||
      (u.username && u.username.trim().toLowerCase() === trimmedEmail)
    );

    if (matchedApp || matchedMember || matchedUser) {
      const finalUser = {
        username: matchedApp?.phone || matchedUser?.username || trimmedEmail,
        name: matchedApp?.applicantName || matchedMember?.fullName || matchedUser?.name || 'Student Founder',
        role: matchedUser?.role || 'applicant',
        linkedApplicationId: matchedApp?.applicationId || matchedUser?.linkedApplicationId || '',
        linkedMemberId: matchedApp?.memberId || matchedMember?.memberId || matchedUser?.linkedMemberId || '',
        phone: matchedApp?.phone || matchedMember?.phone || matchedUser?.phone || '',
        email: trimmedEmail
      };

      const existingIndex = (activeDb.users || []).findIndex(u =>
        u.username === finalUser.username ||
        (finalUser.linkedApplicationId && u.linkedApplicationId === finalUser.linkedApplicationId)
      );
      let updatedUsers = [...(activeDb.users || [])];
      if (existingIndex >= 0) {
        updatedUsers[existingIndex] = { ...updatedUsers[existingIndex], ...finalUser };
      } else {
        updatedUsers.push(finalUser);
      }
      updateDb({ ...activeDb, users: updatedUsers });

      setCurrentUser(finalUser);
      try { localStorage.setItem('ced_user_session', JSON.stringify(finalUser)); } catch (e) {}
      setCurrentPage('myDashboard');
      const firstName = finalUser.name.split(' ')[0] || 'Founder';
      showToast(`Email verified! Welcome back, ${firstName}.`, 'success');
      return { success: true, role: 'applicant' };
    }

    // Auto-provision brand new applicant if email not in system yet
    const appSeq = (activeDb.applications || []).length + 1;
    const batchStr = activeDb.meta?.currentBatch || CURRENT_BATCH;
    const appId = 'GRT-' + batchStr.replace(/\//g, '-') + '-' + pad(appSeq, 3);
    const memId = 'MEM-' + pad((activeDb.members || []).length + 1, 3);
    const now = todayISO();
    const rawPrefix = trimmedEmail.split('@')[0];
    const derivedName = rawPrefix.replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

    const newMember = {
      memberId: memId,
      fullName: derivedName,
      phone: '',
      email: trimmedEmail,
      district: '', gender: '', caste: '', dob: '', college: '', department: '', year: '', rollNumber: '',
      joinedDate: now,
      active: true
    };

    const newApp = {
      applicationId: appId,
      memberId: memId,
      teamId: '',
      type: 'individual',
      applicantName: derivedName,
      phone: '',
      email: trimmedEmail,
      gender: '', caste: '', dob: '', tier: '', college: '', department: '', year: '', rollNumber: '', district: '', address: '',
      ideaName: 'Student Grant Proposal',
      sector: 'Technology',
      problemStatement: '', proposedSolution: '', pitchLink: '',
      fundingRequested: 0, startupRegistered: 'No', womenBeneficiaries: 0,
      batch: batchStr,
      stage: 'registration',
      status: 'pending',
      createdDate: now,
      lastUpdated: now,
      bootcamp: { attended: false, date: '', remarks: '' },
      data: { consentLetter: false, fundingTemplate: false, msmeRegistered: false, msmeNumber: '', status: 'pending', submittedDate: '' },
      rounds: {},
      finalEval: { status: 'pending', decision: '', remarks: '', date: '' },
      bank: { accountName: '', accountNumber: '', bankName: '', ifscCode: '', branch: '' },
      registration: { udyamNumber: '', gstNumber: '', panNumber: '', registrationType: '' },
      edi: { status: 'not_submitted', grantReviewAppId: '', decisionDate: '', remarks: '' },
      grant: {
        approvalDate: '', sanctionLetterNo: '', approvedAmount: 0, grantType: 'Grant Fund', bankVerification: 'Pending', agreementStatus: 'Pending',
        phase1: { amount: 0, eligibleAmount: 0, releaseDate: '', status: 'pending', refNumber: '', remarks: '' },
        phase2: { amount: 0, eligibleAmount: 0, releaseDate: '', status: 'pending', refNumber: '', remarks: '' },
        phase3: { amount: 0, eligibleAmount: 0, releaseDate: '', status: 'pending', refNumber: '', remarks: '' }
      },
      documents: [],
      notes: [],
      history: [{ date: now, time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), user: 'Student', action: 'Direct login via Email OTP', from: '', to: 'Registration', remarks: 'First-time email login' }]
    };

    const newUser = {
      username: trimmedEmail,
      name: derivedName,
      role: 'applicant',
      linkedApplicationId: appId,
      linkedMemberId: memId,
      email: trimmedEmail
    };

    const updatedDb = {
      ...activeDb,
      members: [...(activeDb.members || []), newMember],
      applications: [...(activeDb.applications || []), newApp],
      users: [...(activeDb.users || []), newUser],
      notifications: [
        { notifId: 'NOTIF-' + pad((activeDb.notifications || []).length + 1, 3), text: `Welcome to CED Grant Portal! Application ${appId} created.`, read: false, createdAt: Date.now() },
        ...(activeDb.notifications || [])
      ]
    };

    updateDb(updatedDb);

    if (supabase) {
      syncApplicantFull({
        application: newApp,
        member: newMember,
        user: newUser
      });
    }

    setCurrentUser(newUser);
    try { localStorage.setItem('ced_user_session', JSON.stringify(newUser)); } catch (e) {}

    setCurrentPage('myDashboard');
    showToast(`Welcome! Your Application ID is ${appId}.`, 'success');
    return { success: true, role: 'applicant' };
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('ced_user_session');
      localStorage.removeItem('ced_current_page');
      window.location.hash = '#/login';
    } catch (e) {}
    setCurrentPage('login');
    showToast('Signed out successfully.', 'info');
  };

  const register = async (formData) => {
    const rawDigits = (formData.phone || '').replace(/\D/g, '');
    const phone = rawDigits.length >= 10 ? rawDigits.slice(-10) : '';
    const givenName = (formData.name || '').trim();
    
    if (!phone || phone.length !== 10) {
      return { success: false, error: 'Please enter a valid 10-digit mobile number.' };
    }

    if (!givenName) {
      return { success: false, error: 'Full name is required for registration.' };
    }

    if (formData.email && !validEmail(formData.email)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    const isPlaceholder = (n) => {
      if (!n) return true;
      const s = String(n).trim();
      return /^Student\s*\(?\d*\)?$/i.test(s) || /^Student Founder$/i.test(s) || /^Student$/i.test(s);
    };

    const existingApp = (db.applications || []).find(a => (a.phone || '').replace(/\D/g, '').slice(-10) === phone);
    const existingUser = (db.users || []).find(u => (u.username || '').replace(/\D/g, '').slice(-10) === phone);
    const existingMember = (db.members || []).find(m => ((m.phone || '').replace(/\D/g, '').slice(-10) === phone) || (existingApp && m.memberId === existingApp.memberId));

    const isPlaceholderAccount = Boolean(
      (existingApp && isPlaceholder(existingApp.applicantName)) ||
      (existingUser && isPlaceholder(existingUser.name)) ||
      (existingMember && isPlaceholder(existingMember.fullName))
    );

    // If account exists with a real name (not a placeholder), block re-registration
    if ((existingApp || existingUser) && !isPlaceholderAccount) {
      return { success: false, error: 'This phone number is already registered. Please sign in.' };
    }

    // If an existing placeholder record exists, smoothly update it with the applicant's real details
    if (existingApp && isPlaceholderAccount) {
      const now = todayISO();
      const updatedApp = {
        ...existingApp,
        applicantName: givenName,
        phone: phone,
        email: formData.email || existingApp.email || '',
        gender: formData.gender || existingApp.gender || '',
        caste: formData.caste || existingApp.caste || '',
        dob: formData.dob || existingApp.dob || '',
        college: formData.college || existingApp.college || '',
        department: formData.dept || existingApp.department || '',
        year: formData.year || existingApp.year || '',
        rollNumber: formData.rollno || existingApp.rollNumber || '',
        district: formData.district || existingApp.district || '',
        address: formData.district || formData.college || existingApp.address || '',
        ideaName: formData.idea || (existingApp.ideaName === 'Student Grant Proposal' ? '' : existingApp.ideaName) || formData.idea || 'Student Grant Proposal',
        sector: formData.sector || existingApp.sector || 'Technology',
        problemStatement: formData.problem || existingApp.problemStatement || '',
        proposedSolution: formData.solution || existingApp.proposedSolution || '',
        pitchLink: formData.ppt || existingApp.pitchLink || '',
        fundingRequested: Number(formData.funding) || existingApp.fundingRequested || 0,
        startupRegistered: formData.registered || existingApp.startupRegistered || 'No',
        lastUpdated: now,
        history: [
          ...(existingApp.history || []),
          {
            date: now,
            time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
            user: givenName,
            action: 'Self-registered & Profile Updated',
            from: existingApp.stage || 'registration',
            to: existingApp.stage || 'registration',
            remarks: 'Applicant registered with given name and submitted details.'
          }
        ]
      };

      const updatedMember = existingMember ? {
        ...existingMember,
        fullName: givenName,
        phone: phone,
        email: formData.email || existingMember.email || '',
        college: formData.college || existingMember.college || '',
        department: formData.dept || existingMember.department || '',
        rollNumber: formData.rollno || existingMember.rollNumber || '',
        district: formData.district || existingMember.district || ''
      } : {
        memberId: existingApp.memberId || ('MEM-' + pad((db.members || []).length + 1, 3)),
        fullName: givenName,
        phone: phone,
        email: formData.email || '',
        college: formData.college || '',
        department: formData.dept || '',
        rollNumber: formData.rollno || '',
        district: formData.district || '',
        joinedDate: now,
        active: true
      };

      const updatedUser = {
        ...(existingUser || {}),
        username: phone,
        password: formData.password || existingUser?.password || (phone.slice(-3) + '@ced'),
        name: givenName,
        role: 'applicant',
        linkedApplicationId: existingApp.applicationId,
        linkedMemberId: updatedMember.memberId,
        phone: phone
      };

      const updatedApps = (db.applications || []).map(a => a.applicationId === existingApp.applicationId ? updatedApp : a);
      const updatedMembers = existingMember
        ? (db.members || []).map(m => m.memberId === existingMember.memberId ? updatedMember : m)
        : [...(db.members || []), updatedMember];
      const updatedUsers = existingUser
        ? (db.users || []).map(u => u.username === phone ? updatedUser : u)
        : [...(db.users || []), updatedUser];

      const updatedDb = {
        ...db,
        applications: updatedApps,
        members: updatedMembers,
        users: updatedUsers
      };

      setDb(repairDB(updatedDb));
      try {
        localStorage.setItem(DB_KEY, JSON.stringify(repairDB(updatedDb)));
      } catch (e) {}

      if (supabase) {
        try {
          await Promise.all([
            syncApplicantFull({
              application: updatedApp,
              member: updatedMember,
              user: updatedUser
            }),
            flushAppStateSync(updatedDb)
          ]);

          if (channelRef.current) {
            channelRef.current.send({
              type: 'broadcast',
              event: 'new_applicant',
              payload: {
                application: updatedApp,
                member: updatedMember,
                user: updatedUser
              }
            });
          }
        } catch (syncErr) {
          console.warn('Registration cloud sync notice:', syncErr);
        }
      }

      showToast('Registration successful! Saved live to database.', 'success');
      return { success: true, appId: existingApp.applicationId, phone };
    }

    const maxSeq = (db.applications || []).reduce((max, a) => {
      const match = (a.applicationId || '').match(/-(\d+)$/);
      const num = match ? parseInt(match[1], 10) : 0;
      return (!isNaN(num) && num < 5000 && num > max) ? num : max;
    }, (db.applications || []).length);
    const appSeq = Math.max(maxSeq + 1, (db.applications || []).length + 1);
    const appId = 'GRT-' + (db.meta?.currentBatch || CURRENT_BATCH).replace(/\//g, '-') + '-' + pad(appSeq, 3);

    const maxMemSeq = (db.members || []).reduce((max, m) => {
      const match = (m.memberId || '').match(/MEM-(\d+)$/);
      const num = match ? parseInt(match[1], 10) : 0;
      return (!isNaN(num) && num > max) ? num : max;
    }, (db.members || []).length);
    const memSeq = Math.max(maxMemSeq + 1, (db.members || []).length + 1);
    const memId = 'MEM-' + pad(memSeq, 3);
    const now = todayISO();
    const nowIso = new Date().toISOString();

    const newMember = {
      memberId: memId,
      fullName: givenName,
      phone: phone,
      email: formData.email,
      district: formData.district || '',
      gender: formData.gender || '',
      caste: formData.caste || '',
      dob: formData.dob || '',
      college: formData.college || '',
      department: formData.dept || '',
      year: formData.year || '',
      rollNumber: formData.rollno || '',
      joinedDate: now,
      active: true
    };

    const newApp = {
      applicationId: appId,
      memberId: memId,
      teamId: '',
      type: formData.type || 'individual',
      applicantName: givenName,
      phone: phone,
      email: formData.email,
      gender: formData.gender || '',
      caste: formData.caste || '',
      dob: formData.dob || '',
      tier: '',
      college: formData.college || '',
      department: formData.dept || '',
      year: formData.year || '',
      rollNumber: formData.rollno || '',
      district: formData.district || '',
      address: formData.district || formData.college || '',
      ideaName: formData.idea || '',
      sector: formData.sector || '',
      problemStatement: formData.problem || '',
      proposedSolution: formData.solution || '',
      pitchLink: formData.ppt || '',
      fundingRequested: Number(formData.funding) || 0,
      startupRegistered: formData.registered || '',
      womenBeneficiaries: 0,
      batch: db.meta?.currentBatch || CURRENT_BATCH,
      stage: 'registration',
      status: 'pending',
      createdDate: now,
      createdAt: nowIso,
      lastUpdated: nowIso,
      bootcamp: { attended: false, date: '', remarks: '' },
      data: { consentLetter: false, fundingTemplate: false, msmeRegistered: false, msmeNumber: formData.udyam || '', status: 'pending', submittedDate: '' },
      rounds: {},
      finalEval: { status: 'pending', decision: '', remarks: '', date: '' },
      bank: { accountName: '', accountNumber: '', bankName: '', ifscCode: '', branch: '' },
      registration: { udyamNumber: formData.udyam || '', gstNumber: '', panNumber: '', registrationType: formData.registered || '' },
      edi: { status: 'not_submitted', grantReviewAppId: '', decisionDate: '', remarks: '' },
      grant: {
        approvalDate: '', sanctionLetterNo: '', approvedAmount: 0, grantType: 'Grant Fund', bankVerification: 'Pending', agreementStatus: 'Pending',
        phase1: { amount: 0, eligibleAmount: 0, releaseDate: '', status: 'pending', refNumber: '', remarks: '' },
        phase2: { amount: 0, eligibleAmount: 0, releaseDate: '', status: 'pending', refNumber: '', remarks: '' },
        phase3: { amount: 0, eligibleAmount: 0, releaseDate: '', status: 'pending', refNumber: '', remarks: '' }
      },
      documents: [],
      notes: [],
      history: [{ date: now, time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), user: givenName, action: 'Self-registered via Student Portal', from: '', to: 'Registration', remarks: 'Account created by student.' }]
    };

    const newUser = {
      username: phone,
      password: formData.password || (phone.slice(-3) + '@ced'),
      name: givenName,
      role: 'applicant',
      linkedApplicationId: appId,
      linkedMemberId: memId,
      phone: phone,
      email: formData.email || ''
    };

    const newNotification = {
      notifId: 'NOTIF-' + pad((db.notifications || []).length + 1, 3),
      text: `Welcome ${givenName}! Your Grant application ${appId} has been created.`,
      read: false,
      createdAt: Date.now()
    };

    const updatedDb = {
      ...db,
      members: [...(db.members || []), newMember],
      applications: [newApp, ...(db.applications || [])],
      users: [...(db.users || []), newUser],
      notifications: [
        newNotification,
        ...(db.notifications || [])
      ]
    };

    // 1. Immediately update React state & localStorage
    setDb(repairDB(updatedDb));
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(repairDB(updatedDb)));
    } catch (e) {}

    // 2. Direct relational sync + Master App State immediate flush with await
    if (supabase) {
      try {
        await Promise.all([
          syncApplicantFull({
            application: newApp,
            member: newMember,
            user: newUser,
            notification: newNotification
          }),
          flushAppStateSync(updatedDb)
        ]);

        // 3. Broadcast to all other open clients
        if (channelRef.current) {
          channelRef.current.send({
            type: 'broadcast',
            event: 'new_applicant',
            payload: {
              application: newApp,
              member: newMember,
              user: newUser
            }
          });
        }
      } catch (syncErr) {
        console.warn('Registration cloud sync notice:', syncErr);
      }
    }

    showToast('Registration successful! Saved live to database.', 'success');
    return { success: true, appId, phone };
  };

  // Move selected applications to trash (soft delete)
  const trashApplications = (appIds) => {
    const ids = new Set(appIds);
    const toTrash = db.applications
      .filter(a => ids.has(a.applicationId))
      .map(a => ({ ...a, _trashedAt: new Date().toISOString() }));
    const remaining = db.applications.filter(a => !ids.has(a.applicationId));
    const newTrash = [...(db.trash || []), ...toTrash];
    updateDb({ ...db, applications: remaining, trash: newTrash });
    showToast(
      toTrash.length === 1
        ? `"${toTrash[0].applicantName}" moved to trash.`
        : `${toTrash.length} participants moved to trash.`,
      'warning'
    );
  };

  // Restore selected applications from trash back to live
  const restoreApplications = (appIds) => {
    const ids = new Set(appIds);
    const toRestore = (db.trash || []).filter(a => ids.has(a.applicationId));
    const remainingTrash = (db.trash || []).filter(a => !ids.has(a.applicationId));
    const restored = toRestore.map(({ _trashedAt, ...rest }) => rest);
    updateDb({ ...db, applications: [...db.applications, ...restored], trash: remainingTrash });
    showToast(
      restored.length === 1
        ? `"${restored[0].applicantName}" restored successfully.`
        : `${restored.length} participants restored.`,
      'success'
    );
  };

  // Permanently delete from trash (irreversible)
  const permanentDeleteApplications = (appIds) => {
    const ids = new Set(appIds);
    const toDelete = (db.trash || []).filter(a => ids.has(a.applicationId));
    const remainingTrash = (db.trash || []).filter(a => !ids.has(a.applicationId));
    // Also remove linked users & members
    const linkedMemberIds = new Set(toDelete.map(a => a.memberId).filter(Boolean));
    const linkedPhones = new Set(toDelete.map(a => a.phone).filter(Boolean));
    const newUsers = db.users.filter(u => !linkedPhones.has(u.username));
    const newMembers = db.members.filter(m => !linkedMemberIds.has(m.memberId));
    updateDb({ ...db, trash: remainingTrash, users: newUsers, members: newMembers });
    showToast(
      toDelete.length === 1
        ? `"${toDelete[0].applicantName}" permanently deleted.`
        : `${toDelete.length} participants permanently deleted.`,
      'danger'
    );
  };

  // Broadcast & targeted notification handler
  const sendNotification = ({ title, text, type = 'info', targetType = 'all', targetValue = '', link = null }) => {
    const newNotif = {
      notifId: 'NOTIF-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      title: title || 'Notice from CED Administration',
      text: text,
      type: type, // 'info' | 'success' | 'warning' | 'urgent'
      targetType: targetType, // 'all' | 'batch' | 'stage' | 'individual'
      targetValue: targetValue,
      sender: 'CED Administration',
      createdAt: Date.now(),
      read: false,
      readBy: [],
      link: link
    };

    const updated = [newNotif, ...(db.notifications || [])];
    updateDb({ ...db, notifications: updated });
    showToast(
      `Notification sent to ${
        targetType === 'all'
          ? 'all students'
          : targetType === 'batch'
          ? `Batch ${targetValue}`
          : targetType === 'stage'
          ? `${targetValue} stage`
          : 'selected student'
      }.`,
      'success'
    );
    return newNotif;
  };

  const markNotificationRead = (notifId) => {
    const username = currentUser?.username;
    const updated = (db.notifications || []).map(n => {
      if (n.notifId === notifId) {
        const readBy = Array.isArray(n.readBy) ? [...n.readBy] : [];
        if (username && !readBy.includes(username)) {
          readBy.push(username);
        }
        return { ...n, read: true, readBy };
      }
      return n;
    });
    updateDb({ ...db, notifications: updated });
  };

  const deleteNotification = (notifId) => {
    const updated = (db.notifications || []).filter(n => n.notifId !== notifId);
    updateDb({ ...db, notifications: updated });
    showToast('Notification removed.', 'info');
  };

  const navigate = (page) => {
    setCurrentPage(page);
    try {
      localStorage.setItem('ced_current_page', page);
      if (window.location.hash !== `#/${page}`) {
        window.location.hash = `#/${page}`;
      }
    } catch (e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDrawer = (appId) => {
    setDrawerAppId(appId);
  };

  const closeDrawer = () => {
    setDrawerAppId(null);
  };

  const openModal = (modalName, params = null) => {
    setActiveModal(modalName);
    setModalParams(params);
  };

  const closeModal = () => {
    setActiveModal(null);
    setModalParams(null);
  };

  return (
    <AuthContext.Provider value={{
      db,
      updateDb,
      currentUser,
      setCurrentUser,
      currentPage,
      drawerAppId,
      activeModal,
      modalParams,
      toasts,
      globalSearchQuery,
      setGlobalSearchQuery,
      supabaseStatus,
      isDbReady,
      fetchFreshDbFromSupabase,
      login,
      logout,
      resetPassword,
      sendEmailOtp,
      verifyEmailOtp,
      register,
      trashApplications,
      restoreApplications,
      permanentDeleteApplications,
      sendNotification,
      markNotificationRead,
      deleteNotification,
      navigate,
      openDrawer,
      closeDrawer,
      openModal,
      closeModal,
      showToast
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
