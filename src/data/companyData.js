export const COMPANY_INFO = {
  name: 'Schiray Technologies',
  shortName: 'Schiray',
  tagline: 'One Engineering Roof. Zero Hand-off Seams.',
  description:
    'Schiray Technologies designs and delivers connected products end to end—custom circuit boards, deterministic firmware, wireless links, companion apps, cloud telemetry, and industrial integration built by one unified engineering team.',
  emails: {
    enquiries: 'info@schiray.com',
    careers: 'jobs@schiray.com',
  },
  copyrightYear: new Date().getFullYear(),
};

export const NAV_LINKS = [
  { label: 'Architecture', href: '#architecture' },
  { label: 'Solutions', href: '#solutions' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Careers', href: '#careers' },
];

export const HERO_DATA = {
  eyebrow: 'Full-Stack Hardware & IoT Engineering',
  headline: 'One Engineering Roof. Zero Hand-off Seams.',
  subheadline:
    'Circuit design, RTOS firmware, BLE/Wi-Fi provisioning, mobile apps, cloud pipelines, and industrial security—engineered together from schematic to production fleet.',
  primaryCta: 'Start a Project',
  secondaryCta: 'Explore Architecture',
  stageNodes: [
    {
      id: 'pcb',
      label: 'PCB & Power',
      spec: '4-12L Impedance-Controlled · <12µA Sleep',
      detail: 'Schematic capture, mixed-signal layout, power rail sequencing, and bench bring-up.',
    },
    {
      id: 'firmware',
      label: 'RTOS Firmware',
      spec: 'FreeRTOS / Zephyr · Deterministic ISR',
      detail: 'Board support packages, HAL drivers, low-power state machines, and HIL test harnesses.',
    },
    {
      id: 'wireless',
      label: 'BLE / Wi-Fi',
      spec: 'BLE 5.3 · Matter · Sub-GHz Mesh',
      detail: 'RF antenna tuning, zero-friction onboarding, and real-time companion mobile UX.',
    },
    {
      id: 'cloud',
      label: 'OTA & Cloud',
      spec: 'mTLS + ECDSA Signed · <40ms Telemetry',
      detail: 'Authenticated fleet ingestion, device twins, diagnostics dashboards, and atomic OTA updates.',
    },
  ],
};

export const METRICS = [
  {
    value: '06',
    label: 'Core Disciplines',
    detail: 'Hardware, firmware, RF, mobile, cloud & industrial security',
  },
  {
    value: '05',
    label: 'Delivery Gates',
    detail: 'Structured checkpoints from architecture lock to production support',
  },
  {
    value: '01',
    label: 'Unified Team',
    detail: 'Zero vendor hand-off gaps between schematic and cloud API',
  },
  {
    value: '100%',
    label: 'Signed OTA Security',
    detail: 'Cryptographic boot verification and encrypted fleet transport',
  },
];

export const PROTOCOL_MARQUEE = [
  'STM32 & nRF52',
  'Multi-Layer Altium PCB',
  'FreeRTOS & Zephyr',
  'BLE 5.3 / Wi-Fi / Matter',
  'AWS IoT & MQTT',
  'Modbus / CAN / OPC-UA',
  'Hardware Root of Trust',
  'React Native & Native Apps',
];

export const CAPABILITIES = [
  {
    id: 'embedded-hardware',
    title: 'Embedded Hardware',
    eyebrow: '01 · Silicon & PCB',
    summary:
      'Custom schematics, multi-layer PCB layout, power integrity engineering, and rapid laboratory board bring-up.',
    specs: ['Altium Designer', 'Mixed-Signal & RF', 'DVT / EVT Bring-Up'],
    featured: true,
  },
  {
    id: 'firmware-software',
    title: 'Firmware & Software',
    eyebrow: '02 · Edge Runtime',
    summary:
      'Deterministic RTOS firmware, custom peripheral drivers, bootloaders, and automated hardware-in-the-loop test tooling.',
    specs: ['C / C++20', 'FreeRTOS / Zephyr', 'HIL Test Suites'],
    featured: false,
  },
  {
    id: 'wireless-mobile',
    title: 'Wireless & Mobile Apps',
    eyebrow: '03 · Edge-to-Pocket',
    summary:
      'Seamless BLE, Wi-Fi, and sub-GHz pairing flows paired with responsive iOS, Android, and cross-platform companion apps.',
    specs: ['BLE 5.3 / GATT', 'Wi-Fi Provisioning', 'iOS / Android'],
    featured: false,
  },
  {
    id: 'iot-applications',
    title: 'IoT Applications',
    eyebrow: '04 · Fleet & Cloud',
    summary:
      'Resilient device-to-cloud telemetry pipelines, fleet diagnostics dashboards, alerting rules, and staged OTA rollouts.',
    specs: ['MQTT / WebSockets', 'Time-Series Telemetry', 'Fleet OTA'],
    featured: true,
  },
  {
    id: 'industrial-integration',
    title: 'Industrial Integration',
    eyebrow: '05 · Plant Floor',
    summary:
      'Rugged sensor retrofits, legacy machine bridges, and deterministic fieldbus connectivity for factory and energy environments.',
    specs: ['Modbus RTU/TCP', 'CAN / J1939', 'OPC-UA Gateways'],
    featured: false,
  },
  {
    id: 'security-by-design',
    title: 'Security by Design',
    eyebrow: '06 · Zero Trust Edge',
    summary:
      'Hardware-backed device identity, encrypted edge-to-cloud transport, secure boot chains, and signed firmware rollbacks.',
    specs: ['Secure Boot', 'mTLS & X.509', 'Signed OTA'],
    featured: false,
  },
];

export const SOLUTION_PILLARS = [
  {
    id: 'hardware-firmware',
    label: 'Hardware & Firmware',
    tagline: 'Co-designed silicon, power rails, and deterministic edge runtime.',
    inputs: ['Product Requirements', 'Sensor & Power Budget', 'Mechanical Envelope'],
    core: 'Schematic-to-RTOS Co-Design',
    deliverables: ['Production Gerber & BOM', 'Signed Bootloader & HAL', 'HIL Bench Validation'],
    specs: [
      { key: 'MCU Targets', value: 'ARM Cortex-M / RISC-V / ESP32' },
      { key: 'Power Floor', value: '< 12 µA Deep Sleep' },
      { key: 'Verification', value: 'Thermal, EMI Pre-Scan & HIL' },
    ],
  },
  {
    id: 'wireless-iot',
    label: 'Wireless & IoT',
    tagline: 'Frictionless field onboarding from local radio link to global cloud fleet.',
    inputs: ['Radio Link Budget', 'Mobile UX Flows', 'Fleet Scale Targets'],
    core: 'Unified Radio-to-Cloud Pipeline',
    deliverables: ['Tuned RF Front-End', 'Companion Mobile App', 'Telemetry & OTA Console'],
    specs: [
      { key: 'Protocols', value: 'BLE 5.3 · Wi-Fi · Thread · Matter' },
      { key: 'Onboarding', value: '< 4s Zero-Touch Provisioning' },
      { key: 'Cloud Stack', value: 'MQTT · Device Twins · Staged OTA' },
    ],
  },
  {
    id: 'industrial-security',
    label: 'Industrial & Security',
    tagline: 'Hardened retrofits and zero-trust telemetry for mission-critical gear.',
    inputs: ['Legacy PLC / Fieldbus', 'Plant Network Policy', 'Compliance Targets'],
    core: 'Authenticated Edge Gateway',
    deliverables: ['Isolated Field Interface', 'Protocol Normalization', 'Signed Fleet Governance'],
    specs: [
      { key: 'Fieldbuses', value: 'Modbus · CAN · RS-485 · OPC-UA' },
      { key: 'Identity', value: 'Secure Element + X.509 mTLS' },
      { key: 'Resilience', value: 'Store-and-Forward Edge Buffer' },
    ],
  },
];

export const DELIVERY_PIPELINE = [
  {
    step: '01',
    title: 'Define',
    summary: 'Lock system architecture, electrical budgets, wireless topology, and security threat model.',
    artifact: 'System Architecture Spec & BOM Strategy',
    gate: 'Requirements & Risk Sign-Off',
    focus: 'Week 1–2 · Joint Discovery',
  },
  {
    step: '02',
    title: 'Design',
    summary: 'Execute schematic capture, PCB layout, firmware architecture, mobile wireframes, and cloud schemas in parallel.',
    artifact: 'Altium Layout, RTOS Stack & API Contract',
    gate: 'Schematic & Interface Freeze',
    focus: 'Week 3–6 · Co-Engineering',
  },
  {
    step: '03',
    title: 'Build & Test',
    summary: 'Bring up prototype boards, tune RF performance, run HIL regression suites, and validate end-to-end telemetry.',
    artifact: 'EVT/DVT Hardware + Automated Test Reports',
    gate: 'Bench, RF & Security Verification',
    focus: 'Week 7–12 · Lab Bring-Up',
  },
  {
    step: '04',
    title: 'Hand Over',
    summary: 'Deliver clean source repositories, manufacturing test jigs, calibration fixtures, and complete documentation.',
    artifact: 'Production Package, Repos & Factory Fixtures',
    gate: 'Pilot Run & IP Transfer',
    focus: 'Week 13–14 · Production Readiness',
  },
  {
    step: '05',
    title: 'Support',
    summary: 'Sustain fielded fleets with OTA release engineering, component lifecycle alternates, and feature iterations.',
    artifact: 'OTA Release Cadence & Sustaining SLA',
    gate: 'Post-Launch Fleet Health',
    focus: 'Ongoing · Lifecycle Partnership',
  },
];

export const OPEN_ROLES = [
  {
    id: 'embedded-firmware',
    title: 'Embedded Firmware Engineer',
    category: 'Firmware',
    location: 'Hybrid / Lab',
    summary:
      'Architect deterministic RTOS firmware, low-power drivers, and secure bootloaders across ARM Cortex-M and wireless SoCs.',
    stack: ['C / C++20', 'FreeRTOS', 'Zephyr', 'SPI / I2C / DMA'],
  },
  {
    id: 'hardware-pcb',
    title: 'Hardware & PCB Design Engineer',
    category: 'Hardware',
    location: 'On-site Lab',
    summary:
      'Own multi-layer schematic capture, impedance-controlled PCB layout, power integrity, and hands-on lab board bring-up.',
    stack: ['Altium', 'Power Integrity', 'RF Layout', 'Oscilloscope / VNA'],
  },
  {
    id: 'mobile-app',
    title: 'Mobile App Developer',
    category: 'Software',
    location: 'Hybrid',
    summary:
      'Build crisp companion mobile apps for BLE/Wi-Fi device provisioning, live sensor visualization, and firmware updates.',
    stack: ['React Native', 'Swift / Kotlin', 'BLE GATT', 'TypeScript'],
  },
  {
    id: 'iot-cloud',
    title: 'IoT & Cloud Engineer',
    category: 'Systems',
    location: 'Hybrid',
    summary:
      'Design high-throughput MQTT ingestion pipelines, device shadow state machines, fleet dashboards, and staged OTA orchestration.',
    stack: ['AWS IoT', 'MQTT / mTLS', 'Node / Go', 'Timescale / Postgres'],
  },
  {
    id: 'test-validation',
    title: 'Test & Validation Engineer',
    category: 'Hardware',
    location: 'On-site Lab',
    summary:
      'Develop automated hardware-in-the-loop rigs, factory end-of-line test fixtures, and pre-compliance EMI/RF verification.',
    stack: ['Python HIL', 'Pytest', 'LabVIEW / SCPI', 'RF & Thermal'],
  },
  {
    id: 'industrial-automation',
    title: 'Industrial Automation Engineer',
    category: 'Systems',
    location: 'Field + Lab',
    summary:
      'Bridge legacy PLCs, industrial sensors, and edge gateways using deterministic fieldbus protocols and secure edge buffering.',
    stack: ['Modbus', 'CAN / J1939', 'OPC-UA', 'Edge Gateways'],
  },
];

export const CONTACT_CONFIG = {
  enquiryEmail: 'info@schiray.com',
  careersEmail: 'jobs@schiray.com',
  projectScopes: [
    'Hardware & PCB',
    'Firmware',
    'Wireless & Mobile',
    'Full IoT System',
    'Industrial',
  ],
  footerLinks: [
    { label: 'Overview', href: '#hero' },
    { label: 'Architecture', href: '#architecture' },
    { label: 'Solutions', href: '#solutions' },
    { label: 'Capabilities', href: '#capabilities' },
    { label: 'Careers', href: '#careers' },
    { label: 'Contact', href: '#contact' },
  ],
};
