import type { CaseDefinition } from '../../engine/types';

// Case 000 — short hand-made case that teaches the loop: search → connect → solve.
// Checked by tests/engine.test.ts (validateCase must return no errors).

export const nightDeposit: CaseDefinition = {
  id: 'case-000',
  version: 2,
  title: 'The Empty Safe',
  category: 'Theft',
  difficulty: 1,
  estimatedMinutes: 15,
  hints: 3,
  tagline: '$18,400 vanished from a locked safe overnight. Nothing was broken.',
  briefing:
    'Someone emptied the safe at Calloway Hardware during the night. $18,400 is gone and nothing was broken. ' +
    'Only three people could get in. Search the places, collect clues and connect them to find out who did it.',
  findings:
    'On Monday night, {{D_LEON|Leon was at the Rusty Anchor bar until 12:54 AM}}. ' +
    'At 11:36 PM {{D_CAR|Dana’s silver car}} parked behind the store. ' +
    'At 11:42 PM the safe was opened {{D_CODE|with Dana’s secret code}}. ' +
    '{{D_MARTIN|Martin was driving over Harlan Bridge, 35 minutes away}}. ' +
    'Dana told the police {{C_ALIBI|she was home all night, but that was a lie}}. ' +
    '{{D_MOTIVE|She had to pay $17,950 by Friday}}. ' +
    '{{M_RETURN|So Dana came back at night, took the money and pretended it was stolen.}}',
  people: [
    {
      id: 'P_DANA',
      name: 'Dana Pruitt',
      role: 'Store manager',
      look: { skin: '#c99a7b', hair: '#3b2a20', hairStyle: 'bun', shirt: '#5a6b7d' },
    },
    {
      id: 'P_LEON',
      name: 'Leon Abara',
      role: 'Night clerk',
      look: { skin: '#7a5238', hair: '#1c1612', hairStyle: 'curly', shirt: '#8a5a44' },
    },
    {
      id: 'P_MARTIN',
      name: 'Martin Calloway',
      role: "The owner's son",
      look: { skin: '#e0b896', hair: '#a8743f', hairStyle: 'short', shirt: '#4c5a3f' },
    },
  ],
  locations: [
    {
      id: 'L_OFFICE',
      name: 'Store office',
      scene: 'office',
      intro: 'The safe is here. Look around.',
      requires: [],
      decor: [{ spot: 'clock', text: 'The clock says 7:40 AM. The police just arrived.' }],
    },
    {
      id: 'L_LOT',
      name: 'Parking lot',
      scene: 'lot',
      intro: 'The back of the store, where staff park.',
      requires: [],
      decor: [{ spot: 'dumpster', text: 'Just empty cardboard boxes.' }],
    },
    {
      id: 'L_INTERVIEW',
      name: 'Interview room',
      scene: 'interview',
      intro: 'Everyone who could get into the store is here. Tap someone to hear their story.',
      requires: [],
    },
    {
      id: 'L_BAR',
      name: 'The Rusty Anchor',
      scene: 'bar',
      intro: 'Leon says he was here. Was he?',
      requires: ['E_LEON_STMT'],
      lockedHint: 'Someone mentioned this place. Talk to everyone first.',
      decor: [{ spot: 'jukebox', text: 'It only plays one song. Over and over.' }],
    },
    {
      id: 'L_TOLL',
      name: 'Harlan Bridge toll',
      scene: 'toll',
      intro: 'Every car that crosses the bridge gets photographed.',
      requires: ['E_MARTIN_STMT'],
      lockedHint: 'Someone says they drove somewhere that night. Talk to everyone first.',
    },
    {
      id: 'L_DESK',
      name: "Dana's desk",
      scene: 'desk',
      intro: 'The police can search this now.',
      requires: ['D_CODE'],
      lockedHint: "You need a good reason to search someone's desk. Find out whose code opened the safe.",
      decor: [{ spot: 'photo', text: 'A photo of Dana and her dog at the beach.' }],
    },
  ],
  evidence: [
    {
      id: 'E_REPORT',
      title: 'Police report',
      icon: 'report',
      startsOnBoard: true,
      fact: '**$18,400** gone. **Nothing broken.**',
      body:
        'Tuesday, 7:40 AM.\n\nDana Pruitt opened the store and found the safe **empty**.\n' +
        'Missing: **$18,400** in cash.\nNo broken doors, windows or locks.\nThe alarm has been broken since Saturday.',
    },
    {
      id: 'E_SAFELOG',
      title: 'Safe log',
      icon: 'safe',
      foundAt: { location: 'L_OFFICE', spot: 'safe' },
      fact: 'Opened at **11:42 PM** with code **slot 02**',
      body:
        'The safe saves every time it opens.\n\n' +
        'Mon 8:02 AM   opened   slot 02\n' +
        'Mon 9:56 PM   opened   slot 03\n' +
        'Mon 10:01 PM  closed   slot 03\n' +
        'Mon **11:42 PM**  opened   **slot 02**\n' +
        'Mon 11:47 PM  closed   slot 02\n' +
        'Tue 7:09 AM   opened   slot 02',
    },
    {
      id: 'E_ROSTER',
      title: 'Safe code list',
      icon: 'binder',
      foundAt: { location: 'L_OFFICE', spot: 'binder' },
      fact: '**Slot 02** is **Dana’s** secret code',
      body:
        'Slot 01: Gerald Calloway (owner). On holiday.\n' +
        '**Slot 02: Dana Pruitt (manager). Secret, never share!**\n' +
        'Slot 03: Closing staff code.',
    },
    {
      id: 'E_PERMITS',
      title: 'Staff cars',
      icon: 'car',
      foundAt: { location: 'L_OFFICE', spot: 'cabinet' },
      fact: 'Dana: silver car **…K47** · Martin: truck **…219** · Leon: **no car**',
      body:
        'Dana Pruitt: **silver** Honda, plate 7KD**K47**\n' +
        'Martin Calloway: black truck, plate 4MCR**219**\n' +
        'Leon Abara: **no car** (takes the bus)',
    },
    {
      id: 'E_CCTV',
      title: 'Camera photo',
      icon: 'camera',
      foundAt: { location: 'L_LOT', spot: 'camera' },
      fact: '**11:36 PM**: a **silver** car, plate **…K47**',
      body:
        'Back parking lot camera.\n\n**11:36 PM**: a small **silver** car parks by the staff door.\n' +
        'Plate: "… **K 4 7**". Driver not visible.\n11:51 PM: the car leaves.',
    },
    {
      id: 'E_DANA_STMT',
      title: "Dana's story",
      icon: 'speech',
      foundAt: { location: 'L_INTERVIEW', spot: 'P_DANA' },
      fact: '"I was **home all night**."',
      body: '"I left at six, like always. I was **home all night**. I live alone, so nobody saw me. I came back at seven in the morning."',
    },
    {
      id: 'E_LEON_STMT',
      title: "Leon's story",
      icon: 'speech',
      foundAt: { location: 'L_INTERVIEW', spot: 'P_LEON' },
      fact: '"I locked up and went to **the Rusty Anchor**."',
      body: '"I put the money in the safe at ten and locked up. Then I walked to **the Rusty Anchor** and stayed until about one. I don\'t have a car."',
    },
    {
      id: 'E_MARTIN_STMT',
      title: "Martin's story",
      icon: 'speech',
      foundAt: { location: 'L_INTERVIEW', spot: 'P_MARTIN' },
      fact: '"I drove to **Harlan** that night."',
      body: '"I haven\'t been in the store all week. On Monday night I drove my truck to my sister\'s house in **Harlan**. Yes, I owe some money. That doesn\'t make me a thief!"',
    },
    {
      id: 'E_DEBT',
      title: "Martin's letter",
      icon: 'letter',
      foundAt: { location: 'L_INTERVIEW', spot: 'folder' },
      fact: 'Martin owes **$5,200**',
      body: 'Silverline Credit to Martin Calloway:\n\n"You owe us **$5,200**. Please pay soon."',
    },
    {
      id: 'E_TAB',
      title: 'Bar receipt',
      icon: 'receipt',
      foundAt: { location: 'L_BAR', spot: 'counter' },
      fact: '**Leon** was here **10:21 PM – 12:54 AM**',
      body: 'The Rusty Anchor. Receipt #2231.\nName: **LEON**\nOpened **10:21 PM**, closed **12:54 AM**.\n\nBartender: "He sat right here all night, watching the game."',
    },
    {
      id: 'E_TOLL',
      title: 'Bridge photo',
      icon: 'toll',
      foundAt: { location: 'L_TOLL', spot: 'screen' },
      fact: 'Truck **…219** crossed at **11:31 PM**',
      body: 'Harlan Bridge toll camera.\n\nBlack truck, plate 4MCR**219**, crossed at **11:31 PM**.\n\nHarlan Bridge is **35 minutes** from the store.',
    },
    {
      id: 'E_NOTICE',
      title: 'Letter in the drawer',
      icon: 'letter',
      foundAt: { location: 'L_DESK', spot: 'drawer' },
      fact: 'Dana must pay **$17,950** by **Friday**',
      body: 'Northgate Apartments to Dana Pruitt:\n\n"FINAL NOTICE. Pay **$17,950** by **Friday**, or you must move out."',
    },
  ],
  questions: [
    {
      id: 'Q_WHO',
      short: 'Who?',
      prompt: 'Who took the money?',
      kind: 'single',
      options: [
        { id: 'P_DANA', label: 'Dana Pruitt', person: 'P_DANA' },
        { id: 'P_LEON', label: 'Leon Abara', person: 'P_LEON' },
        { id: 'P_MARTIN', label: 'Martin Calloway', person: 'P_MARTIN' },
      ],
    },
    {
      id: 'Q_HOW',
      short: 'How?',
      prompt: 'How was the safe opened?',
      kind: 'single',
      options: [
        { id: 'FORCED', label: 'It was broken open' },
        { id: 'SLOT03', label: 'With the closing code (slot 03)' },
        { id: 'SLOT02', label: "With Dana's secret code (slot 02)" },
        { id: 'SLOT01', label: "With the owner's code (slot 01)" },
      ],
    },
    {
      id: 'Q_WHEN',
      short: 'When?',
      prompt: 'When was the money taken?',
      kind: 'single',
      options: [
        { id: 'T2200', label: 'Around 10 PM' },
        { id: 'T2340', label: 'Around 11:40 PM' },
        { id: 'T0100', label: 'Around 1 AM' },
        { id: 'T0700', label: 'Just before 7 AM' },
      ],
    },
    {
      id: 'Q_WHY',
      short: 'Why?',
      prompt: 'Why did they do it?',
      kind: 'single',
      options: [
        { id: 'GAMBLING', label: 'To pay a $5,200 debt' },
        { id: 'RENT', label: 'To pay the rent before Friday' },
        { id: 'FRAME', label: 'To get someone else in trouble' },
        { id: 'INSURANCE', label: 'To trick the insurance' },
      ],
    },
    {
      id: 'Q_CLEARED',
      short: 'Innocent?',
      prompt: 'Who is innocent? (pick all)',
      kind: 'multi',
      options: [
        { id: 'P_DANA', label: 'Dana Pruitt', person: 'P_DANA' },
        { id: 'P_LEON', label: 'Leon Abara', person: 'P_LEON' },
        { id: 'P_MARTIN', label: 'Martin Calloway', person: 'P_MARTIN' },
      ],
    },
  ],
  truth: {
    deductions: [
      { id: 'D_CODE', tier: 'deduction', title: "Dana's code opened the safe", text: 'The safe opened at 11:42 PM with slot 02. Slot 02 is Dana’s secret code.' },
      { id: 'D_CAR', tier: 'deduction', title: "Dana's car was at the store", text: 'The silver car with plate …K47 is Dana’s. It was behind the store at 11:36 PM.' },
      { id: 'C_ALIBI', tier: 'contradiction', title: 'Dana lied!', text: 'She said she was home all night, but her car was at the store at 11:36 PM.' },
      { id: 'D_LEON', tier: 'deduction', title: 'Leon was at the bar', text: 'From 10:21 PM to 12:54 AM. He was not at the safe at 11:42 PM.' },
      { id: 'D_MARTIN', tier: 'deduction', title: 'Martin was far away', text: 'His truck crossed Harlan Bridge at 11:31 PM, 35 minutes from the store.' },
      { id: 'D_MARTIN_DEBT', tier: 'deduction', title: 'Martin needs money', text: 'He owes $5,200. That is a reason, but it is not proof.' },
      { id: 'D_MOTIVE', tier: 'deduction', title: 'Dana needed the money', text: 'She had to pay $17,950 by Friday. Almost exactly what was taken.' },
      { id: 'M_RETURN', tier: 'master', title: 'Dana came back and opened the safe', text: 'Her code, her car, and her lie all point to the same person.' },
    ],
    rules: [
      { id: 'R_CODE', inputs: ['E_SAFELOG', 'E_ROSTER'], produces: 'D_CODE', feedback: 'Slot 02 is Dana’s code! Now you can search her desk.' },
      { id: 'R_CAR', inputs: ['E_CCTV', 'E_PERMITS'], produces: 'D_CAR', feedback: 'Only one staff car ends in K47.' },
      { id: 'R_ALIBI', inputs: ['D_CAR', 'E_DANA_STMT'], produces: 'C_ALIBI', feedback: 'Her story and her car can’t both be true.' },
      { id: 'R_LEON', inputs: ['E_LEON_STMT', 'E_TAB'], produces: 'D_LEON', feedback: 'The receipt proves Leon’s story.' },
      { id: 'R_MARTIN', inputs: ['E_TOLL', 'E_PERMITS'], produces: 'D_MARTIN', feedback: 'Truck …219 is Martin’s.' },
      { id: 'R_MARTIN_DEBT', inputs: ['E_DEBT', 'E_MARTIN_STMT'], produces: 'D_MARTIN_DEBT', feedback: 'He owes money. But owing money isn’t proof.' },
      { id: 'R_MOTIVE', inputs: ['E_NOTICE', 'E_REPORT'], produces: 'D_MOTIVE', feedback: '$17,950 and $18,400. Almost the same!' },
      { id: 'R_RETURN', inputs: ['D_CODE', 'C_ALIBI'], produces: 'M_RETURN', feedback: 'Her code opened the safe, and she lied about where she was.' },
      {
        id: 'R_RETURN_ALT',
        inputs: ['D_CODE', 'D_CAR', 'E_DANA_STMT'],
        produces: 'M_RETURN',
        feedback: 'Her code, her car, and her own words.',
        partialHint: 'Close! Her code, her car and her story belong together.',
      },
    ],
    hints: [
      { inputs: ['E_SAFELOG', 'E_DANA_STMT'], text: 'Close! The log shows a code number, not a name. Who owns slot 02?' },
      { inputs: ['E_CCTV', 'E_DANA_STMT'], text: 'Close! Whose car ends in K47?' },
      { inputs: ['E_TOLL', 'E_MARTIN_STMT'], text: 'Close! Whose truck ends in 219?' },
      { inputs: ['E_SAFELOG', 'E_LEON_STMT'], text: 'Slot 03 at 10 PM matches Leon locking up. Something happened later…' },
      { inputs: ['E_SAFELOG', 'E_CCTV'], text: 'Both happened just before midnight. Who do they point to?' },
    ],
    answers: [
      { questionId: 'Q_WHO', correct: ['P_DANA'], proofs: [['M_RETURN'], ['D_CODE', 'C_ALIBI']], weight: 3, critical: true },
      { questionId: 'Q_HOW', correct: ['SLOT02'], proofs: [['D_CODE']], weight: 2 },
      { questionId: 'Q_WHEN', correct: ['T2340'], proofs: [['D_CODE'], ['D_CAR']], weight: 1 },
      { questionId: 'Q_WHY', correct: ['RENT'], proofs: [['D_MOTIVE']], weight: 2 },
      { questionId: 'Q_CLEARED', correct: ['P_LEON', 'P_MARTIN'], proofs: [['D_LEON', 'D_MARTIN']], weight: 2 },
    ],
    solution:
      'Dana owed $17,950 in rent and had to pay by Friday. On Monday night she drove back to the store, parked by the staff ' +
      'door at 11:36 PM and opened the safe with her own secret code at 11:42 PM. The alarm was broken, so she thought no one ' +
      'would know. In the morning she "found" the empty safe and called the police, hoping everyone would blame Leon or Martin.',
  },
};
