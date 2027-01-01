export type LanguageMode = 'both' | 'ta' | 'en';

export interface BilingualEntry {
  ta: string;
  en: string;
}

export const STRINGS = {
  // App / Brand
  appName: { ta: 'சிவா இன்டர்நெட்', en: 'Shiva Internet' },
  appTagline: { ta: 'இ-சேவை மையம் (From 2005)', en: 'e-Sevai Center (From 2005)' },

  // Tabs
  tabHome: { ta: 'முகப்பு', en: 'Home' },
  tabServices: { ta: 'சேவைகள்', en: 'Services' },
  tabQuickPrint: { ta: 'பிரிண்ட்', en: 'Print' },
  tabTrack: { ta: 'டிராக்', en: 'Track' },
  tabContact: { ta: 'தொடர்பு', en: 'Contact' },

  // Home screen (PWA match)
  heroOnlineServicesTa: { ta: 'ஆன்லைன் சர்வீசஸ்', en: 'Apply Online' },
  heroOnlineServicesSub: { ta: 'Apply Online', en: 'e-Sevai, PAN, Ration & Certificates' },
  heroQuickUploadTa: { ta: 'ஆவணம் மட்டும் அனுப்ப', en: 'Quick Document Print' },
  heroQuickUploadSub: { ta: 'Quick Print / Upload', en: 'Share from WhatsApp or pick PDF/Photo' },
  heroTrackPill: { ta: 'ஆர்டர் டிராக்', en: 'Track Order' },
  heroTravelsPill: { ta: 'டிராவல்ஸ்', en: 'Travels' },
  shortcutPhotoTitle: { ta: 'பாஸ்போர்ட் போட்டோ', en: 'Passport Photo' },
  shortcutPhotoSub: { ta: 'Photo & Print', en: 'Passport, A5 & A4' },
  shortcutTravelsTitle: { ta: 'டிராவல் புக்கிங்', en: 'Travels Booking' },
  shortcutTravelsSub: { ta: 'Travels Booking', en: 'Auto, Car & Tempo' },
  payNowTitle: { ta: 'பணம் செலுத்த (Pay Now)', en: 'Pay Now (UPI / QR)' },
  payNowSub: { ta: 'UPI / QR Code மூலம் கட்டணம் செலுத்த', en: 'GPay / PhonePe / Paytm' },
  payWithUpiApp: {
    ta: 'UPI ஆப் மூலம் அனுப்ப (GPay / PhonePe)',
    en: 'Pay with UPI App (GPay / PhonePe)',
  },
  shareUpiId: { ta: 'நகலெடு / பகிர்', en: 'Share / Copy' },
  needHelpHeading: { ta: 'உதவி தேவையா?', en: 'Need Help?' },
  callBilingual: { ta: 'Call / அழைக்க', en: 'Call' },
  liveNotices: { ta: 'முக்கிய அறிவிப்புகள்', en: 'Live Notices' },
  popularServices: { ta: 'பரவலான சேவைகள்', en: 'Popular Services' },
  viewAll: { ta: 'அனைத்தும்', en: 'View All' },
  applyNowShort: { ta: 'விண்ணப்பி', en: 'Apply' },
  directSupport: { ta: 'நேரடி உதவி', en: 'Direct Support' },
  chatOnWhatsApp: { ta: 'WhatsApp-ல் பேச', en: 'Chat on WhatsApp' },
  openToday: { ta: 'இன்று திறந்துள்ளது', en: 'Open Today' },
  trustedSince: { ta: 'நம்பகமான சேவை • 2005 முதல்', en: 'Trusted Service Since 2005' },

  // Home / Services screen
  servicesHeaderSub: {
    ta: 'அரசு & ஆன்லைன் சேவைகள், கட்டணம் & தேவையான ஆவணங்கள்',
    en: 'Online & e-Sevai services, fees & required documents',
  },
  searchServicesPlaceholder: {
    ta: 'சேவை தேடு... / Search services (PAN, PF, EC...)',
    en: 'Search services (PAN, PF, Ration, EC...)',
  },
  allCategories: { ta: 'அனைத்தும்', en: 'All' },
  loadingServices: { ta: 'சேவைகள் ஏற்றப்படுகின்றன...', en: 'Loading services...' },
  cachedNotice: { ta: 'வேகமாக ஏற்றப்பட்டது (Cache)', en: 'Loaded from cache' },
  refreshing: { ta: 'புதுப்பிக்கப்படுகிறது...', en: 'Updating...' },
  offlineCachedBanner: {
    ta: 'இணையம் இல்லை — பழைய தகவல் காட்டப்படுகிறது',
    en: 'Offline — showing cached services',
  },
  servicesErrorTitle: {
    ta: 'சேவைகளைப் பெற முடியவில்லை',
    en: 'Could not load services',
  },
  retry: { ta: 'மீண்டும் முயற்சி', en: 'Retry' },
  noServicesFound: {
    ta: 'பொருந்தும் சேவைகள் இல்லை',
    en: 'No matching services found',
  },
  clearSearch: { ta: 'தேடலை அழி', en: 'Clear Search' },
  requiredDocs: { ta: 'தேவையான ஆவணங்கள்', en: 'Required Documents' },
  mandatory: { ta: 'கட்டாயம்', en: 'Mandatory' },
  optional: { ta: 'விருப்பம்', en: 'Optional' },
  serviceFee: { ta: 'சேவை கட்டணம்', en: 'Service Fee' },
  processingTime: { ta: 'கால அளவு', en: 'Processing Time' },
  applyOnWhatsApp: {
    ta: 'WhatsApp-ல் விண்ணப்பிக்க',
    en: 'Ask / Apply on WhatsApp',
  },
  callCenter: { ta: 'அழைக்க', en: 'Call' },
  close: { ta: 'மூடு', en: 'Close' },
  docsCountSuffix: { ta: 'ஆவணங்கள்', en: 'docs' },
  quickActionPrint: { ta: 'விரைவு பிரிண்ட்', en: 'Quick Print' },
  quickActionTrack: { ta: 'ஆர்டர் டிராக்', en: 'Track Order' },
  quickActionCall: { ta: 'அழைக்க', en: 'Call' },
  updatedAtPrefix: { ta: 'புதுப்பிப்பு:', en: 'Updated:' },

  // Quick Print screen
  printHeaderSub: {
    ta: 'PDF / புகைப்படம் அனுப்புங்கள் — உடனே பிரிண்ட் எடுப்போம்',
    en: 'Send PDF or photos directly to our shop printer',
  },
  sharedBannerTitle: {
    ta: 'மற்ற செயலியிலிருந்து ஃபைல் பெறப்பட்டது!',
    en: 'File received via Share!',
  },
  sharedBannerSub: {
    ta: 'கீழே உள்ள பிரிண்ட் விருப்பங்களைச் சரிபார்த்து அனுப்பவும்.',
    en: 'Review print options below and tap Send to Print.',
  },
  pickDocument: { ta: 'PDF / ஃபைல் தேர்வு', en: 'Pick PDF / File' },
  pickGallery: { ta: 'கேலரி புகைப்படம்', en: 'Gallery Photo' },
  openCamera: { ta: 'கேமரா ஸ்கேன்', en: 'Camera Scan' },
  selectedFilesTitle: { ta: 'தேர்ந்தெடுத்த ஃபைல்கள்', en: 'Selected Files' },
  maxFilesHint: {
    ta: 'அதிகபட்சம் 5 ஃபைல்கள் • ஒவ்வொன்றும் 15 MB வரை (PDF, JPG, PNG, WEBP)',
    en: 'Max 5 files • up to 15 MB each (PDF, JPG, PNG, WEBP)',
  },
  noFilesSelected: {
    ta: 'இன்னும் ஃபைல் எதுவும் தேர்ந்தெடுக்கவில்லை',
    en: 'No files selected yet',
  },
  noFilesHint: {
    ta: 'WhatsApp / Gmail-லிருந்து நேராக "Share -> Shiva Internet" என்றும் அனுப்பலாம்!',
    en: 'Tip: You can also share PDFs/images directly from WhatsApp or Gmail.',
  },
  printOptionsTitle: { ta: 'பிரிண்ட் விருப்பங்கள்', en: 'Print Options' },
  copiesLabel: { ta: 'நகல்கள் (Copies)', en: 'Copies' },
  colorModeLabel: { ta: 'பிரிண்ட் வகை', en: 'Color Mode' },
  modeBW: { ta: 'கருப்பு வெள்ளை', en: 'B&W' },
  modeColor: { ta: 'கலர்', en: 'Color' },
  sidesLabel: { ta: 'பக்கம்', en: 'Sides' },
  sideSingle: { ta: 'ஒரு பக்கம்', en: 'Single-sided' },
  sideDouble: { ta: 'இரு பக்கம்', en: 'Double-sided' },
  notesLabel: { ta: 'கூடுதல் குறிப்பு (விருப்பம்)', en: 'Notes (Optional)' },
  notesPlaceholder: {
    ta: 'உதா: பெயர், போன் எண், A4 / பாஸ்போர்ட் அளவு, பக்க எண்கள்...',
    en: 'e.g., Name, phone, A4 / passport size, specific pages...',
  },
  sendToPrint: { ta: 'பிரிண்ட் அனுப்பு', en: 'Send to Print' },
  uploading: { ta: 'பதிவேற்றப்படுகிறது...', en: 'Uploading...' },
  uploadSuccessTitle: {
    ta: 'பிரிண்ட் அனுப்பப்பட்டது!',
    en: 'Sent for Printing!',
  },
  uploadSuccessSub: {
    ta: 'உங்கள் ஃபைல் எங்கள் கடைக்கு வந்துவிட்டது. கீழே உள்ள கோடை காட்டி பெற்றுக்கொள்ளலாம்.',
    en: 'Your files reached our shop. Show the job code(s) below at the counter.',
  },
  sendAnother: { ta: 'மற்றொரு ஃபைல் அனுப்ப', en: 'Send Another File' },
  jobCodeLabel: { ta: 'ஜாப் கோட்', en: 'Job Code' },
  clearAll: { ta: 'அழி', en: 'Clear' },
  errNoFiles: {
    ta: 'குறைந்தபட்சம் ஒரு PDF அல்லது புகைப்படத்தைத் தேர்ந்தெடுக்கவும்.',
    en: 'Please select at least one PDF or image.',
  },
  errMaxFiles: {
    ta: 'ஒரே நேரத்தில் அதிகபட்சம் 5 ஃபைல்கள் மட்டுமே அனுப்ப முடியும்.',
    en: 'Maximum 5 files allowed at once.',
  },
  errCameraPermission: {
    ta: 'புகைப்படம் எடுக்க கேமரா அனுமதி தேவை.',
    en: 'Camera permission is required to scan documents.',
  },
  errGalleryPermission: {
    ta: 'புகைப்படம் தேர்ந்தெடுக்க கேலரி அனுமதி தேவை.',
    en: 'Photo library permission is required to pick images.',
  },

  // Track Order screen
  trackHeaderSub: {
    ta: 'Order ID மற்றும் 4-இலக்க PIN கொண்டு நிலை அறியலாம்',
    en: 'Check order status using your Order ID & 4-digit PIN',
  },
  privacyBanner: {
    ta: 'உங்கள் ஆவணப் பாதுகாப்பிற்கு Order ID (உதா: 7373494332-1) மற்றும் எங்கள் ஊழியர் வழங்கிய 4-இலக்க PIN இரண்டையும் உள்ளிடவும்.',
    en: 'For your privacy, enter both your Order ID (e.g., 7373494332-1) and the 4-digit PIN provided by our staff.',
  },
  orderIdLabel: { ta: 'Order ID / டிராக்கிங் எண்', en: 'Order ID / Tracking ID' },
  orderIdPlaceholder: { ta: 'எ.கா: 7373494332-1', en: 'e.g. 7373494332-1' },
  pinLabel: { ta: '4-இலக்க பாதுகாப்பு PIN', en: '4-digit Security PIN' },
  pinPlaceholder: { ta: '••••', en: '4 digits' },
  trackSubmit: { ta: 'நிலை அறி / Track', en: 'Verify & Track Order' },
  checkingOrder: { ta: 'சரிபார்க்கப்படுகிறது...', en: 'Verifying...' },
  needPinHelp: { ta: 'PIN மறந்ததா? WhatsApp-ல் கேட்க', en: 'Forgot PIN? Ask on WhatsApp' },
  errOrderIdRequired: {
    ta: 'உங்கள் Order ID-ஐ உள்ளிடவும் (உதா: 7373494332-1).',
    en: 'Please enter your Order ID (e.g., 7373494332-1).',
  },
  errPinInvalid: {
    ta: '4-இலக்க எண் PIN-ஐ சரியாக உள்ளிடவும்.',
    en: 'Please enter a valid 4-digit numeric PIN.',
  },
  verifiedSuccess: {
    ta: 'ஆர்டர் வெற்றிகரமாக சரிபார்க்கப்பட்டது',
    en: 'Order verified successfully',
  },
  trackAnother: { ta: 'வேறொரு ஆர்டர்', en: 'Track Another' },
  statusSubmitted: { ta: 'பதிவு செய்யப்பட்டது', en: 'Submitted' },
  statusInProgress: { ta: 'நடைபெறுகிறது', en: 'In Progress' },
  statusCompleted: { ta: 'முடிந்தது', en: 'Completed' },
  statusRejected: { ta: 'நிராகரிக்கப்பட்டது', en: 'Rejected' },
  statusActionNeeded: { ta: 'திருத்தம் தேவை', en: 'Action Needed' },
  readyToDownload: { ta: 'பதிவிறக்கம் செய்ய தயார்', en: 'Ready for Download' },
  downloadPdf: { ta: 'PDF பதிவிறக்கம்', en: 'Download PDF' },
  downloadNote: {
    ta: 'டிஜிட்டல் கையொப்பம் (e-Sign) பாதுகாப்பாக இருக்க அசல் PDF-ஆக திறக்கப்படும்.',
    en: 'Opens as original PDF so digital e-Sign signatures remain intact.',
  },
  noCompletedDocYet: {
    ta: 'முடிக்கப்பட்ட சான்றிதழ் இன்னும் பதிவேற்றப்படவில்லை. நிலை "Completed" ஆனதும் இங்கே கிடைக்கும்.',
    en: 'Completed certificate is not uploaded yet. Check back once status is Completed.',
  },
  applicantLabel: { ta: 'விண்ணப்பதாரர்', en: 'Applicant' },
  mobileLabel: { ta: 'மொபைல்', en: 'Mobile' },
  feeLabel: { ta: 'கட்டணம்', en: 'Fee' },
  lastUpdatedLabel: { ta: 'கடைசி புதுப்பிப்பு', en: 'Last Updated' },
  staffRemarks: { ta: 'மையக் குறிப்புகள்', en: 'Center / Staff Remarks' },
  submittedDocs: { ta: 'சமர்ப்பித்த ஆவணங்கள்', en: 'Submitted Documents' },
  paymentPending: {
    ta: 'இந்த விண்ணப்பத்திற்கு கட்டணம் நிலுவையில் உள்ளது.',
    en: 'Payment is still pending for this application.',
  },
  recentTracks: { ta: 'சமீபத்தில் பார்த்தவை', en: 'Recent Lookups' },
} as const satisfies Record<string, BilingualEntry>;

export type StringKey = keyof typeof STRINGS;

export function formatBilingual(entry: BilingualEntry, mode: LanguageMode): string {
  if (mode === 'ta') return entry.ta;
  if (mode === 'en') return entry.en;
  if (entry.ta === entry.en) return entry.en;
  return `${entry.ta} / ${entry.en}`;
}
