import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Icon from '../../components/common/Icon';
import { fmtMoney, fmtDate, todayISO, stageLabel, cleanAppId } from '../../services/utils';
import { DEFAULT_CED_MILESTONE_TOPICS } from '../../services/dbStore';

// Milestone definitions mapped to Grant Phases
export const MILESTONE_TEMPLATES = [
  {
    phaseKey: 'phase1',
    phaseNum: 1,
    title: 'Milestone Phase 1: Proof of Concept & Component Procurement',
    shortTitle: 'Milestone 1: Prototype Foundation',
    pct: 40,
    deliverables: 'Architecture blueprint, Bill of Materials (BOM), sensor/component procurement receipts, lab test baseline',
    defaultReviewer: 'Arun Kumar R',
    reviewerRole: 'Technical Reviewer'
  },
  {
    phaseKey: 'phase2',
    phaseNum: 2,
    title: 'Milestone Phase 2: Functional MVP, Testing & User Validation',
    shortTitle: 'Milestone 2: Functional MVP',
    pct: 40,
    deliverables: 'Working demo video, 15+ pilot user feedback forms, mentor validation sign-off, mid-term progress report',
    defaultReviewer: 'Sakthivel S',
    reviewerRole: 'Senior Technical Evaluator'
  },
  {
    phaseKey: 'phase3',
    phaseNum: 3,
    title: 'Milestone Phase 3: Commercial Pilot, IP Filing & Utilization Certificate',
    shortTitle: 'Milestone 3: Final Launch & UC',
    pct: 20,
    deliverables: 'Commercial deployment roadmap, provisional IP/trademark receipt, CA-certified Utilization Certificate (UC)',
    defaultReviewer: 'CED Governing Committee',
    reviewerRole: 'Governing Committee'
  }
];

export const MILESTONE_STATUS_META = {
  verified: { label: 'Verified & Approved', cls: 'badge-success', color: 'var(--success)', icon: 'check' },
  under_review: { label: 'Under Review', cls: 'badge-info', color: 'var(--cyan-700)', icon: 'clock' },
  correction_needed: { label: 'Revision Required', cls: 'badge-warning', color: 'var(--warning)', icon: 'warn' },
  pending_submission: { label: 'Pending Submission', cls: 'badge-neutral', color: 'var(--slate-500)', icon: 'circle' },
};

// Check if a specific milestone phase is fully verified by admin/evaluator
export function isPhaseVerified(app, phaseKey) {
  if (!app) return false;
  const grant = app.grant || {};
  const ms = app.milestones || {};
  const phaseData = grant[phaseKey] || {};
  const pMs = ms[phaseKey] || {};

  if (phaseData.status === 'released') return true;
  if (pMs.status === 'verified') return true;
  if (pMs.manualChecklist?.verifiedDone === true) return true;
  return false;
}

// Helper to extract detailed phase info for an applicant
export function getPhaseData(app, phaseKey) {
  if (!app) return null;
  const grant = app.grant || {};
  const ms = app.milestones || {};
  const approvedAmount = grant.approvedAmount || 300000;
  const tmpl = MILESTONE_TEMPLATES.find(t => t.phaseKey === phaseKey) || MILESTONE_TEMPLATES[0];
  const savedM = ms[phaseKey] || {};
  const phaseGrant = grant[phaseKey] || {};
  const isReleased = phaseGrant.status === 'released';

  const p1Verified = isPhaseVerified(app, 'phase1');
  const p2Verified = p1Verified && isPhaseVerified(app, 'phase2');

  let isLocked = false;
  let lockReason = '';
  if (phaseKey === 'phase2' && !p1Verified) {
    isLocked = true;
    lockReason = 'Milestone Phase 1 must be fully verified by admin before entering Phase 2 verification.';
  } else if (phaseKey === 'phase3' && !p2Verified) {
    isLocked = true;
    lockReason = !p1Verified
      ? 'Milestone Phase 1 and Phase 2 must be fully verified before Phase 3 verification.'
      : 'Milestone Phase 2 must be fully verified by admin before entering Phase 3 verification.';
  }

  let status = savedM.status;
  if (!status) {
    if (isReleased) status = 'verified';
    else if (app.stage === `grant_${phaseKey}` || (tmpl.phaseNum === 1 && grant.approvedAmount > 0)) status = 'under_review';
    else if (savedM.submittedAt) status = 'under_review';
    else status = 'pending_submission';
  }

  const assignedReviewer = savedM.assignedReviewer || tmpl.defaultReviewer;
  const trancheAmount = phaseGrant.amount || Math.round(approvedAmount * (tmpl.pct / 100));

  return {
    template: tmpl,
    phaseKey,
    phaseNum: tmpl.phaseNum,
    title: tmpl.title,
    shortTitle: tmpl.shortTitle,
    deliverables: savedM.deliverableTitle || savedM.customDeliverables || tmpl.deliverables,
    progressDescription: savedM.progressDescription || '',
    proofLink: savedM.proofLink || '',
    procurementDetails: savedM.procurementDetails || '',
    testMetrics: savedM.testMetrics || '',
    challenges: savedM.challenges || '',
    manualChecklist: savedM.manualChecklist || {},
    checkedTopicIds: Array.isArray(savedM.checkedTopicIds) ? savedM.checkedTopicIds : (status === 'verified' ? '__ALL__' : []),
    checklistFlags: {
      scopeDone: savedM.manualChecklist?.scopeDone !== undefined ? savedM.manualChecklist.scopeDone : Boolean(savedM.deliverableTitle || savedM.customDeliverables || tmpl.deliverables),
      descDone: savedM.manualChecklist?.descDone !== undefined ? savedM.manualChecklist.descDone : Boolean(savedM.progressDescription),
      proofDone: savedM.manualChecklist?.proofDone !== undefined ? savedM.manualChecklist.proofDone : Boolean(savedM.proofLink),
      procurementDone: savedM.manualChecklist?.procurementDone !== undefined ? savedM.manualChecklist.procurementDone : Boolean(savedM.procurementDetails),
      metricsDone: savedM.manualChecklist?.metricsDone !== undefined ? savedM.manualChecklist.metricsDone : Boolean(savedM.testMetrics),
      verifiedDone: savedM.manualChecklist?.verifiedDone !== undefined ? savedM.manualChecklist.verifiedDone : (status === 'verified')
    },
    trancheAmount,
    assignedReviewer,
    reviewerRole: tmpl.reviewerRole,
    status,
    verifiedBy: savedM.verifiedBy || (status === 'verified' ? assignedReviewer : ''),
    verifiedDate: savedM.verifiedDate || (status === 'verified' ? (phaseGrant.releaseDate || grant.approvalDate || todayISO()) : ''),
    remarks: savedM.remarks || (isReleased ? 'Phase tranche released upon deliverable sign-off.' : ''),
    isReleased,
    isLocked,
    lockReason
  };
}

const MilestonesView = () => {
  const { db, updateDb, openDrawer, showToast, navigate } = useAuth();
  const applications = db.applications || [];

  // Master Milestone Topics (from CED IVP Voucher 11-Month Blueprint)
  const rawTopics = (db.milestoneTopics && db.milestoneTopics.length > 0)
    ? db.milestoneTopics
    : DEFAULT_CED_MILESTONE_TOPICS;
  const milestoneTopics = [...rawTopics].sort((a, b) => (Number(a.month) || 0) - (Number(b.month) || 0));

  // Add / Edit Milestone Topic modal state
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [topicForm, setTopicForm] = useState({
    id: '',
    month: 1,
    phaseKey: 'phase1',
    topic: '',
    description: ''
  });

  // Drill-down selection: if non-null, shows the single student's 3-phase dashboard!
  const [selectedStudentAppId, setSelectedStudentAppId] = useState(null);
  const [activeInsidePhaseTab, setActiveInsidePhaseTab] = useState('phase1');

  // Inline expandable accordion rows in the student table
  const [expandedAppIds, setExpandedAppIds] = useState(new Set());

  // Filter candidates: Defaults to all registered applicants
  const [showAllApplicants, setShowAllApplicants] = useState(true);
  const [cohortFilter, setCohortFilter] = useState('all'); // 'all' | 'sanctioned' | 'evaluation' | 'registration'
  const [selectedIds, setSelectedIds] = useState(new Set());

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'all_verified' | 'phase1_done' | 'in_progress' | 'pending'
  const [currentPageNum, setCurrentPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  // Verification Modal State
  const [activeModalApp, setActiveModalApp] = useState(null);
  const [activeModalRecord, setActiveModalRecord] = useState(null);
  const [modalChecklist, setModalChecklist] = useState({
    scopeDone: false,
    descDone: false,
    proofDone: false,
    procurementDone: false,
    metricsDone: false,
    verifiedDone: false
  });
  const [verificationForm, setVerificationForm] = useState({
    phaseKey: 'phase1',
    status: 'verified',
    remarks: '',
    verifiedBy: 'Arun Kumar R',
    verificationDate: todayISO()
  });

  // Base applicant selection based on toggle and cohort
  const targetApps = applications.filter(app => {
    if (!showAllApplicants) {
      const isSanctioned = (app.grant && app.grant.approvedAmount > 0) ||
        ['approval', 'grant_phase1', 'grant_phase2', 'grant_phase3', 'completed'].includes(app.stage);
      if (!isSanctioned) return false;
    }

    if (cohortFilter === 'sanctioned') {
      return (app.grant && app.grant.approvedAmount > 0) ||
        ['approval', 'grant_phase1', 'grant_phase2', 'grant_phase3', 'completed'].includes(app.stage);
    }
    if (cohortFilter === 'evaluation') {
      return ['ced_evaluation', 'ced_final', 'edi_evaluation'].includes(app.stage);
    }
    if (cohortFilter === 'registration') {
      return ['registration', 'bootcamp', 'data_collection'].includes(app.stage);
    }
    return true;
  });

  // Filter students based on search and milestone status
  const filteredStudents = targetApps.filter(app => {
    if (search.trim()) {
      const q = search.toLowerCase();
      const match = app.applicantName?.toLowerCase().includes(q) ||
                    app.applicationId?.toLowerCase().includes(q) ||
                    app.ideaName?.toLowerCase().includes(q) ||
                    app.college?.toLowerCase().includes(q);
      if (!match) return false;
    }

    const p1 = isPhaseVerified(app, 'phase1');
    const p2 = p1 && isPhaseVerified(app, 'phase2');
    const p3 = p2 && isPhaseVerified(app, 'phase3');

    if (statusFilter === 'all_verified' && !p3) return false;
    if (statusFilter === 'phase1_done' && (!p1 || p3)) return false;
    if (statusFilter === 'in_progress' && (p3 || (!p1 && !app.milestones?.phase1?.submittedAt))) return false;
    if (statusFilter === 'pending' && (p1 || app.milestones?.phase1?.submittedAt)) return false;

    return true;
  });

  // KPI Calculations across students
  const totalStudents = targetApps.length;
  const allVerifiedCount = targetApps.filter(a => isPhaseVerified(a, 'phase1') && isPhaseVerified(a, 'phase2') && isPhaseVerified(a, 'phase3')).length;
  const inProgressCount = targetApps.filter(a => (isPhaseVerified(a, 'phase1') || a.milestones?.phase1?.submittedAt) && !(isPhaseVerified(a, 'phase1') && isPhaseVerified(a, 'phase2') && isPhaseVerified(a, 'phase3'))).length;
  const pendingCount = targetApps.filter(a => !isPhaseVerified(a, 'phase1') && !a.milestones?.phase1?.submittedAt).length;

  // Pagination calculations
  const totalPages = Math.ceil(filteredStudents.length / pageSize) || 1;
  const effectivePage = Math.min(currentPageNum, totalPages);
  const startIndex = (effectivePage - 1) * pageSize;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + pageSize);

  // Checkbox row selection handlers
  const handleToggleRow = (appId) => {
    const next = new Set(selectedIds);
    if (next.has(appId)) next.delete(appId);
    else next.add(appId);
    setSelectedIds(next);
  };

  const handleToggleSelectAll = () => {
    if (selectedIds.size === paginatedStudents.length && paginatedStudents.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedStudents.map(a => a.applicationId)));
    }
  };

  const handleToggleExpand = (appId) => {
    const next = new Set(expandedAppIds);
    if (next.has(appId)) next.delete(appId);
    else next.add(appId);
    setExpandedAppIds(next);
  };

  // ── Handlers for Milestone Topics (from photo & customizable) ──
  const handleOpenAddTopic = (defaultPhase = 'phase1') => {
    setEditingTopic(null);
    const phaseTopics = milestoneTopics.filter(t => t.phaseKey === defaultPhase);
    const nextMonth = phaseTopics.length > 0 ? Math.max(...phaseTopics.map(t => Number(t.month) || 0)) + 1 : 1;
    setTopicForm({
      id: 'MS-M' + String(Date.now()).slice(-4),
      month: nextMonth,
      phaseKey: defaultPhase,
      topic: '',
      description: ''
    });
    setTopicModalOpen(true);
  };

  const handleOpenEditTopic = (topic) => {
    setEditingTopic(topic);
    setTopicForm({
      id: topic.id,
      month: topic.month || 1,
      phaseKey: topic.phaseKey || 'phase1',
      topic: topic.topic || '',
      description: topic.description || ''
    });
    setTopicModalOpen(true);
  };

  const handleSaveTopic = (e) => {
    e.preventDefault();
    if (!topicForm.topic.trim()) {
      showToast('Please enter a milestone topic title', 'warning');
      return;
    }

    let updatedTopics;
    if (editingTopic) {
      updatedTopics = rawTopics.map(t => t.id === editingTopic.id ? { ...t, ...topicForm } : t);
      showToast('Milestone topic and description updated successfully!', 'success');
    } else {
      const newTopic = {
        ...topicForm,
        id: topicForm.id || ('MS-M' + String(Date.now()).slice(-4))
      };
      updatedTopics = [...rawTopics, newTopic];
      showToast('New milestone topic added successfully!', 'success');
    }

    updateDb({ ...db, milestoneTopics: updatedTopics });
    setTopicModalOpen(false);
    setEditingTopic(null);
  };

  const handleDeleteTopic = (topicId) => {
    if (!window.confirm('Are you sure you want to delete this milestone topic?')) return;
    const updatedTopics = rawTopics.filter(t => t.id !== topicId);
    updateDb({ ...db, milestoneTopics: updatedTopics });
    showToast('Milestone topic deleted.', 'info');
    setTopicModalOpen(false);
    setEditingTopic(null);
  };

  // Checkbox toggle for a milestone topic
  const handleToggleTopicCheckbox = (appId, phaseKey, topicId) => {
    const targetApp = (db.applications || []).find(a => a.applicationId === appId);
    if (!targetApp) return;

    const p1Verified = isPhaseVerified(targetApp, 'phase1');
    const p2Verified = p1Verified && isPhaseVerified(targetApp, 'phase2');

    if (phaseKey === 'phase2' && !p1Verified) {
      showToast('Locked: Phase 1 must be fully verified before Phase 2 topics can be completed.', 'warning');
      return;
    }
    if (phaseKey === 'phase3' && !p2Verified) {
      showToast('Locked: Phase 2 must be fully verified before Phase 3 topics can be completed.', 'warning');
      return;
    }

    const phaseTopics = milestoneTopics.filter(t => t.phaseKey === phaseKey);

    const updatedApps = (db.applications || []).map(a => {
      if (a.applicationId !== appId) return a;

      const currentMilestones = { ...(a.milestones || {}) };
      const curPhase = { ...(currentMilestones[phaseKey] || {}) };

      let checkedSet;
      if (Array.isArray(curPhase.checkedTopicIds)) {
        checkedSet = new Set(curPhase.checkedTopicIds);
      } else if (curPhase.status === 'verified') {
        checkedSet = new Set(phaseTopics.map(t => t.id));
      } else {
        checkedSet = new Set();
      }

      if (checkedSet.has(topicId)) {
        checkedSet.delete(topicId);
      } else {
        checkedSet.add(topicId);
      }

      const updatedChecked = Array.from(checkedSet);

      currentMilestones[phaseKey] = {
        ...curPhase,
        checkedTopicIds: updatedChecked,
        updatedAt: todayISO()
      };

      return {
        ...a,
        milestones: currentMilestones
      };
    });

    updateDb({ ...db, applications: updatedApps });
  };

  // Sign off or unmark phase verification
  const handleTogglePhaseSignoff = (appId, phaseKey) => {
    const targetApp = (db.applications || []).find(a => a.applicationId === appId);
    if (!targetApp) return;

    const p1Verified = isPhaseVerified(targetApp, 'phase1');
    const p2Verified = p1Verified && isPhaseVerified(targetApp, 'phase2');

    if (phaseKey === 'phase2' && !p1Verified) {
      showToast('Locked: Phase 1 must be fully verified before Phase 2 can be signed off.', 'warning');
      return;
    }
    if (phaseKey === 'phase3' && !p2Verified) {
      showToast('Locked: Phase 2 must be fully verified before Phase 3 can be signed off.', 'warning');
      return;
    }

    const curPhase = targetApp.milestones?.[phaseKey] || {};
    const isCurrentlyVerified = curPhase.status === 'verified';
    const nextStatus = isCurrentlyVerified ? 'under_review' : 'verified';
    const phaseTopics = milestoneTopics.filter(t => t.phaseKey === phaseKey);

    const updatedApps = (db.applications || []).map(a => {
      if (a.applicationId !== appId) return a;

      const currentMilestones = { ...(a.milestones || {}) };
      const cur = { ...(currentMilestones[phaseKey] || {}) };

      currentMilestones[phaseKey] = {
        ...cur,
        status: nextStatus,
        verifiedDate: nextStatus === 'verified' ? todayISO() : '',
        verifiedBy: nextStatus === 'verified' ? (cur.verifiedBy || 'Arun Kumar R') : '',
        checkedTopicIds: nextStatus === 'verified' ? phaseTopics.map(t => t.id) : (cur.checkedTopicIds || []),
        updatedAt: todayISO()
      };

      return {
        ...a,
        milestones: currentMilestones
      };
    });

    updateDb({ ...db, applications: updatedApps });
    showToast(
      nextStatus === 'verified'
        ? `Phase ${phaseKey.replace('phase', '')} marked as Verified & Signed Off!`
        : `Phase ${phaseKey.replace('phase', '')} status changed to Under Review`,
      nextStatus === 'verified' ? 'success' : 'info'
    );
  };

  const handleOpenVerifyModal = (app, phaseKey) => {
    const phaseInfo = getPhaseData(app, phaseKey);
    if (!phaseInfo) return;

    if (phaseInfo.isLocked) {
      showToast(phaseInfo.lockReason || 'Locked: Prior milestone phase must be verified first.', 'warning');
      return;
    }

    setActiveModalApp(app);
    setActiveModalRecord(phaseInfo);
    setModalChecklist(phaseInfo.checklistFlags);
    setVerificationForm({
      phaseKey,
      status: phaseInfo.status === 'pending_submission' ? 'verified' : phaseInfo.status,
      remarks: phaseInfo.remarks || '',
      verifiedBy: phaseInfo.assignedReviewer || 'Arun Kumar R',
      verificationDate: todayISO()
    });
  };

  const handleSaveVerification = (e) => {
    e.preventDefault();
    if (!activeModalApp) return;

    const { phaseKey, status, remarks, verifiedBy, verificationDate } = verificationForm;
    const targetAppId = activeModalApp.applicationId;

    const updatedApps = (db.applications || []).map(a => {
      if (a.applicationId !== targetAppId) return a;

      const currentMilestones = a.milestones || {};
      const curPhase = currentMilestones[phaseKey] || {};
      const updatedMilestones = {
        ...currentMilestones,
        [phaseKey]: {
          ...curPhase,
          manualChecklist: {
            ...(curPhase.manualChecklist || {}),
            ...modalChecklist,
            verifiedDone: status === 'verified'
          },
          status,
          remarks,
          verifiedBy,
          verifiedDate: status === 'verified' ? verificationDate : '',
          updatedAt: todayISO()
        }
      };

      const historyItem = {
        date: todayISO(),
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        user: verifiedBy,
        action: `Milestone Verification: ${phaseKey.toUpperCase()}`,
        from: currentMilestones[phaseKey]?.status || 'pending_submission',
        to: status,
        remarks: remarks || `Status marked as ${status}`
      };

      return {
        ...a,
        milestones: updatedMilestones,
        history: [...(a.history || []), historyItem]
      };
    });

    updateDb({ ...db, applications: updatedApps });
    showToast(`Milestone updated to "${MILESTONE_STATUS_META[status]?.label || status}"`, 'success');
    setActiveModalApp(null);
    setActiveModalRecord(null);
  };

  // Helper for rendering phase status badge
  const renderPhaseBadge = (app, phaseKey) => {
    const data = getPhaseData(app, phaseKey);
    if (!data) return null;
    const sMeta = MILESTONE_STATUS_META[data.status] || MILESTONE_STATUS_META.pending_submission;

    if (data.isLocked) {
      return (
        <span
          className="badge badge-warning"
          title={data.lockReason}
          style={{
            background: '#FEF3C7',
            color: '#92400E',
            border: '1px solid #FCD34D',
            fontSize: '11px',
            padding: '2px 7px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <Icon name="lock" size={10} /> Phase {data.phaseNum}: Locked
        </span>
      );
    }

    return (
      <span
        className={`badge ${sMeta.cls}`}
        style={{
          fontSize: '11px',
          padding: '2px 7px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px'
        }}
      >
        <Icon name={sMeta.icon} size={10} /> Phase {data.phaseNum}: {sMeta.label}
      </span>
    );
  };

  // ─────────────────────────────────────────────────────────────
  // 1. DETAIL / DRILL-DOWN VIEW: SINGLE STUDENT'S 3 PHASES INSIDE
  // ─────────────────────────────────────────────────────────────
  if (selectedStudentAppId) {
    const selectedApp = applications.find(a => a.applicationId === selectedStudentAppId);
    if (!selectedApp) {
      setSelectedStudentAppId(null);
      return null;
    }

    const appIndex = filteredStudents.findIndex(a => a.applicationId === selectedStudentAppId);
    const prevApp = appIndex > 0 ? filteredStudents[appIndex - 1] : null;
    const nextApp = appIndex >= 0 && appIndex < filteredStudents.length - 1 ? filteredStudents[appIndex + 1] : null;

    const p1Data = getPhaseData(selectedApp, 'phase1');
    const p2Data = getPhaseData(selectedApp, 'phase2');
    const p3Data = getPhaseData(selectedApp, 'phase3');
    const phaseDataMap = { phase1: p1Data, phase2: p2Data, phase3: p3Data };

    const activePhaseData = phaseDataMap[activeInsidePhaseTab] || p1Data;
    const verifiedPhasesCount = [p1Data, p2Data, p3Data].filter(p => isPhaseVerified(selectedApp, p.phaseKey)).length;
    const approvedAmount = selectedApp.grant?.approvedAmount || 300000;

    const getCheckedCount = (phaseKey) => {
      const pData = phaseDataMap[phaseKey];
      const pTopics = milestoneTopics.filter(t => t.phaseKey === phaseKey);
      if (pData.status === 'verified' || pData.checkedTopicIds === '__ALL__') return pTopics.length;
      if (!Array.isArray(pData.checkedTopicIds)) return 0;
      return pTopics.filter(t => pData.checkedTopicIds.includes(t.id)).length;
    };

    // Reusable topic item renderer
    const renderTopicCard = (topic, pData) => {
      const isTopicChecked = (pData.checkedTopicIds === '__ALL__')
        ? true
        : Array.isArray(pData.checkedTopicIds)
          ? pData.checkedTopicIds.includes(topic.id)
          : (pData.status === 'verified');

      return (
        <div
          key={topic.id || topic.month}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '10px',
            padding: '10px 12px',
            background: isTopicChecked ? '#F0FDF4' : '#fff',
            border: isTopicChecked ? '1px solid #A7F3D0' : '1px solid var(--slate-200)',
            borderRadius: '8px',
            transition: 'all 0.15s ease'
          }}
        >
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', margin: 0, cursor: pData.isLocked ? 'not-allowed' : 'pointer', flex: 1 }}>
            <input
              type="checkbox"
              checked={isTopicChecked}
              disabled={pData.isLocked}
              onChange={() => handleToggleTopicCheckbox(selectedApp.applicationId, pData.phaseKey, topic.id)}
              style={{ accentColor: 'var(--cyan-700)', width: '16px', height: '16px', marginTop: '2px', cursor: pData.isLocked ? 'not-allowed' : 'pointer' }}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '13px', color: isTopicChecked ? 'var(--navy-900)' : 'var(--slate-800)' }}>
                  {topic.topic}
                </strong>
                {isTopicChecked && (
                  <span className="badge badge-success" style={{ fontSize: '9px', padding: '1px 5px' }}>✓ Done</span>
                )}
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--slate-600)', marginTop: '3px', lineHeight: 1.4 }}>
                {topic.description}
              </div>
            </div>
          </label>

          {/* Edit option for Topic & Description */}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => handleOpenEditTopic(topic)}
            style={{ padding: '2px 7px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '3px', color: 'var(--cyan-700)', flexShrink: 0 }}
            title="Edit topic title and description"
          >
            <Icon name="edit" size={11} /> Edit
          </button>
        </div>
      );
    };

    return (
      <div>
        {/* Top Navigation Bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px'
        }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setSelectedStudentAppId(null)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}
          >
            &larr; Back to All Students
          </button>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className="btn btn-secondary btn-sm"
              disabled={!prevApp}
              onClick={() => { if (prevApp) setSelectedStudentAppId(prevApp.applicationId); }}
              title="Previous Student"
            >
              &larr; Prev Student
            </button>
            <button
              className="btn btn-secondary btn-sm"
              disabled={!nextApp}
              onClick={() => { if (nextApp) setSelectedStudentAppId(nextApp.applicationId); }}
              title="Next Student"
            >
              Next Student &rarr;
            </button>
          </div>
        </div>

        {/* Student Profile & Grant Card */}
        <div className="card" style={{
          padding: '20px 24px',
          marginBottom: '20px',
          background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
          color: '#fff',
          borderRadius: '14px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                <span style={{
                  background: 'var(--cyan-500)',
                  color: '#fff',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 800,
                  letterSpacing: '.03em'
                }}>
                  {cleanAppId(selectedApp.applicationId)}
                </span>
                <span className="badge badge-neutral" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: '11px' }}>
                  {stageLabel(selectedApp.stage)}
                </span>
              </div>
              <h2 style={{ margin: '0 0 4px 0', fontSize: '22px', fontWeight: 800, color: '#fff' }}>
                {selectedApp.applicantName}
              </h2>
              <div style={{ fontSize: '14px', color: 'var(--cyan-300)', fontWeight: 600 }}>
                {selectedApp.ideaName || 'Innovative Venture'}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--slate-300)', marginTop: '4px' }}>
                {selectedApp.college || 'Anna University Affiliated'} &bull; Ph: {selectedApp.phone || '—'}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', color: 'var(--slate-300)', textTransform: 'uppercase', letterSpacing: '.05em' }}>
                Approved Grant
              </div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: 'var(--cyan-300)' }}>
                {fmtMoney(approvedAmount)}
              </div>
              <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '11.5px', color: '#fff' }}>
                  Progress: <strong>{verifiedPhasesCount} of 3 Phases Verified</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div style={{
            width: '100%',
            height: '8px',
            background: 'rgba(255,255,255,0.15)',
            borderRadius: '999px',
            marginTop: '16px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${(verifiedPhasesCount / 3) * 100}%`,
              height: '100%',
              background: 'linear-gradient(90deg, var(--cyan-400), var(--success))',
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>

        {/* ── 3-Phase + All 11 Topics Navigation Cards ── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '14px',
          marginBottom: '20px'
        }}>
          {[p1Data, p2Data, p3Data].map(pData => {
            const isTabActive = activeInsidePhaseTab === pData.phaseKey;
            const isVerified = isPhaseVerified(selectedApp, pData.phaseKey);
            const sMeta = MILESTONE_STATUS_META[pData.status] || MILESTONE_STATUS_META.pending_submission;
            const pTopics = milestoneTopics.filter(t => t.phaseKey === pData.phaseKey);
            const checkedCount = getCheckedCount(pData.phaseKey);

            return (
              <div
                key={pData.phaseKey}
                onClick={() => setActiveInsidePhaseTab(pData.phaseKey)}
                className="card"
                style={{
                  padding: '16px 18px',
                  cursor: 'pointer',
                  borderRadius: '12px',
                  border: isTabActive ? '2px solid var(--cyan-600)' : '1px solid var(--slate-200)',
                  background: isTabActive ? 'linear-gradient(135deg, #F0FDF4 0%, #FFFFFF 100%)' : '#fff',
                  boxShadow: isTabActive ? '0 4px 14px rgba(13, 148, 136, 0.15)' : 'var(--shadow-sm)',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: isTabActive ? 'var(--navy-900)' : 'var(--slate-100)',
                    color: isTabActive ? '#fff' : 'var(--slate-700)',
                    fontWeight: 800,
                    fontSize: '11.5px'
                  }}>
                    {pData.phaseNum}
                  </span>

                  {pData.isLocked ? (
                    <span className="badge badge-warning" style={{ background: '#FEF3C7', color: '#92400E', border: '1px solid #FCD34D', fontSize: '10.5px', padding: '2px 7px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Icon name="lock" size={10} /> Locked
                    </span>
                  ) : (
                    <span className={`badge ${sMeta.cls}`} style={{ fontSize: '10.5px', padding: '2px 8px' }}>
                      {sMeta.label}
                    </span>
                  )}
                </div>

                <div style={{ fontWeight: 800, fontSize: '14px', color: 'var(--navy-900)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>Phase {pData.phaseNum} ({pData.template.pct}%)</span>
                  {pData.isLocked && <Icon name="lock" size={13} style={{ color: '#D97706' }} />}
                </div>

                <div style={{ fontSize: '11.5px', color: 'var(--slate-500)', marginTop: '2px' }}>
                  {pData.shortTitle}
                </div>

                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--cyan-700)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Icon name="checkSquare" size={12} />
                  <span>{pTopics.length} Topics &middot; {checkedCount}/{pTopics.length} Done</span>
                </div>

                <div style={{ fontSize: '13px', fontWeight: 700, color: isVerified ? 'var(--success)' : 'var(--cyan-800)', marginTop: '4px' }}>
                  {fmtMoney(pData.trancheAmount)}
                  {isVerified && <span style={{ fontSize: '11px', color: 'var(--success)', marginLeft: '6px' }}>✓ Verified</span>}
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Active Phase Verification Studio ── */}
        <div className="card" style={{ padding: '24px', background: '#fff', borderRadius: '14px', marginBottom: '24px' }}>
          
          {/* Phase Locked Notice */}
          {activePhaseData.isLocked && (
            <div style={{
              background: '#FFFBEB',
              border: '1.5px solid #FCD34D',
              borderRadius: '10px',
              padding: '14px 18px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              color: '#92400E'
            }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: '#FEF3C7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Icon name="lock" size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '13.5px' }}>Milestone Phase Locked</div>
                <div style={{ fontSize: '12px', marginTop: '2px', lineHeight: 1.4 }}>
                  {activePhaseData.lockReason}
                </div>
              </div>
            </div>
          )}

          {/* Phase Header Banner */}
          <div style={{
            background: 'linear-gradient(135deg, var(--navy-900) 0%, #0F2B48 100%)',
            color: '#fff',
            borderRadius: '12px',
            padding: '20px 22px',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '8px' }}>
              <span style={{
                background: 'rgba(255,255,255,0.15)',
                color: 'var(--cyan-300)',
                padding: '3px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '.03em',
                textTransform: 'uppercase'
              }}>
                Milestone Phase {activePhaseData.phaseNum} &bull; {activePhaseData.template.pct}% Tranche
              </span>

              <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--cyan-300)' }}>
                {fmtMoney(activePhaseData.trancheAmount)}
              </div>
            </div>

            <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', fontWeight: 800, color: '#fff' }}>
              {activePhaseData.title}
            </h3>
            <p style={{ margin: 0, fontSize: '12.5px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.5 }}>
              <strong>Prescribed Deliverables:</strong> {activePhaseData.deliverables}
            </p>
          </div>

          {/* Milestone Deliverables Checklist & Verification Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '18px',
            marginBottom: '22px'
          }}>
            {/* Interactive Deliverables Checklist based on Milestone Topics */}
            <div style={{
              background: activePhaseData.isLocked ? '#FFFBEB' : '#F8FAFC',
              border: activePhaseData.isLocked ? '1.5px dashed #FCD34D' : '1px solid var(--slate-200)',
              borderRadius: '10px',
              padding: '18px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Icon name="checkSquare" size={16} style={{ color: 'var(--cyan-700)' }} />
                  <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 800, color: 'var(--navy-900)' }}>
                    Phase {activePhaseData.phaseNum} Milestone Topics Checklist
                  </h4>
                  {activePhaseData.isLocked && (
                    <span className="badge badge-warning" style={{ fontSize: '10px', padding: '2px 6px' }}>
                      <Icon name="lock" size={9} /> Locked
                    </span>
                  )}
                </div>

                {/* Add Topic Option */}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleOpenAddTopic(activePhaseData.phaseKey)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11.5px', padding: '3px 8px' }}
                  title="Add new milestone topic for this phase"
                >
                  <Icon name="plus" size={12} /> Add Topic
                </button>
              </div>

              {/* List of milestone topics */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(() => {
                  const phaseTopics = milestoneTopics.filter(t => t.phaseKey === activePhaseData.phaseKey);
                  if (phaseTopics.length === 0) {
                    return (
                      <div style={{ padding: '16px', background: '#fff', borderRadius: '8px', border: '1px dashed var(--slate-300)', textAlign: 'center', color: 'var(--slate-500)', fontSize: '12px' }}>
                        No milestone topics assigned to Phase {activePhaseData.phaseNum} yet.
                        <div style={{ marginTop: '8px' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenAddTopic(activePhaseData.phaseKey)}
                          >
                            <Icon name="plus" size={12} /> Add First Topic
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return phaseTopics.map(topic => renderTopicCard(topic, activePhaseData));
                })()}

                {/* Founder Proof Link & Notes (if submitted) */}
                {activePhaseData.proofLink && (
                  <div style={{
                    marginTop: '4px',
                    padding: '10px 12px',
                    background: '#EFF6FF',
                    borderRadius: '8px',
                    border: '1px solid #BFDBFE',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}>
                    <span style={{ fontSize: '12px', color: 'var(--navy-900)', fontWeight: 600 }}>
                      Founder Prototype Demo Link:
                    </span>
                    <a
                      href={activePhaseData.proofLink}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        color: 'var(--cyan-700)',
                        fontWeight: 700,
                        fontSize: '12px',
                        textDecoration: 'underline'
                      }}
                    >
                      <Icon name="externalLink" size={12} /> Open Demo / Proof Link &rarr;
                    </a>
                  </div>
                )}

                {/* Final Evaluator Phase Verification Sign-off */}
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  margin: '8px 0 0 0',
                  cursor: activePhaseData.isLocked ? 'not-allowed' : 'pointer',
                  background: activePhaseData.status === 'verified' ? '#ECFDF5' : '#FFF7ED',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: activePhaseData.status === 'verified' ? '1px solid #A7F3D0' : '1px solid #FFEDD5'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      checked={activePhaseData.status === 'verified'}
                      disabled={activePhaseData.isLocked}
                      onChange={() => handleTogglePhaseSignoff(selectedApp.applicationId, activePhaseData.phaseKey)}
                      style={{ accentColor: 'var(--success)', width: '16px', height: '16px', cursor: activePhaseData.isLocked ? 'not-allowed' : 'pointer' }}
                    />
                    <div>
                      <strong style={{ color: activePhaseData.status === 'verified' ? 'var(--success)' : '#C2410C', fontSize: '12.5px' }}>
                        Phase {activePhaseData.phaseNum} Milestone Verification Sign-Off
                      </strong>
                      <div style={{ fontSize: '11px', color: 'var(--slate-600)', marginTop: '1px' }}>
                        {activePhaseData.status === 'verified'
                          ? `✓ Verified by ${activePhaseData.verifiedBy || activePhaseData.assignedReviewer}. Next phase unlocked.`
                          : `Check to approve Phase ${activePhaseData.phaseNum} tranche disbursement.`}
                      </div>
                    </div>
                  </div>
                  {activePhaseData.status === 'verified' && (
                    <span className="badge badge-success" style={{ fontSize: '10.5px' }}>Verified</span>
                  )}
                </label>
              </div>
            </div>

            {/* Assigned Technical Evaluator & Verification Actions */}
            <div style={{ background: '#F8FAFC', border: '1px solid var(--slate-200)', borderRadius: '10px', padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: 800, color: 'var(--navy-900)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Icon name="userCheck" size={16} style={{ color: 'var(--cyan-700)' }} />
                  Assigned Technical Evaluator
                </h4>

                <div style={{ fontSize: '13px', color: 'var(--slate-700)', marginBottom: '14px', lineHeight: 1.5 }}>
                  <div><strong>{activePhaseData.assignedReviewer}</strong></div>
                  <div style={{ fontSize: '12px', color: 'var(--slate-500)' }}>{activePhaseData.reviewerRole} &middot; CED Anna University</div>
                  {activePhaseData.verifiedDate && (
                    <div style={{ marginTop: '8px', color: 'var(--success)', fontWeight: 700, fontSize: '12.5px' }}>
                      ✓ Verified on {fmtDate(activePhaseData.verifiedDate)}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', paddingTop: '14px', borderTop: '1px solid var(--slate-200)' }}>
                <button
                  className="btn btn-primary"
                  disabled={activePhaseData.isLocked}
                  onClick={() => handleOpenVerifyModal(selectedApp, activePhaseData.phaseKey)}
                  style={{
                    opacity: activePhaseData.isLocked ? 0.6 : 1,
                    cursor: activePhaseData.isLocked ? 'not-allowed' : 'pointer'
                  }}
                >
                  <Icon name={activePhaseData.isLocked ? "lock" : "checkSquare"} size={14} />
                  {activePhaseData.isLocked ? 'Phase Locked' : 'Formal Verification Sign-Off'}
                </button>

                <button
                  className="btn btn-secondary"
                  onClick={() => openDrawer(selectedApp.applicationId)}
                >
                  <Icon name="eye" size={14} /> Full Application Particulars
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Next Phase Switcher */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px', borderTop: '1px solid var(--slate-100)' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setSelectedStudentAppId(null)}
            >
              &larr; Back to All Students
            </button>

            {activeInsidePhaseTab === 'phase1' && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setActiveInsidePhaseTab('phase2')}
              >
                Go to Phase 2 &rarr;
              </button>
            )}
            {activeInsidePhaseTab === 'phase2' && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setActiveInsidePhaseTab('phase3')}
              >
                Go to Phase 3 &rarr;
              </button>
            )}
            {activeInsidePhaseTab === 'phase3' && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setActiveInsidePhaseTab('phase1')}
              >
                Back to Phase 1 &uarr;
              </button>
            )}
          </div>
        </div>

        {/* ── Modals (shared) ── */}
        {renderModal()}
        {renderTopicModal()}
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // 2. MODAL: ADD / EDIT MILESTONE TOPIC & DESCRIPTION
  // ─────────────────────────────────────────────────────────────
  function renderTopicModal() {
    if (!topicModalOpen) return null;

    return (
      <div
        className="modal-backdrop show"
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(4px)',
          zIndex: 200,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}
        onClick={() => { setTopicModalOpen(false); setEditingTopic(null); }}
      >
        <div
          className="modal-content"
          style={{
            background: '#fff',
            borderRadius: '14px',
            maxWidth: '520px',
            width: '100%',
            padding: '24px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
            position: 'relative'
          }}
          onClick={e => e.stopPropagation()}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--slate-100)', paddingBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'var(--cyan-50)',
                color: 'var(--cyan-700)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Icon name={editingTopic ? "edit" : "plus"} size={16} />
              </span>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: 'var(--navy-900)' }}>
                  {editingTopic ? 'Edit Milestone Topic & Description' : 'Add New Milestone Topic'}
                </h3>
                <div style={{ fontSize: '11.5px', color: 'var(--slate-500)', marginTop: '2px' }}>
                  CED IVP Voucher Aligned Milestone Topics
                </div>
              </div>
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => { setTopicModalOpen(false); setEditingTopic(null); }}
              style={{ fontSize: '20px', lineHeight: 1 }}
            >
              &times;
            </button>
          </div>

          <form onSubmit={handleSaveTopic}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--slate-700)', marginBottom: '4px' }}>
                  Month Number
                </label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  required
                  className="form-control"
                  value={topicForm.month}
                  onChange={e => setTopicForm(f => ({ ...f, month: Number(e.target.value) || 1 }))}
                  style={{ width: '100%', padding: '8px 10px', fontSize: '13px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--slate-700)', marginBottom: '4px' }}>
                  Phase Alignment
                </label>
                <select
                  className="form-control"
                  value={topicForm.phaseKey}
                  onChange={e => setTopicForm(f => ({ ...f, phaseKey: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', fontSize: '13px' }}
                >
                  <option value="phase1">Phase 1 (Months 1–4, 40%)</option>
                  <option value="phase2">Phase 2 (Months 5–8, 40%)</option>
                  <option value="phase3">Phase 3 (Months 9–11, 20%)</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--slate-700)', marginBottom: '4px' }}>
                Milestone Topic Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Requirement Finalization, Mechanical Prototype V1..."
                className="form-control"
                value={topicForm.topic}
                onChange={e => setTopicForm(f => ({ ...f, topic: e.target.value }))}
                style={{ width: '100%', padding: '8px 10px', fontSize: '13px' }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--slate-700)', marginBottom: '4px' }}>
                Milestone Description &amp; Deliverables
              </label>
              <textarea
                rows={4}
                required
                placeholder="State exact deliverables, tests, KPIs and documentation required..."
                className="form-control"
                value={topicForm.description}
                onChange={e => setTopicForm(f => ({ ...f, description: e.target.value }))}
                style={{ width: '100%', padding: '8px 10px', fontSize: '13px', lineHeight: 1.45, resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: editingTopic ? 'space-between' : 'flex-end', alignItems: 'center' }}>
              {editingTopic && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleDeleteTopic(editingTopic.id)}
                  style={{ color: '#DC2626', background: '#FEE2E2', border: '1px solid #FCA5A5' }}
                >
                  <Icon name="trash" size={13} /> Delete Topic
                </button>
              )}

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => { setTopicModalOpen(false); setEditingTopic(null); }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                >
                  <Icon name="check" size={13} /> {editingTopic ? 'Save Changes' : 'Add Topic'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // 3. MAIN STUDENT LIST VIEW (ONE ROW PER STUDENT)
  // ─────────────────────────────────────────────────────────────
  function renderModal() {
    if (!activeModalApp || !activeModalRecord) return null;
    return (
      <div
        className="modal-backdrop show"
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(4px)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}
        onClick={() => { setActiveModalApp(null); setActiveModalRecord(null); }}
      >
        <div
          className="modal-content"
          style={{
            background: '#fff',
            borderRadius: '14px',
            maxWidth: '560px',
            width: '100%',
            padding: '24px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
            position: 'relative'
          }}
          onClick={e => e.stopPropagation()}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <span className="badge badge-primary" style={{ fontSize: '11px', marginBottom: '6px' }}>
                {cleanAppId(activeModalApp.applicationId)} &bull; Phase {activeModalRecord.phaseNum} ({activeModalRecord.template.pct}%)
              </span>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: 'var(--navy-900)' }}>
                Milestone Deliverable Sign-Off
              </h3>
              <div style={{ fontSize: '13px', color: 'var(--slate-500)', marginTop: '2px' }}>
                {activeModalApp.applicantName} &bull; {activeModalApp.ideaName}
              </div>
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => { setActiveModalApp(null); setActiveModalRecord(null); }}
              style={{ fontSize: '18px', lineHeight: 1 }}
            >
              &times;
            </button>
          </div>

          <form onSubmit={handleSaveVerification}>
            <div style={{ background: '#F8FAFC', padding: '12px 14px', borderRadius: '8px', marginBottom: '16px', border: '1px solid var(--slate-200)', fontSize: '12px' }}>
              <div style={{ fontWeight: 700, color: 'var(--navy-900)', marginBottom: '4px' }}>
                Deliverables Scope:
              </div>
              <div style={{ color: 'var(--slate-600)', lineHeight: 1.4 }}>
                {activeModalRecord.deliverables}
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '6px' }}>
                Verification Status
              </label>
              <select
                className="form-control"
                value={verificationForm.status}
                onChange={e => setVerificationForm(f => ({ ...f, status: e.target.value }))}
                style={{ width: '100%', padding: '8px 12px', fontSize: '13px' }}
              >
                <option value="verified">Verified &amp; Approved (Sign-off Phase Tranche)</option>
                <option value="under_review">Under Review (Needs Additional Tests / Info)</option>
                <option value="correction_needed">Revision Required (Deliverable Incomplete)</option>
                <option value="pending_submission">Pending Founder Submission</option>
              </select>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '6px' }}>
                Evaluator Remarks / Justification
              </label>
              <textarea
                className="form-control"
                rows={3}
                placeholder="State evaluation findings, prototype test results, and tranche recommendation..."
                value={verificationForm.remarks}
                onChange={e => setVerificationForm(f => ({ ...f, remarks: e.target.value }))}
                style={{ width: '100%', padding: '8px 12px', fontSize: '13px', resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--slate-700)', marginBottom: '4px' }}>
                  Evaluator Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={verificationForm.verifiedBy}
                  onChange={e => setVerificationForm(f => ({ ...f, verifiedBy: e.target.value }))}
                  style={{ width: '100%', padding: '7px 10px', fontSize: '12px' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--slate-700)', marginBottom: '4px' }}>
                  Verification Date
                </label>
                <input
                  type="date"
                  className="form-control"
                  value={verificationForm.verificationDate}
                  onChange={e => setVerificationForm(f => ({ ...f, verificationDate: e.target.value }))}
                  style={{ width: '100%', padding: '7px 10px', fontSize: '12px' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => { setActiveModalApp(null); setActiveModalRecord(null); }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
              >
                <Icon name="check" size={13} /> Save Milestone Verification
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* ── Page Header ── */}
      <div className="page-head">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'var(--cyan-50)',
              color: 'var(--cyan-700)',
              border: '1px solid var(--cyan-200)'
            }}>
              <Icon name="target" size={18} />
            </span>
            <h1>Student Milestone Tracking &amp; Verification</h1>
          </div>
          <div className="desc">
            Select any student applicant to enter and inspect all 3 milestone phases, founder deliverables, proof links, and verification checklists
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => handleOpenAddTopic('phase1')}>
            <Icon name="plus" size={14} /> Add Milestone Topic
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('reviewers')}>
            <Icon name="userCheck" size={14} /> Reviewer Activity Log
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('grants')}>
            <Icon name="grants" size={14} /> Grant Disbursements
          </button>
        </div>
      </div>

      {/* ── KPI Summary Cards ── */}
      <div className="stats-grid" style={{ marginBottom: '20px' }}>
        <div className="stat-card">
          <div className="icon" style={{ background: 'var(--navy-50)', color: 'var(--navy-900)' }}>
            <Icon name="users" />
          </div>
          <div className="val">{totalStudents}</div>
          <div className="lbl">Total Student Applicants</div>
        </div>

        <div className="stat-card">
          <div className="icon" style={{ background: '#ECFDF5', color: 'var(--success)' }}>
            <Icon name="checkSquare" />
          </div>
          <div className="val" style={{ color: 'var(--success)' }}>{allVerifiedCount}</div>
          <div className="lbl">All 3 Phases Completed</div>
        </div>

        <div className="stat-card">
          <div className="icon" style={{ background: '#EFF6FF', color: 'var(--cyan-700)' }}>
            <Icon name="clock" />
          </div>
          <div className="val" style={{ color: 'var(--cyan-700)' }}>{inProgressCount}</div>
          <div className="lbl">Milestones In Progress</div>
        </div>

        <div className="stat-card">
          <div className="icon" style={{ background: '#FEF3E2', color: 'var(--warning)' }}>
            <Icon name="warn" />
          </div>
          <div className="val" style={{ color: 'var(--warning)' }}>{pendingCount}</div>
          <div className="lbl">Pending Submission</div>
        </div>
      </div>

      {/* ── Controls & Filter Bar ── */}
      <div className="table-card" style={{ marginBottom: '24px' }}>
        <div className="table-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
          {/* Search Box */}
          <div style={{ flex: '1 1 260px', maxWidth: '420px', position: 'relative' }}>
            <input
              type="text"
              className="search-box"
              placeholder="Search student name, grant ID, idea, college..."
              value={search}
              onChange={e => { setSearch(e.target.value); setCurrentPageNum(1); }}
              style={{ width: '100%', paddingLeft: '34px' }}
            />
            <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }}>
              <Icon name="search" size={15} />
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {/* Cohort Filter */}
            <select
              className="form-control"
              style={{ fontSize: '12px', padding: '6px 10px' }}
              value={cohortFilter}
              onChange={e => { setCohortFilter(e.target.value); setCurrentPageNum(1); }}
            >
              <option value="all">All Cohorts ({applications.length})</option>
              <option value="sanctioned">Sanctioned / Grant Approved</option>
              <option value="evaluation">In Evaluation Stages</option>
              <option value="registration">Registration / Bootcamp</option>
            </select>

            {/* Milestone Status Filter */}
            <select
              className="form-control"
              style={{ fontSize: '12px', padding: '6px 10px' }}
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setCurrentPageNum(1); }}
            >
              <option value="all">All Milestone Progress</option>
              <option value="all_verified">All 3 Phases Verified (100%)</option>
              <option value="phase1_done">Phase 1 Done (Active Phase 2/3)</option>
              <option value="in_progress">In Progress / Under Review</option>
              <option value="pending">Pending Submission</option>
            </select>

            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSearch('');
                setCohortFilter('all');
                setStatusFilter('all');
                setCurrentPageNum(1);
              }}
              title="Reset Filters"
            >
              Reset
            </button>
          </div>
        </div>

        {/* ── Student List Table ── */}
        <div className="tbl-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '42px', textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={paginatedStudents.length > 0 && selectedIds.size === paginatedStudents.length}
                    onChange={handleToggleSelectAll}
                    style={{ width: '15px', height: '15px', cursor: 'pointer', accentColor: 'var(--cyan-600)' }}
                    title="Select All on page"
                  />
                </th>
                <th style={{ width: '130px' }}>Grant ID</th>
                <th style={{ minWidth: '220px' }}>Student &amp; Startup Venture</th>
                <th style={{ width: '160px' }}>College</th>
                <th style={{ width: '120px' }}>Approved Grant</th>
                <th style={{ minWidth: '320px' }}>Milestone Progress (3 Phases)</th>
                <th style={{ width: '150px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: 'var(--slate-500)' }}>
                    No student applicant records matching selected criteria.
                  </td>
                </tr>
              ) : (
                paginatedStudents.map(app => {
                  const isChecked = selectedIds.has(app.applicationId);
                  const isExpanded = expandedAppIds.has(app.applicationId);
                  const approvedAmount = app.grant?.approvedAmount || 300000;

                  const p1 = getPhaseData(app, 'phase1');
                  const p2 = getPhaseData(app, 'phase2');
                  const p3 = getPhaseData(app, 'phase3');

                  const verifiedCount = [p1, p2, p3].filter(p => isPhaseVerified(app, p.phaseKey)).length;

                  return (
                    <React.Fragment key={app.applicationId}>
                      <tr
                        style={{
                          background: isChecked ? 'rgba(13, 148, 136, 0.05)' : undefined,
                          cursor: 'pointer'
                        }}
                        onClick={() => setSelectedStudentAppId(app.applicationId)}
                      >
                        {/* Checkbox */}
                        <td style={{ textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleRow(app.applicationId)}
                            style={{ width: '15px', height: '15px', cursor: 'pointer', accentColor: 'var(--cyan-600)' }}
                          />
                        </td>

                        {/* Grant ID */}
                        <td onClick={e => e.stopPropagation()}>
                          <span
                            className="app-id"
                            style={{ cursor: 'pointer', color: 'var(--cyan-700)', fontWeight: 800 }}
                            onClick={() => setSelectedStudentAppId(app.applicationId)}
                            title="Click to enter student milestones"
                          >
                            {cleanAppId(app.applicationId)}
                          </span>
                          <div style={{ fontSize: '11px', color: 'var(--slate-400)', marginTop: '2px' }}>
                            {stageLabel(app.stage)}
                          </div>
                        </td>

                        {/* Student & Startup */}
                        <td>
                          <div style={{ fontWeight: 800, fontSize: '14px', color: 'var(--navy-900)' }}>
                            {app.applicantName}
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--cyan-800)', fontWeight: 600, marginTop: '2px' }}>
                            {app.ideaName || 'Innovative Venture'}
                          </div>
                        </td>

                        {/* College */}
                        <td>
                          <div style={{ fontSize: '11.5px', color: 'var(--slate-600)', maxWidth: '170px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {app.college || 'Anna University Affiliated'}
                          </div>
                        </td>

                        {/* Approved Grant */}
                        <td>
                          <div style={{ fontWeight: 800, fontSize: '13.5px', color: 'var(--navy-900)' }}>
                            {fmtMoney(approvedAmount)}
                          </div>
                          <div style={{ fontSize: '10.5px', color: 'var(--slate-400)', marginTop: '2px' }}>
                            {verifiedCount} of 3 Verified
                          </div>
                        </td>

                        {/* 3 Phase Overview Badges */}
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            {renderPhaseBadge(app, 'phase1')}
                            {renderPhaseBadge(app, 'phase2')}
                            {renderPhaseBadge(app, 'phase3')}
                          </div>
                          <div style={{
                            width: '100%',
                            maxWidth: '220px',
                            height: '5px',
                            background: '#E2E8F0',
                            borderRadius: '999px',
                            marginTop: '6px',
                            overflow: 'hidden'
                          }}>
                            <div style={{
                              width: `${(verifiedCount / 3) * 100}%`,
                              height: '100%',
                              background: verifiedCount === 3 ? 'var(--success)' : 'var(--cyan-600)'
                            }} />
                          </div>
                        </td>

                        {/* Actions */}
                        <td style={{ textAlign: 'right' }} onClick={e => e.stopPropagation()}>
                          <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => setSelectedStudentAppId(app.applicationId)}
                              title="Enter and inspect all 3 milestone phases"
                              style={{
                                padding: '4px 10px',
                                fontSize: '11.5px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                fontWeight: 700
                              }}
                            >
                              <span>Enter</span>
                              <Icon name="arrowRight" size={12} />
                            </button>

                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleToggleExpand(app.applicationId)}
                              title="Toggle quick inline phase view"
                              style={{ padding: '4px 6px', fontSize: '11px' }}
                            >
                              {isExpanded ? '▲' : '▼'}
                            </button>

                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => openDrawer(app.applicationId)}
                              title="Open Application Particulars"
                              style={{ padding: '4px 7px' }}
                            >
                              <Icon name="eye" size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* ── Inline Accordion Expansion (if toggled) ── */}
                      {isExpanded && (
                        <tr style={{ background: '#F8FAFC' }}>
                          <td colSpan={7} style={{ padding: '16px 20px', borderTop: 'none', borderBottom: '2px solid var(--slate-200)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                              <strong style={{ fontSize: '13px', color: 'var(--navy-900)' }}>
                                Milestone Overview for {app.applicantName} (#{cleanAppId(app.applicationId)})
                              </strong>
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => setSelectedStudentAppId(app.applicationId)}
                                style={{ fontSize: '11.5px', padding: '3px 9px' }}
                              >
                                Open Full 3-Phase Studio &rarr;
                              </button>
                            </div>

                            <div style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                              gap: '12px'
                            }}>
                              {[p1, p2, p3].map(p => (
                                <div
                                  key={p.phaseKey}
                                  style={{
                                    background: '#fff',
                                    border: p.isLocked ? '1px dashed #FCD34D' : '1px solid var(--slate-200)',
                                    borderRadius: '8px',
                                    padding: '12px'
                                  }}
                                >
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                    <strong style={{ fontSize: '12.5px', color: 'var(--navy-900)' }}>
                                      Phase {p.phaseNum}: {p.shortTitle}
                                    </strong>
                                    {p.isLocked ? (
                                      <span className="badge badge-warning" style={{ fontSize: '10px', padding: '2px 6px' }}>
                                        <Icon name="lock" size={9} /> Locked
                                      </span>
                                    ) : (
                                      <span className={`badge ${MILESTONE_STATUS_META[p.status]?.cls}`} style={{ fontSize: '10px', padding: '2px 6px' }}>
                                        {MILESTONE_STATUS_META[p.status]?.label}
                                      </span>
                                    )}
                                  </div>

                                  <div style={{ fontSize: '11.5px', color: 'var(--slate-600)', marginBottom: '8px', lineHeight: 1.4 }}>
                                    {p.deliverables}
                                  </div>

                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px' }}>
                                    <span style={{ fontWeight: 700, color: 'var(--cyan-800)' }}>
                                      Tranche: {fmtMoney(p.trancheAmount)}
                                    </span>
                                    <div style={{ display: 'flex', gap: '4px' }}>
                                      <button
                                        className="btn btn-secondary btn-sm"
                                        onClick={() => {
                                          setSelectedStudentAppId(app.applicationId);
                                          setActiveInsidePhaseTab(p.phaseKey);
                                        }}
                                        style={{ padding: '2px 7px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                                        title="Inspect phase details and verification checklist"
                                      >
                                        <Icon name="eye" size={10} /> Inspect
                                      </button>
                                      <button
                                        className="btn btn-secondary btn-sm"
                                        disabled={p.isLocked}
                                        onClick={() => handleOpenVerifyModal(app, p.phaseKey)}
                                        style={{ padding: '2px 8px', fontSize: '11px' }}
                                      >
                                        {p.isLocked ? 'Locked' : 'Verify'}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination Bar ── */}
        <div style={{
          padding: '14px 18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          borderTop: '1px solid var(--slate-100)',
          background: '#fff'
        }}>
          <div style={{ fontSize: '12.5px', color: 'var(--slate-500)' }}>
            Showing <strong>{filteredStudents.length === 0 ? 0 : startIndex + 1}&ndash;{Math.min(startIndex + pageSize, filteredStudents.length)}</strong> of <strong>{filteredStudents.length}</strong> student applicants
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--slate-600)' }}>
              <span>Show:</span>
              <select
                className="form-control"
                style={{ width: '70px', padding: '4px 6px', fontSize: '12px' }}
                value={pageSize}
                onChange={e => { setPageSize(Number(e.target.value)); setCurrentPageNum(1); }}
              >
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={999}>All</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                className="btn btn-secondary btn-sm"
                disabled={effectivePage <= 1}
                onClick={() => setCurrentPageNum(p => Math.max(1, p - 1))}
              >
                &larr; Prev
              </button>
              <span style={{ display: 'inline-flex', alignItems: 'center', padding: '0 8px', fontSize: '12px', fontWeight: 700, color: 'var(--slate-700)' }}>
                Page {effectivePage} of {totalPages}
              </span>
              <button
                className="btn btn-secondary btn-sm"
                disabled={effectivePage >= totalPages}
                onClick={() => setCurrentPageNum(p => Math.min(totalPages, p + 1))}
              >
                Next &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Modals (shared) ── */}
      {renderModal()}
      {renderTopicModal()}
    </div>
  );
};

export default MilestonesView;
