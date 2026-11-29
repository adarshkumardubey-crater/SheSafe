import { EmergencyHelpline, SafePlaceCategory, SafetyTip, SafetyTipCategory } from '../types/shesafe';

export const INDIAN_EMERGENCY_HELPLINES: EmergencyHelpline[] = [
  {
    number: '112',
    title: 'National Emergency Response',
    subtitle: 'Police · Fire · Medical',
    description:
      'India’s unified emergency helpline (ERSS) for immediate police assistance, rescue, and life-threatening situations.',
    availabilityNote: 'Pan-India unified emergency number',
    category: 'Primary Response',
  },
  {
    number: '181',
    title: 'Women Helpline',
    subtitle: '24×7 Support & Distress',
    description:
      'Toll-free helpline for women facing violence, harassment, or distress, connecting to local Sakhi One Stop Centres.',
    availabilityNote: 'Operated by state women & child departments',
    category: 'Women Support',
  },
  {
    number: '102',
    title: 'Ambulance',
    subtitle: 'Emergency Medical Transport',
    description:
      'National ambulance service for urgent medical emergencies, maternity care, and hospital transport.',
    availabilityNote: 'Note: 108 also operates alongside 102 in several states',
    category: 'Medical',
  },
  {
    number: '101',
    title: 'Fire',
    subtitle: 'Fire & Rescue Services',
    description:
      'Direct emergency dispatch for fire outbreaks, gas leaks, trapped individuals, and structural hazards.',
    availabilityNote: 'Available across municipal fire stations',
    category: 'Fire & Rescue',
  },
  {
    number: '1930',
    title: 'Cybercrime Helpline',
    subtitle: 'Online Harassment & Financial Fraud',
    description:
      'National Cyber Crime Reporting helpline for UPI/banking scams, non-consensual imagery, blackmail, and online stalking.',
    availabilityNote: 'Managed by Ministry of Home Affairs (I4C)',
    category: 'Digital Safety',
  },
  {
    number: '1098',
    title: 'Child Helpline',
    subtitle: 'Childline India 24×7',
    description:
      'Emergency phone outreach service for children and adolescents in need of immediate care, protection, or rescue.',
    availabilityNote: 'Integrated with 112 ERSS in participating districts',
    category: 'Child Protection',
  },
];

export const SAFE_PLACE_CATEGORIES: SafePlaceCategory[] = [
  {
    id: 'police',
    title: 'Police Stations',
    subtitle: 'Nearest police stations & chowkis',
    mapsQuery: 'police station',
    iconName: 'shield',
  },
  {
    id: 'hospital',
    title: 'Hospitals',
    subtitle: '24-hour hospitals & emergency clinics',
    mapsQuery: 'hospital emergency',
    iconName: 'hospital',
  },
  {
    id: 'women-help',
    title: 'Women Help Centres',
    subtitle: 'Mahila Thana & Sakhi One Stop Centres',
    mapsQuery: 'women police station OR one stop centre',
    iconName: 'heart-handshake',
  },
  {
    id: 'transport',
    title: 'Safe Transport',
    subtitle: 'Metro stations, railway stations & bus stands',
    mapsQuery: 'metro station OR railway station OR bus stand',
    iconName: 'train',
  },
  {
    id: 'public',
    title: 'Public Places',
    subtitle: 'Civic centres, libraries & government offices',
    mapsQuery: 'government office OR community centre OR public library',
    iconName: 'landmark',
  },
  {
    id: 'markets',
    title: 'Markets and Shopping Areas',
    subtitle: 'Busy malls, commercial complexes & main markets',
    mapsQuery: 'shopping mall OR market',
    iconName: 'shopping-bag',
  },
];

export const SAFETY_TIPS_DATA: SafetyTip[] = [
  {
    id: 'ps-1',
    category: SafetyTipCategory.PERSONAL,
    title: 'Trust your instincts without hesitation',
    summary:
      'If a street, elevator, or conversation feels uncomfortable, leave immediately. Politeness should never override your personal boundary.',
    actionStep: 'Step into a well-lit shop, pharmacy, or security desk and call a trusted contact.',
  },
  {
    id: 'ps-2',
    category: SafetyTipCategory.PERSONAL,
    title: 'Keep your hands free while walking',
    summary:
      'Avoid looking down at your phone or wearing noise-cancelling earphones in both ears when walking alone, especially after dusk.',
    actionStep: 'Carry bags cross-body and keep keys or phone accessible in a front pocket.',
  },
  {
    id: 'ps-3',
    category: SafetyTipCategory.PERSONAL,
    title: 'Use a visible fake call to exit awkward spaces',
    summary:
      'Pretending someone is waiting for you right outside often deters persistent strangers without escalating confrontation.',
    actionStep: 'Trigger a 5-second Fake Call in SheSafe and speak loudly as if a family member is nearby.',
  },
  {
    id: 'ts-1',
    category: SafetyTipCategory.TRAVEL,
    title: 'Share cab plate and driver details before boarding',
    summary:
      'Before sitting inside an auto, taxi, or app-based cab, verify the registration number plate matches the booking and send a photo to your Safety Circle.',
    actionStep: 'Let the driver hear you mention your arrival location and ETA to someone on the phone.',
  },
  {
    id: 'ts-2',
    category: SafetyTipCategory.TRAVEL,
    title: 'Verify child-lock and door latches',
    summary:
      'Check that rear cab doors can open from the inside and confirm windows roll down cleanly before the trip begins.',
    actionStep: 'Sit behind the front passenger seat so you have a clear view of the road and quick exit access.',
  },
  {
    id: 'ts-3',
    category: SafetyTipCategory.TRAVEL,
    title: 'Set a Safe Journey arrival timer',
    summary:
      'Even on familiar evening commutes, setting an expected arrival time creates a clear check-in habit.',
    actionStep: 'Start a Safe Journey check-in before leaving and tap “I’ve Reached Safely” upon arrival.',
  },
  {
    id: 'os-1',
    category: SafetyTipCategory.ONLINE,
    title: 'Audit location tags on social posts',
    summary:
      'Posting real-time check-ins at your gym, cafe, or workplace reveals predictable daily routines to strangers.',
    actionStep: 'Disable automatic location tagging and share photos only after you have left the venue.',
  },
  {
    id: 'os-2',
    category: SafetyTipCategory.ONLINE,
    title: 'Preserve evidence and call 1930 promptly',
    summary:
      'For cyberstalking, blackmail, morphing, or UPI fraud, fast reporting improves account freezes and investigation.',
    actionStep: 'Take full screenshots with timestamps/URLs and dial 1930 or file at cybercrime.gov.in.',
  },
  {
    id: 'os-3',
    category: SafetyTipCategory.ONLINE,
    title: 'Lock down two-factor authentication',
    summary:
      'Use an authenticator app or PIN-protected SIM lock so nobody can hijack WhatsApp, banking, or email accounts.',
    actionStep: 'Enable WhatsApp two-step verification PIN and set a SIM card lock in phone settings.',
  },
  {
    id: 'pt-1',
    category: SafetyTipCategory.PUBLIC_TRANSPORT,
    title: 'Choose women’s coaches or staffed carriages',
    summary:
      'On metro lines and suburban trains across India, ride in the designated women’s coach or compartments near the guard/motorman.',
    actionStep: 'Wait near CCTV-monitored platform kiosks until the train arrives.',
  },
  {
    id: 'pt-2',
    category: SafetyTipCategory.PUBLIC_TRANSPORT,
    title: 'Sit near the driver or conductor on night buses',
    summary:
      'In late-evening city or intercity buses, front-row aisle seats keep you close to staff and exits.',
    actionStep: 'Confirm the bus route and final stop with the conductor before boarding.',
  },
  {
    id: 'pt-3',
    category: SafetyTipCategory.PUBLIC_TRANSPORT,
    title: 'Pre-plan last-mile transfers',
    summary:
      'Waiting alone outside poorly lit stations after 9 PM increases vulnerability while searching for autos.',
    actionStep: 'Check Nearby Safe Places before disembarking and arrange pickup inside the station concourse.',
  },
  {
    id: 'ep-1',
    category: SafetyTipCategory.PREPAREDNESS,
    title: 'Configure Emergency Contact & lock-screen ICE',
    summary:
      'Responders or bystanders can help faster when your primary contact is saved both in SheSafe and on your phone’s lock-screen emergency info.',
    actionStep: 'Save your trusted person in Safety Circle and add them to Android Medical/Emergency info.',
  },
  {
    id: 'ep-2',
    category: SafetyTipCategory.PREPAREDNESS,
    title: 'Learn Android’s native hardware SOS shortcut',
    summary:
      'Most Android phones allow pressing the power button 5 times quickly (or 3 times on older models) to trigger emergency calling.',
    actionStep: 'Verify your device’s native Emergency SOS shortcut in Android Settings → Safety & Emergency.',
  },
  {
    id: 'ep-3',
    category: SafetyTipCategory.PREPAREDNESS,
    title: 'Keep a compact power bank and offline landmarks',
    summary:
      'Low battery or weak mobile data can disable GPS apps when you need them most.',
    actionStep: 'Carry a charged 5000mAh mini power bank and note nearby metro stations or main road names.',
  },
];
