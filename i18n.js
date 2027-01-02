// AJUA Careers AI V1.8 - UI translations (English, Tamil, Hindi, Urdu).
// Keys are the English UI strings themselves: t("Search") returns the
// translation for the chosen language, or the English text unchanged
// when a translation is missing, so a raw key is never shown. Job and
// company listing content is never translated here; it stays exactly
// as the source provides it. Language choice is a non-sensitive
// preference kept in localStorage ("ajua-language").
(function (global) {
  "use strict";

  var STORAGE_KEY = "ajua-language";
  var LOCALES = [
    { id: "en", name: "English", dir: "ltr" },
    { id: "ta", name: "தமிழ்", dir: "ltr" },
    { id: "hi", name: "हिन्दी", dir: "ltr" },
    { id: "ur", name: "اردو", dir: "rtl" },
  ];

  var DICTS = {
    ta: {
      "Workspace": "பணியிடம்", "Overview": "முகப்பு", "Find jobs": "வேலை தேடு",
      "Saved jobs": "சேமித்த வேலைகள்", "Companies": "நிறுவனங்கள்",
      "Applications": "விண்ணப்பங்கள்", "Resume & profile": "CV & விவரம்",
      "AI agents": "AI உதவியாளர்கள்", "Storage & privacy": "சேமிப்பு & தனியுரிமை",
      "Preferences": "விருப்பங்கள்", "Demo operations": "Demo செயல்பாடுகள்",
      "Account & settings": "கணக்கு & அமைப்புகள்", "Account": "கணக்கு",
      "Sign in": "உள்நுழை", "Sign out": "வெளியேறு", "Cloud account": "Cloud கணக்கு",
      "Guest preview": "விருந்தினர் முன்னோட்டம்", "Free to use": "இலவசமாகப் பயன்படுத்தலாம்",
      "Language": "மொழி", "Search": "தேடு", "Save": "சேமி", "Cancel": "ரத்து",
      "Remove": "நீக்கு", "Delete": "அழி", "Edit": "மாற்று", "View": "பார்",
      "Close": "மூடு", "Loading…": "ஏற்றுகிறது…", "Loading": "ஏற்றுகிறது",
      "Your cloud workspace: live jobs, saved roles and application tracking.":
        "உங்கள் cloud பணியிடம்: நேரடி வேலைகள், சேமித்த வேலைகள், விண்ணப்ப நிலை.",
      "Guest preview with fictional examples. Sign in for live jobs and cloud sync.":
        "கற்பனை உதாரணங்களுடன் விருந்தினர் முன்னோட்டம். நேரடி வேலைகளுக்கு உள்நுழையவும்.",
      "Find the right role, with AI by your side.": "AI உதவியுடன் சரியான வேலையைக் கண்டறியுங்கள்.",
      "Live remote listings, device-only original CVs, and AI drafting from your reviewed facts only.":
        "நேரடி வேலைப் பட்டியல்கள், உங்கள் சாதனத்தில் மட்டும் அசல் CV, உங்கள் விவரங்களிலிருந்து மட்டும் AI எழுத்து.",
      "Fictional job discovery in guest preview. Sign in for live listings, cloud sync and AI drafting.":
        "விருந்தினர் முன்னோட்டத்தில் கற்பனை வேலைகள். நேரடி வேலைகளுக்கு உள்நுழையவும்.",
      "Find live jobs": "நேரடி வேலைகளைத் தேடு", "Explore AI agents": "AI உதவியாளர்களைப் பார்",
      "Cloud synced": "Cloud-இல் சேமிக்கப்பட்டது", "Local shortlist": "உள்ளூர் பட்டியல்",
      "Local tracking only": "உள்ளூர் கண்காணிப்பு மட்டும்", "AI assistant": "AI உதவியாளர்",
      "Profile": "விவரம்", "Started": "தொடங்கப்பட்டது", "Not set": "அமைக்கவில்லை",
      "Local workspace": "உள்ளூர் பணியிடம்", "Cloud profile": "Cloud விவரம்",
      "Skills": "திறன்கள்", "Your workspace": "உங்கள் பணியிடம்",
      "Live jobs via Remotive and Arbeitnow": "Remotive, Arbeitnow வழியாக நேரடி வேலைகள்",
      "Company search by type and country, with published contacts":
        "வகை, நாடு வாரியாக நிறுவனத் தேடல், வெளியிடப்பட்ட தொடர்புகளுடன்",
      "Saved jobs and applications sync to cloud": "சேமித்த வேலைகளும் விண்ணப்பங்களும் cloud-இல் சேமிக்கப்படும்",
      "AI drafting from your reviewed facts": "உங்கள் விவரங்களிலிருந்து AI எழுத்து",
      "Original CV files stay on this device": "அசல் CV கோப்புகள் இந்தச் சாதனத்தில் மட்டும் இருக்கும்",
      "One search across live listings from Remotive and Arbeitnow.":
        "Remotive, Arbeitnow நேரடிப் பட்டியல்களில் ஒரே தேடல்.",
      "Review your shortlist.": "உங்கள் தேர்ந்த பட்டியலைப் பாருங்கள்.",
      "Ask your AI": "உங்கள் AI-யிடம் கேளுங்கள்",
      "What job are you looking for?": "எந்த வேலையைத் தேடுகிறீர்கள்?",
      "Tap a suggestion to search real listings:": "உண்மையான வேலைகளைத் தேட ஒரு பரிந்துரையைத் தொடுங்கள்:",
      "AI summary of these results": "இந்த முடிவுகளின் AI சுருக்கம்",
      "Live jobs": "நேரடி வேலைகள்", "Search live jobs": "நேரடி வேலைகளைத் தேடு",
      "Keyword (e.g. draftsman, engineer, designer)": "முக்கியச் சொல் (எ.கா. draftsman, engineer)",
      "Country / city (optional)": "நாடு / நகரம் (விருப்பம்)",
      "Country / city": "நாடு / நகரம்", "Keyword": "முக்கியச் சொல்",
      "Loading live jobs…": "நேரடி வேலைகள் ஏற்றுகிறது…",
      "Search live jobs from around the world.": "உலகம் முழுவதும் நேரடி வேலைகளைத் தேடுங்கள்.",
      "Other countries / remote below": "மற்ற நாடுகள் / remote கீழே",
      "Explain match": "பொருத்தத்தை விளக்கு", "Track application": "விண்ணப்பத்தைக் கண்காணி",
      "Save job": "வேலையைச் சேமி", "Remove saved job": "சேமித்த வேலையை நீக்கு",
      "Remote": "Remote", "Live listing": "நேரடிப் பட்டியல்", "All": "அனைத்தும்",
      "Saved live jobs": "சேமித்த நேரடி வேலைகள்",
      "Synced to your cloud workspace. Applying opens the listing on the source site.":
        "Cloud-இல் சேமிக்கப்பட்டது. விண்ணப்பிக்க மூலத் தளத்தில் திறக்கும்.",
      "No saved live jobs yet. Use the star on a live listing to save it here.":
        "இன்னும் சேமித்த வேலைகள் இல்லை. வேலையில் உள்ள நட்சத்திரத்தை அழுத்திச் சேமியுங்கள்.",
      "Find real companies by type and country, with every published way to reach them.":
        "வகை, நாடு வாரியாக உண்மையான நிறுவனங்கள் — அவற்றை அடையும் எல்லா வழிகளுடன்.",
      "Find companies": "நிறுவனங்களைக் கண்டறி",
      "Step 1 — What type of company?": "படி 1 — என்ன வகை நிறுவனம்?",
      "Company type (construction-related first)": "நிறுவன வகை (கட்டுமானம் முதலில்)",
      "Keyword (required for Other; optional to narrow, e.g. steel)":
        "முக்கியச் சொல் (Other-க்கு அவசியம்; எ.கா. steel)",
      "Step 2 — Which country?": "படி 2 — எந்த நாடு?",
      "Country name": "நாட்டின் பெயர்", "Worldwide (all countries)": "உலகம் முழுவதும் (எல்லா நாடுகளும்)",
      "Step 3 — Search": "படி 3 — தேடு", "Search companies": "நிறுவனங்களைத் தேடு",
      "Results show every published way to reach each company: HR / recruitment email first, then company email; where no email is published, website only — plus phone, address and map when available. We never invent emails.":
        "ஒவ்வொரு நிறுவனத்தையும் அடையும் வழிகள்: முதலில் HR email, பிறகு நிறுவன email; email இல்லையென்றால் website மட்டும் — phone, முகவரி, map இருந்தால் அவையும். நாங்கள் email-ஐக் கற்பனை செய்ய மாட்டோம்.",
      "Choose a company type and country above, then press Search companies. Example: MEP + United Arab Emirates.":
        "மேலே நிறுவன வகையும் நாடும் தேர்ந்து, Search அழுத்துங்கள். எ.கா. MEP + United Arab Emirates.",
      "Companies hiring now (from live listings)": "இப்போது ஆள் எடுக்கும் நிறுவனங்கள் (நேரடிப் பட்டியல்களிலிருந்து)",
      "Checking live listings…": "நேரடிப் பட்டியல்களைப் பார்க்கிறது…",
      "Press Search above and hiring companies for that type will also appear here.":
        "மேலே Search அழுத்துங்கள், அந்த வகையில் ஆள் எடுக்கும் நிறுவனங்களும் இங்கே வரும்.",
      "Your saved companies": "நீங்கள் சேமித்த நிறுவனங்கள்",
      "Add company": "நிறுவனம் சேர்", "Search your saved companies": "சேமித்த நிறுவனங்களில் தேடு",
      "Company / location": "நிறுவனம் / இடம்", "Import CSV": "CSV இறக்குமதி",
      "Export companies CSV": "நிறுவன CSV ஏற்றுமதி",
      "HR / recruitment email": "HR / ஆள் எடுக்கும் email", "Careers email": "Careers email",
      "Company email": "நிறுவன email",
      "No email published — website only.": "Email வெளியிடப்படவில்லை — website மட்டும்.",
      "No email or website published.": "Email-உம் website-உம் வெளியிடப்படவில்லை.",
      "No email or website recorded.": "Email-உம் website-உம் பதிவாகவில்லை.",
      "Website": "Website", "Careers page": "Careers பக்கம்", "Phone": "Phone",
      "Apply by email": "Email மூலம் விண்ணப்பி", "Save company": "நிறுவனத்தைச் சேமி",
      "Saved": "சேமிக்கப்பட்டது", "View on map": "Map-இல் பார்",
      "View jobs": "வேலைகளைப் பார்", "Open listing": "பட்டியலைத் திற",
      "Not specified": "குறிப்பிடவில்லை", "Saved by you": "நீங்கள் சேமித்தது",
      "Fictional example": "கற்பனை உதாரணம்", "Source": "மூலம்",
      "Construction-related": "கட்டுமானம் தொடர்பானவை", "Other industries": "மற்ற துறைகள்",
      "Construction (general)": "கட்டுமானம் (பொது)",
      "MEP (Mechanical, Electrical, Plumbing)": "MEP (Mechanical, Electrical, Plumbing)",
      "Civil": "Civil", "HVAC / Air conditioning": "HVAC / குளிர்சாதனம்",
      "Electrical": "மின்சாரம்", "Plumbing": "குழாய் வேலை",
      "Fit-out / Interior": "Fit-out / உள் அலங்காரம்", "Architecture": "கட்டிட வடிவமைப்பு",
      "Engineering consultancy": "பொறியியல் ஆலோசனை", "Building materials": "கட்டிடப் பொருட்கள்",
      "Oil & Gas": "எண்ணெய் & எரிவாயு", "Marine / Shipping": "கடல் / கப்பல்",
      "Manufacturing / Industrial": "உற்பத்தி / தொழிற்சாலை", "IT / Software": "IT / மென்பொருள்",
      "Healthcare": "மருத்துவம்", "Hospitality / Hotels": "விருந்தோம்பல் / ஹோட்டல்",
      "Retail / Trading": "சில்லறை / வணிகம்", "Logistics / Transport": "சரக்கு / போக்குவரத்து",
      "Education": "கல்வி", "Finance / Banking": "நிதி / வங்கி",
      "Other (type a keyword)": "மற்றவை (முக்கியச் சொல் எழுதுங்கள்)",
      "Track applications you submit on source sites. Synced to your cloud workspace.":
        "மூலத் தளங்களில் செய்த விண்ணப்பங்களைக் கண்காணியுங்கள். Cloud-இல் சேமிக்கப்படும்.",
      "Tracked applications": "கண்காணிக்கும் விண்ணப்பங்கள்", "Add application": "விண்ணப்பம் சேர்",
      "Role / company": "வேலை / நிறுவனம்", "Status": "நிலை", "Date": "தேதி",
      "Actions": "செயல்கள்", "Listing": "பட்டியல்",
      "No tracked applications yet. Add one, or track a saved/live job.":
        "இன்னும் விண்ணப்பங்கள் இல்லை. ஒன்றைச் சேருங்கள் அல்லது வேலையைக் கண்காணியுங்கள்.",
      "Edit application": "விண்ணப்பத்தை மாற்று", "Job title": "வேலைப் பெயர்",
      "Company": "நிறுவனம்", "Job link (optional)": "வேலை இணைப்பு (விருப்பம்)",
      "Date applied / planned": "விண்ணப்பித்த / திட்டமிட்ட தேதி", "Notes": "குறிப்புகள்",
      "Save to cloud": "Cloud-இல் சேமி", "Planned": "திட்டமிட்டது", "Draft": "வரைவு",
      "Approved": "ஒப்புதல்", "Interview": "நேர்காணல்", "Offer": "வேலை வாய்ப்பு",
      "Rejected": "நிராகரிக்கப்பட்டது", "Withdrawn": "திரும்பப் பெற்றது", "Closed": "முடிந்தது",
      "Profile syncs to your cloud workspace. Original CV files always stay on this device; only the primary reviewed text syncs.":
        "விவரம் cloud-இல் சேமிக்கப்படும். அசல் CV இந்தச் சாதனத்தில் மட்டும்; முக்கிய உரை மட்டும் cloud-க்குப் போகும்.",
      "Professional details": "தொழில் விவரங்கள்", "Full name": "முழுப் பெயர்",
      "Contact email (browser only)": "தொடர்பு email (browser-இல் மட்டும்)",
      "Current country / city": "இப்போது இருக்கும் நாடு / நகரம்",
      "Years of experience": "அனுபவ ஆண்டுகள்", "Preferred job location": "விரும்பும் வேலை இடம்",
      "Education": "கல்வி", "Skills / reviewed experience": "திறன்கள் / அனுபவம்",
      "Save profile to cloud": "விவரத்தை cloud-இல் சேமி", "Save profile": "விவரத்தைச் சேமி",
      "AI draft from my profile": "என் விவரத்திலிருந்து AI வரைவு",
      "Cover letter draft": "Cover letter வரைவு",
      "Device resume vault": "சாதன CV பெட்டகம்",
      "Add original PDF / DOCX": "அசல் PDF / DOCX சேர்", "Add files": "கோப்புகளைச் சேர்",
      "Review text": "உரையைப் பார்", "Use for search": "தேடலுக்குப் பயன்படுத்து",
      "Set primary": "முக்கியமாக அமை", "Download": "பதிவிறக்கு",
      "No resumes saved to this workspace.": "இங்கே CV எதுவும் சேமிக்கப்படவில்லை.",
      "Review and edit this draft, then send it yourself from your own email app. Nothing is sent automatically. Remember to attach your CV.":
        "இந்த வரைவைப் பார்த்து மாற்றி, உங்கள் email app-இலிருந்து நீங்களே அனுப்புங்கள். தானாக எதுவும் அனுப்பப்படாது. CV-ஐ இணைக்க மறக்காதீர்கள்.",
      "To (HR / company email)": "பெறுநர் (HR / நிறுவன email)", "Subject": "தலைப்பு",
      "Message": "செய்தி", "Copy draft": "வரைவை நகலெடு", "Download .txt": ".txt பதிவிறக்கு",
      "Open in my email app": "என் email app-இல் திற",
      "Connect your AI agents here, or use the built-in AJUA AI, for job search help, CV drafting and match explanations.":
        "உங்கள் AI உதவியாளர்களை இங்கே இணையுங்கள், அல்லது உள்ளமைந்த AJUA AI-ஐப் பயன்படுத்துங்கள் — வேலை தேடல், CV எழுத்து, பொருத்த விளக்கத்துக்கு.",
      "Available": "கிடைக்கிறது", "Connected": "இணைக்கப்பட்டது", "Connect": "இணை",
      "Not connected": "இணைக்கப்படவில்லை", "Coming soon": "விரைவில் வரும்",
      "Manage connection": "இணைப்பை நிர்வகி", "Hide connection": "இணைப்பை மறை",
      "Hide connect options": "விருப்பங்களை மறை",
      "Option 1 — Connect account": "விருப்பம் 1 — கணக்கை இணை",
      "Option 2 — Connect with API key": "விருப்பம் 2 — API key மூலம் இணை",
      "Available now": "இப்போது கிடைக்கிறது", "Model": "Model",
      "Connect & save": "இணைத்துச் சேமி", "Use this AI": "இந்த AI-ஐப் பயன்படுத்து",
      "Test connection": "இணைப்பைச் சோதி", "Remove key": "Key-ஐ நீக்கு",
      "Use AJUA AI": "AJUA AI-ஐப் பயன்படுத்து", "How to use": "எப்படிப் பயன்படுத்துவது",
      "Connect — coming soon": "இணை — விரைவில் வரும்",
      "All connectable AI agents are connected. Open the Connected tab to manage them.":
        "இணைக்கக்கூடிய எல்லா AI-களும் இணைக்கப்பட்டுவிட்டன. Connected பகுதியில் நிர்வகியுங்கள்.",
      "Connecting your own AI is unavailable in this browser.":
        "இந்த browser-இல் உங்கள் AI-ஐ இணைக்க முடியாது.",
      "Cloud workspace quota and device resume vault.": "Cloud இடம் மற்றும் சாதன CV பெட்டகம்.",
      "Cloud quota": "Cloud இடம்", "Your data": "உங்கள் தரவு",
      "Export my cloud data": "என் cloud தரவை ஏற்றுமதி செய்",
      "Request account deletion by email": "Email மூலம் கணக்கு நீக்கக் கேள்",
      "Manage resumes": "CV-களை நிர்வகி",
      "Your search and application preferences. Nothing is ever sent automatically.":
        "உங்கள் தேடல், விண்ணப்ப விருப்பங்கள். எதுவும் தானாக அனுப்பப்படாது.",
      "Application mode": "விண்ணப்ப முறை", "Search only": "தேடல் மட்டும்",
      "Match & draft": "பொருத்தம் & வரைவு", "Review before apply": "விண்ணப்பிக்கும் முன் பார்",
      "Preferred salary / currency": "விரும்பும் சம்பளம் / நாணயம்",
      "Language preference": "மொழி விருப்பம்", "Save preferences": "விருப்பங்களைச் சேமி",
      "Sign in with your verified email to use your cloud workspace.":
        "Cloud பணியிடத்துக்கு உறுதிப்படுத்திய email மூலம் உள்நுழையுங்கள்.",
      "Devices": "சாதனங்கள்", "Revoke": "ரத்து செய்", "No devices loaded yet.":
        "இன்னும் சாதனங்கள் ஏற்றப்படவில்லை.",
      "Browse as guest": "விருந்தினராகப் பார்",
      "Email": "Email", "Password": "கடவுச்சொல்", "Create account": "கணக்கு உருவாக்கு",
      "Forgot password": "கடவுச்சொல் மறந்துவிட்டது",
      "Open AJUA Careers AI": "AJUA Careers AI-ஐத் திற",
      "Privacy policy": "தனியுரிமைக் கொள்கை", "Terms of use": "பயன்பாட்டு விதிகள்",
      "Skip to content": "உள்ளடக்கத்துக்குச் செல்",
      "Toggle navigation": "பட்டியலைத் திற/மூடு",
      "Add job": "வேலை சேர்", "Industry": "துறை", "Employment type": "வேலை வகை",
      "All industries": "எல்லாத் துறைகளும்", "All types": "எல்லா வகைகளும்",
      "All modes": "எல்லா முறைகளும்", "Work mode": "வேலை முறை", "Sort": "வரிசை",
      "Newest first": "புதியது முதலில்", "Full-time": "முழு நேரம்",
      "Part-time": "பகுதி நேரம்", "Contract": "ஒப்பந்தம்", "On-site": "நேரில்",
      "Hybrid": "கலப்பு", "Hide expired records": "காலாவதியானவற்றை மறை",
      "No matching jobs.": "பொருந்தும் வேலைகள் இல்லை.",
      "Fictional listing": "கற்பனைப் பட்டியல்", "Manual / unverified": "கையால் சேர்த்தது / உறுதியாகாதது",
      "Expired": "காலாவதி", "Unverified": "உறுதியாகாதது",
      "Edit job": "வேலையை மாற்று", "Save job": "வேலையைச் சேமி",
      "Edit company": "நிறுவனத்தை மாற்று", "Company name": "நிறுவனப் பெயர்",
      "Location": "இடம்", "Official website": "அதிகாரப்பூர்வ website",
      "Published HR / recruitment email": "வெளியிடப்பட்ட HR email",
      "Career email": "Career email", "General corporate email": "பொது நிறுவன email",
      "Phone (optional)": "Phone (விருப்பம்)", "Evidence URL": "சான்று இணைப்பு",
      "Prepare application": "விண்ணப்பம் தயாரி", "Hide": "மறை",
    },
    hi: {
      "Workspace": "कार्यक्षेत्र", "Overview": "मुख्य पृष्ठ", "Find jobs": "नौकरी खोजें",
      "Saved jobs": "सहेजी नौकरियाँ", "Companies": "कंपनियाँ",
      "Applications": "आवेदन", "Resume & profile": "CV और प्रोफ़ाइल",
      "AI agents": "AI सहायक", "Storage & privacy": "भंडारण और गोपनीयता",
      "Preferences": "पसंद", "Demo operations": "Demo कार्य",
      "Account & settings": "खाता और सेटिंग", "Account": "खाता",
      "Sign in": "साइन इन करें", "Sign out": "साइन आउट करें", "Cloud account": "Cloud खाता",
      "Guest preview": "मेहमान झलक", "Free to use": "मुफ़्त उपयोग",
      "Language": "भाषा", "Search": "खोजें", "Save": "सहेजें", "Cancel": "रद्द करें",
      "Remove": "हटाएँ", "Delete": "मिटाएँ", "Edit": "बदलें", "View": "देखें",
      "Close": "बंद करें", "Loading…": "लोड हो रहा है…", "Loading": "लोड हो रहा है",
      "Your cloud workspace: live jobs, saved roles and application tracking.":
        "आपका cloud कार्यक्षेत्र: लाइव नौकरियाँ, सहेजी नौकरियाँ और आवेदन स्थिति।",
      "Guest preview with fictional examples. Sign in for live jobs and cloud sync.":
        "काल्पनिक उदाहरणों के साथ मेहमान झलक। लाइव नौकरियों के लिए साइन इन करें।",
      "Find the right role, with AI by your side.": "AI की मदद से सही नौकरी खोजें।",
      "Live remote listings, device-only original CVs, and AI drafting from your reviewed facts only.":
        "लाइव नौकरी सूची, मूल CV केवल आपके डिवाइस पर, और आपकी जानकारी से ही AI लेखन।",
      "Fictional job discovery in guest preview. Sign in for live listings, cloud sync and AI drafting.":
        "मेहमान झलक में काल्पनिक नौकरियाँ। लाइव नौकरियों के लिए साइन इन करें।",
      "Find live jobs": "लाइव नौकरियाँ खोजें", "Explore AI agents": "AI सहायक देखें",
      "Cloud synced": "Cloud में सहेजा गया", "Local shortlist": "स्थानीय सूची",
      "Local tracking only": "केवल स्थानीय निगरानी", "AI assistant": "AI सहायक",
      "Profile": "प्रोफ़ाइल", "Started": "शुरू किया", "Not set": "तय नहीं",
      "Local workspace": "स्थानीय कार्यक्षेत्र", "Cloud profile": "Cloud प्रोफ़ाइल",
      "Skills": "कौशल", "Your workspace": "आपका कार्यक्षेत्र",
      "Live jobs via Remotive and Arbeitnow": "Remotive और Arbeitnow से लाइव नौकरियाँ",
      "Company search by type and country, with published contacts":
        "प्रकार और देश के अनुसार कंपनी खोज, प्रकाशित संपर्कों के साथ",
      "Saved jobs and applications sync to cloud": "सहेजी नौकरियाँ और आवेदन cloud में सहेजे जाते हैं",
      "AI drafting from your reviewed facts": "आपकी जानकारी से AI लेखन",
      "Original CV files stay on this device": "मूल CV फ़ाइलें इसी डिवाइस पर रहती हैं",
      "One search across live listings from Remotive and Arbeitnow.":
        "Remotive और Arbeitnow की लाइव सूची में एक ही खोज।",
      "Review your shortlist.": "अपनी चुनी सूची देखें।",
      "Ask your AI": "अपने AI से पूछें",
      "What job are you looking for?": "आप कौन-सी नौकरी खोज रहे हैं?",
      "Tap a suggestion to search real listings:": "असली नौकरियाँ खोजने के लिए सुझाव दबाएँ:",
      "AI summary of these results": "इन परिणामों का AI सारांश",
      "Live jobs": "लाइव नौकरियाँ", "Search live jobs": "लाइव नौकरियाँ खोजें",
      "Keyword (e.g. draftsman, engineer, designer)": "मुख्य शब्द (जैसे draftsman, engineer)",
      "Country / city (optional)": "देश / शहर (वैकल्पिक)",
      "Country / city": "देश / शहर", "Keyword": "मुख्य शब्द",
      "Loading live jobs…": "लाइव नौकरियाँ लोड हो रही हैं…",
      "Search live jobs from around the world.": "दुनिया भर की लाइव नौकरियाँ खोजें।",
      "Other countries / remote below": "अन्य देश / remote नीचे",
      "Explain match": "मेल समझाएँ", "Track application": "आवेदन देखें",
      "Save job": "नौकरी सहेजें", "Remove saved job": "सहेजी नौकरी हटाएँ",
      "Remote": "Remote", "Live listing": "लाइव सूची", "All": "सभी",
      "Saved live jobs": "सहेजी लाइव नौकरियाँ",
      "Synced to your cloud workspace. Applying opens the listing on the source site.":
        "Cloud में सहेजा गया। आवेदन के लिए मूल साइट खुलेगी।",
      "No saved live jobs yet. Use the star on a live listing to save it here.":
        "अभी कोई सहेजी नौकरी नहीं। नौकरी पर तारा दबाकर सहेजें।",
      "Find real companies by type and country, with every published way to reach them.":
        "प्रकार और देश के अनुसार असली कंपनियाँ — उन तक पहुँचने के हर प्रकाशित तरीके के साथ।",
      "Find companies": "कंपनियाँ खोजें",
      "Step 1 — What type of company?": "चरण 1 — किस प्रकार की कंपनी?",
      "Company type (construction-related first)": "कंपनी प्रकार (निर्माण पहले)",
      "Keyword (required for Other; optional to narrow, e.g. steel)":
        "मुख्य शब्द (Other के लिए ज़रूरी; जैसे steel)",
      "Step 2 — Which country?": "चरण 2 — कौन-सा देश?",
      "Country name": "देश का नाम", "Worldwide (all countries)": "पूरी दुनिया (सभी देश)",
      "Step 3 — Search": "चरण 3 — खोजें", "Search companies": "कंपनियाँ खोजें",
      "Results show every published way to reach each company: HR / recruitment email first, then company email; where no email is published, website only — plus phone, address and map when available. We never invent emails.":
        "हर कंपनी तक पहुँचने के तरीके: पहले HR email, फिर कंपनी email; email न हो तो केवल website — साथ में phone, पता और map जब उपलब्ध हो। हम email नहीं बनाते।",
      "Choose a company type and country above, then press Search companies. Example: MEP + United Arab Emirates.":
        "ऊपर कंपनी प्रकार और देश चुनकर Search दबाएँ। उदाहरण: MEP + United Arab Emirates।",
      "Companies hiring now (from live listings)": "अभी भर्ती करने वाली कंपनियाँ (लाइव सूची से)",
      "Checking live listings…": "लाइव सूची देख रहे हैं…",
      "Press Search above and hiring companies for that type will also appear here.":
        "ऊपर Search दबाएँ, उस प्रकार में भर्ती करने वाली कंपनियाँ भी यहाँ आएँगी।",
      "Your saved companies": "आपकी सहेजी कंपनियाँ",
      "Add company": "कंपनी जोड़ें", "Search your saved companies": "सहेजी कंपनियों में खोजें",
      "Company / location": "कंपनी / स्थान", "Import CSV": "CSV लाएँ",
      "Export companies CSV": "कंपनी CSV भेजें",
      "HR / recruitment email": "HR / भर्ती email", "Careers email": "Careers email",
      "Company email": "कंपनी email",
      "No email published — website only.": "Email प्रकाशित नहीं — केवल website।",
      "No email or website published.": "Email और website प्रकाशित नहीं।",
      "No email or website recorded.": "Email और website दर्ज नहीं।",
      "Website": "Website", "Careers page": "Careers पृष्ठ", "Phone": "Phone",
      "Apply by email": "Email से आवेदन करें", "Save company": "कंपनी सहेजें",
      "Saved": "सहेजा गया", "View on map": "Map पर देखें",
      "View jobs": "नौकरियाँ देखें", "Open listing": "सूची खोलें",
      "Not specified": "बताया नहीं", "Saved by you": "आपने सहेजा",
      "Fictional example": "काल्पनिक उदाहरण", "Source": "स्रोत",
      "Construction-related": "निर्माण से जुड़े", "Other industries": "अन्य उद्योग",
      "Construction (general)": "निर्माण (सामान्य)",
      "MEP (Mechanical, Electrical, Plumbing)": "MEP (Mechanical, Electrical, Plumbing)",
      "Civil": "Civil", "HVAC / Air conditioning": "HVAC / एयर कंडीशनिंग",
      "Electrical": "बिजली", "Plumbing": "पाइप का काम",
      "Fit-out / Interior": "Fit-out / अंदरूनी सजावट", "Architecture": "भवन डिज़ाइन",
      "Engineering consultancy": "इंजीनियरिंग सलाह", "Building materials": "निर्माण सामग्री",
      "Oil & Gas": "तेल और गैस", "Marine / Shipping": "समुद्री / जहाज़",
      "Manufacturing / Industrial": "निर्माण / कारखाना", "IT / Software": "IT / सॉफ़्टवेयर",
      "Healthcare": "चिकित्सा", "Hospitality / Hotels": "आतिथ्य / होटल",
      "Retail / Trading": "खुदरा / व्यापार", "Logistics / Transport": "सामान / परिवहन",
      "Education": "शिक्षा", "Finance / Banking": "वित्त / बैंक",
      "Other (type a keyword)": "अन्य (मुख्य शब्द लिखें)",
      "Track applications you submit on source sites. Synced to your cloud workspace.":
        "मूल साइटों पर किए आवेदन देखें। Cloud में सहेजा जाता है।",
      "Tracked applications": "देखे जा रहे आवेदन", "Add application": "आवेदन जोड़ें",
      "Role / company": "नौकरी / कंपनी", "Status": "स्थिति", "Date": "तारीख़",
      "Actions": "कार्य", "Listing": "सूची",
      "No tracked applications yet. Add one, or track a saved/live job.":
        "अभी कोई आवेदन नहीं। एक जोड़ें या नौकरी देखें।",
      "Edit application": "आवेदन बदलें", "Job title": "नौकरी का नाम",
      "Company": "कंपनी", "Job link (optional)": "नौकरी लिंक (वैकल्पिक)",
      "Date applied / planned": "आवेदन / योजना की तारीख़", "Notes": "टिप्पणी",
      "Save to cloud": "Cloud में सहेजें", "Planned": "योजना बनाई", "Draft": "मसौदा",
      "Approved": "मंज़ूर", "Interview": "साक्षात्कार", "Offer": "नौकरी का प्रस्ताव",
      "Rejected": "अस्वीकृत", "Withdrawn": "वापस लिया", "Closed": "बंद",
      "Profile syncs to your cloud workspace. Original CV files always stay on this device; only the primary reviewed text syncs.":
        "प्रोफ़ाइल cloud में सहेजी जाती है। मूल CV इसी डिवाइस पर; केवल मुख्य पाठ cloud जाता है।",
      "Professional details": "काम की जानकारी", "Full name": "पूरा नाम",
      "Contact email (browser only)": "संपर्क email (केवल browser में)",
      "Current country / city": "अभी का देश / शहर",
      "Years of experience": "अनुभव के साल", "Preferred job location": "पसंदीदा नौकरी स्थान",
      "Education": "शिक्षा", "Skills / reviewed experience": "कौशल / अनुभव",
      "Save profile to cloud": "प्रोफ़ाइल cloud में सहेजें", "Save profile": "प्रोफ़ाइल सहेजें",
      "AI draft from my profile": "मेरी प्रोफ़ाइल से AI मसौदा",
      "Cover letter draft": "Cover letter मसौदा",
      "Device resume vault": "डिवाइस CV तिजोरी",
      "Add original PDF / DOCX": "मूल PDF / DOCX जोड़ें", "Add files": "फ़ाइलें जोड़ें",
      "Review text": "पाठ देखें", "Use for search": "खोज के लिए उपयोग करें",
      "Set primary": "मुख्य बनाएँ", "Download": "डाउनलोड करें",
      "No resumes saved to this workspace.": "यहाँ कोई CV सहेजा नहीं है।",
      "Review and edit this draft, then send it yourself from your own email app. Nothing is sent automatically. Remember to attach your CV.":
        "यह मसौदा देखें, बदलें, फिर अपने email app से स्वयं भेजें। अपने-आप कुछ नहीं भेजा जाता। CV लगाना न भूलें।",
      "To (HR / company email)": "प्राप्तकर्ता (HR / कंपनी email)", "Subject": "विषय",
      "Message": "संदेश", "Copy draft": "मसौदा कॉपी करें", "Download .txt": ".txt डाउनलोड करें",
      "Open in my email app": "मेरे email app में खोलें",
      "Connect your AI agents here, or use the built-in AJUA AI, for job search help, CV drafting and match explanations.":
        "अपने AI सहायक यहाँ जोड़ें, या बना-बनाया AJUA AI उपयोग करें — नौकरी खोज, CV लेखन और मेल समझने के लिए।",
      "Available": "उपलब्ध", "Connected": "जुड़ा हुआ", "Connect": "जोड़ें",
      "Not connected": "जुड़ा नहीं", "Coming soon": "जल्द आएगा",
      "Manage connection": "जोड़ संभालें", "Hide connection": "जोड़ छिपाएँ",
      "Hide connect options": "विकल्प छिपाएँ",
      "Option 1 — Connect account": "विकल्प 1 — खाता जोड़ें",
      "Option 2 — Connect with API key": "विकल्प 2 — API key से जोड़ें",
      "Available now": "अभी उपलब्ध", "Model": "Model",
      "Connect & save": "जोड़कर सहेजें", "Use this AI": "यह AI उपयोग करें",
      "Test connection": "जोड़ जाँचें", "Remove key": "Key हटाएँ",
      "Use AJUA AI": "AJUA AI उपयोग करें", "How to use": "कैसे उपयोग करें",
      "Connect — coming soon": "जोड़ें — जल्द आएगा",
      "All connectable AI agents are connected. Open the Connected tab to manage them.":
        "जोड़ने योग्य सभी AI जुड़ चुके हैं। Connected भाग में संभालें।",
      "Connecting your own AI is unavailable in this browser.":
        "इस browser में अपना AI नहीं जोड़ सकते।",
      "Cloud workspace quota and device resume vault.": "Cloud स्थान और डिवाइस CV तिजोरी।",
      "Cloud quota": "Cloud स्थान", "Your data": "आपका डेटा",
      "Export my cloud data": "मेरा cloud डेटा भेजें",
      "Request account deletion by email": "Email से खाता मिटाने को कहें",
      "Manage resumes": "CV संभालें",
      "Your search and application preferences. Nothing is ever sent automatically.":
        "आपकी खोज और आवेदन पसंद। कुछ भी अपने-आप नहीं भेजा जाता।",
      "Application mode": "आवेदन तरीका", "Search only": "केवल खोज",
      "Match & draft": "मेल और मसौदा", "Review before apply": "आवेदन से पहले देखें",
      "Preferred salary / currency": "पसंदीदा वेतन / मुद्रा",
      "Language preference": "भाषा पसंद", "Save preferences": "पसंद सहेजें",
      "Sign in with your verified email to use your cloud workspace.":
        "Cloud कार्यक्षेत्र के लिए सत्यापित email से साइन इन करें।",
      "Devices": "डिवाइस", "Revoke": "रद्द करें", "No devices loaded yet.":
        "अभी कोई डिवाइस लोड नहीं हुआ।",
      "Browse as guest": "मेहमान के रूप में देखें",
      "Email": "Email", "Password": "पासवर्ड", "Create account": "खाता बनाएँ",
      "Forgot password": "पासवर्ड भूल गए",
      "Open AJUA Careers AI": "AJUA Careers AI खोलें",
      "Privacy policy": "गोपनीयता नीति", "Terms of use": "उपयोग की शर्तें",
      "Skip to content": "सामग्री पर जाएँ",
      "Toggle navigation": "सूची खोलें/बंद करें",
      "Add job": "नौकरी जोड़ें", "Industry": "उद्योग", "Employment type": "नौकरी प्रकार",
      "All industries": "सभी उद्योग", "All types": "सभी प्रकार",
      "All modes": "सभी तरीके", "Work mode": "काम का तरीका", "Sort": "क्रम",
      "Newest first": "नया पहले", "Full-time": "पूर्णकालिक",
      "Part-time": "अंशकालिक", "Contract": "ठेका", "On-site": "स्थल पर",
      "Hybrid": "मिला-जुला", "Hide expired records": "समाप्त रिकॉर्ड छिपाएँ",
      "No matching jobs.": "मेल खाती नौकरियाँ नहीं।",
      "Fictional listing": "काल्पनिक सूची", "Manual / unverified": "हाथ से जोड़ा / असत्यापित",
      "Expired": "समाप्त", "Unverified": "असत्यापित",
      "Edit job": "नौकरी बदलें", "Save job": "नौकरी सहेजें",
      "Edit company": "कंपनी बदलें", "Company name": "कंपनी का नाम",
      "Location": "स्थान", "Official website": "आधिकारिक website",
      "Published HR / recruitment email": "प्रकाशित HR email",
      "Career email": "Career email", "General corporate email": "सामान्य कंपनी email",
      "Phone (optional)": "Phone (वैकल्पिक)", "Evidence URL": "प्रमाण लिंक",
      "Prepare application": "आवेदन तैयार करें", "Hide": "छिपाएँ",
    },
    ur: {
      "Workspace": "کام کی جگہ", "Overview": "مرکزی صفحہ", "Find jobs": "نوکری تلاش کریں",
      "Saved jobs": "محفوظ نوکریاں", "Companies": "کمپنیاں",
      "Applications": "درخواستیں", "Resume & profile": "CV اور پروفائل",
      "AI agents": "AI معاون", "Storage & privacy": "ذخیرہ اور پرائیویسی",
      "Preferences": "پسند", "Demo operations": "Demo کام",
      "Account & settings": "اکاؤنٹ اور سیٹنگ", "Account": "اکاؤنٹ",
      "Sign in": "سائن ان کریں", "Sign out": "سائن آؤٹ کریں", "Cloud account": "Cloud اکاؤنٹ",
      "Guest preview": "مہمان جھلک", "Free to use": "مفت استعمال",
      "Language": "زبان", "Search": "تلاش کریں", "Save": "محفوظ کریں", "Cancel": "منسوخ کریں",
      "Remove": "ہٹائیں", "Delete": "مٹائیں", "Edit": "بدلیں", "View": "دیکھیں",
      "Close": "بند کریں", "Loading…": "لوڈ ہو رہا ہے…", "Loading": "لوڈ ہو رہا ہے",
      "Your cloud workspace: live jobs, saved roles and application tracking.":
        "آپ کی cloud کام کی جگہ: لائیو نوکریاں، محفوظ نوکریاں اور درخواست کی حالت۔",
      "Guest preview with fictional examples. Sign in for live jobs and cloud sync.":
        "خیالی مثالوں کے ساتھ مہمان جھلک۔ لائیو نوکریوں کے لیے سائن ان کریں۔",
      "Find the right role, with AI by your side.": "AI کی مدد سے صحیح نوکری تلاش کریں۔",
      "Live remote listings, device-only original CVs, and AI drafting from your reviewed facts only.":
        "لائیو نوکری فہرست، اصل CV صرف آپ کے آلے پر، اور آپ کی معلومات سے ہی AI تحریر۔",
      "Fictional job discovery in guest preview. Sign in for live listings, cloud sync and AI drafting.":
        "مہمان جھلک میں خیالی نوکریاں۔ لائیو نوکریوں کے لیے سائن ان کریں۔",
      "Find live jobs": "لائیو نوکریاں تلاش کریں", "Explore AI agents": "AI معاون دیکھیں",
      "Cloud synced": "Cloud میں محفوظ", "Local shortlist": "مقامی فہرست",
      "Local tracking only": "صرف مقامی نگرانی", "AI assistant": "AI معاون",
      "Profile": "پروفائل", "Started": "شروع کیا", "Not set": "طے نہیں",
      "Local workspace": "مقامی کام کی جگہ", "Cloud profile": "Cloud پروفائل",
      "Skills": "مہارتیں", "Your workspace": "آپ کی کام کی جگہ",
      "Live jobs via Remotive and Arbeitnow": "Remotive اور Arbeitnow سے لائیو نوکریاں",
      "Company search by type and country, with published contacts":
        "قسم اور ملک کے مطابق کمپنی تلاش، شائع شدہ رابطوں کے ساتھ",
      "Saved jobs and applications sync to cloud": "محفوظ نوکریاں اور درخواستیں cloud میں محفوظ ہوتی ہیں",
      "AI drafting from your reviewed facts": "آپ کی معلومات سے AI تحریر",
      "Original CV files stay on this device": "اصل CV فائلیں اسی آلے پر رہتی ہیں",
      "One search across live listings from Remotive and Arbeitnow.":
        "Remotive اور Arbeitnow کی لائیو فہرست میں ایک ہی تلاش۔",
      "Review your shortlist.": "اپنی منتخب فہرست دیکھیں۔",
      "Ask your AI": "اپنے AI سے پوچھیں",
      "What job are you looking for?": "آپ کون سی نوکری تلاش کر رہے ہیں؟",
      "Tap a suggestion to search real listings:": "اصل نوکریاں تلاش کرنے کے لیے تجویز دبائیں:",
      "AI summary of these results": "ان نتائج کا AI خلاصہ",
      "Live jobs": "لائیو نوکریاں", "Search live jobs": "لائیو نوکریاں تلاش کریں",
      "Keyword (e.g. draftsman, engineer, designer)": "اہم لفظ (جیسے draftsman, engineer)",
      "Country / city (optional)": "ملک / شہر (اختیاری)",
      "Country / city": "ملک / شہر", "Keyword": "اہم لفظ",
      "Loading live jobs…": "لائیو نوکریاں لوڈ ہو رہی ہیں…",
      "Search live jobs from around the world.": "دنیا بھر کی لائیو نوکریاں تلاش کریں۔",
      "Other countries / remote below": "دیگر ممالک / remote نیچے",
      "Explain match": "میل سمجھائیں", "Track application": "درخواست دیکھیں",
      "Save job": "نوکری محفوظ کریں", "Remove saved job": "محفوظ نوکری ہٹائیں",
      "Remote": "Remote", "Live listing": "لائیو فہرست", "All": "تمام",
      "Saved live jobs": "محفوظ لائیو نوکریاں",
      "Synced to your cloud workspace. Applying opens the listing on the source site.":
        "Cloud میں محفوظ۔ درخواست کے لیے اصل سائٹ کھلے گی۔",
      "No saved live jobs yet. Use the star on a live listing to save it here.":
        "ابھی کوئی محفوظ نوکری نہیں۔ نوکری پر ستارہ دبا کر محفوظ کریں۔",
      "Find real companies by type and country, with every published way to reach them.":
        "قسم اور ملک کے مطابق اصل کمپنیاں — ان تک پہنچنے کے ہر شائع شدہ طریقے کے ساتھ۔",
      "Find companies": "کمپنیاں تلاش کریں",
      "Step 1 — What type of company?": "مرحلہ 1 — کس قسم کی کمپنی؟",
      "Company type (construction-related first)": "کمپنی قسم (تعمیر پہلے)",
      "Keyword (required for Other; optional to narrow, e.g. steel)":
        "اہم لفظ (Other کے لیے ضروری؛ جیسے steel)",
      "Step 2 — Which country?": "مرحلہ 2 — کون سا ملک؟",
      "Country name": "ملک کا نام", "Worldwide (all countries)": "پوری دنیا (تمام ممالک)",
      "Step 3 — Search": "مرحلہ 3 — تلاش کریں", "Search companies": "کمپنیاں تلاش کریں",
      "Results show every published way to reach each company: HR / recruitment email first, then company email; where no email is published, website only — plus phone, address and map when available. We never invent emails.":
        "ہر کمپنی تک پہنچنے کے طریقے: پہلے HR email، پھر کمپنی email؛ email نہ ہو تو صرف website — ساتھ phone، پتہ اور map جب موجود ہو۔ ہم email نہیں بناتے۔",
      "Choose a company type and country above, then press Search companies. Example: MEP + United Arab Emirates.":
        "اوپر کمپنی قسم اور ملک چن کر Search دبائیں۔ مثال: MEP + United Arab Emirates۔",
      "Companies hiring now (from live listings)": "ابھی بھرتی کرنے والی کمپنیاں (لائیو فہرست سے)",
      "Checking live listings…": "لائیو فہرست دیکھ رہے ہیں…",
      "Press Search above and hiring companies for that type will also appear here.":
        "اوپر Search دبائیں، اس قسم میں بھرتی کرنے والی کمپنیاں بھی یہاں آئیں گی۔",
      "Your saved companies": "آپ کی محفوظ کمپنیاں",
      "Add company": "کمپنی شامل کریں", "Search your saved companies": "محفوظ کمپنیوں میں تلاش کریں",
      "Company / location": "کمپنی / جگہ", "Import CSV": "CSV لائیں",
      "Export companies CSV": "کمپنی CSV بھیجیں",
      "HR / recruitment email": "HR / بھرتی email", "Careers email": "Careers email",
      "Company email": "کمپنی email",
      "No email published — website only.": "Email شائع نہیں — صرف website۔",
      "No email or website published.": "Email اور website شائع نہیں۔",
      "No email or website recorded.": "Email اور website درج نہیں۔",
      "Website": "Website", "Careers page": "Careers صفحہ", "Phone": "Phone",
      "Apply by email": "Email سے درخواست کریں", "Save company": "کمپنی محفوظ کریں",
      "Saved": "محفوظ ہو گیا", "View on map": "Map پر دیکھیں",
      "View jobs": "نوکریاں دیکھیں", "Open listing": "فہرست کھولیں",
      "Not specified": "بتایا نہیں", "Saved by you": "آپ نے محفوظ کیا",
      "Fictional example": "خیالی مثال", "Source": "ذریعہ",
      "Construction-related": "تعمیر سے متعلق", "Other industries": "دیگر صنعتیں",
      "Construction (general)": "تعمیر (عام)",
      "MEP (Mechanical, Electrical, Plumbing)": "MEP (Mechanical, Electrical, Plumbing)",
      "Civil": "Civil", "HVAC / Air conditioning": "HVAC / ایئر کنڈیشننگ",
      "Electrical": "بجلی", "Plumbing": "پائپ کا کام",
      "Fit-out / Interior": "Fit-out / اندرونی سجاوٹ", "Architecture": "عمارت ڈیزائن",
      "Engineering consultancy": "انجینئرنگ مشورہ", "Building materials": "تعمیراتی سامان",
      "Oil & Gas": "تیل اور گیس", "Marine / Shipping": "سمندری / جہاز",
      "Manufacturing / Industrial": "تیاری / کارخانہ", "IT / Software": "IT / سافٹ ویئر",
      "Healthcare": "طبی", "Hospitality / Hotels": "مہمان نوازی / ہوٹل",
      "Retail / Trading": "خردہ / تجارت", "Logistics / Transport": "سامان / نقل و حمل",
      "Education": "تعلیم", "Finance / Banking": "مالیات / بینک",
      "Other (type a keyword)": "دیگر (اہم لفظ لکھیں)",
      "Track applications you submit on source sites. Synced to your cloud workspace.":
        "اصل سائٹوں پر کی گئی درخواستیں دیکھیں۔ Cloud میں محفوظ ہوتی ہیں۔",
      "Tracked applications": "دیکھی جانے والی درخواستیں", "Add application": "درخواست شامل کریں",
      "Role / company": "نوکری / کمپنی", "Status": "حالت", "Date": "تاریخ",
      "Actions": "عمل", "Listing": "فہرست",
      "No tracked applications yet. Add one, or track a saved/live job.":
        "ابھی کوئی درخواست نہیں۔ ایک شامل کریں یا نوکری دیکھیں۔",
      "Edit application": "درخواست بدلیں", "Job title": "نوکری کا نام",
      "Company": "کمپنی", "Job link (optional)": "نوکری لنک (اختیاری)",
      "Date applied / planned": "درخواست / منصوبے کی تاریخ", "Notes": "نوٹس",
      "Save to cloud": "Cloud میں محفوظ کریں", "Planned": "منصوبہ بنایا", "Draft": "مسودہ",
      "Approved": "منظور", "Interview": "انٹرویو", "Offer": "نوکری کی پیشکش",
      "Rejected": "مسترد", "Withdrawn": "واپس لیا", "Closed": "بند",
      "Profile syncs to your cloud workspace. Original CV files always stay on this device; only the primary reviewed text syncs.":
        "پروفائل cloud میں محفوظ ہوتی ہے۔ اصل CV اسی آلے پر؛ صرف اہم متن cloud جاتا ہے۔",
      "Professional details": "کام کی معلومات", "Full name": "پورا نام",
      "Contact email (browser only)": "رابطہ email (صرف browser میں)",
      "Current country / city": "ابھی کا ملک / شہر",
      "Years of experience": "تجربے کے سال", "Preferred job location": "پسندیدہ نوکری جگہ",
      "Education": "تعلیم", "Skills / reviewed experience": "مہارتیں / تجربہ",
      "Save profile to cloud": "پروفائل cloud میں محفوظ کریں", "Save profile": "پروفائل محفوظ کریں",
      "AI draft from my profile": "میری پروفائل سے AI مسودہ",
      "Cover letter draft": "Cover letter مسودہ",
      "Device resume vault": "آلے کی CV تجوری",
      "Add original PDF / DOCX": "اصل PDF / DOCX شامل کریں", "Add files": "فائلیں شامل کریں",
      "Review text": "متن دیکھیں", "Use for search": "تلاش کے لیے استعمال کریں",
      "Set primary": "اہم بنائیں", "Download": "ڈاؤن لوڈ کریں",
      "No resumes saved to this workspace.": "یہاں کوئی CV محفوظ نہیں ہے۔",
      "Review and edit this draft, then send it yourself from your own email app. Nothing is sent automatically. Remember to attach your CV.":
        "یہ مسودہ دیکھیں، بدلیں، پھر اپنے email app سے خود بھیجیں۔ خودکار کچھ نہیں بھیجا جاتا۔ CV لگانا نہ بھولیں۔",
      "To (HR / company email)": "وصول کنندہ (HR / کمپنی email)", "Subject": "موضوع",
      "Message": "پیغام", "Copy draft": "مسودہ کاپی کریں", "Download .txt": ".txt ڈاؤن لوڈ کریں",
      "Open in my email app": "میرے email app میں کھولیں",
      "Connect your AI agents here, or use the built-in AJUA AI, for job search help, CV drafting and match explanations.":
        "اپنے AI معاون یہاں جوڑیں، یا بنا بنایا AJUA AI استعمال کریں — نوکری تلاش، CV تحریر اور میل سمجھنے کے لیے۔",
      "Available": "دستیاب", "Connected": "جڑا ہوا", "Connect": "جوڑیں",
      "Not connected": "جڑا نہیں", "Coming soon": "جلد آئے گا",
      "Manage connection": "جوڑ سنبھالیں", "Hide connection": "جوڑ چھپائیں",
      "Hide connect options": "اختیارات چھپائیں",
      "Option 1 — Connect account": "اختیار 1 — اکاؤنٹ جوڑیں",
      "Option 2 — Connect with API key": "اختیار 2 — API key سے جوڑیں",
      "Available now": "ابھی دستیاب", "Model": "Model",
      "Connect & save": "جوڑ کر محفوظ کریں", "Use this AI": "یہ AI استعمال کریں",
      "Test connection": "جوڑ جانچیں", "Remove key": "Key ہٹائیں",
      "Use AJUA AI": "AJUA AI استعمال کریں", "How to use": "کیسے استعمال کریں",
      "Connect — coming soon": "جوڑیں — جلد آئے گا",
      "All connectable AI agents are connected. Open the Connected tab to manage them.":
        "جوڑنے کے قابل تمام AI جڑ چکے ہیں۔ Connected حصے میں سنبھالیں۔",
      "Connecting your own AI is unavailable in this browser.":
        "اس browser میں اپنا AI نہیں جوڑ سکتے۔",
      "Cloud workspace quota and device resume vault.": "Cloud جگہ اور آلے کی CV تجوری۔",
      "Cloud quota": "Cloud جگہ", "Your data": "آپ کا ڈیٹا",
      "Export my cloud data": "میرا cloud ڈیٹا بھیجیں",
      "Request account deletion by email": "Email سے اکاؤنٹ مٹانے کو کہیں",
      "Manage resumes": "CV سنبھالیں",
      "Your search and application preferences. Nothing is ever sent automatically.":
        "آپ کی تلاش اور درخواست پسند۔ کچھ بھی خودکار نہیں بھیجا جاتا۔",
      "Application mode": "درخواست طریقہ", "Search only": "صرف تلاش",
      "Match & draft": "میل اور مسودہ", "Review before apply": "درخواست سے پہلے دیکھیں",
      "Preferred salary / currency": "پسندیدہ تنخواہ / کرنسی",
      "Language preference": "زبان پسند", "Save preferences": "پسند محفوظ کریں",
      "Sign in with your verified email to use your cloud workspace.":
        "Cloud کام کی جگہ کے لیے تصدیق شدہ email سے سائن ان کریں۔",
      "Devices": "آلات", "Revoke": "منسوخ کریں", "No devices loaded yet.":
        "ابھی کوئی آلہ لوڈ نہیں ہوا۔",
      "Browse as guest": "مہمان کے طور پر دیکھیں",
      "Email": "Email", "Password": "پاس ورڈ", "Create account": "اکاؤنٹ بنائیں",
      "Forgot password": "پاس ورڈ بھول گئے",
      "Open AJUA Careers AI": "AJUA Careers AI کھولیں",
      "Privacy policy": "پرائیویسی پالیسی", "Terms of use": "استعمال کی شرائط",
      "Skip to content": "مواد پر جائیں",
      "Toggle navigation": "فہرست کھولیں/بند کریں",
      "Add job": "نوکری شامل کریں", "Industry": "صنعت", "Employment type": "نوکری قسم",
      "All industries": "تمام صنعتیں", "All types": "تمام اقسام",
      "All modes": "تمام طریقے", "Work mode": "کام کا طریقہ", "Sort": "ترتیب",
      "Newest first": "نیا پہلے", "Full-time": "فل ٹائم",
      "Part-time": "پارٹ ٹائم", "Contract": "ٹھیکہ", "On-site": "موقع پر",
      "Hybrid": "ملا جلا", "Hide expired records": "ختم شدہ ریکارڈ چھپائیں",
      "No matching jobs.": "میل کھاتی نوکریاں نہیں۔",
      "Fictional listing": "خیالی فہرست", "Manual / unverified": "ہاتھ سے شامل / غیر تصدیق شدہ",
      "Expired": "ختم شدہ", "Unverified": "غیر تصدیق شدہ",
      "Edit job": "نوکری بدلیں", "Save job": "نوکری محفوظ کریں",
      "Edit company": "کمپنی بدلیں", "Company name": "کمپنی کا نام",
      "Location": "جگہ", "Official website": "سرکاری website",
      "Published HR / recruitment email": "شائع شدہ HR email",
      "Career email": "Career email", "General corporate email": "عام کمپنی email",
      "Phone (optional)": "Phone (اختیاری)", "Evidence URL": "ثبوت لنک",
      "Prepare application": "درخواست تیار کریں", "Hide": "چھپائیں",
    },
  };
  // Longer sentences: AI-agent connect panels, guided companies,
  // jobs/Ask-AI explanations, profile/storage/account and static pages.
  var EXTRA = {
    ta: {
      "Google Gemini models for job-search help, CV drafting and match explanations.":
        "வேலை தேடல், CV எழுத்து, பொருத்த விளக்கத்துக்கு Google Gemini.",
      "OpenAI models (the ChatGPT maker) for job-search help, CV drafting and match explanations.":
        "வேலை தேடல், CV எழுத்து, பொருத்த விளக்கத்துக்கு OpenAI (ChatGPT உருவாக்கியவர்கள்).",
      "Anthropic Claude models for job-search help, CV drafting and match explanations.":
        "வேலை தேடல், CV எழுத்து, பொருத்த விளக்கத்துக்கு Anthropic Claude.",
      "Connect Google account — coming soon": "Google கணக்கை இணை — விரைவில் வரும்",
      "Connect ChatGPT account — coming soon": "ChatGPT கணக்கை இணை — விரைவில் வரும்",
      "Connect Claude account — coming soon": "Claude கணக்கை இணை — விரைவில் வரும்",
      "Signing in with a Google account does not grant Gemini API usage, so account connect is not available yet. Use an AI Studio API key below — that is Google's supported route.":
        "Google கணக்கில் உள்நுழைவது Gemini API பயன்பாட்டைத் தராது, அதனால் கணக்கு இணைப்பு இன்னும் இல்லை. கீழே AI Studio API key பயன்படுத்துங்கள் — அதுதான் Google வழி.",
      "Connecting a ChatGPT account so an app can use your ChatGPT plan is a limited OpenAI partner trial and needs OpenAI approval, so it is not available yet. Use an OpenAI API key below — that is OpenAI's supported route.":
        "ChatGPT திட்டத்தை app பயன்படுத்தக் கணக்கை இணைப்பது OpenAI partner approval தேவைப்படும் trial, அதனால் இன்னும் இல்லை. கீழே OpenAI API key பயன்படுத்துங்கள்.",
      "“Sign in with Claude” only proves who you are; it does not let another app use Claude or bill your Claude plan, so account connect is not available yet. Use a Claude API key below — that is Anthropic's supported route.":
        "“Sign in with Claude” நீங்கள் யார் என்று மட்டும் காட்டும்; மற்ற app Claude-ஐப் பயன்படுத்த அனுமதிக்காது. கீழே Claude API key பயன்படுத்துங்கள்.",
      "Gemini API has a free tier with rate limits; heavier use needs billing on your Google Cloud project. Charges, if any, are on your Google account, never on AJUA Careers AI.":
        "Gemini API-க்கு இலவச அளவு உண்டு; அதிகம் பயன்படுத்தினால் உங்கள் Google கணக்கில் கட்டணம். AJUA Careers AI-க்கு அல்ல.",
      "OpenAI API billing is separate from a ChatGPT Plus/Pro subscription: add credit on the OpenAI platform and API use is charged to your OpenAI account, never to AJUA Careers AI.":
        "OpenAI API கட்டணம் ChatGPT Plus/Pro-விலிருந்து தனி: OpenAI தளத்தில் credit சேருங்கள், கட்டணம் உங்கள் OpenAI கணக்கில்.",
      "Claude API billing is separate from a Claude Pro/Max subscription: buy credits in the Claude Console and API use is charged to your Anthropic account, never to AJUA Careers AI.":
        "Claude API கட்டணம் Claude Pro/Max-இலிருந்து தனி: Claude Console-இல் credits வாங்குங்கள், கட்டணம் உங்கள் Anthropic கணக்கில்.",
      "Open Google AI Studio API keys": "Google AI Studio API keys திற",
      "Open OpenAI API keys": "OpenAI API keys திற",
      "Open Claude API keys": "Claude API keys திற",
      "Open the official Google AI Studio API keys page with the button above.":
        "மேலே உள்ள பொத்தானில் அதிகாரப்பூர்வ Google AI Studio API keys பக்கத்தைத் திறங்கள்.",
      "Open the official OpenAI API keys page with the button above.":
        "மேலே உள்ள பொத்தானில் அதிகாரப்பூர்வ OpenAI API keys பக்கத்தைத் திறங்கள்.",
      "Open the official Claude Console API keys page with the button above.":
        "மேலே உள்ள பொத்தானில் அதிகாரப்பூர்வ Claude Console API keys பக்கத்தைத் திறங்கள்.",
      "Sign in with your Google account, choose Create API key, and name the key “AJUA Careers AI” if asked. The free tier is enough to start.":
        "Google கணக்கில் உள்நுழைந்து, Create API key தேர்ந்து, கேட்டால் “AJUA Careers AI” என்று பெயரிடுங்கள். இலவச அளவு தொடங்கப் போதும்.",
      "Sign in (your ChatGPT login works), add API credit under Billing if needed, choose Create new secret key, and name it “AJUA Careers AI”.":
        "உள்நுழையுங்கள் (ChatGPT login வேலை செய்யும்), தேவையென்றால் Billing-இல் credit சேர்த்து, Create new secret key தேர்ந்து “AJUA Careers AI” என்று பெயரிடுங்கள்.",
      "Sign in, buy API credits under Settings > Billing if needed, choose Create key, and name it “AJUA Careers AI”.":
        "உள்நுழைந்து, தேவையென்றால் Settings > Billing-இல் credits வாங்கி, Create key தேர்ந்து “AJUA Careers AI” என்று பெயரிடுங்கள்.",
      "Copy the new API key.": "புதிய API key-ஐ நகலெடுங்கள்.",
      "Copy the secret key right away — OpenAI shows it only once.":
        "Secret key-ஐ உடனே நகலெடுங்கள் — OpenAI ஒரே முறைதான் காட்டும்.",
      "Copy the key right away — the Console shows it only once.":
        "Key-ஐ உடனே நகலெடுங்கள் — Console ஒரே முறைதான் காட்டும்.",
      "Come back here and paste the key in the box below.":
        "இங்கே திரும்பி வந்து கீழே உள்ள பெட்டியில் key-ஐ ஒட்டுங்கள்.",
      "Tap Connect, then Test connection to check it works.":
        "Connect அழுத்தி, பிறகு Test connection அழுத்திச் சோதியுங்கள்.",
      "How to connect your {name} API key, step by step:":
        "உங்கள் {name} API key-ஐ இணைப்பது எப்படி, படிப்படியாக:",
      "✓ Connected · currently active": "✓ இணைக்கப்பட்டது · இப்போது பயன்பாட்டில்",
      "✓ Connected on this device": "✓ இந்தச் சாதனத்தில் இணைக்கப்பட்டது",
      "✓ Connected · available": "✓ இணைக்கப்பட்டது · கிடைக்கிறது",
      "Built in, free tier (up to 20 AI requests per hour) through our secure server gateway — no key needed. Drafts your CV summary, explains job matches, and suggests searches.":
        "உள்ளமைந்தது, இலவசம் (மணிக்கு 20 AI கோரிக்கை வரை), பாதுகாப்பான server வழியாக — key தேவையில்லை. CV சுருக்கம், பொருத்த விளக்கம், தேடல் பரிந்துரை செய்யும்.",
      "Meta AI cannot be connected to third-party apps like this one yet. We will add it here if Meta opens a supported way to connect.":
        "Meta AI-ஐ இது போன்ற app-களுடன் இன்னும் இணைக்க முடியாது. Meta வழி திறந்தால் இங்கே சேர்ப்போம்.",
      "Key saved on this device — paste to replace": "Key இந்தச் சாதனத்தில் உள்ளது — மாற்ற ஒட்டுங்கள்",
      "Tap Connect on an AI agent to see its options: connect account (coming soon where the provider does not allow it yet) or connect with your own API key (available now, with step-by-step instructions under that agent). Your key stays on this device, encrypted; it is never sent to our servers (Supabase) and never saved in plaintext. Calls go directly from your browser to the provider, and provider billing is yours.":
        "AI உதவியாளரில் Connect அழுத்துங்கள்: கணக்கு இணைப்பு (விரைவில்) அல்லது சொந்த API key இணைப்பு (இப்போது கிடைக்கிறது, அந்த agent-இன் கீழே படிப்படியாக). உங்கள் key இந்தச் சாதனத்தில் மட்டும் பாதுகாப்பாக இருக்கும்; எங்கள் server-க்கு அனுப்பப்படாது.",
      "Using: {name}. AI uses only your saved profile facts and never invents skills or job listings; review every output before using it.":
        "பயன்படுத்துவது: {name}. AI உங்கள் விவரங்களை மட்டும் பயன்படுத்தும், திறன்களையோ வேலைகளையோ கற்பனை செய்யாது; பயன்படுத்தும் முன் பாருங்கள்.",
      "1. Tap Connect on Gemini, ChatGPT / OpenAI or Claude and follow the step-by-step note under that agent, then tap “Use this AI”. 2. On Find jobs, describe what you want in “Ask your AI” (any language) and tap a suggestion to search real listings. 3. Use “AI draft from my profile” here or on the profile page. 4. On any live job, tap “Explain match”.":
        "1. Gemini, ChatGPT / OpenAI அல்லது Claude-இல் Connect அழுத்தி, அந்த agent-இன் கீழே உள்ள படிகளைப் பின்பற்றி, “இந்த AI-ஐப் பயன்படுத்து” அழுத்துங்கள். 2. Find jobs-இல் “Ask your AI”-இல் எந்த மொழியிலும் எழுதி, பரிந்துரையைத் தொட்டு உண்மையான வேலைகளைத் தேடுங்கள். 3. “AI draft” இங்கே அல்லது profile பக்கத்தில். 4. வேலையில் “Explain match” அழுத்துங்கள்.",
      "Ask your AI / Explain a match": "AI-யிடம் கேள் / பொருத்தம் விளக்கு",
      "Describe the job you want in your own words, any language. Using:":
        "விரும்பும் வேலையை உங்கள் சொற்களில், எந்த மொழியிலும் எழுதுங்கள். பயன்படுத்துவது:",
      "AI only suggests searches — it never invents listings; real jobs come from Remotive and Arbeitnow below.":
        "AI தேடலை மட்டும் பரிந்துரைக்கும் — வேலைகளைக் கற்பனை செய்யாது; உண்மையான வேலைகள் Remotive, Arbeitnow-இலிருந்து கீழே.",
      "Real listings, updated by the sources. Only jobs matching your keyword are shown. With a country/city, jobs in that place are shown first, then related jobs in other countries / remote below a divider. Applying opens the listing on the source site.":
        "உண்மையான பட்டியல்கள். உங்கள் சொல்லுக்குப் பொருந்தும் வேலைகள் மட்டும். நாடு/நகரம் கொடுத்தால் அந்த இட வேலைகள் முதலில், பிறகு மற்ற நாடுகள் / remote கீழே. விண்ணப்பிக்க மூலத் தளம் திறக்கும்.",
      "“Skill keyword match” only means a skill from your profile appears in the listing text — it is not a qualification score.":
        "“Skill keyword match” என்றால் உங்கள் திறன் பட்டியலில் உள்ளது என்று மட்டும் — அது தகுதி மதிப்பெண் அல்ல.",
      "Skill keyword match": "திறன் சொல் பொருத்தம்",
      "Jobs in {place} ({n})": "{place}-இல் வேலைகள் ({n})",
      "Related jobs in other countries / remote ({n})": "மற்ற நாடுகள் / remote தொடர்பான வேலைகள் ({n})",
      "{n} live result(s)": "{n} நேரடி முடிவுகள்",
      "No live jobs in {place} right now from our sources.":
        "இப்போது {place}-இல் எங்கள் sources-இல் நேரடி வேலைகள் இல்லை.",
      "No related live jobs in other countries right now.":
        "இப்போது மற்ற நாடுகளில் தொடர்பான வேலைகள் இல்லை.",
      "Searching {label}… this can take a few seconds.":
        "{label} தேடுகிறது… சில வினாடிகள் ஆகலாம்.",
      "{n} companies found": "{n} நிறுவனங்கள் கிடைத்தன",
      "{n} companies hiring now": "இப்போது ஆள் எடுக்கும் {n} நிறுவனங்கள்",
      "{n} open role(s) found": "{n} திறந்த வேலைகள் கிடைத்தன",
      "Only published contacts are shown.": "வெளியிடப்பட்ட தொடர்புகள் மட்டும் காட்டப்படும்.",
      "Companies you added yourself, stored on this device only. Contact preference: published HR / recruitment → careers email or careers website → general corporate contact. Manual entries stay unverified.":
        "நீங்கள் சேர்த்த நிறுவனங்கள், இந்தச் சாதனத்தில் மட்டும். தொடர்பு வரிசை: HR → careers email/website → பொது தொடர்பு. கையால் சேர்த்தவை உறுதியாகாதவை.",
      "No saved companies yet. Add one, or import a CSV — records stay on this device.":
        "இன்னும் சேமித்த நிறுவனங்கள் இல்லை. ஒன்றைச் சேருங்கள் அல்லது CSV இறக்குமதி செய்யுங்கள் — இந்தச் சாதனத்தில் மட்டும்.",
      "No saved companies match your search.": "உங்கள் தேடலுக்குப் பொருந்தும் சேமித்த நிறுவனங்கள் இல்லை.",
      "No matching companies.": "பொருந்தும் நிறுவனங்கள் இல்லை.",
      "Saved to your cloud workspace. Contact email stays in this browser.":
        "Cloud-இல் சேமிக்கப்பட்டது. தொடர்பு email இந்த browser-இல் மட்டும்.",
      "Primary reviewed text sync": "முக்கிய உரை cloud சேமிப்பு",
      "Sync primary reviewed text to cloud": "முக்கிய உரையை cloud-இல் சேமி",
      "Your profile, primary reviewed text, saved jobs and tracked applications are in the cloud. Original CV files stay on this device.":
        "உங்கள் விவரம், முக்கிய உரை, சேமித்த வேலைகள், விண்ணப்பங்கள் cloud-இல். அசல் CV இந்தச் சாதனத்தில் மட்டும்.",
      "Download a JSON copy of your cloud data: profile, primary reviewed text, saved jobs and tracked applications. Original CV files stay on this device and are not included.":
        "Cloud தரவின் JSON நகலைப் பதிவிறக்குங்கள்: விவரம், முக்கிய உரை, சேமித்த வேலைகள், விண்ணப்பங்கள். அசல் CV இதில் இல்லை.",
      "Account deletion is handled by support for now: email us from your account address and we will delete your cloud workspace.":
        "கணக்கு நீக்கம் இப்போது support மூலம்: உங்கள் கணக்கு email-இலிருந்து எழுதுங்கள், cloud பணியிடத்தை நீக்குவோம்.",
      "Loading cloud workspace…": "Cloud பணியிடம் ஏற்றுகிறது…",
      "Daily summary preference (saved only; notifications are not sent yet)":
        "தினசரி சுருக்க விருப்பம் (சேமிக்க மட்டும்; அறிவிப்பு இன்னும் இல்லை)",
      "Auto apply — not available (you always send yourself)":
        "தானாக விண்ணப்பம் — இல்லை (நீங்களே அனுப்புவீர்கள்)",
      "Email sign-in with confirmation. Your profile and primary reviewed text sync to your cloud workspace; original CV files stay on this device.":
        "Email உள்நுழைவு உறுதியுடன். விவரமும் முக்கிய உரையும் cloud-இல்; அசல் CV இந்தச் சாதனத்தில் மட்டும்.",
      "Sign in to your AJUA Careers AI cloud account. Free to use — paid plans may come later, with pricing shown first.":
        "AJUA Careers AI cloud கணக்கில் உள்நுழையுங்கள். இலவசம் — paid திட்டம் வந்தால் விலை முதலில் காட்டப்படும்.",
      "At least 10 characters, with lowercase, uppercase and a digit.":
        "குறைந்தது 10 எழுத்துகள், சிறிய, பெரிய எழுத்தும் எண்ணும்.",
      "Profile (cloud sync)": "விவரம் (cloud சேமிப்பு)",
      "Primary reviewed CV text (cloud sync)": "முக்கிய CV உரை (cloud சேமிப்பு)",
      "AJUA Careers AI by AJUA GROUP — free to use.":
        "AJUA GROUP-இன் AJUA Careers AI — இலவசம்.",
      "This page is a short summary in your language. The full legal text below is in English.":
        "இது உங்கள் மொழியில் சிறு சுருக்கம். முழு சட்ட உரை கீழே English-இல் உள்ளது.",
      "Back to AJUA Careers AI": "AJUA Careers AI-க்குத் திரும்பு",
    },
    hi: {
      "Google Gemini models for job-search help, CV drafting and match explanations.":
        "नौकरी खोज, CV लेखन और मेल समझने के लिए Google Gemini।",
      "OpenAI models (the ChatGPT maker) for job-search help, CV drafting and match explanations.":
        "नौकरी खोज, CV लेखन और मेल समझने के लिए OpenAI (ChatGPT बनाने वाले)।",
      "Anthropic Claude models for job-search help, CV drafting and match explanations.":
        "नौकरी खोज, CV लेखन और मेल समझने के लिए Anthropic Claude।",
      "Connect Google account — coming soon": "Google खाता जोड़ें — जल्द आएगा",
      "Connect ChatGPT account — coming soon": "ChatGPT खाता जोड़ें — जल्द आएगा",
      "Connect Claude account — coming soon": "Claude खाता जोड़ें — जल्द आएगा",
      "Signing in with a Google account does not grant Gemini API usage, so account connect is not available yet. Use an AI Studio API key below — that is Google's supported route.":
        "Google खाते से साइन इन करने से Gemini API उपयोग नहीं मिलता, इसलिए खाता जोड़ अभी नहीं है। नीचे AI Studio API key उपयोग करें — यही Google का तरीका है।",
      "Connecting a ChatGPT account so an app can use your ChatGPT plan is a limited OpenAI partner trial and needs OpenAI approval, so it is not available yet. Use an OpenAI API key below — that is OpenAI's supported route.":
        "ChatGPT योजना app उपयोग करे, इसके लिए खाता जोड़ना OpenAI मंज़ूरी वाला trial है, इसलिए अभी नहीं है। नीचे OpenAI API key उपयोग करें।",
      "“Sign in with Claude” only proves who you are; it does not let another app use Claude or bill your Claude plan, so account connect is not available yet. Use a Claude API key below — that is Anthropic's supported route.":
        "“Sign in with Claude” केवल पहचान बताता है; दूसरी app को Claude उपयोग नहीं देता। नीचे Claude API key उपयोग करें।",
      "Gemini API has a free tier with rate limits; heavier use needs billing on your Google Cloud project. Charges, if any, are on your Google account, never on AJUA Careers AI.":
        "Gemini API की मुफ़्त सीमा है; अधिक उपयोग पर आपके Google खाते में शुल्क। AJUA Careers AI पर नहीं।",
      "OpenAI API billing is separate from a ChatGPT Plus/Pro subscription: add credit on the OpenAI platform and API use is charged to your OpenAI account, never to AJUA Careers AI.":
        "OpenAI API शुल्क ChatGPT Plus/Pro से अलग है: OpenAI platform पर credit जोड़ें, शुल्क आपके OpenAI खाते में।",
      "Claude API billing is separate from a Claude Pro/Max subscription: buy credits in the Claude Console and API use is charged to your Anthropic account, never to AJUA Careers AI.":
        "Claude API शुल्क Claude Pro/Max से अलग है: Claude Console में credits खरीदें, शुल्क आपके Anthropic खाते में।",
      "Open Google AI Studio API keys": "Google AI Studio API keys खोलें",
      "Open OpenAI API keys": "OpenAI API keys खोलें",
      "Open Claude API keys": "Claude API keys खोलें",
      "Open the official Google AI Studio API keys page with the button above.":
        "ऊपर के बटन से आधिकारिक Google AI Studio API keys पृष्ठ खोलें।",
      "Open the official OpenAI API keys page with the button above.":
        "ऊपर के बटन से आधिकारिक OpenAI API keys पृष्ठ खोलें।",
      "Open the official Claude Console API keys page with the button above.":
        "ऊपर के बटन से आधिकारिक Claude Console API keys पृष्ठ खोलें।",
      "Sign in with your Google account, choose Create API key, and name the key “AJUA Careers AI” if asked. The free tier is enough to start.":
        "Google खाते से साइन इन करें, Create API key चुनें, पूछे तो “AJUA Careers AI” नाम दें। मुफ़्त सीमा शुरू करने के लिए काफ़ी है।",
      "Sign in (your ChatGPT login works), add API credit under Billing if needed, choose Create new secret key, and name it “AJUA Careers AI”.":
        "साइन इन करें (ChatGPT login चलेगा), ज़रूरत हो तो Billing में credit जोड़ें, Create new secret key चुनकर “AJUA Careers AI” नाम दें।",
      "Sign in, buy API credits under Settings > Billing if needed, choose Create key, and name it “AJUA Careers AI”.":
        "साइन इन करें, ज़रूरत हो तो Settings > Billing में credits खरीदें, Create key चुनकर “AJUA Careers AI” नाम दें।",
      "Copy the new API key.": "नई API key कॉपी करें।",
      "Copy the secret key right away — OpenAI shows it only once.":
        "Secret key तुरंत कॉपी करें — OpenAI केवल एक बार दिखाता है।",
      "Copy the key right away — the Console shows it only once.":
        "Key तुरंत कॉपी करें — Console केवल एक बार दिखाता है।",
      "Come back here and paste the key in the box below.":
        "यहाँ वापस आकर नीचे के खाने में key चिपकाएँ।",
      "Tap Connect, then Test connection to check it works.":
        "Connect दबाएँ, फिर Test connection दबाकर जाँचें।",
      "How to connect your {name} API key, step by step:":
        "अपनी {name} API key कैसे जोड़ें, चरण-दर-चरण:",
      "✓ Connected · currently active": "✓ जुड़ा हुआ · अभी उपयोग में",
      "✓ Connected on this device": "✓ इस डिवाइस पर जुड़ा हुआ",
      "✓ Connected · available": "✓ जुड़ा हुआ · उपलब्ध",
      "Built in, free tier (up to 20 AI requests per hour) through our secure server gateway — no key needed. Drafts your CV summary, explains job matches, and suggests searches.":
        "बना-बनाया, मुफ़्त (प्रति घंटा 20 AI अनुरोध तक), सुरक्षित server से — key नहीं चाहिए। CV सारांश, मेल व्याख्या और खोज सुझाव देता है।",
      "Meta AI cannot be connected to third-party apps like this one yet. We will add it here if Meta opens a supported way to connect.":
        "Meta AI को ऐसी app से अभी नहीं जोड़ सकते। Meta तरीका खोले तो यहाँ जोड़ेंगे।",
      "Key saved on this device — paste to replace": "Key इस डिवाइस पर है — बदलने के लिए चिपकाएँ",
      "Tap Connect on an AI agent to see its options: connect account (coming soon where the provider does not allow it yet) or connect with your own API key (available now, with step-by-step instructions under that agent). Your key stays on this device, encrypted; it is never sent to our servers (Supabase) and never saved in plaintext. Calls go directly from your browser to the provider, and provider billing is yours.":
        "AI सहायक पर Connect दबाएँ: खाता जोड़ (जल्द) या अपनी API key से जोड़ (अभी उपलब्ध, उसी agent के नीचे चरण-दर-चरण)। आपकी key इसी डिवाइस पर सुरक्षित रहती है; हमारे server पर नहीं भेजी जाती।",
      "Using: {name}. AI uses only your saved profile facts and never invents skills or job listings; review every output before using it.":
        "उपयोग हो रहा है: {name}। AI केवल आपकी जानकारी उपयोग करता है, कौशल या नौकरियाँ नहीं बनाता; उपयोग से पहले देखें।",
      "1. Tap Connect on Gemini, ChatGPT / OpenAI or Claude and follow the step-by-step note under that agent, then tap “Use this AI”. 2. On Find jobs, describe what you want in “Ask your AI” (any language) and tap a suggestion to search real listings. 3. Use “AI draft from my profile” here or on the profile page. 4. On any live job, tap “Explain match”.":
        "1. Gemini, ChatGPT / OpenAI या Claude पर Connect दबाकर उसी agent के नीचे के चरण अपनाएँ, फिर “यह AI उपयोग करें” दबाएँ। 2. Find jobs में “Ask your AI” में किसी भाषा में लिखकर सुझाव दबाएँ और असली नौकरियाँ खोजें। 3. “AI draft” यहाँ या profile पृष्ठ पर। 4. नौकरी पर “Explain match” दबाएँ।",
      "Ask your AI / Explain a match": "AI से पूछें / मेल समझाएँ",
      "Describe the job you want in your own words, any language. Using:":
        "चाही नौकरी अपने शब्दों में, किसी भाषा में लिखें। उपयोग हो रहा है:",
      "AI only suggests searches — it never invents listings; real jobs come from Remotive and Arbeitnow below.":
        "AI केवल खोज सुझाता है — नौकरियाँ नहीं बनाता; असली नौकरियाँ नीचे Remotive और Arbeitnow से हैं।",
      "Real listings, updated by the sources. Only jobs matching your keyword are shown. With a country/city, jobs in that place are shown first, then related jobs in other countries / remote below a divider. Applying opens the listing on the source site.":
        "असली सूची। केवल आपके शब्द से मेल खाती नौकरियाँ। देश/शहर देने पर उस जगह की नौकरियाँ पहले, फिर अन्य देश / remote नीचे। आवेदन के लिए मूल साइट खुलेगी।",
      "“Skill keyword match” only means a skill from your profile appears in the listing text — it is not a qualification score.":
        "“Skill keyword match” का मतलब केवल आपका कौशल सूची में है — यह योग्यता अंक नहीं है।",
      "Skill keyword match": "कौशल शब्द मेल",
      "Jobs in {place} ({n})": "{place} में नौकरियाँ ({n})",
      "Related jobs in other countries / remote ({n})": "अन्य देशों / remote में संबंधित नौकरियाँ ({n})",
      "{n} live result(s)": "{n} लाइव परिणाम",
      "No live jobs in {place} right now from our sources.":
        "अभी {place} में हमारे sources में लाइव नौकरियाँ नहीं हैं।",
      "No related live jobs in other countries right now.":
        "अभी अन्य देशों में संबंधित नौकरियाँ नहीं हैं।",
      "Searching {label}… this can take a few seconds.":
        "{label} खोज रहे हैं… कुछ सेकंड लग सकते हैं।",
      "{n} companies found": "{n} कंपनियाँ मिलीं",
      "{n} companies hiring now": "अभी भर्ती करने वाली {n} कंपनियाँ",
      "{n} open role(s) found": "{n} खुली नौकरियाँ मिलीं",
      "Only published contacts are shown.": "केवल प्रकाशित संपर्क दिखाए जाते हैं।",
      "Companies you added yourself, stored on this device only. Contact preference: published HR / recruitment → careers email or careers website → general corporate contact. Manual entries stay unverified.":
        "आपकी जोड़ी कंपनियाँ, केवल इस डिवाइस पर। संपर्क क्रम: HR → careers email/website → सामान्य संपर्क। हाथ से जोड़ी असत्यापित रहती हैं।",
      "No saved companies yet. Add one, or import a CSV — records stay on this device.":
        "अभी कोई सहेजी कंपनी नहीं। एक जोड़ें या CSV लाएँ — इसी डिवाइस पर रहता है।",
      "No saved companies match your search.": "आपकी खोज से मेल खाती सहेजी कंपनियाँ नहीं।",
      "No matching companies.": "मेल खाती कंपनियाँ नहीं।",
      "Saved to your cloud workspace. Contact email stays in this browser.":
        "Cloud में सहेजा गया। संपर्क email इसी browser में रहता है।",
      "Primary reviewed text sync": "मुख्य पाठ cloud में सहेजना",
      "Sync primary reviewed text to cloud": "मुख्य पाठ cloud में सहेजें",
      "Your profile, primary reviewed text, saved jobs and tracked applications are in the cloud. Original CV files stay on this device.":
        "आपकी प्रोफ़ाइल, मुख्य पाठ, सहेजी नौकरियाँ और आवेदन cloud में हैं। मूल CV इसी डिवाइस पर।",
      "Download a JSON copy of your cloud data: profile, primary reviewed text, saved jobs and tracked applications. Original CV files stay on this device and are not included.":
        "Cloud डेटा की JSON प्रति डाउनलोड करें: प्रोफ़ाइल, मुख्य पाठ, सहेजी नौकरियाँ, आवेदन। मूल CV इसमें नहीं है।",
      "Account deletion is handled by support for now: email us from your account address and we will delete your cloud workspace.":
        "खाता मिटाना अभी support से है: अपने खाता email से लिखें, cloud कार्यक्षेत्र मिटा देंगे।",
      "Loading cloud workspace…": "Cloud कार्यक्षेत्र लोड हो रहा है…",
      "Daily summary preference (saved only; notifications are not sent yet)":
        "रोज़ सारांश पसंद (केवल सहेजना; सूचना अभी नहीं)",
      "Auto apply — not available (you always send yourself)":
        "अपने-आप आवेदन — नहीं है (आप ही भेजते हैं)",
      "Email sign-in with confirmation. Your profile and primary reviewed text sync to your cloud workspace; original CV files stay on this device.":
        "पुष्टि के साथ email साइन इन। प्रोफ़ाइल और मुख्य पाठ cloud में; मूल CV इसी डिवाइस पर।",
      "Sign in to your AJUA Careers AI cloud account. Free to use — paid plans may come later, with pricing shown first.":
        "AJUA Careers AI cloud खाते में साइन इन करें। मुफ़्त — paid योजना आए तो कीमत पहले दिखाई जाएगी।",
      "At least 10 characters, with lowercase, uppercase and a digit.":
        "कम से कम 10 अक्षर, छोटे, बड़े अक्षर और अंक के साथ।",
      "Profile (cloud sync)": "प्रोफ़ाइल (cloud में सहेजना)",
      "Primary reviewed CV text (cloud sync)": "मुख्य CV पाठ (cloud में सहेजना)",
      "AJUA Careers AI by AJUA GROUP — free to use.":
        "AJUA GROUP का AJUA Careers AI — मुफ़्त।",
      "This page is a short summary in your language. The full legal text below is in English.":
        "यह आपकी भाषा में छोटा सारांश है। पूरा कानूनी पाठ नीचे English में है।",
      "Back to AJUA Careers AI": "AJUA Careers AI पर वापस",
    },
    ur: {
      "Google Gemini models for job-search help, CV drafting and match explanations.":
        "نوکری تلاش، CV تحریر اور میل سمجھنے کے لیے Google Gemini۔",
      "OpenAI models (the ChatGPT maker) for job-search help, CV drafting and match explanations.":
        "نوکری تلاش، CV تحریر اور میل سمجھنے کے لیے OpenAI (ChatGPT بنانے والے)۔",
      "Anthropic Claude models for job-search help, CV drafting and match explanations.":
        "نوکری تلاش، CV تحریر اور میل سمجھنے کے لیے Anthropic Claude۔",
      "Connect Google account — coming soon": "Google اکاؤنٹ جوڑیں — جلد آئے گا",
      "Connect ChatGPT account — coming soon": "ChatGPT اکاؤنٹ جوڑیں — جلد آئے گا",
      "Connect Claude account — coming soon": "Claude اکاؤنٹ جوڑیں — جلد آئے گا",
      "Signing in with a Google account does not grant Gemini API usage, so account connect is not available yet. Use an AI Studio API key below — that is Google's supported route.":
        "Google اکاؤنٹ سے سائن ان کرنے سے Gemini API استعمال نہیں ملتا، اس لیے اکاؤنٹ جوڑ ابھی نہیں ہے۔ نیچے AI Studio API key استعمال کریں — یہی Google کا طریقہ ہے۔",
      "Connecting a ChatGPT account so an app can use your ChatGPT plan is a limited OpenAI partner trial and needs OpenAI approval, so it is not available yet. Use an OpenAI API key below — that is OpenAI's supported route.":
        "ChatGPT منصوبہ app استعمال کرے، اس کے لیے اکاؤنٹ جوڑنا OpenAI منظوری والا trial ہے، اس لیے ابھی نہیں ہے۔ نیچے OpenAI API key استعمال کریں۔",
      "“Sign in with Claude” only proves who you are; it does not let another app use Claude or bill your Claude plan, so account connect is not available yet. Use a Claude API key below — that is Anthropic's supported route.":
        "“Sign in with Claude” صرف پہچان بتاتا ہے؛ دوسری app کو Claude استعمال نہیں دیتا۔ نیچے Claude API key استعمال کریں۔",
      "Gemini API has a free tier with rate limits; heavier use needs billing on your Google Cloud project. Charges, if any, are on your Google account, never on AJUA Careers AI.":
        "Gemini API کی مفت حد ہے؛ زیادہ استعمال پر آپ کے Google اکاؤنٹ میں خرچ۔ AJUA Careers AI پر نہیں۔",
      "OpenAI API billing is separate from a ChatGPT Plus/Pro subscription: add credit on the OpenAI platform and API use is charged to your OpenAI account, never to AJUA Careers AI.":
        "OpenAI API خرچ ChatGPT Plus/Pro سے الگ ہے: OpenAI platform پر credit شامل کریں، خرچ آپ کے OpenAI اکاؤنٹ میں۔",
      "Claude API billing is separate from a Claude Pro/Max subscription: buy credits in the Claude Console and API use is charged to your Anthropic account, never to AJUA Careers AI.":
        "Claude API خرچ Claude Pro/Max سے الگ ہے: Claude Console میں credits خریدیں، خرچ آپ کے Anthropic اکاؤنٹ میں۔",
      "Open Google AI Studio API keys": "Google AI Studio API keys کھولیں",
      "Open OpenAI API keys": "OpenAI API keys کھولیں",
      "Open Claude API keys": "Claude API keys کھولیں",
      "Open the official Google AI Studio API keys page with the button above.":
        "اوپر کے بٹن سے سرکاری Google AI Studio API keys صفحہ کھولیں۔",
      "Open the official OpenAI API keys page with the button above.":
        "اوپر کے بٹن سے سرکاری OpenAI API keys صفحہ کھولیں۔",
      "Open the official Claude Console API keys page with the button above.":
        "اوپر کے بٹن سے سرکاری Claude Console API keys صفحہ کھولیں۔",
      "Sign in with your Google account, choose Create API key, and name the key “AJUA Careers AI” if asked. The free tier is enough to start.":
        "Google اکاؤنٹ سے سائن ان کریں، Create API key چنیں، پوچھے تو “AJUA Careers AI” نام دیں۔ مفت حد شروع کرنے کے لیے کافی ہے۔",
      "Sign in (your ChatGPT login works), add API credit under Billing if needed, choose Create new secret key, and name it “AJUA Careers AI”.":
        "سائن ان کریں (ChatGPT login چلے گا)، ضرورت ہو تو Billing میں credit شامل کریں، Create new secret key چن کر “AJUA Careers AI” نام دیں۔",
      "Sign in, buy API credits under Settings > Billing if needed, choose Create key, and name it “AJUA Careers AI”.":
        "سائن ان کریں، ضرورت ہو تو Settings > Billing میں credits خریدیں، Create key چن کر “AJUA Careers AI” نام دیں۔",
      "Copy the new API key.": "نئی API key کاپی کریں۔",
      "Copy the secret key right away — OpenAI shows it only once.":
        "Secret key فوراً کاپی کریں — OpenAI صرف ایک بار دکھاتا ہے۔",
      "Copy the key right away — the Console shows it only once.":
        "Key فوراً کاپی کریں — Console صرف ایک بار دکھاتا ہے۔",
      "Come back here and paste the key in the box below.":
        "یہاں واپس آ کر نیچے کے خانے میں key چپکائیں۔",
      "Tap Connect, then Test connection to check it works.":
        "Connect دبائیں، پھر Test connection دبا کر جانچیں۔",
      "How to connect your {name} API key, step by step:":
        "اپنی {name} API key کیسے جوڑیں، مرحلہ وار:",
      "✓ Connected · currently active": "✓ جڑا ہوا · ابھی استعمال میں",
      "✓ Connected on this device": "✓ اس آلے پر جڑا ہوا",
      "✓ Connected · available": "✓ جڑا ہوا · دستیاب",
      "Built in, free tier (up to 20 AI requests per hour) through our secure server gateway — no key needed. Drafts your CV summary, explains job matches, and suggests searches.":
        "بنا بنایا، مفت (فی گھنٹہ 20 AI درخواست تک)، محفوظ server سے — key نہیں چاہیے۔ CV خلاصہ، میل وضاحت اور تلاش تجاویز دیتا ہے۔",
      "Meta AI cannot be connected to third-party apps like this one yet. We will add it here if Meta opens a supported way to connect.":
        "Meta AI کو ایسی app سے ابھی نہیں جوڑ سکتے۔ Meta طریقہ کھولے تو یہاں شامل کریں گے۔",
      "Key saved on this device — paste to replace": "Key اس آلے پر ہے — بدلنے کے لیے چپکائیں",
      "Tap Connect on an AI agent to see its options: connect account (coming soon where the provider does not allow it yet) or connect with your own API key (available now, with step-by-step instructions under that agent). Your key stays on this device, encrypted; it is never sent to our servers (Supabase) and never saved in plaintext. Calls go directly from your browser to the provider, and provider billing is yours.":
        "AI معاون پر Connect دبائیں: اکاؤنٹ جوڑ (جلد) یا اپنی API key سے جوڑ (ابھی دستیاب، اسی agent کے نیچے مرحلہ وار)۔ آپ کی key اسی آلے پر محفوظ رہتی ہے؛ ہمارے server پر نہیں بھیجی جاتی۔",
      "Using: {name}. AI uses only your saved profile facts and never invents skills or job listings; review every output before using it.":
        "استعمال ہو رہا ہے: {name}۔ AI صرف آپ کی معلومات استعمال کرتا ہے، مہارتیں یا نوکریاں نہیں بناتا؛ استعمال سے پہلے دیکھیں۔",
      "1. Tap Connect on Gemini, ChatGPT / OpenAI or Claude and follow the step-by-step note under that agent, then tap “Use this AI”. 2. On Find jobs, describe what you want in “Ask your AI” (any language) and tap a suggestion to search real listings. 3. Use “AI draft from my profile” here or on the profile page. 4. On any live job, tap “Explain match”.":
        "1. Gemini، ChatGPT / OpenAI یا Claude پر Connect دبا کر اسی agent کے نیچے کے مراحل اپنائیں، پھر “یہ AI استعمال کریں” دبائیں۔ 2. Find jobs میں “Ask your AI” میں کسی زبان میں لکھ کر تجویز دبائیں اور اصل نوکریاں تلاش کریں۔ 3. “AI draft” یہاں یا profile صفحے پر۔ 4. نوکری پر “Explain match” دبائیں۔",
      "Ask your AI / Explain a match": "AI سے پوچھیں / میل سمجھائیں",
      "Describe the job you want in your own words, any language. Using:":
        "چاہی نوکری اپنے الفاظ میں، کسی زبان میں لکھیں۔ استعمال ہو رہا ہے:",
      "AI only suggests searches — it never invents listings; real jobs come from Remotive and Arbeitnow below.":
        "AI صرف تلاش تجویز کرتا ہے — نوکریاں نہیں بناتا؛ اصل نوکریاں نیچے Remotive اور Arbeitnow سے ہیں۔",
      "Real listings, updated by the sources. Only jobs matching your keyword are shown. With a country/city, jobs in that place are shown first, then related jobs in other countries / remote below a divider. Applying opens the listing on the source site.":
        "اصل فہرست۔ صرف آپ کے لفظ سے میل کھاتی نوکریاں۔ ملک/شہر دینے پر اس جگہ کی نوکریاں پہلے، پھر دیگر ممالک / remote نیچے۔ درخواست کے لیے اصل سائٹ کھلے گی۔",
      "“Skill keyword match” only means a skill from your profile appears in the listing text — it is not a qualification score.":
        "“Skill keyword match” کا مطلب صرف آپ کی مہارت فہرست میں ہے — یہ قابلیت نمبر نہیں ہے۔",
      "Skill keyword match": "مہارت لفظ میل",
      "Jobs in {place} ({n})": "{place} میں نوکریاں ({n})",
      "Related jobs in other countries / remote ({n})": "دیگر ممالک / remote میں متعلقہ نوکریاں ({n})",
      "{n} live result(s)": "{n} لائیو نتائج",
      "No live jobs in {place} right now from our sources.":
        "ابھی {place} میں ہمارے sources میں لائیو نوکریاں نہیں ہیں۔",
      "No related live jobs in other countries right now.":
        "ابھی دیگر ممالک میں متعلقہ نوکریاں نہیں ہیں۔",
      "Searching {label}… this can take a few seconds.":
        "{label} تلاش کر رہے ہیں… کچھ سیکنڈ لگ سکتے ہیں۔",
      "{n} companies found": "{n} کمپنیاں ملیں",
      "{n} companies hiring now": "ابھی بھرتی کرنے والی {n} کمپنیاں",
      "{n} open role(s) found": "{n} کھلی نوکریاں ملیں",
      "Only published contacts are shown.": "صرف شائع شدہ رابطے دکھائے جاتے ہیں۔",
      "Companies you added yourself, stored on this device only. Contact preference: published HR / recruitment → careers email or careers website → general corporate contact. Manual entries stay unverified.":
        "آپ کی شامل کمپنیاں، صرف اس آلے پر۔ رابطہ ترتیب: HR → careers email/website → عام رابطہ۔ ہاتھ سے شامل غیر تصدیق شدہ رہتی ہیں۔",
      "No saved companies yet. Add one, or import a CSV — records stay on this device.":
        "ابھی کوئی محفوظ کمپنی نہیں۔ ایک شامل کریں یا CSV لائیں — اسی آلے پر رہتا ہے۔",
      "No saved companies match your search.": "آپ کی تلاش سے میل کھاتی محفوظ کمپنیاں نہیں۔",
      "No matching companies.": "میل کھاتی کمپنیاں نہیں۔",
      "Saved to your cloud workspace. Contact email stays in this browser.":
        "Cloud میں محفوظ۔ رابطہ email اسی browser میں رہتا ہے۔",
      "Primary reviewed text sync": "اہم متن cloud میں محفوظ کرنا",
      "Sync primary reviewed text to cloud": "اہم متن cloud میں محفوظ کریں",
      "Your profile, primary reviewed text, saved jobs and tracked applications are in the cloud. Original CV files stay on this device.":
        "آپ کی پروفائل، اہم متن، محفوظ نوکریاں اور درخواستیں cloud میں ہیں۔ اصل CV اسی آلے پر۔",
      "Download a JSON copy of your cloud data: profile, primary reviewed text, saved jobs and tracked applications. Original CV files stay on this device and are not included.":
        "Cloud ڈیٹا کی JSON نقل ڈاؤن لوڈ کریں: پروفائل، اہم متن، محفوظ نوکریاں، درخواستیں۔ اصل CV اس میں نہیں ہے۔",
      "Account deletion is handled by support for now: email us from your account address and we will delete your cloud workspace.":
        "اکاؤنٹ مٹانا ابھی support سے ہے: اپنے اکاؤنٹ email سے لکھیں، cloud کام کی جگہ مٹا دیں گے۔",
      "Loading cloud workspace…": "Cloud کام کی جگہ لوڈ ہو رہی ہے…",
      "Daily summary preference (saved only; notifications are not sent yet)":
        "روزانہ خلاصہ پسند (صرف محفوظ کرنا؛ اطلاع ابھی نہیں)",
      "Auto apply — not available (you always send yourself)":
        "خودکار درخواست — نہیں ہے (آپ ہی بھیجتے ہیں)",
      "Email sign-in with confirmation. Your profile and primary reviewed text sync to your cloud workspace; original CV files stay on this device.":
        "تصدیق کے ساتھ email سائن ان۔ پروفائل اور اہم متن cloud میں؛ اصل CV اسی آلے پر۔",
      "Sign in to your AJUA Careers AI cloud account. Free to use — paid plans may come later, with pricing shown first.":
        "AJUA Careers AI cloud اکاؤنٹ میں سائن ان کریں۔ مفت — paid منصوبہ آئے تو قیمت پہلے دکھائی جائے گی۔",
      "At least 10 characters, with lowercase, uppercase and a digit.":
        "کم از کم 10 حروف، چھوٹے، بڑے حروف اور ہندسے کے ساتھ۔",
      "Profile (cloud sync)": "پروفائل (cloud میں محفوظ کرنا)",
      "Primary reviewed CV text (cloud sync)": "اہم CV متن (cloud میں محفوظ کرنا)",
      "AJUA Careers AI by AJUA GROUP — free to use.":
        "AJUA GROUP کا AJUA Careers AI — مفت۔",
      "This page is a short summary in your language. The full legal text below is in English.":
        "یہ آپ کی زبان میں مختصر خلاصہ ہے۔ پورا قانونی متن نیچے English میں ہے۔",
      "Back to AJUA Careers AI": "AJUA Careers AI پر واپس",
    },
  };
  Object.keys(EXTRA).forEach(function (loc) {
    DICTS[loc] = Object.assign({}, DICTS[loc] || {}, EXTRA[loc]);
  });
  var EXTRA2 = {
    ta: {
      "Apply on {name}": "{name}-இல் விண்ணப்பி",
      "Synced to your cloud workspace. Tracking only — nothing is sent from here; apply on the source site.":
        "Cloud-இல் சேமிக்கப்பட்டது. கண்காணிப்பு மட்டும் — இங்கிருந்து எதுவும் அனுப்பப்படாது; மூலத் தளத்தில் விண்ணப்பியுங்கள்.",
      "Asking {name} for search ideas…": "{name}-யிடம் தேடல் யோசனைகள் கேட்கிறது…",
      "Skill: {name}": "திறன்: {name}", "In {place}": "{place}-இல்",
      "Filter by source": "மூலம் வாரியாக வடிகட்டு", "Using: {name}": "பயன்படுத்துவது: {name}",
      "Explore fictional roles": "கற்பனை வேலைகளைப் பார்", "View all jobs": "எல்லா வேலைகளும் பார்",
      "Examples are fictional. Sign in with a verified email for live listings, cloud sync and AI drafting.":
        "உதாரணங்கள் கற்பனை. நேரடி வேலைகள், cloud, AI-க்கு உறுதிப்படுத்திய email மூலம் உள்நுழையுங்கள்.",
      "Fictional examples": "கற்பனை உதாரணங்கள்", "Device-only original CVs": "சாதனத்தில் மட்டும் அசல் CV",
      "Preferences saved; no automation activated.": "விருப்பங்கள் சேமிக்கப்பட்டன; தானியங்கி எதுவும் இல்லை.",
      "Local company directory": "உள்ளூர் நிறுவனப் பட்டியல்",
      "Local company directory and contact evidence.": "உள்ளூர் நிறுவனப் பட்டியல் மற்றும் தொடர்பு சான்று.",
      "Contact preference: published HR / recruitment → careers email or careers website → general corporate contact. Examples are fictional; manual entries stay unverified.":
        "தொடர்பு வரிசை: HR → careers email/website → பொது தொடர்பு. உதாரணங்கள் கற்பனை; கையால் சேர்த்தவை உறுதியாகாதவை.",
      "Company directory is unavailable in this browser.": "இந்த browser-இல் நிறுவனப் பட்டியல் கிடைக்காது.",
      "This browser cannot store keys safely (IndexedDB/WebCrypto unavailable), so a connected key will work only until you close this tab. It is never saved in plaintext.":
        "இந்த browser key-ஐப் பாதுகாப்பாகச் சேமிக்க முடியாது; இணைத்த key இந்த tab மூடும் வரை மட்டும் வேலை செய்யும்.",
      "Account & workspace": "கணக்கு & பணியிடம்",
      "Fictional job records are not vacancies. Manual records have no independent verification. Sign in with a cloud account for live job listings.":
        "கற்பனை வேலைப் பதிவுகள் உண்மையான காலிப்பணியிடங்கள் அல்ல. நேரடி வேலைகளுக்கு cloud கணக்கில் உள்நுழையுங்கள்.",
      "No application records. Open a job and choose Prepare application.":
        "விண்ணப்பப் பதிவுகள் இல்லை. வேலையைத் திறந்து விண்ணப்பம் தயாரியுங்கள்.",
      "Follow-up": "பின்தொடர்தல்", "Review": "பார்",
    },
    hi: {
      "Apply on {name}": "{name} पर आवेदन करें",
      "Synced to your cloud workspace. Tracking only — nothing is sent from here; apply on the source site.":
        "Cloud में सहेजा गया। केवल निगरानी — यहाँ से कुछ नहीं भेजा जाता; मूल साइट पर आवेदन करें।",
      "Asking {name} for search ideas…": "{name} से खोज विचार पूछ रहे हैं…",
      "Skill: {name}": "कौशल: {name}", "In {place}": "{place} में",
      "Filter by source": "स्रोत से छाँटें", "Using: {name}": "उपयोग हो रहा है: {name}",
      "Explore fictional roles": "काल्पनिक नौकरियाँ देखें", "View all jobs": "सभी नौकरियाँ देखें",
      "Examples are fictional. Sign in with a verified email for live listings, cloud sync and AI drafting.":
        "उदाहरण काल्पनिक हैं। लाइव नौकरियों, cloud और AI के लिए सत्यापित email से साइन इन करें।",
      "Fictional examples": "काल्पनिक उदाहरण", "Device-only original CVs": "केवल डिवाइस पर मूल CV",
      "Preferences saved; no automation activated.": "पसंद सहेजी गई; कोई स्वचालन नहीं।",
      "Local company directory": "स्थानीय कंपनी सूची",
      "Local company directory and contact evidence.": "स्थानीय कंपनी सूची और संपर्क प्रमाण।",
      "Contact preference: published HR / recruitment → careers email or careers website → general corporate contact. Examples are fictional; manual entries stay unverified.":
        "संपर्क क्रम: HR → careers email/website → सामान्य संपर्क। उदाहरण काल्पनिक; हाथ से जोड़ी असत्यापित।",
      "Company directory is unavailable in this browser.": "इस browser में कंपनी सूची उपलब्ध नहीं।",
      "This browser cannot store keys safely (IndexedDB/WebCrypto unavailable), so a connected key will work only until you close this tab. It is never saved in plaintext.":
        "यह browser key सुरक्षित नहीं रख सकता; जुड़ी key इस tab बंद होने तक ही चलेगी।",
      "Account & workspace": "खाता और कार्यक्षेत्र",
      "Fictional job records are not vacancies. Manual records have no independent verification. Sign in with a cloud account for live job listings.":
        "काल्पनिक नौकरी रिकॉर्ड असली रिक्तियाँ नहीं हैं। लाइव नौकरियों के लिए cloud खाते से साइन इन करें।",
      "No application records. Open a job and choose Prepare application.":
        "आवेदन रिकॉर्ड नहीं। नौकरी खोलकर आवेदन तैयार करें।",
      "Follow-up": "अनुवर्ती", "Review": "देखें",
    },
    ur: {
      "Apply on {name}": "{name} پر درخواست کریں",
      "Synced to your cloud workspace. Tracking only — nothing is sent from here; apply on the source site.":
        "Cloud میں محفوظ۔ صرف نگرانی — یہاں سے کچھ نہیں بھیجا جاتا؛ اصل سائٹ پر درخواست کریں۔",
      "Asking {name} for search ideas…": "{name} سے تلاش خیالات پوچھ رہے ہیں…",
      "Skill: {name}": "مہارت: {name}", "In {place}": "{place} میں",
      "Filter by source": "ذریعہ سے چھانٹیں", "Using: {name}": "استعمال ہو رہا ہے: {name}",
      "Explore fictional roles": "خیالی نوکریاں دیکھیں", "View all jobs": "تمام نوکریاں دیکھیں",
      "Examples are fictional. Sign in with a verified email for live listings, cloud sync and AI drafting.":
        "مثالیں خیالی ہیں۔ لائیو نوکریوں، cloud اور AI کے لیے تصدیق شدہ email سے سائن ان کریں۔",
      "Fictional examples": "خیالی مثالیں", "Device-only original CVs": "صرف آلے پر اصل CV",
      "Preferences saved; no automation activated.": "پسند محفوظ ہو گئی؛ کوئی خودکار نظام نہیں۔",
      "Local company directory": "مقامی کمپنی فہرست",
      "Local company directory and contact evidence.": "مقامی کمپنی فہرست اور رابطہ ثبوت۔",
      "Contact preference: published HR / recruitment → careers email or careers website → general corporate contact. Examples are fictional; manual entries stay unverified.":
        "رابطہ ترتیب: HR → careers email/website → عام رابطہ۔ مثالیں خیالی؛ ہاتھ سے شامل غیر تصدیق شدہ۔",
      "Company directory is unavailable in this browser.": "اس browser میں کمپنی فہرست دستیاب نہیں۔",
      "This browser cannot store keys safely (IndexedDB/WebCrypto unavailable), so a connected key will work only until you close this tab. It is never saved in plaintext.":
        "یہ browser key محفوظ نہیں رکھ سکتا؛ جڑی key اس tab بند ہونے تک ہی چلے گی۔",
      "Account & workspace": "اکاؤنٹ اور کام کی جگہ",
      "Fictional job records are not vacancies. Manual records have no independent verification. Sign in with a cloud account for live job listings.":
        "خیالی نوکری ریکارڈ اصل خالی آسامیاں نہیں ہیں۔ لائیو نوکریوں کے لیے cloud اکاؤنٹ سے سائن ان کریں۔",
      "No application records. Open a job and choose Prepare application.":
        "درخواست ریکارڈ نہیں۔ نوکری کھول کر درخواست تیار کریں۔",
      "Follow-up": "پیروی", "Review": "دیکھیں",
    },
  };
  Object.keys(EXTRA2).forEach(function (loc) {
    DICTS[loc] = Object.assign({}, DICTS[loc] || {}, EXTRA2[loc]);
  });
  var EXTRA3 = {
    ta: {"Reviewed text":"பார்த்த உரை","Save primary text to cloud":"முக்கிய உரையை cloud-இல் சேமி","Signed in as":"உள்நுழைந்துள்ளீர்கள்:"},
    hi: {"Reviewed text":"देखा गया पाठ","Save primary text to cloud":"मुख्य पाठ cloud में सहेजें","Signed in as":"इस रूप में साइन इन:"},
    ur: {"Reviewed text":"دیکھا گیا متن","Save primary text to cloud":"مرکزی متن cloud میں محفوظ کریں","Signed in as":"اس نام سے سائن ان:"}
  };
  Object.keys(EXTRA3).forEach(function (loc) {
    DICTS[loc] = Object.assign({}, DICTS[loc] || {}, EXTRA3[loc]);
  });
  var EXTRA4 = {
    ta: {
      "Check carefully": "கவனமாகச் சோதியுங்கள்",
      "Warning signs found": "எச்சரிக்கை அறிகுறிகள் உள்ளன",
      "Stay safe": "பாதுகாப்பாக இருங்கள்",
      "How to check a job": "வேலையை எப்படிச் சோதிப்பது",
      "Stay safe: never pay money for a job.": "பாதுகாப்பு: வேலைக்காக ஒருபோதும் பணம் கொடுக்காதீர்கள்.",
      "We found these warning signs in this listing. It does not prove the job is fake — please check carefully before you apply or share anything:": "இந்த வேலைப் பட்டியலில் இந்த எச்சரிக்கை அறிகுறிகள் உள்ளன. இது போலி என்று நிரூபிக்காது — விண்ணப்பிக்கும் முன் அல்லது எதையும் பகிரும் முன் கவனமாகச் சோதியுங்கள்:",
      "No warning signs found in this listing text. Still check carefully before you apply or share anything:": "இந்தப் பட்டியலில் எச்சரிக்கை அறிகுறிகள் இல்லை. இருந்தாலும் விண்ணப்பிக்கும் முன் கவனமாகச் சோதியுங்கள்:",
      "Never pay money for a job — no fee, deposit or visa charge to an agent or person.": "வேலைக்காக ஒருபோதும் பணம் கொடுக்காதீர்கள் — agent-க்கோ நபருக்கோ fee, deposit, visa கட்டணம் கூடாது.",
      "Check the company on its official website. Apply from there if you can.": "நிறுவனத்தின் official website-இல் சோதியுங்கள். முடிந்தால் அங்கிருந்தே விண்ணப்பியுங்கள்.",
      "A real company email uses the company name, not Gmail or Yahoo.": "உண்மையான நிறுவன email-இல் நிறுவனப் பெயர் இருக்கும், Gmail/Yahoo இருக்காது.",
      "Do a real interview first. Send passport or bank details only after a written offer from the company.": "முதலில் உண்மையான interview செய்யுங்கள். நிறுவனத்திடமிருந்து எழுத்து offer வந்த பிறகே passport அல்லது bank விவரம் அனுப்புங்கள்.",
      "If it feels wrong, stop and report the listing on the source site.": "சந்தேகமாக இருந்தால் நிறுத்தி, மூலத் தளத்தில் report செய்யுங்கள்.",
      "Asks you to pay money (fee, deposit or charge) for the job": "வேலைக்காகப் பணம் (fee, deposit) கேட்கிறது",
      "Asks you to pay for a visa, permit or passport": "Visa, permit அல்லது passport-க்குப் பணம் கேட்கிறது",
      "Mentions gift cards, crypto or wire transfer": "Gift card, crypto அல்லது wire transfer பற்றிச் சொல்கிறது",
      "Asks for passport, ID or bank details before a real offer": "உண்மையான offer-க்கு முன் passport, ID அல்லது bank விவரம் கேட்கிறது",
      "Contact is only through WhatsApp or Telegram": "தொடர்பு WhatsApp அல்லது Telegram வழியாக மட்டும்",
      "Promises a job or offer with no interview": "Interview இல்லாமல் வேலை அல்லது offer தருவதாகச் சொல்கிறது",
      "Contact email is a personal email address, not a company domain": "தொடர்பு email தனிப்பட்ட email, நிறுவன domain அல்ல",
      "Salary or earnings sound too good or too easy": "சம்பளம் அல்லது வருமானம் மிக அதிகமாக/எளிதாகத் தெரிகிறது",
      "Pressure to apply immediately": "உடனே விண்ணப்பிக்க அழுத்தம் தருகிறது",
      "Gulf construction & MEP companies — official careers pages": "Gulf கட்டுமான & MEP நிறுவனங்கள் — official careers பக்கங்கள்",
      "Curated links to big Gulf employers. These are official careers pages, not live vacancies here — open a company page to see its current openings and apply there.": "பெரிய Gulf நிறுவனங்களின் தேர்ந்த இணைப்புகள். இவை official careers பக்கங்கள், இங்கே live வேலைகள் அல்ல — நிறுவனப் பக்கத்தைத் திறந்து இப்போதைய வேலைகளைப் பார்த்து அங்கே விண்ணப்பியுங்கள்.",
      "Official careers page": "Official careers பக்கம்",
      "Official website": "Official website",
      "Search companies by type and country": "வகை, நாடு வாரியாக நிறுவனங்களைத் தேடு",
      "MEP": "MEP",
      "Civil": "Civil",
      "Construction": "கட்டுமானம்",
      "Facilities": "Facilities",
      "Engineering consultancy": "Engineering consultancy",
      "One search across live listings from Remotive, Arbeitnow and Jobicy.": "Remotive, Arbeitnow, Jobicy நேரடிப் பட்டியல்களில் ஒரே தேடல்.",
      "Live jobs via Remotive, Arbeitnow and Jobicy": "Remotive, Arbeitnow, Jobicy வழியாக நேரடி வேலைகள்",
      "AI only suggests searches — it never invents listings; real jobs come from Remotive, Arbeitnow and Jobicy below.": "AI தேடல்களை மட்டும் பரிந்துரைக்கும் — வேலைகளை உருவாக்காது; உண்மையான வேலைகள் கீழே Remotive, Arbeitnow, Jobicy-யிலிருந்து வரும்."
    },
    hi: {
      "Check carefully": "ध्यान से जाँचें",
      "Warning signs found": "चेतावनी के संकेत मिले",
      "Stay safe": "सुरक्षित रहें",
      "How to check a job": "नौकरी कैसे जाँचें",
      "Stay safe: never pay money for a job.": "सुरक्षित रहें: नौकरी के लिए कभी पैसे न दें।",
      "We found these warning signs in this listing. It does not prove the job is fake — please check carefully before you apply or share anything:": "इस सूची में ये चेतावनी संकेत मिले। इससे साबित नहीं होता कि नौकरी नकली है — आवेदन या कुछ साझा करने से पहले ध्यान से जाँचें:",
      "No warning signs found in this listing text. Still check carefully before you apply or share anything:": "इस सूची में चेतावनी संकेत नहीं मिले। फिर भी आवेदन से पहले ध्यान से जाँचें:",
      "Never pay money for a job — no fee, deposit or visa charge to an agent or person.": "नौकरी के लिए कभी पैसे न दें — agent या व्यक्ति को fee, deposit या visa शुल्क नहीं।",
      "Check the company on its official website. Apply from there if you can.": "कंपनी की official website पर जाँचें। हो सके तो वहीं से आवेदन करें।",
      "A real company email uses the company name, not Gmail or Yahoo.": "असली कंपनी email में कंपनी का नाम होता है, Gmail/Yahoo नहीं।",
      "Do a real interview first. Send passport or bank details only after a written offer from the company.": "पहले असली interview करें। कंपनी से लिखित offer के बाद ही passport या bank विवरण भेजें।",
      "If it feels wrong, stop and report the listing on the source site.": "गलत लगे तो रुकें और मूल साइट पर report करें।",
      "Asks you to pay money (fee, deposit or charge) for the job": "नौकरी के लिए पैसे (fee, deposit) माँगता है",
      "Asks you to pay for a visa, permit or passport": "Visa, permit या passport के लिए पैसे माँगता है",
      "Mentions gift cards, crypto or wire transfer": "Gift card, crypto या wire transfer का ज़िक्र है",
      "Asks for passport, ID or bank details before a real offer": "असली offer से पहले passport, ID या bank विवरण माँगता है",
      "Contact is only through WhatsApp or Telegram": "संपर्क केवल WhatsApp या Telegram से है",
      "Promises a job or offer with no interview": "Interview के बिना नौकरी या offer का वादा करता है",
      "Contact email is a personal email address, not a company domain": "संपर्क email निजी email है, कंपनी domain नहीं",
      "Salary or earnings sound too good or too easy": "वेतन या कमाई बहुत अच्छी/आसान लगती है",
      "Pressure to apply immediately": "तुरंत आवेदन का दबाव डालता है",
      "Gulf construction & MEP companies — official careers pages": "Gulf निर्माण और MEP कंपनियाँ — official careers पेज",
      "Curated links to big Gulf employers. These are official careers pages, not live vacancies here — open a company page to see its current openings and apply there.": "बड़ी Gulf कंपनियों के चुने हुए लिंक। ये official careers पेज हैं, यहाँ live नौकरियाँ नहीं — कंपनी पेज खोलकर वर्तमान नौकरियाँ देखें और वहीं आवेदन करें।",
      "Official careers page": "Official careers पेज",
      "Official website": "Official website",
      "Search companies by type and country": "प्रकार और देश से कंपनियाँ खोजें",
      "MEP": "MEP",
      "Civil": "Civil",
      "Construction": "निर्माण",
      "Facilities": "Facilities",
      "Engineering consultancy": "Engineering consultancy",
      "One search across live listings from Remotive, Arbeitnow and Jobicy.": "Remotive, Arbeitnow और Jobicy की live सूची में एक खोज।",
      "Live jobs via Remotive, Arbeitnow and Jobicy": "Remotive, Arbeitnow और Jobicy से live नौकरियाँ",
      "AI only suggests searches — it never invents listings; real jobs come from Remotive, Arbeitnow and Jobicy below.": "AI केवल खोज सुझाता है — नौकरियाँ नहीं बनाता; असली नौकरियाँ नीचे Remotive, Arbeitnow और Jobicy से आती हैं।"
    },
    ur: {
      "Check carefully": "احتیاط سے جانچیں",
      "Warning signs found": "انتباہی نشانیاں ملیں",
      "Stay safe": "محفوظ رہیں",
      "How to check a job": "نوکری کیسے جانچیں",
      "Stay safe: never pay money for a job.": "محفوظ رہیں: نوکری کے لیے کبھی پیسے نہ دیں۔",
      "We found these warning signs in this listing. It does not prove the job is fake — please check carefully before you apply or share anything:": "اس فہرست میں یہ انتباہی نشانیاں ملیں۔ اس سے ثابت نہیں ہوتا کہ نوکری جعلی ہے — درخواست یا کچھ بانٹنے سے پہلے احتیاط سے جانچیں:",
      "No warning signs found in this listing text. Still check carefully before you apply or share anything:": "اس فہرست میں انتباہی نشانیاں نہیں ملیں۔ پھر بھی درخواست سے پہلے احتیاط سے جانچیں:",
      "Never pay money for a job — no fee, deposit or visa charge to an agent or person.": "نوکری کے لیے کبھی پیسے نہ دیں — agent یا شخص کو fee، deposit یا visa فیس نہیں۔",
      "Check the company on its official website. Apply from there if you can.": "کمپنی کی official website پر جانچیں۔ ہو سکے تو وہیں سے درخواست کریں۔",
      "A real company email uses the company name, not Gmail or Yahoo.": "اصل کمپنی email میں کمپنی کا نام ہوتا ہے، Gmail/Yahoo نہیں۔",
      "Do a real interview first. Send passport or bank details only after a written offer from the company.": "پہلے اصل interview کریں۔ کمپنی سے تحریری offer کے بعد ہی passport یا bank تفصیل بھیجیں۔",
      "If it feels wrong, stop and report the listing on the source site.": "غلط لگے تو رکیں اور اصل سائٹ پر report کریں۔",
      "Asks you to pay money (fee, deposit or charge) for the job": "نوکری کے لیے پیسے (fee، deposit) مانگتا ہے",
      "Asks you to pay for a visa, permit or passport": "Visa، permit یا passport کے لیے پیسے مانگتا ہے",
      "Mentions gift cards, crypto or wire transfer": "Gift card، crypto یا wire transfer کا ذکر ہے",
      "Asks for passport, ID or bank details before a real offer": "اصل offer سے پہلے passport، ID یا bank تفصیل مانگتا ہے",
      "Contact is only through WhatsApp or Telegram": "رابطہ صرف WhatsApp یا Telegram سے ہے",
      "Promises a job or offer with no interview": "Interview کے بغیر نوکری یا offer کا وعدہ کرتا ہے",
      "Contact email is a personal email address, not a company domain": "رابطہ email ذاتی email ہے، کمپنی domain نہیں",
      "Salary or earnings sound too good or too easy": "تنخواہ یا کمائی بہت اچھی/آسان لگتی ہے",
      "Pressure to apply immediately": "فوراً درخواست کا دباؤ ڈالتا ہے",
      "Gulf construction & MEP companies — official careers pages": "Gulf تعمیرات اور MEP کمپنیاں — official careers صفحات",
      "Curated links to big Gulf employers. These are official careers pages, not live vacancies here — open a company page to see its current openings and apply there.": "بڑی Gulf کمپنیوں کے منتخب لنک۔ یہ official careers صفحات ہیں، یہاں live نوکریاں نہیں — کمپنی صفحہ کھول کر موجودہ نوکریاں دیکھیں اور وہیں درخواست کریں۔",
      "Official careers page": "Official careers صفحہ",
      "Official website": "Official website",
      "Search companies by type and country": "قسم اور ملک سے کمپنیاں تلاش کریں",
      "MEP": "MEP",
      "Civil": "Civil",
      "Construction": "تعمیرات",
      "Facilities": "Facilities",
      "Engineering consultancy": "Engineering consultancy",
      "One search across live listings from Remotive, Arbeitnow and Jobicy.": "Remotive، Arbeitnow اور Jobicy کی live فہرست میں ایک تلاش۔",
      "Live jobs via Remotive, Arbeitnow and Jobicy": "Remotive، Arbeitnow اور Jobicy سے live نوکریاں",
      "AI only suggests searches — it never invents listings; real jobs come from Remotive, Arbeitnow and Jobicy below.": "AI صرف تلاش تجویز کرتا ہے — نوکریاں نہیں بناتا؛ اصل نوکریاں نیچے Remotive، Arbeitnow اور Jobicy سے آتی ہیں۔"
    }
  };
  Object.keys(EXTRA4).forEach(function (loc) {
    DICTS[loc] = Object.assign({}, DICTS[loc] || {}, EXTRA4[loc]);
  });
  // V1.3 Worldwide + related work strings.
  var EXTRA5 = {
    ta: {
          "Gulf": "Gulf",
          "Worldwide": "உலகம் முழுவதும்",
          "Location": "இடம்",
          "Related: {term}": "தொடர்புடையது: {term}",
          "Worldwide construction & MEP companies — official careers pages": "உலகக் கட்டுமான & MEP நிறுவனங்கள் — official careers பக்கங்கள்",
          "Curated careers directory": "தேர்ந்த careers பட்டியல்",
          "Curated links to big construction and MEP employers around the world. These are official careers pages, not live vacancies here — open a company page to see its current openings and apply there.": "உலகம் முழுவதும் உள்ள பெரிய கட்டுமான, MEP நிறுவனங்களின் தேர்ந்த இணைப்புகள். இவை official careers பக்கங்கள், இங்கே live வேலைகள் அல்ல — நிறுவனப் பக்கத்தைத் திறந்து இப்போதைய வேலைகளைப் பார்த்து அங்கே விண்ணப்பியுங்கள்.",
          "Related work below": "தொடர்புடைய வேலைகள் கீழே",
          "Remote jobs ({n})": "Remote வேலைகள் ({n})",
          "No related live jobs in other countries right now.": "இப்போது மற்ற நாடுகளில் தொடர்புடைய live வேலைகள் இல்லை.",
          "Exact matches for '{term}' ({n})": "'{term}'-க்கான சரியான வேலைகள் ({n})",
          "No exact matches for '{term}' right now — related work is below.": "இப்போது '{term}'-க்கு சரியான வேலைகள் இல்லை — தொடர்புடைய வேலைகள் கீழே உள்ளன.",
          "Related work ({n})": "தொடர்புடைய வேலைகள் ({n})",
          "Jobs in trades related to {term}: {terms}. Each card shows the related keyword that found it.": "{term}-க்கு தொடர்புடைய துறை வேலைகள்: {terms}. ஒவ்வொரு card-இலும் அதைக் கண்ட தொடர்புடைய சொல் உள்ளது.",
          "No related work found right now.": "இப்போது தொடர்புடைய வேலைகள் இல்லை.",
          "Real listings, updated by the sources. Exact matches for your keyword are shown first, then related work in neighbouring trades below a divider. Choose Worldwide for all countries, or a country/city to see jobs there first. Applying opens the listing on the source site.": "உண்மையான பட்டியல்கள், மூலத் தளங்களால் புதுப்பிக்கப்படும். உங்கள் சொல்லுக்கான சரியான வேலைகள் முதலில், பிறகு பிரிப்புக் கோட்டுக்குக் கீழே அருகிலுள்ள துறைகளின் தொடர்புடைய வேலைகள். எல்லா நாடுகளுக்கும் Worldwide தேர்ந்தெடுங்கள், அல்லது ஒரு நாடு/நகரத்தை முதலில் பார்க்க அதை எழுதுங்கள். விண்ணப்பிக்க மூலத் தளத்தில் பட்டியல் திறக்கும்.",
          "Country / city first, other countries below": "நாடு / நகரம் முதலில், மற்ற நாடுகள் கீழே",
          "Exact place only": "அந்த இடம் மட்டும்",
          "Country / city first, include remote below": "நாடு / நகரம் முதலில், remote கீழே",
          "Country / city (for place choices)": "நாடு / நகரம் (இடத் தேர்வுக்கு)",
          "from {n} live listing(s) matching “{query}” — exact type first, related trades included": "“{query}”-க்கான {n} live பட்டியல்களிலிருந்து — சரியான வகை முதலில், தொடர்புடைய துறைகளும் உண்டு",
          "{n} from related work": "{n} தொடர்புடைய வேலையிலிருந்து",
          "Same search, second source: companies named by live listings Worldwide for the chosen type and related trades.": "அதே தேடல், இரண்டாவது மூலம்: தேர்ந்த வகை, தொடர்புடைய துறைகளுக்கு உலகம் முழுவதும் live பட்டியல்களில் உள்ள நிறுவனங்கள்.",
          "Same search, second source: companies named by live listings for the chosen type and country, with related trades included.": "அதே தேடல், இரண்டாவது மூலம்: தேர்ந்த வகை, நாட்டுக்கான live பட்டியல்களில் உள்ள நிறுவனங்கள், தொடர்புடைய துறைகளுடன்."
    },
    hi: {
          "Gulf": "Gulf",
          "Worldwide": "पूरी दुनिया",
          "Location": "जगह",
          "Related: {term}": "संबंधित: {term}",
          "Worldwide construction & MEP companies — official careers pages": "दुनिया भर की निर्माण और MEP कंपनियाँ — official careers पेज",
          "Curated careers directory": "चुनी हुई careers सूची",
          "Curated links to big construction and MEP employers around the world. These are official careers pages, not live vacancies here — open a company page to see its current openings and apply there.": "दुनिया भर की बड़ी निर्माण और MEP कंपनियों के चुने हुए लिंक। ये official careers पेज हैं, यहाँ live नौकरियाँ नहीं — कंपनी पेज खोलकर अभी की नौकरियाँ देखें और वहाँ आवेदन करें।",
          "Related work below": "संबंधित काम नीचे",
          "Remote jobs ({n})": "Remote नौकरियाँ ({n})",
          "No related live jobs in other countries right now.": "अभी अन्य देशों में संबंधित live नौकरियाँ नहीं हैं।",
          "Exact matches for '{term}' ({n})": "'{term}' के लिए सही नौकरियाँ ({n})",
          "No exact matches for '{term}' right now — related work is below.": "अभी '{term}' के लिए सही नौकरियाँ नहीं हैं — संबंधित काम नीचे है।",
          "Related work ({n})": "संबंधित काम ({n})",
          "Jobs in trades related to {term}: {terms}. Each card shows the related keyword that found it.": "{term} से संबंधित क्षेत्रों की नौकरियाँ: {terms}। हर card पर वह संबंधित शब्द दिखता है जिससे वह मिला।",
          "No related work found right now.": "अभी संबंधित काम नहीं मिला।",
          "Real listings, updated by the sources. Exact matches for your keyword are shown first, then related work in neighbouring trades below a divider. Choose Worldwide for all countries, or a country/city to see jobs there first. Applying opens the listing on the source site.": "असली सूची, स्रोतों द्वारा अपडेट होती है। आपके शब्द की सही नौकरियाँ पहले, फिर लाइन के नीचे पास के क्षेत्रों का संबंधित काम। सभी देशों के लिए Worldwide चुनें, या किसी देश/शहर को पहले देखने के लिए वह लिखें। आवेदन करने पर सूची स्रोत साइट पर खुलती है।",
          "Country / city first, other countries below": "देश / शहर पहले, अन्य देश नीचे",
          "Exact place only": "सिर्फ़ वही जगह",
          "Country / city first, include remote below": "देश / शहर पहले, remote नीचे",
          "Country / city (for place choices)": "देश / शहर (जगह चुनने के लिए)",
          "from {n} live listing(s) matching “{query}” — exact type first, related trades included": "“{query}” की {n} live सूची से — सही प्रकार पहले, संबंधित क्षेत्र भी शामिल",
          "{n} from related work": "{n} संबंधित काम से",
          "Same search, second source: companies named by live listings Worldwide for the chosen type and related trades.": "वही खोज, दूसरा स्रोत: चुने प्रकार और संबंधित क्षेत्रों के लिए पूरी दुनिया की live सूची में आई कंपनियाँ।",
          "Same search, second source: companies named by live listings for the chosen type and country, with related trades included.": "वही खोज, दूसरा स्रोत: चुने प्रकार और देश की live सूची में आई कंपनियाँ, संबंधित क्षेत्रों के साथ।"
    },
    ur: {
          "Gulf": "Gulf",
          "Worldwide": "پوری دنیا",
          "Location": "جگہ",
          "Related: {term}": "متعلقہ: {term}",
          "Worldwide construction & MEP companies — official careers pages": "دنیا بھر کی تعمیرات اور MEP کمپنیاں — official careers صفحات",
          "Curated careers directory": "منتخب careers فہرست",
          "Curated links to big construction and MEP employers around the world. These are official careers pages, not live vacancies here — open a company page to see its current openings and apply there.": "دنیا بھر کی بڑی تعمیرات اور MEP کمپنیوں کے منتخب لنک۔ یہ official careers صفحات ہیں، یہاں live نوکریاں نہیں — کمپنی صفحہ کھول کر موجودہ نوکریاں دیکھیں اور وہیں درخواست کریں۔",
          "Related work below": "متعلقہ کام نیچے",
          "Remote jobs ({n})": "Remote نوکریاں ({n})",
          "No related live jobs in other countries right now.": "اس وقت دیگر ممالک میں متعلقہ live نوکریاں نہیں ہیں۔",
          "Exact matches for '{term}' ({n})": "'{term}' کے لیے درست نوکریاں ({n})",
          "No exact matches for '{term}' right now — related work is below.": "اس وقت '{term}' کے لیے درست نوکریاں نہیں ہیں — متعلقہ کام نیچے ہے۔",
          "Related work ({n})": "متعلقہ کام ({n})",
          "Jobs in trades related to {term}: {terms}. Each card shows the related keyword that found it.": "{term} سے متعلقہ شعبوں کی نوکریاں: {terms}۔ ہر card پر وہ متعلقہ لفظ دکھتا ہے جس سے وہ ملا۔",
          "No related work found right now.": "اس وقت متعلقہ کام نہیں ملا۔",
          "Real listings, updated by the sources. Exact matches for your keyword are shown first, then related work in neighbouring trades below a divider. Choose Worldwide for all countries, or a country/city to see jobs there first. Applying opens the listing on the source site.": "اصل فہرست، ذرائع سے اپڈیٹ ہوتی ہے۔ آپ کے لفظ کی درست نوکریاں پہلے، پھر لائن کے نیچے قریبی شعبوں کا متعلقہ کام۔ تمام ممالک کے لیے Worldwide منتخب کریں، یا کسی ملک/شہر کو پہلے دیکھنے کے لیے وہ لکھیں۔ درخواست پر فہرست اصل سائٹ پر کھلتی ہے۔",
          "Country / city first, other countries below": "ملک / شہر پہلے، دیگر ممالک نیچے",
          "Exact place only": "صرف وہی جگہ",
          "Country / city first, include remote below": "ملک / شہر پہلے، remote نیچے",
          "Country / city (for place choices)": "ملک / شہر (جگہ کے انتخاب کے لیے)",
          "from {n} live listing(s) matching “{query}” — exact type first, related trades included": "“{query}” کی {n} live فہرست سے — درست قسم پہلے، متعلقہ شعبے بھی شامل",
          "{n} from related work": "{n} متعلقہ کام سے",
          "Same search, second source: companies named by live listings Worldwide for the chosen type and related trades.": "وہی تلاش، دوسرا ذریعہ: منتخب قسم اور متعلقہ شعبوں کے لیے پوری دنیا کی live فہرست میں آئی کمپنیاں۔",
          "Same search, second source: companies named by live listings for the chosen type and country, with related trades included.": "وہی تلاش، دوسرا ذریعہ: منتخب قسم اور ملک کی live فہرست میں آئی کمپنیاں، متعلقہ شعبوں کے ساتھ۔"
    },
  };
  Object.keys(EXTRA5).forEach(function (loc) {
    DICTS[loc] = Object.assign({}, DICTS[loc] || {}, EXTRA5[loc]);
  });
  // V1.4 job alerts, interview preparation, apply pack strings.
  var EXTRA6 = {
    ta: {
      "Interview preparation": "நேர்காணல் தயாரிப்பு",
      "Practice interview questions for your trade.": "உங்கள் துறைக்கான நேர்காணல் கேள்விகளைப் பயிற்சி செய்யுங்கள்.",
      "Interview questions are unavailable in this browser.": "இந்த browser-இல் நேர்காணல் கேள்விகள் கிடைக்கவில்லை.",
      "Choose your trade": "உங்கள் துறையைத் தேர்ந்தெடுங்கள்",
      "Experience level": "அனுபவ நிலை",
      "Show questions": "கேள்விகளைக் காட்டு",
      "Questions are in English and Tamil. Hindi and Urdu question text is coming later; the buttons and guidance headings are in your language.": "கேள்விகள் English, தமிழில் உள்ளன. Hindi, Urdu கேள்வி text பின்னர் வரும்; பொத்தான்களும் வழிகாட்டித் தலைப்புகளும் உங்கள் மொழியில் உள்ளன.",
      "Practice with AI": "AI உடன் பயிற்சி",
      "Question {n} of {total}": "கேள்வி {n} / {total}",
      "Answer guidance": "பதில் வழிகாட்டி",
      "Your answer": "உங்கள் பதில்",
      "AI feedback uses only your answer and saved profile facts. It never invents your experience.": "AI கருத்து உங்கள் பதிலையும் சேமித்த விவரங்களையும் மட்டும் பயன்படுத்தும். உங்கள் அனுபவத்தைக் கற்பனை செய்யாது.",
      "Get AI feedback": "AI கருத்து பெறு",
      "Next question": "அடுத்த கேள்வி",
      "Getting feedback…": "கருத்து பெறுகிறது…",
      "Self-check checklist": "சுய சோதனைப் பட்டியல்",
      "All questions": "எல்லாக் கேள்விகளும்",
      "Practice this question": "இந்தக் கேள்வியைப் பயிற்சி செய்",
      "Write your answer first.": "முதலில் உங்கள் பதிலை எழுதுங்கள்.",
      "AI feedback is not available right now. Use the self-check checklist below.": "AI கருத்து இப்போது கிடைக்கவில்லை. கீழே உள்ள சுய சோதனைப் பட்டியலைப் பயன்படுத்துங்கள்.",
      "Keep your CV and certificates ready.": "CV, சான்றிதழ்களைத் தயாராக வையுங்கள்.",
      "Keep your ID card ready.": "ID card-ஐத் தயாராக வையுங்கள்.",
      "Reach the place 15 minutes early.": "15 நிமிடம் முன்னதாக இடத்தை அடையுங்கள்.",
      "Wear clean and neat clothes.": "சுத்தமான, நேர்த்தியான உடை அணியுங்கள்.",
      "Keep your phone silent.": "Phone-ஐ silent-இல் வையுங்கள்.",
      "Learn a little about the company.": "நிறுவனம் பற்றிச் சிறிது தெரிந்துகொள்ளுங்கள்.",
      "Prepare your self introduction.": "உங்கள் சுய அறிமுகத்தைத் தயார் செய்யுங்கள்.",
      "Remember real examples from your work.": "உங்கள் வேலையிலிருந்து உண்மையான உதாரணங்களை நினைவில் வையுங்கள்.",
      "Make a list of tools and software you know.": "உங்களுக்குத் தெரிந்த tools, software பட்டியல் தயார் செய்யுங்கள்.",
      "Prepare one question to ask them.": "அவர்களிடம் கேட்க ஒரு கேள்வி தயார் செய்யுங்கள்.",
      "Listen carefully and answer slowly.": "கவனமாகக் கேட்டு, மெதுவாகப் பதில் சொல்லுங்கள்.",
      "Say thank you at the end.": "முடிவில் நன்றி சொல்லுங்கள்.",
      "Job alerts": "வேலை எச்சரிக்கைகள்",
      "Job alerts are unavailable in this browser.": "இந்த browser-இல் வேலை எச்சரிக்கைகள் கிடைக்கவில்லை.",
      "Save this search": "இந்தத் தேடலைச் சேமி",
      "Include related work": "தொடர்புடைய வேலைகளும்",
      "Saved searches stay on this device only. Alerts check when you open the app and every 30 minutes while it stays open — this is not a 24/7 server alert, so keep opening the app to see new jobs.": "சேமித்த தேடல்கள் இந்தச் சாதனத்தில் மட்டும் இருக்கும். App திறக்கும்போதும், திறந்திருக்கும்போது ஒவ்வொரு 30 நிமிடமும் சோதிக்கும் — இது 24/7 server எச்சரிக்கை அல்ல, புது வேலைகளைப் பார்க்க app-ஐத் திறந்துகொண்டே இருங்கள்.",
      "No saved searches yet. Search above, then press “Save this search” to get alerts for new jobs.": "இன்னும் சேமித்த தேடல்கள் இல்லை. மேலே தேடி, “இந்தத் தேடலைச் சேமி” அழுத்தினால் புது வேலை எச்சரிக்கை கிடைக்கும்.",
      "New jobs for your saved search ({n})": "உங்கள் சேமித்த தேடலுக்குப் புது வேலைகள் ({n})",
      "See new jobs": "புது வேலைகளைப் பார்",
      "No new jobs since your last check.": "கடைசிச் சோதனைக்குப் பிறகு புது வேலைகள் இல்லை.",
      "Last checked: {time}": "கடைசியாகச் சோதித்தது: {time}",
      "Not checked yet": "இன்னும் சோதிக்கவில்லை",
      "Turn on notifications": "Notifications இயக்கு",
      "Notifications on": "Notifications இயங்குகிறது",
      "Notifications blocked in your browser settings.": "Browser settings-இல் notifications தடுக்கப்பட்டுள்ளது.",
      "Notifications are not supported in this browser.": "இந்த browser-இல் notifications இல்லை.",
      "Share via WhatsApp": "WhatsApp-இல் பகிர்",
      "Share by email": "Email-இல் பகிர்",
      "Delete saved search": "சேமித்த தேடலை அழி",
      "Saved search deleted.": "சேமித்த தேடல் அழிக்கப்பட்டது.",
      "Run this search": "இந்தத் தேடலை ஓட்டு",
      "Check now": "இப்போது சோதி",
      "Checking for new jobs…": "புது வேலைகள் சோதிக்கிறது…",
      "Alert check failed. Try again later.": "எச்சரிக்கைச் சோதனை தோல்வி. பின்னர் முயற்சியுங்கள்.",
      "Mark as seen": "பார்த்ததாகக் குறி",
      "New": "புதிது",
      "{n} new": "{n} புதிது",
      "New job alert": "புது வேலை எச்சரிக்கை",
      "Type a keyword first, then save the search.": "முதலில் ஒரு முக்கியச் சொல் எழுதி, பிறகு தேடலைச் சேமியுங்கள்.",
      "Search saved. We will check for new jobs when you open the app.": "தேடல் சேமிக்கப்பட்டது. App திறக்கும்போது புது வேலைகளைச் சோதிப்போம்.",
      "That search is already saved.": "அந்தத் தேடல் ஏற்கனவே சேமிக்கப்பட்டுள்ளது.",
      "{n} new job(s) found for your saved searches.": "உங்கள் சேமித்த தேடல்களுக்கு {n} புது வேலைகள் கிடைத்தன.",
      "Apply pack": "Apply pack",
      "One-tap apply pack": "ஒரே தொடுதலில் apply pack",
      "Nothing is sent automatically. Review everything, attach your CV yourself, then send it yourself. The browser cannot attach files to an email for you.": "எதுவும் தானாக அனுப்பப்படாது. எல்லாவற்றையும் பார்த்து, CV-ஐ நீங்களே attach செய்து, நீங்களே அனுப்புங்கள். Browser உங்களுக்காக email-இல் கோப்பு attach செய்ய முடியாது.",
      "Cover letter": "Cover letter",
      "Before you send": "அனுப்புவதற்கு முன்",
      "Copy email": "Email-ஐ copy செய்",
      "Download apply pack (.txt)": "Apply pack download (.txt)",
      "Share apply text on WhatsApp": "Apply text-ஐ WhatsApp-இல் பகிர்",
      "Mark as applied": "விண்ணப்பித்ததாகக் குறி",
      "Open email app": "Email app திற",
      "Marked as applied. Good luck!": "விண்ணப்பித்ததாகக் குறிக்கப்பட்டது. வாழ்த்துகள்!",
      "Apply pack downloaded. Attach your CV before sending.": "Apply pack download ஆனது. அனுப்புவதற்கு முன் CV attach செய்யுங்கள்.",
      "Share text opened in WhatsApp. Nothing is sent automatically.": "பகிர் text WhatsApp-இல் திறந்தது. எதுவும் தானாக அனுப்பப்படாது.",
      "Attach your CV before sending - this pack does not attach it for you.": "அனுப்புவதற்கு முன் CV attach செய்யுங்கள் — இந்த pack உங்களுக்காக attach செய்யாது.",
      "Check the recipient email address is correct.": "பெறுபவர் email முகவரி சரியா என்று சோதியுங்கள்.",
      "Review the company name, role title, and your name for correct spelling.": "நிறுவனப் பெயர், வேலைப் பெயர், உங்கள் பெயர் எழுத்துப் பிழை இல்லாமல் உள்ளதா என்று பாருங்கள்.",
      "Replace any placeholders in square brackets, such as [Your name].": "[Your name] போன்ற அடைப்புக்குறி இடங்களை மாற்றுங்கள்.",
      "Keep a copy of the email and cover letter you send.": "அனுப்பும் email, cover letter நகலை வைத்துக்கொள்ளுங்கள்.",
      "Listing no longer loaded. Search again.": "பட்டியல் இனி இல்லை. மீண்டும் தேடுங்கள்.",
    },
    hi: {
      "Interview preparation": "इंटरव्यू की तैयारी",
      "Practice interview questions for your trade.": "अपने काम के इंटरव्यू सवालों का अभ्यास करें।",
      "Interview questions are unavailable in this browser.": "इस browser में इंटरव्यू सवाल उपलब्ध नहीं हैं।",
      "Choose your trade": "अपना काम चुनें",
      "Experience level": "अनुभव का स्तर",
      "Show questions": "सवाल दिखाएँ",
      "Questions are in English and Tamil. Hindi and Urdu question text is coming later; the buttons and guidance headings are in your language.": "सवाल English और Tamil में हैं। Hindi और Urdu सवाल बाद में आएँगे; बटन और मार्गदर्शन शीर्षक आपकी भाषा में हैं।",
      "Practice with AI": "AI के साथ अभ्यास",
      "Question {n} of {total}": "सवाल {n} / {total}",
      "Answer guidance": "जवाब की मार्गदर्शिका",
      "Your answer": "आपका जवाब",
      "AI feedback uses only your answer and saved profile facts. It never invents your experience.": "AI राय सिर्फ़ आपके जवाब और सहेजी जानकारी का उपयोग करती है। यह आपका अनुभव नहीं बनाती।",
      "Get AI feedback": "AI राय लें",
      "Next question": "अगला सवाल",
      "Getting feedback…": "राय मिल रही है…",
      "Self-check checklist": "खुद जाँच सूची",
      "All questions": "सभी सवाल",
      "Practice this question": "इस सवाल का अभ्यास करें",
      "Write your answer first.": "पहले अपना जवाब लिखें।",
      "AI feedback is not available right now. Use the self-check checklist below.": "AI राय अभी उपलब्ध नहीं है। नीचे दी खुद जाँच सूची का उपयोग करें।",
      "Keep your CV and certificates ready.": "CV और प्रमाणपत्र तैयार रखें।",
      "Keep your ID card ready.": "ID card तैयार रखें।",
      "Reach the place 15 minutes early.": "15 मिनट पहले जगह पर पहुँचें।",
      "Wear clean and neat clothes.": "साफ़ और ठीक कपड़े पहनें।",
      "Keep your phone silent.": "Phone silent रखें।",
      "Learn a little about the company.": "कंपनी के बारे में थोड़ा जानें।",
      "Prepare your self introduction.": "अपना परिचय तैयार करें।",
      "Remember real examples from your work.": "अपने काम के असली उदाहरण याद रखें।",
      "Make a list of tools and software you know.": "आपको आने वाले tools और software की सूची बनाएँ।",
      "Prepare one question to ask them.": "उनसे पूछने के लिए एक सवाल तैयार करें।",
      "Listen carefully and answer slowly.": "ध्यान से सुनें और धीरे जवाब दें।",
      "Say thank you at the end.": "अंत में धन्यवाद कहें।",
      "Job alerts": "नौकरी अलर्ट",
      "Job alerts are unavailable in this browser.": "इस browser में नौकरी अलर्ट उपलब्ध नहीं हैं।",
      "Save this search": "यह खोज सहेजें",
      "Include related work": "संबंधित काम भी",
      "Saved searches stay on this device only. Alerts check when you open the app and every 30 minutes while it stays open — this is not a 24/7 server alert, so keep opening the app to see new jobs.": "सहेजी खोजें सिर्फ़ इस डिवाइस पर रहती हैं। App खुलने पर और खुले रहने पर हर 30 मिनट जाँच होती है — यह 24/7 server अलर्ट नहीं है, नई नौकरियों के लिए app खोलते रहें।",
      "No saved searches yet. Search above, then press “Save this search” to get alerts for new jobs.": "अभी कोई सहेजी खोज नहीं है। ऊपर खोजें, फिर “यह खोज सहेजें” दबाएँ तो नई नौकरी अलर्ट मिलेगा।",
      "New jobs for your saved search ({n})": "आपकी सहेजी खोज के लिए नई नौकरियाँ ({n})",
      "See new jobs": "नई नौकरियाँ देखें",
      "No new jobs since your last check.": "पिछली जाँच के बाद नई नौकरियाँ नहीं हैं।",
      "Last checked: {time}": "आख़िरी जाँच: {time}",
      "Not checked yet": "अभी जाँच नहीं हुई",
      "Turn on notifications": "Notifications चालू करें",
      "Notifications on": "Notifications चालू हैं",
      "Notifications blocked in your browser settings.": "Browser settings में notifications बंद हैं।",
      "Notifications are not supported in this browser.": "इस browser में notifications नहीं हैं।",
      "Share via WhatsApp": "WhatsApp पर साझा करें",
      "Share by email": "Email से साझा करें",
      "Delete saved search": "सहेजी खोज हटाएँ",
      "Saved search deleted.": "सहेजी खोज हट गई।",
      "Run this search": "यह खोज चलाएँ",
      "Check now": "अभी जाँचें",
      "Checking for new jobs…": "नई नौकरियाँ जाँच रहे हैं…",
      "Alert check failed. Try again later.": "अलर्ट जाँच असफल। बाद में फिर कोशिश करें।",
      "Mark as seen": "देखा हुआ चिह्नित करें",
      "New": "नया",
      "{n} new": "{n} नए",
      "New job alert": "नई नौकरी अलर्ट",
      "Type a keyword first, then save the search.": "पहले एक मुख्य शब्द लिखें, फिर खोज सहेजें।",
      "Search saved. We will check for new jobs when you open the app.": "खोज सहेज गई। App खुलने पर नई नौकरियाँ जाँचेंगे।",
      "That search is already saved.": "वह खोज पहले से सहेजी है।",
      "{n} new job(s) found for your saved searches.": "आपकी सहेजी खोजों के लिए {n} नई नौकरियाँ मिलीं।",
      "Apply pack": "Apply pack",
      "One-tap apply pack": "एक टैप apply pack",
      "Nothing is sent automatically. Review everything, attach your CV yourself, then send it yourself. The browser cannot attach files to an email for you.": "कुछ भी अपने आप नहीं भेजा जाता। सब देखें, CV खुद attach करें, फिर खुद भेजें। Browser आपके लिए email में फ़ाइल attach नहीं कर सकता।",
      "Cover letter": "Cover letter",
      "Before you send": "भेजने से पहले",
      "Copy email": "Email copy करें",
      "Download apply pack (.txt)": "Apply pack download (.txt)",
      "Share apply text on WhatsApp": "Apply text WhatsApp पर साझा करें",
      "Mark as applied": "आवेदन किया चिह्नित करें",
      "Open email app": "Email app खोलें",
      "Marked as applied. Good luck!": "आवेदन किया चिह्नित हुआ। शुभकामनाएँ!",
      "Apply pack downloaded. Attach your CV before sending.": "Apply pack download हुआ। भेजने से पहले CV attach करें।",
      "Share text opened in WhatsApp. Nothing is sent automatically.": "साझा text WhatsApp में खुला। कुछ भी अपने आप नहीं भेजा जाता।",
      "Attach your CV before sending - this pack does not attach it for you.": "भेजने से पहले CV attach करें — यह pack आपके लिए attach नहीं करता।",
      "Check the recipient email address is correct.": "पाने वाले का email पता सही है या नहीं जाँचें।",
      "Review the company name, role title, and your name for correct spelling.": "कंपनी का नाम, काम का नाम और अपना नाम सही लिखा है या नहीं देखें।",
      "Replace any placeholders in square brackets, such as [Your name].": "[Your name] जैसे ब्रैकेट वाले स्थान बदलें।",
      "Keep a copy of the email and cover letter you send.": "भेजे email और cover letter की प्रति रखें।",
      "Listing no longer loaded. Search again.": "सूची अब नहीं है। फिर खोजें।",
    },
    ur: {
      "Interview preparation": "انٹرویو کی تیاری",
      "Practice interview questions for your trade.": "اپنے کام کے انٹرویو سوالوں کی مشق کریں۔",
      "Interview questions are unavailable in this browser.": "اس browser میں انٹرویو سوال دستیاب نہیں ہیں۔",
      "Choose your trade": "اپنا کام منتخب کریں",
      "Experience level": "تجربے کی سطح",
      "Show questions": "سوال دکھائیں",
      "Questions are in English and Tamil. Hindi and Urdu question text is coming later; the buttons and guidance headings are in your language.": "سوال English اور Tamil میں ہیں۔ Hindi اور Urdu سوال بعد میں آئیں گے؛ بٹن اور رہنمائی کے عنوان آپ کی زبان میں ہیں۔",
      "Practice with AI": "AI کے ساتھ مشق",
      "Question {n} of {total}": "سوال {n} / {total}",
      "Answer guidance": "جواب کی رہنمائی",
      "Your answer": "آپ کا جواب",
      "AI feedback uses only your answer and saved profile facts. It never invents your experience.": "AI رائے صرف آپ کے جواب اور محفوظ معلومات کا استعمال کرتی ہے۔ یہ آپ کا تجربہ نہیں بناتی۔",
      "Get AI feedback": "AI رائے لیں",
      "Next question": "اگلا سوال",
      "Getting feedback…": "رائے مل رہی ہے…",
      "Self-check checklist": "خود جانچ فہرست",
      "All questions": "تمام سوال",
      "Practice this question": "اس سوال کی مشق کریں",
      "Write your answer first.": "پہلے اپنا جواب لکھیں۔",
      "AI feedback is not available right now. Use the self-check checklist below.": "AI رائے اس وقت دستیاب نہیں ہے۔ نیچے دی خود جانچ فہرست کا استعمال کریں۔",
      "Keep your CV and certificates ready.": "CV اور سرٹیفکیٹ تیار رکھیں۔",
      "Keep your ID card ready.": "ID card تیار رکھیں۔",
      "Reach the place 15 minutes early.": "15 منٹ پہلے جگہ پر پہنچیں۔",
      "Wear clean and neat clothes.": "صاف اور مناسب کپڑے پہنیں۔",
      "Keep your phone silent.": "Phone silent رکھیں۔",
      "Learn a little about the company.": "کمپنی کے بارے میں تھوڑا جانیں۔",
      "Prepare your self introduction.": "اپنا تعارف تیار کریں۔",
      "Remember real examples from your work.": "اپنے کام کی اصل مثالیں یاد رکھیں۔",
      "Make a list of tools and software you know.": "آپ کو آنے والے tools اور software کی فہرست بنائیں۔",
      "Prepare one question to ask them.": "ان سے پوچھنے کے لیے ایک سوال تیار کریں۔",
      "Listen carefully and answer slowly.": "غور سے سنیں اور آہستہ جواب دیں۔",
      "Say thank you at the end.": "آخر میں شکریہ کہیں۔",
      "Job alerts": "نوکری الرٹ",
      "Job alerts are unavailable in this browser.": "اس browser میں نوکری الرٹ دستیاب نہیں ہیں۔",
      "Save this search": "یہ تلاش محفوظ کریں",
      "Include related work": "متعلقہ کام بھی",
      "Saved searches stay on this device only. Alerts check when you open the app and every 30 minutes while it stays open — this is not a 24/7 server alert, so keep opening the app to see new jobs.": "محفوظ تلاشیں صرف اس ڈیوائس پر رہتی ہیں۔ App کھلنے پر اور کھلے رہنے پر ہر 30 منٹ جانچ ہوتی ہے — یہ 24/7 server الرٹ نہیں ہے، نئی نوکریوں کے لیے app کھولتے رہیں۔",
      "No saved searches yet. Search above, then press “Save this search” to get alerts for new jobs.": "ابھی کوئی محفوظ تلاش نہیں ہے۔ اوپر تلاش کریں، پھر “یہ تلاش محفوظ کریں” دبائیں تو نئی نوکری الرٹ ملے گا۔",
      "New jobs for your saved search ({n})": "آپ کی محفوظ تلاش کے لیے نئی نوکریاں ({n})",
      "See new jobs": "نئی نوکریاں دیکھیں",
      "No new jobs since your last check.": "آخری جانچ کے بعد نئی نوکریاں نہیں ہیں۔",
      "Last checked: {time}": "آخری جانچ: {time}",
      "Not checked yet": "ابھی جانچ نہیں ہوئی",
      "Turn on notifications": "Notifications آن کریں",
      "Notifications on": "Notifications آن ہیں",
      "Notifications blocked in your browser settings.": "Browser settings میں notifications بند ہیں۔",
      "Notifications are not supported in this browser.": "اس browser میں notifications نہیں ہیں۔",
      "Share via WhatsApp": "WhatsApp پر شیئر کریں",
      "Share by email": "Email سے شیئر کریں",
      "Delete saved search": "محفوظ تلاش حذف کریں",
      "Saved search deleted.": "محفوظ تلاش حذف ہو گئی۔",
      "Run this search": "یہ تلاش چلائیں",
      "Check now": "ابھی جانچیں",
      "Checking for new jobs…": "نئی نوکریاں جانچ رہے ہیں…",
      "Alert check failed. Try again later.": "الرٹ جانچ ناکام۔ بعد میں پھر کوشش کریں۔",
      "Mark as seen": "دیکھا ہوا نشان لگائیں",
      "New": "نیا",
      "{n} new": "{n} نئے",
      "New job alert": "نئی نوکری الرٹ",
      "Type a keyword first, then save the search.": "پہلے ایک اہم لفظ لکھیں، پھر تلاش محفوظ کریں۔",
      "Search saved. We will check for new jobs when you open the app.": "تلاش محفوظ ہو گئی۔ App کھلنے پر نئی نوکریاں جانچیں گے۔",
      "That search is already saved.": "وہ تلاش پہلے سے محفوظ ہے۔",
      "{n} new job(s) found for your saved searches.": "آپ کی محفوظ تلاشوں کے لیے {n} نئی نوکریاں ملیں۔",
      "Apply pack": "Apply pack",
      "One-tap apply pack": "ایک ٹیپ apply pack",
      "Nothing is sent automatically. Review everything, attach your CV yourself, then send it yourself. The browser cannot attach files to an email for you.": "کچھ بھی خود بخود نہیں بھیجا جاتا۔ سب دیکھیں، CV خود attach کریں، پھر خود بھیجیں۔ Browser آپ کے لیے email میں فائل attach نہیں کر سکتا۔",
      "Cover letter": "Cover letter",
      "Before you send": "بھیجنے سے پہلے",
      "Copy email": "Email copy کریں",
      "Download apply pack (.txt)": "Apply pack download (.txt)",
      "Share apply text on WhatsApp": "Apply text WhatsApp پر شیئر کریں",
      "Mark as applied": "درخواست کی نشان لگائیں",
      "Open email app": "Email app کھولیں",
      "Marked as applied. Good luck!": "درخواست کی نشان لگ گئی۔ نیک خواہشات!",
      "Apply pack downloaded. Attach your CV before sending.": "Apply pack download ہوا۔ بھیجنے سے پہلے CV attach کریں۔",
      "Share text opened in WhatsApp. Nothing is sent automatically.": "شیئر text WhatsApp میں کھلا۔ کچھ بھی خود بخود نہیں بھیجا جاتا۔",
      "Attach your CV before sending - this pack does not attach it for you.": "بھیجنے سے پہلے CV attach کریں — یہ pack آپ کے لیے attach نہیں کرتا۔",
      "Check the recipient email address is correct.": "وصول کنندہ کا email پتہ درست ہے یا نہیں جانچیں۔",
      "Review the company name, role title, and your name for correct spelling.": "کمپنی کا نام، کام کا نام اور اپنا نام درست لکھا ہے یا نہیں دیکھیں۔",
      "Replace any placeholders in square brackets, such as [Your name].": "[Your name] جیسی بریکٹ والی جگہیں بدلیں۔",
      "Keep a copy of the email and cover letter you send.": "بھیجے email اور cover letter کی نقل رکھیں۔",
      "Listing no longer loaded. Search again.": "فہرست اب نہیں ہے۔ پھر تلاش کریں۔",
    },
  };
  Object.keys(EXTRA6).forEach(function (loc) {
    DICTS[loc] = Object.assign({}, DICTS[loc] || {}, EXTRA6[loc]);
  });
  // V1.5 all-job-types strings (related work, interview, curated).
  var EXTRA7 = {
    ta: {
      "Keyword (e.g. nurse, driver, teacher, sales, draftsman)": "முக்கியச் சொல் (எ.கா. nurse, driver, teacher, sales, draftsman)",
      "Try a broader keyword (e.g. nurse, driver, teacher, sales) or check again later — new listings arrive daily.": "பெரிய முக்கியச் சொல்லை முயற்சி செய்யுங்கள் (எ.கா. nurse, driver, teacher, sales) அல்லது பின்னர் மீண்டும் பாருங்கள் — தினமும் புதிய வேலைகள் வரும்.",
      "Jobs related to {term}: {terms}. Each card shows the related keyword that found it.": "{term} உடன் தொடர்புடைய வேலைகள்: {terms}. ஒவ்வொரு card-இலும் அதைக் கண்ட தொடர்புடைய சொல் காட்டப்படும்.",
      "Real listings, updated by the sources, for every kind of work — nurse, driver, teacher, sales, chef, warehouse, construction and more. Exact matches for your keyword are shown first, then related work below a divider. Choose Worldwide for all countries, or a country/city to see jobs there first. Applying opens the listing on the source site.": "எல்லா வகை வேலைகளுக்கும் உண்மையான பட்டியல்கள் — nurse, driver, teacher, sales, chef, warehouse, construction மற்றும் பல. உங்கள் சொல்லுக்குச் சரியான வேலைகள் முதலில், பிறகு கோட்டிற்குக் கீழே தொடர்புடைய வேலைகள். எல்லா நாடுகளுக்கும் Worldwide தேர்ந்தெடுங்கள், அல்லது ஒரு நாடு/நகரத்தைத் தேர்ந்து அங்குள்ள வேலைகளை முதலில் பாருங்கள். விண்ணப்பிக்க மூலத் தளத்தில் திறக்கும்.",
      "For every kind of work: nurse, driver, teacher, sales, chef, warehouse, security, construction and more.": "எல்லா வகை வேலைகளுக்கும்: nurse, driver, teacher, sales, chef, warehouse, security, construction மற்றும் பல.",
      "Practice interview questions for your job.": "உங்கள் வேலைக்கான நேர்காணல் கேள்விகளைப் பயிற்சி செய்யுங்கள்.",
      "Choose your job type": "உங்கள் வேலை வகையைத் தேர்ந்தெடுங்கள்",
      "Choose a company type and country above, then press Search companies. Examples: MEP + United Arab Emirates, Healthcare + India, Logistics + Worldwide.": "மேலே நிறுவன வகையையும் நாட்டையும் தேர்ந்து, Search companies அழுத்துங்கள். உதாரணங்கள்: MEP + United Arab Emirates, Healthcare + India, Logistics + Worldwide.",
      "No companies hiring for this type in live listings right now. Remotive, Arbeitnow and Jobicy are remote- and Europe-heavy, so some types and places may be few. Try Worldwide or a different type.": "இந்த வகைக்கு இப்போது நேரடிப் பட்டியல்களில் வேலைக்கு எடுக்கும் நிறுவனங்கள் இல்லை. Remotive, Arbeitnow, Jobicy ஆகியவற்றில் remote மற்றும் Europe வேலைகள் அதிகம், எனவே சில வகைகளும் இடங்களும் குறைவாக இருக்கலாம். Worldwide அல்லது வேறு வகையை முயற்சி செய்யுங்கள்.",
      "from {n} live listing(s) matching “{query}” — exact type first, related work included": "“{query}” உடன் பொருந்தும் {n} நேரடிப் பட்டியல்களிலிருந்து — சரியான வகை முதலில், தொடர்புடைய வேலையும் உண்டு",
      "Same search, second source: companies named by live listings Worldwide for the chosen type and related work.": "அதே தேடல், இரண்டாவது மூலம்: தேர்ந்த வகை மற்றும் தொடர்புடைய வேலைக்கு Worldwide நேரடிப் பட்டியல்களில் வந்த நிறுவனங்கள்.",
      "Same search, second source: companies named by live listings for the chosen type and country, with related work included.": "அதே தேடல், இரண்டாவது மூலம்: தேர்ந்த வகை மற்றும் நாட்டிற்கு நேரடிப் பட்டியல்களில் வந்த நிறுவனங்கள், தொடர்புடைய வேலையுடன்.",
      "Other sectors": "மற்ற துறைகள்",
      "Worldwide employers in other sectors — official careers pages": "மற்ற துறைகளில் Worldwide நிறுவனங்கள் — அதிகாரப்பூர்வ careers பக்கங்கள்",
      "Curated links to big employers in healthcare, logistics, retail, hospitality, IT and food service. These are official careers pages, not live vacancies here — open a company page to see its current openings and apply there.": "Healthcare, logistics, retail, hospitality, IT, food service ஆகியவற்றில் பெரிய நிறுவனங்களின் தேர்ந்த link-கள். இவை அதிகாரப்பூர்வ careers பக்கங்கள், இங்கே நேரடி காலியிடங்கள் அல்ல — நிறுவனப் பக்கத்தைத் திறந்து தற்போதைய வேலைகளைப் பார்த்து அங்கே விண்ணப்பியுங்கள்.",
      "Logistics": "தளவாடம் (Logistics)",
      "Retail": "சில்லறை வணிகம்",
      "Hospitality": "விருந்தோம்பல்",
      "IT": "IT",
      "Food service": "உணவுச் சேவை",
      "Security": "பாதுகாப்பு",
      "Cleaning": "சுத்தம்",
      "Cleaning / Facilities": "சுத்தம் / வசதிகள்",
      "Beauty / Salon": "அழகு / சலூன்",
      "Finance": "நிதி",
      "Consulting": "ஆலோசனை",
      "Fit-out": "Fit-out",
    },
    hi: {
      "Keyword (e.g. nurse, driver, teacher, sales, draftsman)": "शब्द (जैसे nurse, driver, teacher, sales, draftsman)",
      "Try a broader keyword (e.g. nurse, driver, teacher, sales) or check again later — new listings arrive daily.": "बड़ा शब्द आज़माएँ (जैसे nurse, driver, teacher, sales) या बाद में फिर देखें — रोज़ नई नौकरियाँ आती हैं।",
      "Jobs related to {term}: {terms}. Each card shows the related keyword that found it.": "{term} से जुड़ी नौकरियाँ: {terms}। हर card पर वह जुड़ा शब्द दिखता है जिससे वह मिली।",
      "Real listings, updated by the sources, for every kind of work — nurse, driver, teacher, sales, chef, warehouse, construction and more. Exact matches for your keyword are shown first, then related work below a divider. Choose Worldwide for all countries, or a country/city to see jobs there first. Applying opens the listing on the source site.": "हर तरह के काम के लिए असली सूची — nurse, driver, teacher, sales, chef, warehouse, construction और बहुत कुछ। आपके शब्द से ठीक मिलने वाली नौकरियाँ पहले, फिर लाइन के नीचे जुड़ा काम। सभी देशों के लिए Worldwide चुनें, या देश/शहर चुनकर वहाँ की नौकरियाँ पहले देखें। आवेदन के लिए मूल site खुलेगी।",
      "For every kind of work: nurse, driver, teacher, sales, chef, warehouse, security, construction and more.": "हर तरह के काम के लिए: nurse, driver, teacher, sales, chef, warehouse, security, construction और बहुत कुछ।",
      "Practice interview questions for your job.": "अपने काम के लिए interview के सवालों का अभ्यास करें।",
      "Choose your job type": "अपने काम की किस्म चुनें",
      "Choose a company type and country above, then press Search companies. Examples: MEP + United Arab Emirates, Healthcare + India, Logistics + Worldwide.": "ऊपर कंपनी की किस्म और देश चुनकर Search companies दबाएँ। उदाहरण: MEP + United Arab Emirates, Healthcare + India, Logistics + Worldwide।",
      "No companies hiring for this type in live listings right now. Remotive, Arbeitnow and Jobicy are remote- and Europe-heavy, so some types and places may be few. Try Worldwide or a different type.": "इस किस्म के लिए अभी live सूची में भर्ती करने वाली कंपनियाँ नहीं हैं। Remotive, Arbeitnow और Jobicy में remote और Europe की नौकरियाँ ज़्यादा हैं, इसलिए कुछ किस्में और जगहें कम हो सकती हैं। Worldwide या दूसरी किस्म आज़माएँ।",
      "from {n} live listing(s) matching “{query}” — exact type first, related work included": "“{query}” से मिलने वाली {n} live सूची से — ठीक किस्म पहले, जुड़ा काम भी शामिल",
      "Same search, second source: companies named by live listings Worldwide for the chosen type and related work.": "वही खोज, दूसरा स्रोत: चुनी किस्म और जुड़े काम के लिए Worldwide live सूची में आई कंपनियाँ।",
      "Same search, second source: companies named by live listings for the chosen type and country, with related work included.": "वही खोज, दूसरा स्रोत: चुनी किस्म और देश के लिए live सूची में आई कंपनियाँ, जुड़े काम के साथ।",
      "Other sectors": "दूसरे क्षेत्र",
      "Worldwide employers in other sectors — official careers pages": "दूसरे क्षेत्रों में Worldwide कंपनियाँ — आधिकारिक careers पेज",
      "Curated links to big employers in healthcare, logistics, retail, hospitality, IT and food service. These are official careers pages, not live vacancies here — open a company page to see its current openings and apply there.": "Healthcare, logistics, retail, hospitality, IT और food service की बड़ी कंपनियों के चुने हुए link। ये आधिकारिक careers पेज हैं, यहाँ live खाली जगहें नहीं — कंपनी का पेज खोलकर अभी की नौकरियाँ देखें और वहीं आवेदन करें।",
      "Logistics": "लॉजिस्टिक्स",
      "Retail": "खुदरा व्यापार",
      "Hospitality": "आतिथ्य",
      "IT": "IT",
      "Food service": "खाना सेवा",
      "Security": "सुरक्षा",
      "Cleaning": "सफ़ाई",
      "Cleaning / Facilities": "सफ़ाई / सुविधाएँ",
      "Beauty / Salon": "सुंदरता / सैलून",
      "Finance": "वित्त",
      "Consulting": "सलाह",
      "Fit-out": "Fit-out",
    },
    ur: {
      "Keyword (e.g. nurse, driver, teacher, sales, draftsman)": "لفظ (جیسے nurse، driver، teacher، sales، draftsman)",
      "Try a broader keyword (e.g. nurse, driver, teacher, sales) or check again later — new listings arrive daily.": "بڑا لفظ آزمائیں (جیسے nurse، driver، teacher، sales) یا بعد میں پھر دیکھیں — روز نئی نوکریاں آتی ہیں۔",
      "Jobs related to {term}: {terms}. Each card shows the related keyword that found it.": "{term} سے جڑی نوکریاں: {terms}۔ ہر card پر وہ جڑا لفظ دکھتا ہے جس سے وہ ملی۔",
      "Real listings, updated by the sources, for every kind of work — nurse, driver, teacher, sales, chef, warehouse, construction and more. Exact matches for your keyword are shown first, then related work below a divider. Choose Worldwide for all countries, or a country/city to see jobs there first. Applying opens the listing on the source site.": "ہر طرح کے کام کے لیے اصل فہرست — nurse، driver، teacher، sales، chef، warehouse، construction اور بہت کچھ۔ آپ کے لفظ سے ٹھیک ملنے والی نوکریاں پہلے، پھر لائن کے نیچے جڑا کام۔ تمام ملکوں کے لیے Worldwide چنیں، یا ملک/شہر چن کر وہاں کی نوکریاں پہلے دیکھیں۔ درخواست کے لیے اصل site کھلے گی۔",
      "For every kind of work: nurse, driver, teacher, sales, chef, warehouse, security, construction and more.": "ہر طرح کے کام کے لیے: nurse، driver، teacher، sales، chef، warehouse، security، construction اور بہت کچھ۔",
      "Practice interview questions for your job.": "اپنے کام کے لیے interview کے سوالوں کی مشق کریں۔",
      "Choose your job type": "اپنے کام کی قسم چنیں",
      "Choose a company type and country above, then press Search companies. Examples: MEP + United Arab Emirates, Healthcare + India, Logistics + Worldwide.": "اوپر کمپنی کی قسم اور ملک چن کر Search companies دبائیں۔ مثالیں: MEP + United Arab Emirates، Healthcare + India، Logistics + Worldwide۔",
      "No companies hiring for this type in live listings right now. Remotive, Arbeitnow and Jobicy are remote- and Europe-heavy, so some types and places may be few. Try Worldwide or a different type.": "اس قسم کے لیے ابھی live فہرست میں بھرتی کرنے والی کمپنیاں نہیں ہیں۔ Remotive، Arbeitnow اور Jobicy میں remote اور Europe کی نوکریاں زیادہ ہیں، اس لیے کچھ قسمیں اور جگہیں کم ہو سکتی ہیں۔ Worldwide یا دوسری قسم آزمائیں۔",
      "from {n} live listing(s) matching “{query}” — exact type first, related work included": "“{query}” سے ملنے والی {n} live فہرست سے — ٹھیک قسم پہلے، جڑا کام بھی شامل",
      "Same search, second source: companies named by live listings Worldwide for the chosen type and related work.": "وہی تلاش، دوسرا ذریعہ: چنی قسم اور جڑے کام کے لیے Worldwide live فہرست میں آئی کمپنیاں۔",
      "Same search, second source: companies named by live listings for the chosen type and country, with related work included.": "وہی تلاش، دوسرا ذریعہ: چنی قسم اور ملک کے لیے live فہرست میں آئی کمپنیاں، جڑے کام کے ساتھ۔",
      "Other sectors": "دوسرے شعبے",
      "Worldwide employers in other sectors — official careers pages": "دوسرے شعبوں میں Worldwide کمپنیاں — سرکاری careers صفحات",
      "Curated links to big employers in healthcare, logistics, retail, hospitality, IT and food service. These are official careers pages, not live vacancies here — open a company page to see its current openings and apply there.": "Healthcare، logistics، retail، hospitality، IT اور food service کی بڑی کمپنیوں کے چنے ہوئے link۔ یہ سرکاری careers صفحات ہیں، یہاں live خالی جگہیں نہیں — کمپنی کا صفحہ کھول کر ابھی کی نوکریاں دیکھیں اور وہیں درخواست دیں۔",
      "Logistics": "لاجسٹکس",
      "Retail": "خوردہ تجارت",
      "Hospitality": "مہمان نوازی",
      "IT": "IT",
      "Food service": "کھانا سروس",
      "Security": "سیکیورٹی",
      "Cleaning": "صفائی",
      "Cleaning / Facilities": "صفائی / سہولتیں",
      "Beauty / Salon": "خوبصورتی / سیلون",
      "Finance": "مالیات",
      "Consulting": "مشاورت",
      "Fit-out": "Fit-out",
    },
  };
  Object.keys(EXTRA7).forEach(function (loc) {
    DICTS[loc] = Object.assign({}, DICTS[loc] || {}, EXTRA7[loc]);
  });
  // V1.8 rich Quantity Surveyor interview bank string.
  var EXTRA8 = {
    ta: { "{n} questions for this level": "இந்த நிலைக்கு {n} கேள்விகள்" },
    hi: { "{n} questions for this level": "इस स्तर के लिए {n} सवाल" },
    ur: { "{n} questions for this level": "اس درجے کے لیے {n} سوال" },
  };
  Object.keys(EXTRA8).forEach(function (loc) {
    DICTS[loc] = Object.assign({}, DICTS[loc] || {}, EXTRA8[loc]);
  });
  // English is the key language: identity dictionary built from keys.
  DICTS.en = {};
  Object.keys(DICTS.ta).forEach(function (k) { DICTS.en[k] = k; });

  var current = null;
  function isLocale(id) { return LOCALES.some(function (l) { return l.id === id; }); }
  function dirFor(id) {
    var l = LOCALES.filter(function (x) { return x.id === id; })[0];
    return l ? l.dir : "ltr";
  }
  function detect(storage, navLanguage) {
    try {
      var saved = storage && storage.getItem(STORAGE_KEY);
      if (isLocale(saved)) return saved;
    } catch (e) { /* storage unavailable: fall through */ }
    var nav = String(navLanguage || "").toLowerCase().split("-")[0];
    return isLocale(nav) ? nav : "en";
  }
  function storageOrNull() {
    try { return global.localStorage || null; } catch (e) { return null; }
  }
  function getLocale() {
    if (!current) {
      var nav = (global.navigator && (global.navigator.language || "")) || "";
      current = detect(storageOrNull(), nav);
    }
    return current;
  }
  function t(text, vars) {
    var dict = DICTS[getLocale()] || {};
    var out = Object.prototype.hasOwnProperty.call(dict, text) ? dict[text] : text;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        out = out.split("{" + k + "}").join(String(vars[k]));
      });
    }
    return out;
  }
  function applyDocument() {
    var doc = global.document;
    if (!doc || !doc.documentElement) return;
    doc.documentElement.lang = getLocale();
    doc.documentElement.dir = dirFor(getLocale());
  }
  function applyStatic(root) {
    var doc = root || global.document;
    if (!doc || !doc.querySelectorAll) return;
    doc.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    doc.querySelectorAll("[data-language-select]").forEach(function (sel) {
      sel.value = getLocale();
    });
    applyDocument();
  }
  function setLocale(id, opts) {
    if (!isLocale(id)) id = "en";
    current = id;
    if (!opts || opts.persist !== false) {
      try {
        var s = storageOrNull();
        if (s) s.setItem(STORAGE_KEY, id);
      } catch (e) { /* preference only; ignore storage failure */ }
    }
    applyStatic();
    var doc = global.document;
    if (doc && doc.dispatchEvent && typeof global.CustomEvent === "function") {
      doc.dispatchEvent(new global.CustomEvent("ajua-language-change", { detail: { locale: id } }));
    }
    return id;
  }
  function selectorHtml(extraClass) {
    var options = LOCALES.map(function (l) {
      return '<option value="' + l.id + '"' + (l.id === getLocale() ? " selected" : "") + ">" + l.name + "</option>";
    }).join("");
    return '<label class="language-picker"><span data-i18n="Language">' + t("Language") + '</span>' +
      '<select data-language-select aria-label="Language" class="' + (extraClass || "") + '">' + options + "</select></label>";
  }
  function init() {
    var doc = global.document;
    if (!doc) return;
    applyStatic();
    doc.addEventListener("change", function (e) {
      var sel = e.target && e.target.closest ? e.target.closest("[data-language-select]") : null;
      if (sel) setLocale(sel.value);
    });
  }
  if (global.document) {
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", init);
    } else { init(); }
  }

  var api = {
    LOCALES: LOCALES, DICTS: DICTS, STORAGE_KEY: STORAGE_KEY,
    t: t, getLocale: getLocale, setLocale: setLocale, detect: detect,
    dirFor: dirFor, applyStatic: applyStatic, selectorHtml: selectorHtml,
    _resetForTests: function () { current = null; },
  };
  global.AjuaI18n = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
