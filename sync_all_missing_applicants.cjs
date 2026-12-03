const fs = require('fs');

const supabaseUrl = 'https://nzyjiqsumzbaofiabval.supabase.co';
const supabaseKey = 'sb_publishable_sWsNbDk7kvhorApwpMiaZw_gIM3s_aW';

async function syncAllMissingApplicants() {
  console.log('=== CED GRANT MANAGEMENT: SYNCING ALL APPLICANTS TO SUPABASE ===\n');

  // 1. Read initialData.json
  const initialDataPath = 'CEDIVP-main/src/services/initialData.json';
  const initialData = JSON.parse(fs.readFileSync(initialDataPath, 'utf8'));

  const apps = initialData.applications || [];
  console.log(`Source dataset has ${apps.length} applications.`);

  // 2. Map applications for relational table `ivp_applications`
  const appRows = apps.map(a => ({
    application_id: a.applicationId,
    member_id: a.memberId || null,
    team_id: a.teamId || null,
    ced_team_id: a.data?.teamId || null,
    type: a.type || 'individual',
    applicant_name: a.applicantName,
    phone: a.phone || null,
    email: a.email || null,
    batch: a.batch || '2026-27',
    gender: a.gender || null,
    caste: a.caste || null,
    tier: a.tier || null,
    college: a.college || null,
    women_beneficiaries: a.womenBeneficiaries || 0,
    idea_name: a.ideaName || null,
    sector: a.sector || null,
    industry: a.industry || null,
    idea_description: a.ideaDescription || null,
    problem_statement: a.problemStatement || null,
    proposed_solution: a.proposedSolution || null,
    business_model: a.businessModel || null,
    expected_impact: a.expectedImpact || null,
    funding_requested: Number(a.fundingRequested) || 0,
    stage: a.stage || 'registration',
    status: a.status || 'pending',
    pitch_link: a.pitchLink || a.registration?.pitchLink || null,
    pitch_deck_link: a.pitchDeckLink || a.registration?.pitchLink || null,
    bootcamp: a.bootcamp || {},
    data_collection: a.data || {},
    rounds: a.rounds || {},
    final_eval: a.finalEval || {},
    edi: a.edi || {},
    bank: a.bank || {},
    registration: a.registration || {},
    grant_details: a.grant || {},
    documents: a.documents || [],
    notes: a.notes || [],
    history: a.history || [],
    created_date: a.createdDate || null,
    last_updated: a.lastUpdated || null,
    raw_data: a,
    roll_number: a.rollNumber || null,
    dob: a.dob || null,
    year: a.year || null,
    department: a.department || null,
    address: a.address || null,
    startup_registered: a.startupRegistered || null
  }));

  console.log(`Upserting ${appRows.length} applications into "ivp_applications" table in batches...`);
  const batchSize = 50;
  for (let i = 0; i < appRows.length; i += batchSize) {
    const chunk = appRows.slice(i, i + batchSize);
    const res = await fetch(`${supabaseUrl}/rest/v1/ivp_applications`, {
      method: 'POST',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates'
      },
      body: JSON.stringify(chunk)
    });
    if (!res.ok) {
      console.error(`Error upserting apps batch ${i}-${i + chunk.length}:`, await res.text());
      process.exit(1);
    }
  }
  console.log(`✓ All ${appRows.length} applications upserted into "ivp_applications".`);

  // 3. Upsert Users into `ivp_users`
  const users = initialData.users || [];
  const userRows = users.map(u => ({
    username: u.username,
    password: u.password,
    role: u.role || 'applicant',
    name: u.name,
    title: u.title || null,
    linked_application_id: u.linkedApplicationId || null,
    raw_data: u
  }));

  console.log(`Upserting ${userRows.length} users into "ivp_users" table...`);
  for (let i = 0; i < userRows.length; i += batchSize) {
    const chunk = userRows.slice(i, i + batchSize);
    const res = await fetch(`${supabaseUrl}/rest/v1/ivp_users`, {
      method: 'POST',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates'
      },
      body: JSON.stringify(chunk)
    });
    if (!res.ok) {
      console.error(`Error upserting users batch ${i}-${i + chunk.length}:`, await res.text());
      process.exit(1);
    }
  }
  console.log(`✓ All ${userRows.length} users upserted into "ivp_users".`);

  // 4. Upsert Members into `ivp_members`
  const members = initialData.members || [];
  if (members.length > 0) {
    const memberRows = members.map(m => ({
      member_id: m.memberId,
      full_name: m.fullName,
      phone: m.phone || null,
      email: m.email || null,
      college: m.college || null,
      department: m.department || null,
      district: m.district || null,
      gender: m.gender || null,
      caste: m.caste || null,
      dob: m.dob || null,
      active: m.active !== false,
      roll_number: m.rollNumber || null,
      year: m.year || null,
      raw_data: m
    }));

    const res = await fetch(`${supabaseUrl}/rest/v1/ivp_members`, {
      method: 'POST',
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates'
      },
      body: JSON.stringify(memberRows)
    });
    if (!res.ok) {
      console.error('Error upserting members:', await res.text());
    } else {
      console.log(`✓ All ${memberRows.length} members upserted into "ivp_members".`);
    }
  }

  // 5. Update ivp_app_state (id: 1)
  console.log('\nUpdating primary app state in "ivp_app_state" (id: 1)...');
  const resState = await fetch(`${supabaseUrl}/rest/v1/ivp_app_state`, {
    method: 'POST',
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'resolution=merge-duplicates'
    },
    body: JSON.stringify({
      id: 1,
      data: initialData,
      updated_at: new Date().toISOString()
    })
  });

  if (!resState.ok) {
    console.error('Error updating ivp_app_state:', await resState.text());
    process.exit(1);
  }
  console.log('✓ ivp_app_state updated successfully.');

  // 6. Verification
  console.log('\n--- VERIFYING LIVE SUPABASE DATABASE ---');
  
  // Verify ivp_app_state
  const verifyStateRes = await fetch(`${supabaseUrl}/rest/v1/ivp_app_state?id=eq.1&select=data,updated_at`, {
    headers: { 'apikey': supabaseKey, 'Authorization': `Bearer ${supabaseKey}` }
  });
  const stateJson = await verifyStateRes.json();
  const loadedState = stateJson[0].data;
  console.log(`ivp_app_state applications count: ${loadedState.applications.length}`);
  console.log(`ivp_app_state users count: ${loadedState.users.length}`);

  // Verify ivp_applications table
  const countRes = await fetch(`${supabaseUrl}/rest/v1/ivp_applications?select=application_id`, {
    headers: { 'apikey': supabaseKey, 'Authorization': `Bearer ${supabaseKey}`, 'Prefer': 'count=exact' }
  });
  const totalAppsInTable = countRes.headers.get('content-range');
  console.log(`ivp_applications table count: ${totalAppsInTable}`);

  // Verify missing applicants specifically
  const targetIds = [
    'GRT-2026-27-177',
    'GRT-2026-27-178',
    'GRT-2026-27-179',
    'GRT-2026-27-180',
    'GRT-2026-27-9588',
    'GRT-2026-27-182',
    'GRT-2026-27-183',
    'GRT-2026-27-184',
    'GRT-2026-27-185',
    'GRT-2026-27-186'
  ];

  console.log('\nChecking target missing/updated applicants in Supabase:');
  targetIds.forEach(id => {
    const app = loadedState.applications.find(a => a.applicationId === id);
    if (app) {
      console.log(`  ✓ ${id}: ${app.applicantName} | Phone: ${app.phone} | Idea: ${app.ideaName || '(none)'} | Stage: ${app.stage} | Status: ${app.status}`);
    } else {
      console.log(`  ✗ ${id}: NOT FOUND`);
    }
  });

  console.log('\n=== ALL MISSING APPLICANTS SUCCESSFULLY ADDED TO SUPABASE ===');
}

syncAllMissingApplicants().catch(err => {
  console.error('Fatal sync error:', err);
  process.exit(1);
});
