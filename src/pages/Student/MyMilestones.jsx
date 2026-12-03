import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Icon from '../../components/common/Icon';
import { fmtMoney, fmtDate, todayISO } from '../../services/utils';
import { MILESTONE_TEMPLATES, MILESTONE_STATUS_META, isPhaseVerified } from '../Admin/MilestonesView';
import { DEFAULT_CED_MILESTONE_TOPICS } from '../../services/dbStore';

const MyMilestones = () => {
  const { db, updateDb, currentUser, showToast, navigate } = useAuth();
  const applications = db.applications || [];

  const app = applications.find(a => 
    (currentUser?.linkedApplicationId && a.applicationId === currentUser.linkedApplicationId) ||
    (a.phone && currentUser?.username && a.phone.replace(/\D/g, '').slice(-10) === currentUser.username.replace(/\D/g, '').slice(-10)) ||
    (currentUser?.name && a.applicantName === currentUser.name)
  );

  const [activePhase, setActivePhase] = useState('phase1');
  const [formData, setFormData] = useState({
    deliverableTitle: '',
    progressDescription: '',
    proofLink: '',
    procurementDetails: '',
    testMetrics: '',
    challenges: ''
  });

  // Master Milestone Topics (from CED IVP Voucher 11-Month Blueprint)
  const rawTopics = (db?.milestoneTopics && db.milestoneTopics.length > 0)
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

  // Sync form data whenever app or activePhase changes
  useEffect(() => {
    if (!app) return;
    const currentMilestones = app.milestones || {};
    const phaseM = currentMilestones[activePhase] || {};
    const template = MILESTONE_TEMPLATES.find(t => t.phaseKey === activePhase);

    setFormData({
      deliverableTitle: phaseM.deliverableTitle || phaseM.customDeliverables || template?.shortTitle || '',
      progressDescription: phaseM.progressDescription || '',
      proofLink: phaseM.proofLink || '',
      procurementDetails: phaseM.procurementDetails || '',
      testMetrics: phaseM.testMetrics || '',
      challenges: phaseM.challenges || ''
    });
  }, [app, activePhase]);

  if (!app) {
    return (
      <div className="card" style={{ padding: '36px', textAlign: 'center' }}>
        <Icon name="target" size={36} style={{ color: 'var(--slate-400)', marginBottom: '12px' }} />
        <h3>No active application found</h3>
        <p style={{ fontSize: '13px', color: 'var(--slate-500)', marginTop: '4px' }}>
          Please complete your startup registration to access milestone submissions.
        </p>
      </div>
    );
  }

  const grant = app.grant || {};
  const approvedAmount = grant.approvedAmount || 300000;
  const currentMilestones = app.milestones || {};
  const activeTemplate = MILESTONE_TEMPLATES.find(t => t.phaseKey === activePhase) || MILESTONE_TEMPLATES[0];
  const activeM = currentMilestones[activePhase] || {};
  const phaseGrantData = grant[activePhase] || {};
  const isReleased = phaseGrantData.status === 'released';

  // Verification checks for sequential phases
  const p1Verified = isPhaseVerified(app, 'phase1');
  const p2Verified = p1Verified && isPhaseVerified(app, 'phase2');

  const isPhase2Locked = !p1Verified;
  const isPhase3Locked = !p2Verified;
  const isCurrentPhaseLocked = (activePhase === 'phase2' && isPhase2Locked) || (activePhase === 'phase3' && isPhase3Locked);
  const currentLockReason = activePhase === 'phase2'
    ? 'Milestone Phase 1 must be fully verified and approved by admin before submitting Phase 2.'
    : (!p1Verified
        ? 'Milestone Phase 1 and Phase 2 must be fully verified and approved before submitting Phase 3.'
        : 'Milestone Phase 2 must be fully verified and approved by admin before submitting Phase 3.');

  let currentStatus = activeM.status;
  if (!currentStatus) {
    if (isReleased) currentStatus = 'verified';
    else if (activeM.submittedAt) currentStatus = 'under_review';
    else currentStatus = 'pending_submission';
  }

  const statusMeta = MILESTONE_STATUS_META[currentStatus] || MILESTONE_STATUS_META.pending_submission;
  const trancheAmount = phaseGrantData.amount || Math.round(approvedAmount * (activeTemplate.pct / 100));

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = (submitForReview = false) => {
    if (submitForReview && isCurrentPhaseLocked) {
      showToast(currentLockReason, 'warning');
      return;
    }

    const targetStatus = submitForReview ? 'under_review' : (activeM.status || 'pending_submission');
    const newStatus = isReleased ? 'verified' : targetStatus;
    const reviewerName = activeM.assignedReviewer || activeTemplate.defaultReviewer;

    const updatedPhaseData = {
      ...activeM,
      deliverableTitle: formData.deliverableTitle,
      customDeliverables: formData.deliverableTitle,
      progressDescription: formData.progressDescription,
      proofLink: formData.proofLink,
      procurementDetails: formData.procurementDetails,
      testMetrics: formData.testMetrics,
      challenges: formData.challenges,
      status: newStatus,
      assignedReviewer: reviewerName,
      lastSavedAt: todayISO(),
      submittedAt: submitForReview ? todayISO() : (activeM.submittedAt || '')
    };

    const updatedMilestones = {
      ...currentMilestones,
      [activePhase]: updatedPhaseData
    };

    const actionText = submitForReview
      ? `Submitted ${activeTemplate.shortTitle} for Reviewer Verification`
      : `Saved Draft for ${activeTemplate.shortTitle}`;

    const historyItem = {
      date: todayISO(),
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      user: app.applicantName || 'Student Founder',
      action: actionText,
      from: activeM.status || 'draft',
      to: newStatus,
      remarks: formData.deliverableTitle ? `Title: ${formData.deliverableTitle}` : 'Details updated'
    };

    const updatedApp = {
      ...app,
      milestones: updatedMilestones,
      history: [...(app.history || []), historyItem]
    };

    const updatedApps = applications.map(a => a.applicationId === app.applicationId ? updatedApp : a);

    updateDb({ ...db, applications: updatedApps }, { syncApp: updatedApp, immediate: true });

    if (submitForReview) {
      showToast(`Milestone submitted for verification by ${reviewerName}!`, 'success');
    } else {
      showToast('Milestone details saved successfully.', 'success');
    }
  };

  // Active phase topics
  const activePhaseTopics = milestoneTopics.filter(t => t.phaseKey === activePhase);
  const isTopicChecked = (topicId) => {
    if (activeM.status === 'verified' || activeM.checkedTopicIds === '__ALL__') return true;
    if (Array.isArray(activeM.checkedTopicIds)) return activeM.checkedTopicIds.includes(topicId);
    return false;
  };
  const activeCheckedCount = (activeM.status === 'verified' || activeM.checkedTopicIds === '__ALL__')
    ? activePhaseTopics.length
    : (Array.isArray(activeM.checkedTopicIds) ? activePhaseTopics.filter(t => activeM.checkedTopicIds.includes(t.id)).length : 0);

  // Toggle checkbox for a milestone topic
  const handleToggleTopic = (topicId) => {
    if (isCurrentPhaseLocked) {
      showToast(currentLockReason, 'warning');
      return;
    }
    let checkedList = [];
    if (activeM.checkedTopicIds === '__ALL__') {
      checkedList = activePhaseTopics.map(t => t.id);
    } else if (Array.isArray(activeM.checkedTopicIds)) {
      checkedList = [...activeM.checkedTopicIds];
    } else if (activeM.status === 'verified') {
      checkedList = activePhaseTopics.map(t => t.id);
    }

    if (checkedList.includes(topicId)) {
      checkedList = checkedList.filter(id => id !== topicId);
    } else {
      checkedList.push(topicId);
    }

    const updatedPhase = {
      ...activeM,
      checkedTopicIds: checkedList
    };

    const updatedMilestones = {
      ...currentMilestones,
      [activePhase]: updatedPhase
    };

    const updatedApp = {
      ...app,
      milestones: updatedMilestones
    };

    const updatedApps = applications.map(a => a.applicationId === app.applicationId ? updatedApp : a);
    updateDb({ ...db, applications: updatedApps }, { syncApp: updatedApp, immediate: true });
    showToast('Milestone topic updated', 'success');
  };

  const handleOpenAddTopic = (phaseKey) => {
    const existing = milestoneTopics.filter(t => t.phaseKey === phaseKey);
    const highestMonth = existing.reduce((max, t) => Math.max(max, Number(t.month) || 0), 0);
    const defaultMonth = highestMonth > 0 ? highestMonth + 1 : (phaseKey === 'phase1' ? 1 : (phaseKey === 'phase2' ? 5 : 9));

    setEditingTopic(null);
    setTopicForm({
      id: '',
      month: defaultMonth,
      phaseKey: phaseKey || 'phase1',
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
            <h1>Project Milestones &amp; Deliverables</h1>
          </div>
          <div className="desc">
            Submit milestone progress reports, prototype proof links, test metrics, and expenditure details for reviewer sign-off
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('myGrant')}>
            <Icon name="grants" size={14} /> View Grant Money
          </button>
        </div>
      </div>

      {/* ── 3-Phase Milestone Navigation Tabs ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '14px',
        marginBottom: '22px'
      }}>
        {MILESTONE_TEMPLATES.map(tmpl => {
          const isSelected = activePhase === tmpl.phaseKey;
          const phaseM = currentMilestones[tmpl.phaseKey] || {};
          const pGrant = grant[tmpl.phaseKey] || {};
          const isRel = pGrant.status === 'released';
          const isTabLocked = (tmpl.phaseKey === 'phase2' && isPhase2Locked) || (tmpl.phaseKey === 'phase3' && isPhase3Locked);

          let s = phaseM.status;
          if (!s) {
            if (isRel) s = 'verified';
            else if (phaseM.submittedAt) s = 'under_review';
            else s = 'pending_submission';
          }
          const meta = MILESTONE_STATUS_META[s] || MILESTONE_STATUS_META.pending_submission;
          const pTopics = milestoneTopics.filter(t => t.phaseKey === tmpl.phaseKey);
          const pCheckedCount = (phaseM.status === 'verified' || phaseM.checkedTopicIds === '__ALL__')
            ? pTopics.length
            : (Array.isArray(phaseM.checkedTopicIds) ? pTopics.filter(t => phaseM.checkedTopicIds.includes(t.id)).length : 0);

          return (
            <div
              key={tmpl.phaseKey}
              onClick={() => setActivePhase(tmpl.phaseKey)}
              className="card"
              style={{
                padding: '16px 18px',
                cursor: 'pointer',
                borderRadius: '12px',
                border: isSelected ? '2px solid var(--cyan-600)' : '1px solid var(--slate-200)',
                background: isSelected ? 'linear-gradient(135deg, #F0FDF4 0%, #FFFFFF 100%)' : '#fff',
                boxShadow: isSelected ? '0 4px 14px rgba(13, 148, 136, 0.15)' : 'var(--shadow-sm)',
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
                  background: isSelected ? 'var(--navy-900)' : 'var(--slate-100)',
                  color: isSelected ? '#fff' : 'var(--slate-700)',
                  fontWeight: 800,
                  fontSize: '11.5px'
                }}>
                  {tmpl.phaseNum}
                </span>
                {isTabLocked ? (
                  <span className="badge badge-warning" style={{ background: '#FEF3C7', color: '#92400E', border: '1px solid #FCD34D', fontSize: '10.5px', padding: '2px 7px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Icon name="lock" size={10} /> Locked
                  </span>
                ) : (
                  <span className={`badge ${meta.cls}`} style={{ fontSize: '10.5px', padding: '2px 8px' }}>
                    {meta.label}
                  </span>
                )}
              </div>
              <div style={{ fontWeight: 800, fontSize: '14px', color: 'var(--navy-900)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>Milestone Phase {tmpl.phaseNum} ({tmpl.pct}%)</span>
                {isTabLocked && <Icon name="lock" size={13} style={{ color: '#D97706' }} />}
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--slate-500)', marginTop: '2px' }}>
                {tmpl.shortTitle}
              </div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--cyan-700)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Icon name="checkSquare" size={12} />
                <span>{pTopics.length} Topics &middot; {pCheckedCount}/{pTopics.length} Done</span>
              </div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: isRel ? 'var(--success)' : 'var(--cyan-800)', marginTop: '6px' }}>
                {fmtMoney(pGrant.amount || Math.round(approvedAmount * (tmpl.pct / 100)))}
                {isRel && <span style={{ fontSize: '11px', color: 'var(--success)', marginLeft: '6px' }}>✓ Released</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Active Milestone Container ── */}
      <div className="card" style={{ padding: '24px', background: '#fff', borderRadius: '14px', marginBottom: '24px' }}>
        
        {/* Phase Locked Notice */}
        {isCurrentPhaseLocked && (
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
                {currentLockReason}
              </div>
            </div>
          </div>
        )}
        
        {/* ── 1. Top Milestone Scope Banner ── */}
        <div style={{
          background: 'linear-gradient(135deg, var(--navy-900) 0%, #0F2B48 100%)',
          color: '#fff',
          borderRadius: '12px',
          padding: '22px 24px',
          marginBottom: '20px'
        }}>
          {/* Top Row: Phase Tag, Status Badge, Tranche Amount */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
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
                Milestone Phase {activeTemplate.phaseNum} &middot; {activeTemplate.pct}% Tranche
              </span>
              <span className={`badge ${statusMeta.cls}`} style={{ fontSize: '11px', padding: '3px 10px' }}>
                <Icon name={statusMeta.icon} size={11} /> {statusMeta.label}
              </span>
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.1)',
              padding: '6px 14px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.15)',
              display: 'flex',
              alignItems: 'baseline',
              gap: '6px'
            }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase' }}>Tranche:</span>
              <span style={{ fontSize: '17px', fontWeight: 800, color: '#A7F3D0' }}>{fmtMoney(trancheAmount)}</span>
            </div>
          </div>

          {/* Milestone Title */}
          <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#fff', margin: '0 0 16px 0', lineHeight: 1.3 }}>
            {activeTemplate.title}
          </h2>

          {/* Aligned 2-Column Info Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '12px',
            background: 'rgba(0,0,0,0.2)',
            padding: '14px 16px',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.08)'
          }}>
            <div>
              <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--cyan-300)', fontWeight: 700, letterSpacing: '.04em' }}>
                Official Expected Deliverables
              </div>
              <div style={{ fontSize: '12.5px', color: '#E2E8F0', marginTop: '4px', lineHeight: 1.45 }}>
                {activeTemplate.deliverables}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--cyan-300)', fontWeight: 700, letterSpacing: '.04em' }}>
                Assigned Technical Evaluator
              </div>
              <div style={{ fontSize: '13px', color: '#fff', fontWeight: 700, marginTop: '4px' }}>
                {activeM.assignedReviewer || activeTemplate.defaultReviewer}
              </div>
              <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.65)', marginTop: '2px' }}>
                {activeTemplate.reviewerRole} &middot; CED Anna University
              </div>
            </div>
          </div>
        </div>

        {/* ── 2. Reviewer Feedback Callout (If Available) ── */}
        {(activeM.remarks || isReleased) && (
          <div style={{
            background: isReleased ? '#ECFDF5' : '#EFF6FF',
            border: `1.5px solid ${isReleased ? '#A7F3D0' : '#BFDBFE'}`,
            borderRadius: '10px',
            padding: '14px 18px',
            marginBottom: '22px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px'
          }}>
            <Icon name={isReleased ? 'checkSquare' : 'info'} size={18} style={{ color: isReleased ? 'var(--success)' : 'var(--cyan-700)', marginTop: '2px', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <strong style={{ fontSize: '13px', color: isReleased ? '#065F46' : 'var(--navy-900)' }}>
                  Evaluator Verification Notes &amp; Feedback:
                </strong>
                {activeM.verifiedDate && (
                  <span style={{ fontSize: '11.5px', color: 'var(--slate-500)' }}>
                    Verified on {fmtDate(activeM.verifiedDate)} by {activeM.verifiedBy || activeTemplate.defaultReviewer}
                  </span>
                )}
              </div>
              <p style={{ fontSize: '12.5px', color: 'var(--slate-700)', marginTop: '5px', lineHeight: 1.45, margin: '5px 0 0' }}>
                {activeM.remarks || 'Deliverable accepted and approved for phase tranche disbursement.'}
              </p>
            </div>
          </div>
        )}

        {/* ── 2b. Phase Milestone Topics Checklist (11-Month IVP Voucher Aligned) ── */}
        <div style={{
          background: '#F8FAFC',
          border: '1px solid var(--slate-200)',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <Icon name="checkSquare" size={18} style={{ color: 'var(--cyan-700)' }} />
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--navy-900)' }}>
                  Phase {activeTemplate.phaseNum} Milestone Topics Checklist
                </h3>
                <span className="badge badge-info" style={{ fontSize: '11px', padding: '2px 8px' }}>
                  {activePhaseTopics.length} Topics
                </span>
                <span className="badge badge-success" style={{ fontSize: '11px', padding: '2px 8px' }}>
                  {activeCheckedCount}/{activePhaseTopics.length} Completed
                </span>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--slate-500)', marginTop: '4px' }}>
                Official 11-Month IVP Voucher aligned milestone topics. Mark topics as completed as your project progresses.
              </div>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleOpenAddTopic(activePhase)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}
            >
              <Icon name="plus" size={13} /> Add Topic
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {activePhaseTopics.length === 0 ? (
              <div style={{ padding: '16px', background: '#fff', borderRadius: '8px', border: '1px dashed var(--slate-300)', textAlign: 'center', color: 'var(--slate-500)', fontSize: '12px' }}>
                No milestone topics configured for Phase {activeTemplate.phaseNum}. Click "Add Topic" to add one.
              </div>
            ) : (
              activePhaseTopics.map(topic => {
                const isChecked = isTopicChecked(topic.id);
                return (
                  <div
                    key={topic.id || topic.month}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '12px 14px',
                      background: isChecked ? '#F0FDF4' : '#fff',
                      border: isChecked ? '1px solid #A7F3D0' : '1px solid var(--slate-200)',
                      borderRadius: '8px',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <label style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      margin: 0,
                      cursor: isCurrentPhaseLocked ? 'not-allowed' : 'pointer',
                      flex: 1
                    }}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={isCurrentPhaseLocked}
                        onChange={() => handleToggleTopic(topic.id)}
                        style={{
                          accentColor: 'var(--cyan-700)',
                          width: '18px',
                          height: '18px',
                          marginTop: '2px',
                          cursor: isCurrentPhaseLocked ? 'not-allowed' : 'pointer'
                        }}
                      />
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '13.5px', color: isChecked ? 'var(--navy-900)' : 'var(--slate-800)' }}>
                            {topic.topic}
                          </strong>
                          {isChecked ? (
                            <span className="badge badge-success" style={{ fontSize: '9.5px', padding: '1px 6px' }}>✓ Completed</span>
                          ) : (
                            <span className="badge badge-secondary" style={{ fontSize: '9.5px', padding: '1px 6px' }}>Pending</span>
                          )}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--slate-600)', marginTop: '4px', lineHeight: 1.45 }}>
                          {topic.description}
                        </div>
                      </div>
                    </label>

                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleOpenEditTopic(topic)}
                      style={{ padding: '3px 8px', fontSize: '11.5px', display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--cyan-700)', flexShrink: 0 }}
                      title="Edit topic title and description"
                    >
                      <Icon name="edit" size={12} /> Edit
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ── 3. Milestone Text Details Form ── */}
        <div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: '12px',
            borderBottom: '1.5px solid var(--slate-200)',
            marginBottom: '18px'
          }}>
            <div>
              <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                Enter Milestone Details &amp; Documentation
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--slate-500)', margin: '3px 0 0' }}>
                Fill out the narrative details, prototype links, test metrics, and procurement expenses below.
              </p>
            </div>
            <div style={{ fontSize: '11.5px', color: 'var(--slate-400)', fontWeight: 600 }}>
              {activeM.lastSavedAt ? `Last Saved: ${fmtDate(activeM.lastSavedAt)}` : 'Draft Mode'}
            </div>
          </div>

          <form onSubmit={e => { e.preventDefault(); handleSave(false); }}>
            <div className="form-grid" style={{ rowGap: '18px', columnGap: '16px' }}>
              
              {/* Field 1: Deliverable Title (Full Width) */}
              <div className="form-field span-2">
                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--slate-800)' }}>
                  1. Milestone Deliverable Title / Module Scope
                </label>
                <div style={{ fontSize: '11.5px', color: 'var(--slate-500)', marginBottom: '3px' }}>
                  Specify the key prototype module, feature, or milestone outcome completed for this phase.
                </div>
                <input
                  type="text"
                  placeholder="e.g. IoT Sensor Node Prototype, Mesh Firmware & Calibration v1.0"
                  value={formData.deliverableTitle}
                  onChange={e => handleInputChange('deliverableTitle', e.target.value)}
                  style={{ fontSize: '13.5px', padding: '10px 12px' }}
                />
              </div>

              {/* Field 2: Detailed Progress Description (Full Width) */}
              <div className="form-field span-2">
                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--slate-800)' }}>
                  2. Detailed Progress &amp; Technical Description (Text Details)
                </label>
                <div style={{ fontSize: '11.5px', color: 'var(--slate-500)', marginBottom: '3px' }}>
                  Provide complete narrative details on hardware design, software modules, libraries used, and current development state.
                </div>
                <textarea
                  rows={4}
                  placeholder="Describe what was designed, built, and tested. Mention hardware architectures, circuit schematics, algorithms, firmware protocols, and milestone achievements..."
                  value={formData.progressDescription}
                  onChange={e => handleInputChange('progressDescription', e.target.value)}
                  style={{ fontSize: '13px', lineHeight: 1.5, padding: '10px 12px' }}
                />
              </div>

              {/* Field 3: Proof Links (Full Width) */}
              <div className="form-field span-2">
                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--slate-800)' }}>
                  3. Deliverables &amp; Prototype Proof Link (GitHub / Drive / Video / Figma)
                </label>
                <div style={{ fontSize: '11.5px', color: 'var(--slate-500)', marginBottom: '3px' }}>
                  Shareable cloud URL with view access enabled for CED Anna University evaluators.
                </div>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type="url"
                    placeholder="https://drive.google.com/... or https://github.com/... or https://youtu.be/..."
                    value={formData.proofLink}
                    onChange={e => handleInputChange('proofLink', e.target.value)}
                    style={{ fontSize: '13px', padding: '10px 12px', paddingRight: formData.proofLink ? '42px' : '12px', width: '100%' }}
                  />
                  {formData.proofLink && (
                    <a
                      href={formData.proofLink}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        position: 'absolute',
                        right: '12px',
                        color: 'var(--cyan-700)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      title="Open link in new tab"
                    >
                      <Icon name="externalLink" size={16} />
                    </a>
                  )}
                </div>
              </div>

              {/* Field 4: Procurement & Expenditure (Left Column) */}
              <div className="form-field">
                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--slate-800)' }}>
                  4. Component Procurement &amp; Expenses
                </label>
                <div style={{ fontSize: '11.5px', color: 'var(--slate-500)', marginBottom: '3px' }}>
                  List components, equipment, server costs &amp; vendor bills.
                </div>
                <textarea
                  rows={3}
                  placeholder="e.g. ESP32 Dev Boards ₹2,400, LiDAR Sensor ₹6,500, PCB Fabrication ₹3,200, Cloud GPU Server ₹1,800..."
                  value={formData.procurementDetails}
                  onChange={e => handleInputChange('procurementDetails', e.target.value)}
                  style={{ fontSize: '13px', lineHeight: 1.5, padding: '10px 12px' }}
                />
              </div>

              {/* Field 5: Validation Metrics & Test Results (Right Column) */}
              <div className="form-field">
                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--slate-800)' }}>
                  5. Validation Metrics &amp; Test Results
                </label>
                <div style={{ fontSize: '11.5px', color: 'var(--slate-500)', marginBottom: '3px' }}>
                  Benchmark numbers, user feedback &amp; pilot test results.
                </div>
                <textarea
                  rows={3}
                  placeholder="e.g. 25 beta users tested, 94% detection accuracy, battery lifespan 4.8 hours, response latency 120ms..."
                  value={formData.testMetrics}
                  onChange={e => handleInputChange('testMetrics', e.target.value)}
                  style={{ fontSize: '13px', lineHeight: 1.5, padding: '10px 12px' }}
                />
              </div>

              {/* Field 6: Challenges & Next Steps (Full Width) */}
              <div className="form-field span-2">
                <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--slate-800)' }}>
                  6. Challenges Encountered &amp; Next Milestone Plan
                </label>
                <div style={{ fontSize: '11.5px', color: 'var(--slate-500)', marginBottom: '3px' }}>
                  Highlight technical obstacles overcome and roadmap for the next tranche.
                </div>
                <textarea
                  rows={3}
                  placeholder="e.g. Addressed power dissipation issue by optimizing sleep cycles; next step is 3D printing waterproof enclosure and preparing for pilot deployment..."
                  value={formData.challenges}
                  onChange={e => handleInputChange('challenges', e.target.value)}
                  style={{ fontSize: '13px', lineHeight: 1.5, padding: '10px 12px' }}
                />
              </div>

            </div>

            {/* Bottom Actions Bar */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              paddingTop: '20px',
              borderTop: '1.5px solid var(--slate-100)',
              marginTop: '22px'
            }}>
              <div style={{ fontSize: '12px', color: 'var(--slate-500)' }}>
                {activeM.submittedAt ? (
                  <span>Submitted on <strong>{fmtDate(activeM.submittedAt)}</strong></span>
                ) : (
                  <span>Save progress as draft anytime before submitting.</span>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleSave(false)}
                >
                  <Icon name="save" size={14} /> Save Draft
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleSave(true)}
                  disabled={isCurrentPhaseLocked}
                  title={isCurrentPhaseLocked ? currentLockReason : 'Submit for Reviewer Verification'}
                  style={{
                    opacity: isCurrentPhaseLocked ? 0.6 : 1,
                    cursor: isCurrentPhaseLocked ? 'not-allowed' : 'pointer'
                  }}
                >
                  <Icon name={isCurrentPhaseLocked ? "lock" : "send"} size={14} />
                  {isCurrentPhaseLocked ? 'Phase Verification Locked' : 'Submit for Reviewer Verification'}
                </button>
              </div>
            </div>
          </form>
        </div>

      </div>

      {/* ── Topic Add / Edit Modal ── */}
      {renderTopicModal()}
    </div>
  );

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
};

export default MyMilestones;
