const fs = require('node:fs');
const path = require('node:path');

const cases = [
  [1, 'Health check', 'GET', '/health', 200, 'Server is running', '', 'PUBLIC'],
  [2, 'Admin login', 'POST', '/api/auth/login', 200, 'Login successful', { email: 'admin@example.com', password: 'Admin@12345' }, 'PUBLIC'],
  [3, 'Register USER A and USER B', 'POST', '/api/auth/register', 201, 'User registered successfully', { name: 'User A', email: '{{userAEmail}}', password: 'User@12345', age: 25 }, 'PUBLIC'],
  [4, 'Create request (USER A)', 'POST', '/api/requests', 201, 'Request created successfully', { loanType: 'HOME', amount: 2500000, tenureMonths: 240, purpose: 'Purchase a two bedroom apartment' }, 'USER'],
  [5, 'Create ignores server-owned body fields', 'POST', '/api/requests', 201, 'Request created successfully', { loanType: 'PERSONAL', amount: 100000, tenureMonths: 24, purpose: 'Purchase household appliances', user: '{{userBId}}', status: 'APPROVED', reviewedBy: '{{adminId}}' }, 'USER'],
  [6, 'Create without login', 'POST', '/api/requests', 401, 'Not authorized, please login', { loanType: 'HOME', amount: 500000, tenureMonths: 48, purpose: 'Purchase a modest home' }, 'NONE'],
  [7, 'Create as ADMIN', 'POST', '/api/requests', 403, 'Access denied: USER role required', { loanType: 'HOME', amount: 500000, tenureMonths: 48, purpose: 'Purchase a modest home' }, 'ADMIN'],
  [8, 'Invalid create values (run each listed variant)', 'POST', '/api/requests', 400, 'Validation failed', { loanType: 'CAR', amount: 500000, tenureMonths: 48, purpose: 'Purchase a modest home' }, 'USER'],
  [9, 'Create with required fields missing', 'POST', '/api/requests', 400, 'Validation failed', { loanType: 'HOME' }, 'USER'],
  [10, 'My requests (USER A)', 'GET', '/api/requests/my', 200, 'Requests fetched successfully', null, 'USER'],
  [11, 'My requests as ADMIN', 'GET', '/api/requests/my', 403, 'Access denied: USER role required', null, 'ADMIN'],
  [12, 'All requests as USER', 'GET', '/api/requests', 403, 'Access denied: ADMIN role required', null, 'USER'],
  [13, 'All requests as ADMIN (populated, no passwords)', 'GET', '/api/requests', 200, 'Requests fetched successfully', null, 'ADMIN'],
  [14, 'Get one request as owner', 'GET', '/api/requests/{{requestId}}', 200, 'Request fetched successfully', null, 'USER'],
  [15, 'Get another user request as USER B', 'GET', '/api/requests/{{requestId}}', 403, 'Access denied: you can only access your own requests', null, 'USER_B'],
  [16, 'Get one request as ADMIN', 'GET', '/api/requests/{{requestId}}', 200, 'Request fetched successfully', null, 'ADMIN'],
  [17, 'Malformed request id', 'GET', '/api/requests/123', 400, 'Invalid request id', null, 'USER'],
  [18, 'Unknown valid request id', 'GET', '/api/requests/ffffffffffffffffffffffff', 404, 'Request not found', null, 'USER'],
  [19, 'Edit pending request (owner)', 'PATCH', '/api/requests/{{requestId}}', 200, 'Request updated successfully', { amount: 2000000, tenureMonths: 180 }, 'USER'],
  [20, 'Edit with server-owned field', 'PATCH', '/api/requests/{{requestId}}', 400, 'Only loanType, amount, tenureMonths and purpose can be edited', { status: 'APPROVED' }, 'USER'],
  [21, 'Edit with empty body', 'PATCH', '/api/requests/{{requestId}}', 400, 'No fields provided to update', {}, 'USER'],
  [22, 'Edit with invalid amount', 'PATCH', '/api/requests/{{requestId}}', 400, 'Validation failed', { amount: 1 }, 'USER'],
  [23, 'Edit as USER B', 'PATCH', '/api/requests/{{requestId}}', 403, 'Access denied: only the owner can edit or cancel this request', { amount: 300000 }, 'USER_B'],
  [24, 'Edit as ADMIN', 'PATCH', '/api/requests/{{requestId}}', 403, 'Access denied: only the owner can edit or cancel this request', { amount: 300000 }, 'ADMIN'],
  [25, 'Cancel pending request (owner)', 'PATCH', '/api/requests/{{requestId}}/cancel', 200, 'Request cancelled successfully', null, 'USER'],
  [26, 'Edit/cancel cancelled request', 'PATCH', '/api/requests/{{requestId}}', 409, 'Request is already CANCELLED and cannot be changed', { amount: 350000 }, 'USER'],
  [27, 'Decide as USER', 'PATCH', '/api/requests/{{reviewRequestId}}/status', 403, 'Access denied: ADMIN role required', { status: 'APPROVED' }, 'USER'],
  [28, 'Invalid decision status', 'PATCH', '/api/requests/{{reviewRequestId}}/status', 400, 'Status must be APPROVED or REJECTED', { status: 'PENDING' }, 'ADMIN'],
  [29, 'Reject without remarks', 'PATCH', '/api/requests/{{reviewRequestId}}/status', 400, 'Remarks are required when rejecting a request', { status: 'REJECTED' }, 'ADMIN'],
  [30, 'Approve request (ADMIN)', 'PATCH', '/api/requests/{{reviewRequestId}}/status', 200, 'Request approved successfully', { status: 'APPROVED', remarks: 'Documents verified' }, 'ADMIN'],
  [31, 'Create a pending request for rejection (USER A)', 'POST', '/api/requests', 201, 'Request created successfully', { loanType: 'EDUCATION', amount: 500000, tenureMonths: 60, purpose: 'Tuition for an engineering degree' }, 'USER'],
  [32, 'Change decided request', 'PATCH', '/api/requests/{{reviewRequestId}}/status', 409, 'Request is already APPROVED and cannot be changed', { status: 'REJECTED', remarks: 'Changed decision' }, 'ADMIN'],
  [33, 'Owner cancels approved request', 'PATCH', '/api/requests/{{reviewRequestId}}/cancel', 409, 'Request is already APPROVED and cannot be changed', null, 'USER'],
  [34, 'List users as ADMIN, then as USER', 'GET', '/api/users', 200, 'Users fetched successfully', null, 'ADMIN'],
  [35, 'Get user valid/malformed/unknown id', 'GET', '/api/users/{{userBId}}', 200, 'User fetched successfully', null, 'ADMIN'],
  [36, 'Get one user request list (including empty list)', 'GET', '/api/users/{{userBId}}/requests', 200, 'Requests fetched successfully', null, 'ADMIN'],
  [37, 'Request DELETE route does not exist', 'DELETE', '/api/requests/{{requestId}}', 404, 'Route not found', null, 'ADMIN'],
  [38, 'Delete USER A and their requests', 'DELETE', '/api/users/{{userAId}}', 200, 'User and their requests deleted successfully', null, 'ADMIN'],
  [39, 'Delete user as USER', 'DELETE', '/api/users/{{userBId}}', 403, 'Access denied: ADMIN role required', null, 'USER_B'],
  [40, 'Delete ADMIN account', 'DELETE', '/api/users/{{adminId}}', 403, 'ADMIN account cannot be deleted', null, 'ADMIN'],
  [41, 'Use deleted USER A cookie', 'GET', '/api/auth/me', 401, 'User no longer exists', null, 'USER_A'],
  [42, 'Unknown route', 'GET', '/abc', 404, 'Route not found', null, 'ADMIN']
];

const item = ([number, name, method, route, status, message, body, role]) => {
  const tests = [
    `pm.test('Case ${number}: HTTP ${status}', () => pm.response.to.have.status(${status}));`,
    `pm.test('Case ${number}: message', () => pm.expect(pm.response.json().message).to.eql(${JSON.stringify(message)}));`
  ];
  if (number === 2) tests.push("pm.collectionVariables.set('adminId', pm.response.json().data._id);");
  if (number === 2) tests.push("const c=pm.response.headers.get('Set-Cookie')||''; const m=c.match(/token=([^;]+)/); if(m)pm.collectionVariables.set('adminToken',m[1]);");
  if (number === 3 && name === 'Register USER A and USER B') tests.push("pm.collectionVariables.set('userAId', pm.response.json().data._id);");
  if (number === 3 && name === 'Register USER B') tests.push("pm.collectionVariables.set('userBId', pm.response.json().data._id);");
  if (number === 4) tests.push("pm.collectionVariables.set('requestId', pm.response.json().data._id);");
  if (number === 5) tests.push("pm.collectionVariables.set('reviewRequestId', pm.response.json().data._id);");
  if (number === 31) tests.push("pm.collectionVariables.set('rejectRequestId', pm.response.json().data._id);");
  if (number === 5) tests.push("pm.test('Server-owned fields ignored', () => { const d=pm.response.json().data; pm.expect(String(d.user)).to.eql(pm.collectionVariables.get('userAId')); pm.expect(d.status).to.eql('PENDING'); });");
  if (number === 13) tests.push("pm.test('Populated users never expose passwords', () => pm.response.json().data.forEach(r => { if (r.user) pm.expect(r.user).not.to.have.property('password'); if (r.reviewedBy) pm.expect(r.reviewedBy).not.to.have.property('password'); }));");
  if ([14, 16].includes(number)) tests.push("pm.test('Owner is safely populated', () => { const u=pm.response.json().data.user; pm.expect(u).to.be.an('object'); pm.expect(u).not.to.have.property('password'); });");
  if (number === 30) tests.push("pm.test('Review metadata is server set', () => { const d=pm.response.json().data; pm.expect(String(d.reviewedBy)).to.eql(pm.collectionVariables.get('adminId')); pm.expect(d.reviewedAt).to.be.ok; });");
  if (number === 36 && name.includes('Get one user request list')) tests.push("pm.test('Expected no requests yet', () => pm.expect(pm.response.json().count).to.eql(0));");
  if (number === 38 && name.includes('Delete USER A')) tests.push("pm.test('Cascade count returned', () => pm.expect(pm.response.json().deletedRequests).to.eql(3));");
  if (number === 38 && name.includes('Confirm USER B')) tests.push("pm.test('Other user requests remain', () => pm.expect(pm.response.json().count).to.be.greaterThan(0));");
  const preRequest = [];
  if (number === 3 && name === 'Register USER A and USER B') preRequest.push("pm.collectionVariables.set('userAEmail', 'pdf-user-a-'+Date.now()+'@example.com');");
  if (number === 3 && name === 'Register USER B') preRequest.push("pm.collectionVariables.set('userBEmail', 'pdf-user-b-'+Date.now()+'@example.com');");
  const tokens = { ADMIN: 'adminToken', USER: 'userAToken', USER_A: 'userAToken', USER_B: 'userBToken' };
  if (tokens[role]) preRequest.push(`pm.request.headers.upsert({key:'Cookie',value:'token='+pm.collectionVariables.get('${tokens[role]}')});`);
  return {
    name: `${String(number).padStart(2, '0')}. ${name}`,
    protocolProfileBehavior: { disableCookies: true },
    request: {
      method,
      header: body === null ? [] : [{ key: 'Content-Type', value: 'application/json' }],
      ...(body === null ? {} : { body: { mode: 'raw', raw: JSON.stringify(body, null, 2) } }),
      url: `{{baseUrl}}${route}`
    },
    description: `PDF acceptance case ${number}. Cookie role is selected automatically: ${role}. ${number === 8 ? 'This folder contains every invalid-value variant listed by the PDF.' : ''}`,
    event: [
      { listen: 'prerequest', script: { type: 'text/javascript', exec: preRequest } },
      { listen: 'test', script: { type: 'text/javascript', exec: tests } }
    ]
  };
};

const loginSetup = (label, emailVar, password, tokenVar) => ({
  name: label,
  protocolProfileBehavior: { disableCookies: true },
  request: { method: 'POST', header: [{ key: 'Content-Type', value: 'application/json' }], body: { mode: 'raw', raw: JSON.stringify({ email: `{{${emailVar}}}`, password }, null, 2) }, url: '{{baseUrl}}/api/auth/login' },
  event: [{ listen: 'test', script: { type: 'text/javascript', exec: [
    "pm.test('Login succeeded',()=>pm.response.to.have.status(200));",
    `const c=pm.response.headers.get('Set-Cookie')||''; const m=c.match(/token=([^;]+)/); if(m)pm.collectionVariables.set('${tokenVar}',m[1]);`
  ] } }]
});

const followUps = {
  3: [['Register USER B', 'POST', '/api/auth/register', 201, 'User registered successfully', { name: 'User B', email: '{{userBEmail}}', password: 'User@12345', age: 26 }, 'PUBLIC']],
  8: [
    ['Amount below minimum', { loanType: 'HOME', amount: 5000, tenureMonths: 48, purpose: 'Purchase a modest home' }],
    ['Amount above maximum', { loanType: 'HOME', amount: 20000000, tenureMonths: 48, purpose: 'Purchase a modest home' }],
    ['Tenure below minimum', { loanType: 'HOME', amount: 500000, tenureMonths: 5, purpose: 'Purchase a modest home' }],
    ['Tenure above maximum', { loanType: 'HOME', amount: 500000, tenureMonths: 361, purpose: 'Purchase a modest home' }],
    ['Fractional tenure', { loanType: 'HOME', amount: 500000, tenureMonths: 12.5, purpose: 'Purchase a modest home' }],
    ['Purpose too short', { loanType: 'HOME', amount: 500000, tenureMonths: 48, purpose: 'short' }]
  ].map(([label, body]) => [label, 'POST', '/api/requests', 400, 'Validation failed', body, 'USER']),
  26: [['Cancel cancelled request', 'PATCH', '/api/requests/{{requestId}}/cancel', 409, 'Request is already CANCELLED and cannot be changed', null, 'USER']],
  34: [['List users as USER', 'GET', '/api/users', 403, 'Access denied: ADMIN role required', null, 'USER']],
  36: [['Create USER B request to verify it survives USER A deletion', 'POST', '/api/requests', 201, 'Request created successfully', { loanType: 'PERSONAL', amount: 100000, tenureMonths: 24, purpose: 'Purchase household appliances' }, 'USER_B']],
  35: [
    ['Malformed user id', 'GET', '/api/users/123', 400, 'Invalid user id', null, 'ADMIN'],
    ['Unknown valid user id', 'GET', '/api/users/ffffffffffffffffffffffff', 404, 'User not found', null, 'ADMIN']
  ]
};

const folder = (record) => {
  const [number, name, , , , , , role] = record;
  const children = [item(record), ...(followUps[number] || []).map((followUp) => item([number, ...followUp]))];
  if (number === 3) children.push(loginSetup('Login USER A (save cookie for role-based cases)', 'userAEmail', 'User@12345', 'userAToken'), loginSetup('Login USER B (save cookie for role-based cases)', 'userBEmail', 'User@12345', 'userBToken'));
  return { name: `Case ${String(number).padStart(2, '0')}: ${name}`, description: `Run all requests in this case. Log in as the role stated on each request before sending it.`, item: children };
};

const collection = {
  info: {
    name: 'MERN-FSD Bank Requests - PDF Acceptance Cases',
    description: '42 acceptance cases from the Exercise 03 PDF, including the variants specified in the PDF. Create the admin with npm run create-admin first. Case 02 saves the admin ID and cookie; Case 03 creates two uniquely named users and saves their IDs/cookies. Each request applies the correct role cookie automatically. Request IDs are captured from creation responses, and USER A\'s saved cookie is reused in case 41 after cascade deletion.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
  },
  variable: [
    { key: 'baseUrl', value: 'http://localhost:5000' }, { key: 'adminId', value: '' },
    { key: 'userAId', value: '' }, { key: 'userBId', value: '' }, { key: 'requestId', value: '' },
    { key: 'reviewRequestId', value: '' }, { key: 'rejectRequestId', value: '' }
  ],
  item: cases.map((record) => {
    const entry = folder(record);
    if (record[0] === 31) entry.item.push(item([31, 'Reject another request (ADMIN)', 'PATCH', '/api/requests/{{rejectRequestId}}/status', 200, 'Request rejected successfully', { status: 'REJECTED', remarks: 'Income documents are incomplete' }, 'ADMIN']));
    if (record[0] === 38) entry.item.push(item([38, 'Confirm USER B requests remain (ADMIN)', 'GET', '/api/users/{{userBId}}/requests', 200, 'Requests fetched successfully', null, 'ADMIN']));
    return entry;
  })
};

fs.writeFileSync(path.join(__dirname, 'MERN-FSD-Bank-Requests.postman_collection.json'), `${JSON.stringify(collection, null, 2)}\n`);
