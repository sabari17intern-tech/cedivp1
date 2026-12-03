import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import Icon from '../../components/common/Icon';
import { exportApplicationsExcel, exportEvaluationsExcel } from '../../services/excelService';
import { printStudentEvaluationReport, printStudentReport } from '../../services/pdfService';
import { stageLabel, cleanCollegeName, todayISO, fmtDate } from '../../services/utils';
import { getRoundAttempts } from '../../services/dbStore';

const ReportsView = () => {
  const { db, showToast } = useAuth();
  const applications = db.applications || [];

  // Filter & search state
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'evaluated' | 'r1_done' | 'r2_done' | 'selected'
  const [batchFilter, setBatchFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Calendar date report state
  const [calendarDate, setCalendarDate] = useState('');
  const [dateMode, setDateMode] = useState('any'); // 'any' | 'eval' | 'reg'
  const [applyDateToTable, setApplyDateToTable] = useState(false);

  // Distinct batches
  const batches = useMemo(() => {
    const set = new Set();
    applications.forEach(a => { if (a.batch) set.add(a.batch); });
    return Array.from(set);
  }, [applications]);

  // Helper getters
  const getR1 = (app) => {
    const r1 = app.rounds?.r1;
    const attempts = getRoundAttempts(r1);
    const latest = attempts.length ? attempts[attempts.length - 1] : null;
    const score = r1?.scoreOutOf10 !== undefined ? r1.scoreOutOf10 : latest?.scoreOutOf10;
    const status = r1?.status || latest?.outcome || (score !== undefined ? 'Evaluated' : 'Pending');
    const date = (r1?.date || latest?.date || '').slice(0, 10);
    return { score, status, date, attempts, attemptCount: attempts.length };
  };

  const getR2 = (app) => {
    const r2 = app.rounds?.r2;
    const attempts = getRoundAttempts(r2);
    const latest = attempts.length ? attempts[attempts.length - 1] : null;
    const score = r2?.scoreOutOf10 !== undefined ? r2.scoreOutOf10 : latest?.scoreOutOf10;
    const status = r2?.status || latest?.outcome || (score !== undefined ? 'Evaluated' : 'Pending');
    const date = (r2?.date || latest?.date || '').slice(0, 10);
    return { score, status, date, attempts, attemptCount: attempts.length };
  };

  const isEvaluated = (app) => {
    return getR1(app).score !== undefined || getR2(app).score !== undefined;
  };

  // Available dates with recorded evaluations or registrations
  const availableDates = useMemo(() => {
    const evalDates = new Set();
    const regDates = new Set();

    applications.forEach(a => {
      const r1 = getR1(a);
      const r2 = getR2(a);
      if (r1.date) evalDates.add(r1.date);
      if (r2.date) evalDates.add(r2.date);
      if (a.createdDate) regDates.add(a.createdDate.slice(0, 10));
    });

    return {
      evalDates: Array.from(evalDates).sort().reverse(),
      regDates: Array.from(regDates).sort().reverse()
    };
  }, [applications]);

  // Date matcher
  const matchesDate = (app, dateStr, mode) => {
    if (!dateStr) return true;
    const d = dateStr.trim();

    const r1 = getR1(app);
    const r2 = getR2(app);
    const isEvalDate = r1.date === d || r2.date === d;
    if (mode === 'eval') return isEvalDate;

    const regDate = (app.createdDate || '').slice(0, 10);
    if (mode === 'reg') return regDate === d;

    // 'any' mode: matches evaluation date, registration date, updated date, or history log
    const updatedDate = (app.lastUpdated || '').slice(0, 10);
    const hasHistory = app.history && app.history.some(h => (h.date || '').slice(0, 10) === d);

    return isEvalDate || regDate === d || updatedDate === d || hasHistory;
  };

  // Applications matching the currently selected calendar date
  const dateMatchedApps = useMemo(() => {
    if (!calendarDate) return [];
    return applications.filter(a => matchesDate(a, calendarDate, dateMode));
  }, [applications, calendarDate, dateMode]);

  // Metrics summary
  const metrics = useMemo(() => {
    let r1Done = 0;
    let r2Done = 0;
    let r1TotalAttempts = 0;
    let r2TotalAttempts = 0;
    let multiAttemptCount = 0;
    let totalEvaluated = 0;
    let selected = 0;

    applications.forEach(a => {
      const r1 = getR1(a);
      const r2 = getR2(a);
      if (r1.score !== undefined) {
        r1Done++;
        r1TotalAttempts += r1.attemptCount;
      }
      if (r2.score !== undefined) {
        r2Done++;
        r2TotalAttempts += r2.attemptCount;
      }
      if (r1.attemptCount > 1 || r2.attemptCount > 1) {
        multiAttemptCount++;
      }
      if (r1.score !== undefined || r2.score !== undefined) totalEvaluated++;
      if (r2.status === 'selected' || r1.status === 'selected' || a.status === 'selected') selected++;
    });

    return { total: applications.length, totalEvaluated, r1Done, r1TotalAttempts, r2Done, r2TotalAttempts, multiAttemptCount, selected };
  }, [applications]);

  // Filtered applications list for choosable table
  const filteredApps = useMemo(() => {
    return applications.filter(app => {
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const match =
          (app.applicationId && app.applicationId.toLowerCase().includes(q)) ||
          (app.applicantName && app.applicantName.toLowerCase().includes(q)) ||
          (app.college && app.college.toLowerCase().includes(q)) ||
          (app.ideaName && app.ideaName.toLowerCase().includes(q)) ||
          (app.department && app.department.toLowerCase().includes(q)) ||
          (app.rollNumber && app.rollNumber.toLowerCase().includes(q)) ||
          (app.phone && app.phone.includes(q));
        if (!match) return false;
      }

      if (batchFilter !== 'all' && app.batch !== batchFilter) {
        return false;
      }

      if (applyDateToTable && calendarDate) {
        if (!matchesDate(app, calendarDate, dateMode)) return false;
      }

      const r1 = getR1(app);
      const r2 = getR2(app);

      if (filter === 'evaluated') {
        return r1.score !== undefined || r2.score !== undefined;
      }
      if (filter === 'r1_done') {
        return r1.score !== undefined;
      }
      if (filter === 'r2_done') {
        return r2.score !== undefined;
      }
      if (filter === 'multi_attempt') {
        return r1.attemptCount > 1 || r2.attemptCount > 1;
      }
      if (filter === 'selected') {
        return r2.status === 'selected' || r1.status === 'selected' || app.status === 'selected';
      }

      return true;
    });
  }, [applications, search, filter, batchFilter, applyDateToTable, calendarDate, dateMode]);

  // Selection handlers
  const handleToggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isAllVisibleSelected = filteredApps.length > 0 && filteredApps.every(a => selectedIds.has(a.applicationId));

  const handleToggleSelectAllVisible = () => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (isAllVisibleSelected) {
        filteredApps.forEach(a => next.delete(a.applicationId));
      } else {
        filteredApps.forEach(a => next.add(a.applicationId));
      }
      return next;
    });
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
  };

  // ── Calendar Date Download Handlers ──
  const handleDownloadDateReportPDF = () => {
    if (!calendarDate) {
      showToast('Please select a date from the calendar first.', 'warning');
      return;
    }
    if (!dateMatchedApps.length) {
      showToast(`No records found for ${fmtDate(calendarDate)}. Try another date.`, 'warning');
      return;
    }
    const modeLabel = dateMode === 'eval' ? 'Evaluation' : dateMode === 'reg' ? 'Registration' : 'Daily Activity';
    const title = `${modeLabel} Report — ${fmtDate(calendarDate)} (${dateMatchedApps.length} Candidates)`;
    const ok = printStudentEvaluationReport(dateMatchedApps, title);
    if (ok) {
      showToast(`Compiling report for ${fmtDate(calendarDate)} (${dateMatchedApps.length} students)...`, 'success');
    } else {
      showToast('Could not open print window. Please allow popups.', 'error');
    }
  };

  const handleDownloadDateReportExcel = () => {
    if (!calendarDate) {
      showToast('Please select a date from the calendar first.', 'warning');
      return;
    }
    if (!dateMatchedApps.length) {
      showToast(`No records found for ${fmtDate(calendarDate)}. Try another date.`, 'warning');
      return;
    }
    exportEvaluationsExcel(dateMatchedApps, `CED-Report-${calendarDate}.xlsx`);
    showToast(`Exported ${dateMatchedApps.length} record(s) for ${calendarDate} to Excel.`, 'success');
  };

  // ── Global Download Handlers (All students once) ──
  const handleDownloadAllEvaluationsPDF = () => {
    const targets = applications.filter(isEvaluated);
    const toPrint = targets.length > 0 ? targets : applications;
    const ok = printStudentEvaluationReport(toPrint, `Comprehensive Evaluation Dossier - All ${toPrint.length} Students`);
    if (ok) {
      showToast(`Generating unified evaluation report for all ${toPrint.length} students...`, 'success');
    } else {
      showToast('Could not open print window. Please allow popups in your browser.', 'error');
    }
  };

  const handleDownloadAllEvaluationsExcel = () => {
    const targets = applications.filter(isEvaluated);
    const toExport = targets.length > 0 ? targets : applications;
    exportEvaluationsExcel(toExport, `CED-All-Students-Evaluations-${toExport.length}.xlsx`);
    showToast(`Exported evaluation records for ${toExport.length} students to Excel.`, 'success');
  };

  // ── Choosable Download Handlers (Selected students) ──
  const handleDownloadSelectedPDF = () => {
    const targets = applications.filter(a => selectedIds.has(a.applicationId));
    if (!targets.length) {
      showToast('Please select at least one student from the table below.', 'warning');
      return;
    }
    const title = targets.length === 1
      ? `Student Evaluation Dossier — ${targets[0].applicantName} (${targets[0].applicationId})`
      : `Selected Students Evaluation Dossier (${targets.length} Candidates)`;
    const ok = printStudentEvaluationReport(targets, title);
    if (ok) {
      showToast(`Generating evaluation report for ${targets.length} selected student(s)...`, 'success');
    } else {
      showToast('Could not open print window. Please allow popups.', 'error');
    }
  };

  const handleDownloadSelectedExcel = () => {
    const targets = applications.filter(a => selectedIds.has(a.applicationId));
    if (!targets.length) {
      showToast('Please select at least one student from the table below.', 'warning');
      return;
    }
    exportEvaluationsExcel(targets, `CED-Selected-Evaluations-${targets.length}-Students.xlsx`);
    showToast(`Exported ${targets.length} selected student evaluation(s) to Excel.`, 'success');
  };

  // ── Single Row Handlers ──
  const handleDownloadSinglePDF = (app) => {
    const ok = printStudentEvaluationReport([app], `Evaluation Assessment Report — ${app.applicantName} (${app.applicationId})`);
    if (ok) {
      showToast(`Preparing evaluation report for ${app.applicantName}...`, 'success');
    } else {
      showToast('Could not open print window. Please allow popups.', 'error');
    }
  };

  const handleDownloadSingleExcel = (app) => {
    exportEvaluationsExcel([app], `CED-Evaluation-${app.applicationId}-${app.applicantName.replace(/\s+/g, '_')}.xlsx`);
    showToast(`Exported evaluation for ${app.applicantName} to Excel.`, 'success');
  };

  return (
    <div>
      {/* ── Top Header ── */}
      <div className="page-head">
        <div>
          <h1>Reports &amp; Export Center</h1>
          <div className="desc">
            Download date-specific reports, comprehensive student evaluation dossiers, custom choosable student reports, and master datasets.
          </div>
        </div>
      </div>

      {/* ── Top Metrics Overview ── */}
      <div className="reports-stats-grid">
        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid var(--navy-900)' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--slate-500)', fontWeight: 700 }}>
            Total Applications
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--navy-900)', marginTop: '4px' }}>
            {metrics.total}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--slate-400)', marginTop: '2px' }}>Registered in database</div>
        </div>

        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid var(--cyan-600)' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--cyan-700)', fontWeight: 700 }}>
            Round 1 Evaluated
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--cyan-700)', marginTop: '4px' }}>
            {metrics.r1Done}{' '}
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--slate-500)' }}>
              ({metrics.r1TotalAttempts} attempts)
            </span>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--slate-400)', marginTop: '2px' }}>Screening &amp; Feasibility</div>
        </div>

        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid #6366f1' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', color: '#6366f1', fontWeight: 700 }}>
            Round 2 Evaluated
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#6366f1', marginTop: '4px' }}>
            {metrics.r2Done}{' '}
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--slate-500)' }}>
              ({metrics.r2TotalAttempts} attempts)
            </span>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--slate-400)', marginTop: '2px' }}>Commercial &amp; Prototype</div>
        </div>

        <div className="card" style={{ padding: '16px 20px', borderLeft: '4px solid var(--success)' }}>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--success)', fontWeight: 700 }}>
            Qualified / Selected
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--success)', marginTop: '4px' }}>
            {metrics.selected}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--slate-400)', marginTop: '2px' }}>Approved for grant support</div>
        </div>
      </div>

      {/* ── CALENDAR DATE REPORT GENERATOR CARD ── */}
      <div
        className="card"
        style={{
          padding: '22px 24px',
          marginBottom: '26px',
          background: 'linear-gradient(135deg, #EFF6FF 0%, #F0FDF4 100%)',
          border: '1.5px solid var(--cyan-600)',
          borderRadius: '12px',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'var(--cyan-700)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 10px rgba(11, 110, 138, 0.25)'
            }}>
              <Icon name="calendar" size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', margin: 0, color: 'var(--navy-900)' }}>
                Calendar Date Report &amp; Daily Dossier
              </h3>
              <div style={{ fontSize: '12.5px', color: 'var(--slate-600)' }}>
                Select any calendar date to download the official evaluation report, scorecard, and dataset for that specific day.
              </div>
            </div>
          </div>

          {/* Quick Date Chips */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '11.5px', color: 'var(--slate-500)', fontWeight: 700, textTransform: 'uppercase' }}>Quick Pick:</span>
            <button
              className="btn btn-secondary btn-xs"
              onClick={() => { setCalendarDate(todayISO()); setApplyDateToTable(true); }}
              style={{ fontWeight: 600 }}
            >
              Today
            </button>
            {availableDates.evalDates.slice(0, 3).map(d => (
              <button
                key={d}
                className="btn btn-secondary btn-xs"
                onClick={() => { setCalendarDate(d); setApplyDateToTable(true); }}
                style={{
                  fontWeight: calendarDate === d ? 800 : 600,
                  borderColor: calendarDate === d ? 'var(--cyan-700)' : 'var(--slate-300)',
                  color: calendarDate === d ? 'var(--cyan-700)' : 'var(--slate-700)'
                }}
              >
                {fmtDate(d)}
              </button>
            ))}
            {calendarDate && (
              <button
                className="btn btn-ghost btn-xs"
                onClick={() => { setCalendarDate(''); setApplyDateToTable(false); }}
                style={{ color: 'var(--danger)', fontWeight: 700 }}
              >
                Clear Date ✕
              </button>
            )}
          </div>
        </div>

        {/* Date Picker & Mode Controls Row */}
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap', background: '#fff', padding: '14px 18px', borderRadius: '8px', border: '1px solid var(--slate-200)' }}>
          {/* Native HTML Date Picker */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ margin: 0, fontWeight: 700, fontSize: '12.5px', color: 'var(--navy-900)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Icon name="calendar" size={15} /> Select Date:
            </label>
            <input
              type="date"
              value={calendarDate}
              onChange={e => {
                setCalendarDate(e.target.value);
                if (e.target.value) setApplyDateToTable(true);
              }}
              style={{
                padding: '7px 12px',
                borderRadius: '6px',
                border: '1.5px solid var(--cyan-600)',
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--navy-900)',
                background: '#f8fafc',
                cursor: 'pointer'
              }}
            />
          </div>

          {/* Date Matching Scope */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--slate-600)', fontWeight: 600 }}>Filter By:</span>
            <select
              value={dateMode}
              onChange={e => setDateMode(e.target.value)}
              style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--slate-300)', fontSize: '12.5px', fontWeight: 600 }}
            >
              <option value="any">Any Activity on this Date</option>
              <option value="eval">Evaluations Conducted on this Date</option>
              <option value="reg">Registrations on this Date</option>
            </select>
          </div>

          {/* Toggle sync with table */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '12px', color: 'var(--slate-700)', margin: 0 }}>
            <input
              type="checkbox"
              checked={applyDateToTable}
              onChange={e => setApplyDateToTable(e.target.checked)}
            />
            <span>Filter student table below by this date</span>
          </label>
        </div>

        {/* Date Result Summary & Instant Download Buttons */}
        {calendarDate && (
          <div style={{
            marginTop: '16px',
            paddingTop: '16px',
            borderTop: '1px solid #bae6fd',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="badge badge-info" style={{ fontSize: '12.5px', padding: '5px 12px', fontWeight: 700 }}>
                📅 Date: {fmtDate(calendarDate)}
              </span>
              <strong style={{ fontSize: '13px', color: dateMatchedApps.length > 0 ? 'var(--navy-900)' : 'var(--danger)' }}>
                {dateMatchedApps.length} student record{dateMatchedApps.length === 1 ? '' : 's'} found
              </strong>
              {dateMatchedApps.length === 0 && (
                <span style={{ fontSize: '12px', color: 'var(--slate-500)' }}>
                  (No evaluations or activity recorded on {calendarDate}. Try another date above.)
                </span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                className="btn btn-primary"
                onClick={handleDownloadDateReportPDF}
                disabled={dateMatchedApps.length === 0}
                style={{ padding: '8px 16px', fontWeight: 700 }}
              >
                <Icon name="printer" size={14} /> Download Date Report (Print / PDF)
              </button>
              <button
                className="btn btn-secondary"
                onClick={handleDownloadDateReportExcel}
                disabled={dateMatchedApps.length === 0}
                style={{ padding: '8px 16px', fontWeight: 700 }}
              >
                <Icon name="download" size={14} /> Export Date Report (.xlsx)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Global One-Click Download Cards (3 cards grid) ── */}
      <div className="reports-cards-grid">
        {/* Card 1: All Student Evaluations */}
        <div className="card" style={{ padding: '22px', border: '1.5px solid var(--cyan-200)', background: 'linear-gradient(180deg, #f0fdfa 0%, #fff 100%)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{ background: 'var(--cyan-700)', color: '#fff', padding: '4px 8px', borderRadius: '6px', display: 'flex', alignItems: 'center' }}>
              <Icon name="evaluations" size={16} />
            </span>
            <h3 style={{ fontSize: '15.5px', margin: 0, color: 'var(--navy-900)' }}>Download All Student Evaluations</h3>
          </div>
          <p style={{ fontSize: '12.5px', color: 'var(--slate-600)', marginBottom: '16px', minHeight: '38px' }}>
            Compile every evaluated student&apos;s scores, criteria marks breakdown, and evaluator notes into one unified report.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button className="btn btn-primary btn-block" onClick={handleDownloadAllEvaluationsPDF}>
              <Icon name="printer" size={14} /> Download All Reports (Print / PDF)
            </button>
            <button className="btn btn-secondary btn-block" onClick={handleDownloadAllEvaluationsExcel}>
              <Icon name="download" size={14} /> Export All Evaluations (.xlsx)
            </button>
          </div>
        </div>

        {/* Card 2: Master Dataset Excel Export */}
        <div className="card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{ background: 'var(--navy-800)', color: '#fff', padding: '4px 8px', borderRadius: '6px', display: 'flex', alignItems: 'center' }}>
              <Icon name="applications" size={16} />
            </span>
            <h3 style={{ fontSize: '15.5px', margin: 0, color: 'var(--navy-900)' }}>Full Applications Master Dataset</h3>
          </div>
          <p style={{ fontSize: '12.5px', color: 'var(--slate-600)', marginBottom: '16px', minHeight: '38px' }}>
            Export all {applications.length} applications with Grant ID, phone, idea name, stage, and full funding metadata.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button className="btn btn-secondary btn-block" onClick={() => exportApplicationsExcel(applications)}>
              <Icon name="download" size={14} /> Export Master Dataset (.xlsx)
            </button>
            <button className="btn btn-ghost btn-block" onClick={() => applications.length && printStudentReport(applications[0])} title="Print standard application profile">
              <Icon name="file" size={14} /> Print Sample Student Profile
            </button>
          </div>
        </div>

        {/* Card 3: Sanctioned Grants Export */}
        <div className="card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{ background: 'var(--success)', color: '#fff', padding: '4px 8px', borderRadius: '6px', display: 'flex', alignItems: 'center' }}>
              <Icon name="grants" size={16} />
            </span>
            <h3 style={{ fontSize: '15.5px', margin: 0, color: 'var(--navy-900)' }}>Sanctioned Grants &amp; Disbursals</h3>
          </div>
          <p style={{ fontSize: '12.5px', color: 'var(--slate-600)', marginBottom: '16px', minHeight: '38px' }}>
            Export sanctioned grant recipients with sanction letter numbers and 3-phase fund disbursement schedules.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              className="btn btn-accent btn-block"
              onClick={() => exportApplicationsExcel(applications.filter(a => a.grant && a.grant.approvedAmount > 0), 'ced-sanctioned-grants.xlsx')}
            >
              <Icon name="download" size={14} /> Export Grants Report (.xlsx)
            </button>
          </div>
        </div>
      </div>

      {/* ── Choosable Student Reports Section ── */}
      <div className="table-card">
        {/* Section Header */}
        <div style={{ padding: '20px 22px 14px 22px', borderBottom: '1px solid var(--slate-200)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 style={{ fontSize: '17px', margin: '0 0 4px 0', color: 'var(--navy-900)' }}>
                Choosable Student Evaluation Reports &amp; Dossiers
              </h3>
              <div style={{ fontSize: '12.5px', color: 'var(--slate-500)' }}>
                Select individual or multiple students using the checkboxes to generate and download customized evaluation reports.
              </div>
            </div>

            {/* Quick Filter Tabs */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: `All (${applications.length})` },
                { id: 'evaluated', label: `Evaluated (${metrics.totalEvaluated})` },
                { id: 'multi_attempt', label: `Multi-Attempt (${metrics.multiAttemptCount})` },
                { id: 'selected', label: `Selected (${metrics.selected})` },
                { id: 'r1_done', label: `Round 1 (${metrics.r1Done})` },
                { id: 'r2_done', label: `Round 2 (${metrics.r2Done})` }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: filter === tab.id ? '1px solid var(--navy-900)' : '1px solid var(--slate-200)',
                    background: filter === tab.id ? 'var(--navy-900)' : '#fff',
                    color: filter === tab.id ? '#fff' : 'var(--slate-700)',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search, Batch Dropdown & Active Date Filter Notice */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginTop: '16px', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
              <div className="topbar-search" style={{ maxWidth: '380px', flex: 1 }}>
                <Icon name="search" size={15} />
                <input
                  type="text"
                  placeholder="Search by Grant ID, student name, college, roll number..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              {batches.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--slate-500)', fontWeight: 600 }}>Batch:</span>
                  <select
                    value={batchFilter}
                    onChange={e => setBatchFilter(e.target.value)}
                    style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--slate-300)', fontSize: '12.5px' }}
                  >
                    <option value="all">All Batches</option>
                    {batches.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
              )}
            </div>

            {applyDateToTable && calendarDate && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#eff6ff', padding: '6px 12px', borderRadius: '6px', border: '1px solid #bfdbfe' }}>
                <span style={{ fontSize: '12px', color: 'var(--cyan-700)', fontWeight: 700 }}>
                  📅 Showing date: {fmtDate(calendarDate)}
                </span>
                <button
                  onClick={() => setApplyDateToTable(false)}
                  style={{ border: 'none', background: 'transparent', color: 'var(--slate-500)', cursor: 'pointer', padding: 0, fontWeight: 700 }}
                  title="Remove date filter from table"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Selection Action Bar (Appears when 1 or more students are chosen) ── */}
        {selectedIds.size > 0 && (
          <div style={{
            background: 'linear-gradient(90deg, #F0FDF4 0%, #ECFDF5 100%)',
            borderBottom: '1.5px solid #86efac',
            padding: '12px 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="badge badge-success" style={{ fontSize: '12.5px', padding: '4px 10px', fontWeight: 700 }}>
                {selectedIds.size} Student{selectedIds.size === 1 ? '' : 's'} Chosen
              </span>
              <span style={{ fontSize: '12.5px', color: '#166534', fontWeight: 600 }}>
                Ready to compile and convert into one combined report.
              </span>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button className="btn btn-primary btn-sm" onClick={handleDownloadSelectedPDF}>
                <Icon name="printer" size={13} /> Download Chosen ({selectedIds.size}) as One Report (PDF / Print)
              </button>
              <button className="btn btn-secondary btn-sm" onClick={handleDownloadSelectedExcel}>
                <Icon name="download" size={13} /> Export Chosen ({selectedIds.size}) to Excel (.xlsx)
              </button>
              <button className="btn btn-ghost btn-sm" onClick={handleClearSelection} style={{ color: 'var(--slate-600)' }}>
                Clear Selection
              </button>
            </div>
          </div>
        )}

        {/* ── Table of Students ── */}
        <div className="tbl-scroll" style={{ maxHeight: '550px', overflowY: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '42px', textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    checked={isAllVisibleSelected}
                    onChange={handleToggleSelectAllVisible}
                    title="Select / Deselect all visible students"
                    style={{ cursor: 'pointer' }}
                  />
                </th>
                <th style={{ width: '120px' }}>Grant ID</th>
                <th>Student &amp; College</th>
                <th>Project / Idea</th>
                <th style={{ width: '130px', textAlign: 'center' }}>Round 1 Score &amp; Attempts</th>
                <th style={{ width: '130px', textAlign: 'center' }}>Round 2 Score &amp; Attempts</th>
                <th style={{ width: '110px' }}>Stage</th>
                <th style={{ width: '160px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '36px', textAlign: 'center', color: 'var(--slate-400)' }}>
                    No students match the current search, date, or evaluation filters.
                  </td>
                </tr>
              ) : (
                filteredApps.map(app => {
                  const isChecked = selectedIds.has(app.applicationId);
                  const r1 = getR1(app);
                  const r2 = getR2(app);
                  const collegeName = cleanCollegeName(app.college || '');

                  return (
                    <tr
                      key={app.applicationId}
                      style={{ background: isChecked ? '#f0fdf4' : 'transparent' }}
                    >
                      {/* Checkbox */}
                      <td style={{ textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSelect(app.applicationId)}
                          style={{ cursor: 'pointer' }}
                        />
                      </td>

                      {/* Grant ID */}
                      <td className="cell-id">
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--cyan-700)' }}>
                          {app.applicationId}
                        </span>
                        {app.batch && (
                          <div style={{ fontSize: '10.5px', color: 'var(--slate-400)' }}>{app.batch}</div>
                        )}
                      </td>

                      {/* Student Info */}
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{app.applicantName}</div>
                        <div style={{ fontSize: '11.5px', color: 'var(--slate-600)' }}>{collegeName || '—'}</div>
                        {(app.rollNumber || app.department) && (
                          <div style={{ fontSize: '10.5px', color: 'var(--slate-400)' }}>
                            {app.department} {app.rollNumber ? `(${app.rollNumber})` : ''}
                          </div>
                        )}
                      </td>

                      {/* Idea / Project */}
                      <td>
                        <div style={{ fontWeight: 600 }}>{app.ideaName || '—'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--cyan-700)' }}>{app.sector || 'General'}</div>
                      </td>

                      {/* Round 1 Score & Attempts */}
                      <td style={{ textAlign: 'center' }}>
                        {r1.score !== undefined ? (
                          <div>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '2px 8px',
                                borderRadius: '12px',
                                fontSize: '12px',
                                fontWeight: 800,
                                background: r1.score >= 7 ? '#dcfce7' : r1.score >= 4 ? '#fef3c7' : '#fee2e2',
                                color: r1.score >= 7 ? '#15803d' : r1.score >= 4 ? '#b45309' : '#b91c1c'
                              }}
                            >
                              {r1.score} / 10
                            </span>
                            <div style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              color: r1.attemptCount > 1 ? '#0369a1' : 'var(--slate-500)',
                              marginTop: '2px'
                            }}>
                              {r1.attemptCount} {r1.attemptCount === 1 ? 'Attempt' : 'Attempts'}
                            </div>
                            {r1.attemptCount > 1 && (
                              <div style={{ fontSize: '9px', color: 'var(--slate-500)', marginTop: '1px' }}>
                                {r1.attempts.map(att => `Att #${att.attemptNumber}: ${att.scoreOutOf10}`).join(' → ')}
                              </div>
                            )}
                            <div style={{ fontSize: '9.5px', textTransform: 'uppercase', fontWeight: 700, color: 'var(--slate-400)', marginTop: '2px' }}>
                              {r1.status}
                            </div>
                            {r1.date && (
                              <div style={{ fontSize: '9px', color: 'var(--slate-400)' }}>{fmtDate(r1.date)}</div>
                            )}
                          </div>
                        ) : (
                          <span style={{ fontSize: '11px', color: 'var(--slate-400)' }}>0 Attempts</span>
                        )}
                      </td>

                      {/* Round 2 Score & Attempts */}
                      <td style={{ textAlign: 'center' }}>
                        {r2.score !== undefined ? (
                          <div>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '2px 8px',
                                borderRadius: '12px',
                                fontSize: '12px',
                                fontWeight: 800,
                                background: r2.score >= 7 ? '#dcfce7' : r2.score >= 4 ? '#fef3c7' : '#fee2e2',
                                color: r2.score >= 7 ? '#15803d' : r2.score >= 4 ? '#b45309' : '#b91c1c'
                              }}
                            >
                              {r2.score} / 10
                            </span>
                            <div style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              color: r2.attemptCount > 1 ? '#6d28d9' : 'var(--slate-500)',
                              marginTop: '2px'
                            }}>
                              {r2.attemptCount} {r2.attemptCount === 1 ? 'Attempt' : 'Attempts'}
                            </div>
                            {r2.attemptCount > 1 && (
                              <div style={{ fontSize: '9px', color: 'var(--slate-500)', marginTop: '1px' }}>
                                {r2.attempts.map(att => `Att #${att.attemptNumber}: ${att.scoreOutOf10}`).join(' → ')}
                              </div>
                            )}
                            <div style={{ fontSize: '9.5px', textTransform: 'uppercase', fontWeight: 700, color: 'var(--slate-400)', marginTop: '2px' }}>
                              {r2.status}
                            </div>
                            {r2.date && (
                              <div style={{ fontSize: '9px', color: 'var(--slate-400)' }}>{fmtDate(r2.date)}</div>
                            )}
                          </div>
                        ) : (
                          <span style={{ fontSize: '11.5px', color: 'var(--slate-400)' }}>0 Attempts</span>
                        )}
                      </td>

                      {/* Stage */}
                      <td>
                        <span className="badge badge-info" style={{ fontSize: '11px' }}>
                          {stageLabel(app.stage)}
                        </span>
                      </td>

                      {/* Row Actions */}
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          <button
                            className="btn btn-secondary btn-xs"
                            onClick={() => handleDownloadSinglePDF(app)}
                            title="Download single student evaluation dossier (Print / PDF)"
                          >
                            <Icon name="printer" size={12} /> PDF
                          </button>
                          <button
                            className="btn btn-secondary btn-xs"
                            onClick={() => handleDownloadSingleExcel(app)}
                            title="Export this student evaluation to Excel"
                          >
                            <Icon name="download" size={12} /> Excel
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer info */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--slate-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: 'var(--slate-500)' }}>
          <div>
            Showing <strong>{filteredApps.length}</strong> of <strong>{applications.length}</strong> students
          </div>
          <div>
            {selectedIds.size > 0 && (
              <span>
                <strong>{selectedIds.size}</strong> chosen &middot;{' '}
                <button
                  onClick={handleClearSelection}
                  style={{ border: 'none', background: 'transparent', color: 'var(--cyan-700)', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}
                >
                  Clear all
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsView;
