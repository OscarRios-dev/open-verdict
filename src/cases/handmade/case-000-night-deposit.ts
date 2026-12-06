import type { CaseDefinition } from '../../engine/types';

// Case 000 — a short, hand-authored case that proves the core loop.
// Every evidence id, deduction id and rule here is checked by tests/case-integrity.test.ts.

export const nightDeposit: CaseDefinition = {
  id: 'case-000',
  version: 1,
  title: 'The Night Deposit',
  category: 'Theft',
  difficulty: 1,
  estimatedMinutes: 15,
  tagline: '$18,400 gone from a locked safe. No forced entry. Three people with access.',
  briefing:
    'Calloway Hardware, Millbrook. On Tuesday at 07:05 the store manager opened up and found the office safe closed but empty. ' +
    "Monday's takings and the cash float, $18,400 in total, are gone. There is no sign of forced entry, and the alarm panel " +
    'has been out of service since Saturday. The owner, Gerald Calloway, is abroad. Three people had access to the store ' +
    'that week. Find out who took the money, how, when and why.',
  findings:
    'On Monday night, {{D_LEON|the clerk, Leon Abara, locked up at 22:05 and spent the night at the Rusty Anchor}}. ' +
    "At 23:36 {{D_CAR|the manager's silver Honda}} pulled into the rear lot. " +
    'At 23:42 the safe was opened {{D_CODE|with the manager’s personal code}}. ' +
    '{{D_MARTIN|Martin Calloway was crossing the Harlan Bridge at 23:31, too far away to be involved}}. ' +
    'Dana Pruitt told police {{C_ALIBI|she had been home all night. That was a lie}}. ' +
    '{{D_MOTIVE|She owed $17,950 in back rent, due that Friday}}. ' +
    '{{M_RETURN|The manager came back at night, emptied the safe herself and reported a theft in the morning.}}',
  people: [
    {
      id: 'P_DANA',
      name: 'Dana Pruitt',
      role: 'Store manager',
      description: '41. Nine years at the store. Opens and closes the office. Holds a personal safe code.',
    },
    {
      id: 'P_LEON',
      name: 'Leon Abara',
      role: 'Night stock clerk',
      description: '24. Eight months at the store. Closed the store on Monday night. Knows the shared closing code.',
    },
    {
      id: 'P_MARTIN',
      name: 'Martin Calloway',
      role: "Owner's son, assistant buyer",
      description: '33. Works irregular hours. Recently asked staff about cash procedures.',
    },
  ],
  evidence: [
    {
      id: 'E_REPORT',
      title: 'Police incident report',
      kind: 'report',
      summary: '$18,400 missing. No forced entry. Alarm out of service.',
      source: 'Millbrook PD, Officer R. Dunn, Tue 07:40',
      initiallyAvailable: true,
      body:
        'Reporting party: Dana Pruitt (store manager).\n' +
        'RP states she opened the store at 07:05 and found the office safe closed but empty. Missing: Monday takings and cash float, ' +
        '$18,400 in total.\n' +
        'No sign of forced entry at doors, windows or safe. Alarm panel out of service since Sat (repair work order #5521 pending).\n' +
        'Safe is an electronic keypad model with an access log.',
    },
    {
      id: 'E_SAFELOG',
      title: 'Safe access log',
      kind: 'record',
      summary: 'Keypad export, Mon–Tue. Records code slots, not names.',
      source: 'Exported from the safe keypad by Officer Dunn',
      initiallyAvailable: true,
      body:
        'MON 08:02  OPEN   slot 02\n' +
        'MON 08:06  CLOSE  slot 02\n' +
        'MON 21:56  OPEN   slot 03\n' +
        'MON 22:01  CLOSE  slot 03\n' +
        'MON 23:42  OPEN   slot 02\n' +
        'MON 23:47  CLOSE  slot 02\n' +
        'TUE 07:09  OPEN   slot 02',
    },
    {
      id: 'E_ROSTER',
      title: 'Safe code roster',
      kind: 'document',
      summary: 'Which code slot belongs to whom.',
      source: 'Office binder, page 3',
      initiallyAvailable: true,
      body:
        'Slot 01: G. Calloway (owner). Away in Lisbon until the 14th.\n' +
        'Slot 02: D. Pruitt (manager). Personal code.\n' +
        'Slot 03: Closing staff (shared). Changed monthly.\n\n' +
        'Personal codes are NOT to be shared with anyone.',
    },
    {
      id: 'E_DANA_STMT',
      title: 'Statement: Dana Pruitt',
      kind: 'statement',
      summary: '"I was at home the whole night."',
      source: 'Interview, Tue 08:15',
      initiallyAvailable: true,
      body:
        '"I left at six on Monday, as usual. Leon closed. I was at home the whole night. I live alone, so I suppose no one can ' +
        "confirm that. I didn't come back until seven the next morning.\n\n" +
        'Martin has been asking about the cash procedures lately. I thought that was strange."',
    },
    {
      id: 'E_LEON_STMT',
      title: 'Statement: Leon Abara',
      kind: 'statement',
      summary: '"Locked up at 22:05, went to the Rusty Anchor."',
      source: 'Interview, Tue 09:30',
      initiallyAvailable: true,
      body:
        '"I closed at ten. Counted the drawer, $18,400 with the float, and put it in the safe with the closing code. ' +
        'Locked up at 22:05 and walked to the Rusty Anchor. I was there until about one.\n\n' +
        'I don\'t drive. I take the bus."',
    },
    {
      id: 'E_MARTIN_STMT',
      title: 'Statement: Martin Calloway',
      kind: 'statement',
      summary: '"I drove to my sister\'s in Harlan that night."',
      source: 'Interview, Tue 11:00',
      initiallyAvailable: true,
      body:
        '"I haven\'t been in the store since last Wednesday. On Monday night I drove to my sister\'s in Harlan. I left around ' +
        'eleven and got there before midnight.\n\n' +
        'Yes, I owe some money. That doesn\'t make me a thief."',
    },
    {
      id: 'E_TAB',
      title: 'Bar tab: The Rusty Anchor',
      kind: 'record',
      summary: 'Tab #2231, "LEON". Opened 22:21, closed 00:54.',
      source: 'Provided by the bar manager',
      initiallyAvailable: true,
      body:
        'Tab #2231. Name on tab: LEON.\nOpened 22:21. Closed 00:54. 4 items.\n\n' +
        'Bartender\'s note: "Regular. Sat at the bar the whole time, watching the game."',
    },
    {
      id: 'E_CCTV',
      title: 'Rear lot camera, still frame',
      kind: 'photo',
      summary: 'Mon 23:36. Silver hatchback, partial plate "…K47".',
      source: 'Camera 2, rear parking lot',
      initiallyAvailable: true,
      body:
        'MON 23:36: A small silver hatchback enters the rear lot and parks by the staff door. Driver not visible.\n' +
        'Plate partially legible: "… K 4 7".\n' +
        'MON 23:51: The same car leaves.',
    },
    {
      id: 'E_PERMITS',
      title: 'Staff parking permits',
      kind: 'record',
      summary: 'Registered staff vehicles and plates.',
      source: 'HR file',
      initiallyAvailable: true,
      body:
        'D. Pruitt: silver Honda Fit, plate 7KDK47\n' +
        'M. Calloway: black Ford Ranger, plate 4MCR219\n' +
        'L. Abara: no vehicle registered',
    },
    {
      id: 'E_TOLL',
      title: 'Harlan Bridge toll record',
      kind: 'record',
      summary: 'Plate 4MCR219 crossed eastbound, Mon 23:31.',
      source: 'Regional toll authority, on police request',
      initiallyAvailable: true,
      body:
        'Plate 4MCR219. Harlan Bridge, eastbound lane 2. MON 23:31:08.\n\n' +
        'Note: the Harlan Bridge is a 35-minute drive from Millbrook.',
    },
    {
      id: 'E_DEBT',
      title: 'Collection letter: Martin Calloway',
      kind: 'document',
      summary: 'Silverline Credit: $5,200, 60 days overdue.',
      source: 'Handed over by Martin Calloway',
      initiallyAvailable: true,
      body:
        'Silverline Credit to Martin Calloway.\n\n' +
        '"Your balance of $5,200 is now 60 days overdue. Please contact us to arrange payment."',
    },
    {
      id: 'E_NOTICE',
      title: 'Final notice in the manager\'s desk',
      kind: 'document',
      summary: 'Northgate Property: arrears of $17,950, due Friday.',
      source: "Search of the manager's desk, Tue 14:20",
      initiallyAvailable: false,
      body:
        'Northgate Property Management to Dana Pruitt.\n\n' +
        '"FINAL NOTICE. Rent arrears of $17,950 must be paid in full by Friday 5 p.m., or eviction proceedings will begin."',
    },
  ],
  questions: [
    {
      id: 'Q_WHO',
      prompt: 'Who took the money?',
      kind: 'single',
      options: [
        { id: 'P_DANA', label: 'Dana Pruitt' },
        { id: 'P_LEON', label: 'Leon Abara' },
        { id: 'P_MARTIN', label: 'Martin Calloway' },
        { id: 'OUTSIDER', label: 'An outside intruder' },
      ],
    },
    {
      id: 'Q_HOW',
      prompt: 'How was the safe opened?',
      kind: 'single',
      options: [
        { id: 'FORCED', label: 'It was forced' },
        { id: 'SLOT03', label: 'With the shared closing code (slot 03)' },
        { id: 'SLOT02', label: "With the manager's personal code (slot 02)" },
        { id: 'SLOT01', label: "With the owner's code (slot 01)" },
      ],
    },
    {
      id: 'Q_WHEN',
      prompt: 'When was the money taken?',
      kind: 'single',
      options: [
        { id: 'T2200', label: 'Around 22:00, at closing' },
        { id: 'T2340', label: 'Around 23:40' },
        { id: 'T0100', label: 'Around 01:00' },
        { id: 'T0700', label: 'Shortly before 07:00' },
      ],
    },
    {
      id: 'Q_WHY',
      prompt: 'Why was it taken?',
      kind: 'single',
      options: [
        { id: 'GAMBLING', label: 'To pay off a credit debt' },
        { id: 'RENT', label: 'To pay overdue rent before an eviction' },
        { id: 'FRAME', label: "To frame the owner's son" },
        { id: 'INSURANCE', label: 'For an insurance claim' },
      ],
    },
    {
      id: 'Q_CLEARED',
      prompt: 'Who can be ruled out? (select all that apply)',
      kind: 'multi',
      options: [
        { id: 'P_DANA', label: 'Dana Pruitt' },
        { id: 'P_LEON', label: 'Leon Abara' },
        { id: 'P_MARTIN', label: 'Martin Calloway' },
      ],
    },
  ],
  truth: {
    deductions: [
      {
        id: 'D_CODE',
        tier: 'deduction',
        title: "Dana's code opened the safe at 23:42",
        text: 'The 23:42 opening used slot 02, the manager’s personal code. Whoever opened the safe that night used Dana Pruitt’s code.',
      },
      {
        id: 'D_CAR',
        tier: 'deduction',
        title: "Dana's car was behind the store at 23:36",
        text: 'The partial plate "…K47" and the silver hatchback match Dana Pruitt’s Honda Fit (7KDK47).',
      },
      {
        id: 'C_ALIBI',
        tier: 'contradiction',
        title: 'Dana was not home all night',
        text: 'Dana says she never left home, but her car was at the store from 23:36 to 23:51.',
      },
      {
        id: 'D_LEON',
        tier: 'deduction',
        title: 'Leon was at the bar from 22:21 to 00:54',
        text: 'The tab and the bartender confirm Leon’s account. He was at the Rusty Anchor during the 23:42 opening.',
      },
      {
        id: 'D_MARTIN',
        tier: 'deduction',
        title: "Martin's truck was 35 minutes away at 23:31",
        text: 'Plate 4MCR219 is Martin’s Ford Ranger. It crossed the Harlan Bridge at 23:31, so he could not reach the safe by 23:42.',
      },
      {
        id: 'D_MARTIN_DEBT',
        tier: 'deduction',
        title: 'Martin is under financial pressure',
        text: 'Martin owes $5,200 and admits it. That gives him a reason, but a reason is not proof.',
      },
      {
        id: 'D_MOTIVE',
        tier: 'deduction',
        title: 'Dana needed almost exactly the stolen amount',
        text: 'Dana owed $17,950 by Friday. The safe held $18,400.',
      },
      {
        id: 'M_RETURN',
        tier: 'master',
        title: 'The manager came back and opened the safe herself',
        text: 'Her code opened the safe while her car stood at the staff door, and she lied about where she was.',
      },
    ],
    rules: [
      {
        id: 'R_CODE',
        inputs: ['E_SAFELOG', 'E_ROSTER'],
        produces: 'D_CODE',
        feedback: 'Slot 02 belongs to the manager. Her personal code opened the safe at 23:42.',
        unlocks: ['E_NOTICE'],
      },
      {
        id: 'R_CAR',
        inputs: ['E_CCTV', 'E_PERMITS'],
        produces: 'D_CAR',
        feedback: 'Only one staff plate ends in K47.',
      },
      {
        id: 'R_ALIBI',
        inputs: ['D_CAR', 'E_DANA_STMT'],
        produces: 'C_ALIBI',
        feedback: 'Her statement and her car cannot both be true.',
      },
      {
        id: 'R_LEON',
        inputs: ['E_LEON_STMT', 'E_TAB'],
        produces: 'D_LEON',
        feedback: "The bar's records back up Leon's account.",
      },
      {
        id: 'R_MARTIN',
        inputs: ['E_TOLL', 'E_PERMITS'],
        produces: 'D_MARTIN',
        feedback: "The toll plate is Martin's truck.",
      },
      {
        id: 'R_MARTIN_DEBT',
        inputs: ['E_DEBT', 'E_MARTIN_STMT'],
        produces: 'D_MARTIN_DEBT',
        feedback: 'He owes money, and he says so himself.',
      },
      {
        id: 'R_MOTIVE',
        inputs: ['E_NOTICE', 'E_REPORT'],
        produces: 'D_MOTIVE',
        feedback: 'The amounts are almost the same.',
      },
      {
        id: 'R_RETURN',
        inputs: ['D_CODE', 'C_ALIBI'],
        produces: 'M_RETURN',
        feedback: 'Two facts, one explanation.',
      },
      {
        id: 'R_RETURN_ALT',
        inputs: ['D_CODE', 'D_CAR', 'E_DANA_STMT'],
        produces: 'M_RETURN',
        feedback: 'Her code, her car, and her own words.',
        partialHint: 'You are close. Her code, her car and what she told police belong together.',
      },
    ],
    hints: [
      {
        inputs: ['E_SAFELOG', 'E_DANA_STMT'],
        text: 'The log records code slots, not names. Who holds slot 02?',
      },
      {
        inputs: ['E_CCTV', 'E_DANA_STMT'],
        text: 'Only part of the plate is visible. Whose vehicle ends in K47?',
      },
      {
        inputs: ['E_TOLL', 'E_MARTIN_STMT'],
        text: 'The toll record lists only a plate. Whose vehicle is 4MCR219?',
      },
      {
        inputs: ['E_SAFELOG', 'E_LEON_STMT'],
        text: 'Slot 03 opened at 21:56 and closed at 22:01, which matches Leon’s account of closing. Something else happened later.',
      },
      {
        inputs: ['E_SAFELOG', 'E_CCTV'],
        text: 'Both happened just before midnight. Who do they point to?',
      },
    ],
    answers: [
      { questionId: 'Q_WHO', correct: ['P_DANA'], proofs: [['M_RETURN'], ['D_CODE', 'C_ALIBI']], weight: 3, critical: true },
      { questionId: 'Q_HOW', correct: ['SLOT02'], proofs: [['D_CODE']], weight: 2 },
      { questionId: 'Q_WHEN', correct: ['T2340'], proofs: [['D_CODE'], ['D_CAR']], weight: 1 },
      { questionId: 'Q_WHY', correct: ['RENT'], proofs: [['D_MOTIVE']], weight: 2 },
      { questionId: 'Q_CLEARED', correct: ['P_LEON', 'P_MARTIN'], proofs: [['D_LEON', 'D_MARTIN']], weight: 2 },
    ],
    solution:
      'Dana Pruitt was three months behind on her rent and facing eviction on Friday. On Monday night she drove back to the ' +
      'store, parked at the staff door at 23:36 and opened the safe with her own code at 23:42. The broken alarm meant no ' +
      'one would know, and she hoped the closing code and Martin’s known debts would draw suspicion away from her. In the ' +
      'morning she "found" the empty safe and called the police.',
  },
};
