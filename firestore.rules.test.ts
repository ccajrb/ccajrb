// Security rule test cases verifying Dirty Dozen adversarial payloads against firestore.rules
export interface RuleTestCase {
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const DIRTY_DOZEN_TESTS: RuleTestCase[] = [
  {
    name: '01. Self-Admin Registration blocked',
    collectionPath: 'users/user_1',
    operation: 'create',
    auth: { uid: 'user_1', email: 'sec@school.edu.mx', email_verified: true },
    payload: { role: 'admin', active: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '02. Privilege Escalation Update blocked',
    collectionPath: 'users/user_1',
    operation: 'update',
    auth: { uid: 'user_1', email: 'sec@school.edu.mx', email_verified: true },
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '03. Shadow Ghost Field Injection blocked',
    collectionPath: 'secondaryProspects/sec_1',
    operation: 'create',
    auth: { uid: 'user_1', email: 'sec@school.edu.mx', email_verified: true },
    payload: { isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '04. Unverified Email Spoof blocked',
    collectionPath: 'users',
    operation: 'list',
    auth: { uid: 'spoof', email: 'ccajrbking@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '05. Cross-User PII Read blocked',
    collectionPath: 'users/other_uid',
    operation: 'get',
    auth: { uid: 'user_1', email: 'sec@school.edu.mx', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '06. Public Recovery Scraping blocked',
    collectionPath: 'recoveryRequests',
    operation: 'list',
    auth: { uid: 'user_1', email: 'sec@school.edu.mx', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '07. Pre-Resolved Recovery Ticket blocked',
    collectionPath: 'recoveryRequests/req_1',
    operation: 'create',
    auth: null,
    payload: { status: 'atendido', channel: 'whatsapp' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '08. ID Poisoning blocked',
    collectionPath: 'secondaryProspects/bad.id$123',
    operation: 'create',
    auth: { uid: 'user_1', email: 'sec@school.edu.mx', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '09. Client Timestamp Forgery blocked',
    collectionPath: 'secondaryProspects/sec_2',
    operation: 'create',
    auth: { uid: 'user_1', email: 'sec@school.edu.mx', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Immutable createdByUid Rewrite blocked',
    collectionPath: 'secondaryProspects/sec_2',
    operation: 'update',
    auth: { uid: 'user_1', email: 'sec@school.edu.mx', email_verified: true },
    payload: { createdByUid: 'other_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Cross-Campus Unauthorized Read blocked',
    collectionPath: 'secondaryProspects/sec_ramos',
    operation: 'get',
    auth: { uid: 'saltillo_staff', email: 'saltillo@school.edu.mx', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Unprivileged Recovery Status Update blocked',
    collectionPath: 'recoveryRequests/req_1',
    operation: 'update',
    auth: { uid: 'user_1', email: 'sec@school.edu.mx', email_verified: true },
    payload: { status: 'atendido' },
    expected: 'PERMISSION_DENIED',
  },
];
