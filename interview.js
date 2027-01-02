// AJUA Careers AI V1.4 - Interview preparation question bank.
// Questions and answer guides are provided in English and Tamil only.
// Hindi/Urdu question text is intentionally NOT included and must not be
// faked: the parent UI falls back to English for hi/ur and labels that
// honestly. Guides give a structure to follow, never a ready-made answer,
// and always tell the candidate to use only their real work.
// UMD: global AjuaInterview in the browser, module.exports in Node.
(function (global) {
  "use strict";

  var VERSION = "1.4";

  // Helper so every question has exactly the same shape:
  // { id, q: { en, ta }, guide: { en, ta } }
  function Q(id, qEn, qTa, guideEn, guideTa) {
    return {
      id: id,
      q: { en: qEn, ta: qTa },
      guide: { en: guideEn, ta: guideTa },
    };
  }

  var TRADES = [
    {
      id: "mep",
      label: { en: "MEP (Mechanical, Electrical, Plumbing)", ta: "MEP வேலை" },
      questions: [
        Q("mep-01",
          "Tell me about yourself and the MEP work you know.",
          "உங்களைப் பற்றியும், உங்களுக்குத் தெரிந்த MEP வேலையைப் பற்றியும் சொல்லுங்கள்.",
          "Say your name, your trade, your real years of work, and the main jobs you can do. Keep it short.",
          "உங்கள் பெயர், உங்கள் வேலை, உண்மையான அனுபவ ஆண்டுகள், நீங்கள் செய்யக்கூடிய முக்கிய வேலைகளைச் சொல்லுங்கள். சுருக்கமாகச் சொல்லுங்கள்."),
        Q("mep-02",
          "In a building, what is mechanical work, electrical work, and plumbing work?",
          "ஒரு கட்டிடத்தில் இயந்திர வேலை, மின்சார வேலை, குழாய் வேலை என்றால் என்ன?",
          "Give one simple example for each: AC and ducts, power and lights, water pipes and drainage.",
          "ஒவ்வொன்றுக்கும் ஒரு எளிய உதாரணம் சொல்லுங்கள்: AC மற்றும் டக்ட், மின்சாரம் மற்றும் விளக்குகள், தண்ணீர் குழாய்கள் மற்றும் வடிகால்."),
        Q("mep-03",
          "How do you read an MEP drawing before you start work?",
          "வேலையைத் தொடங்குவதற்கு முன் MEP வரைபடத்தை எப்படிப் படிப்பீர்கள்?",
          "Say you check the title, scale, notes, sizes, levels, and the latest revision first. Ask if anything is not clear.",
          "முதலில் தலைப்பு, அளவு, குறிப்புகள், அளவுகள், மட்டங்கள், கடைசி மாற்றம் ஆகியவற்றைப் பார்ப்பதாகச் சொல்லுங்கள். தெளிவாக இல்லை என்றால் கேட்பதாகச் சொல்லுங்கள்."),
        Q("mep-04",
          "A duct, a pipe, and a cable tray come to the same place. What will you do?",
          "ஒரு டக்ட், ஒரு குழாய், ஒரு கேபிள் ட்ரே மூன்றும் ஒரே இடத்தில் வந்தால் என்ன செய்வீர்கள்?",
          "Do not cut or move anything alone. Stop, tell the supervisor, check the drawing, and agree who moves first.",
          "நீங்களாக எதையும் வெட்டவோ நகர்த்தவோ செய்யாதீர்கள். நிறுத்தி, மேற்பார்வையாளரிடம் சொல்லி, வரைபடத்தைப் பார்த்து, யார் முதலில் நகர்த்துவது என்று முடிவு செய்யுங்கள்."),
        Q("mep-05",
          "What safety steps do you take before starting site work?",
          "வேலை இடத்தில் வேலையைத் தொடங்குவதற்கு முன் என்ன பாதுகாப்பு நடவடிக்கைகள் எடுப்பீர்கள்?",
          "Name your real steps: helmet, shoes, gloves, check tools, check power is off where needed, and keep the area clean.",
          "உங்கள் உண்மையான நடவடிக்கைகளைச் சொல்லுங்கள்: தலைக்கவசம், காலணி, கையுறை, கருவிகளைச் சரிபார்த்தல், தேவையான இடத்தில் மின்சாரம் நிறுத்தப்பட்டுள்ளதா எனப் பார்த்தல், இடத்தைச் சுத்தமாக வைத்தல்."),
        Q("mep-06",
          "The material that came to site is wrong or damaged. What will you do?",
          "வேலை இடத்திற்கு வந்த பொருள் தவறானதாகவோ சேதமடைந்ததாகவோ இருந்தால் என்ன செய்வீர்கள்?",
          "Do not use it. Keep it separate, take a photo if you can, and tell the supervisor or store keeper at once.",
          "அதைப் பயன்படுத்தாதீர்கள். தனியாக வைத்து, முடிந்தால் புகைப்படம் எடுத்து, உடனே மேற்பார்வையாளரிடமோ கிடங்கு பொறுப்பாளரிடமோ சொல்லுங்கள்."),
        Q("mep-07",
          "What tests do you do before handing over your work?",
          "உங்கள் வேலையை ஒப்படைப்பதற்கு முன் என்ன சோதனைகள் செய்வீர்கள்?",
          "Name only tests you really know, for example a water pressure test or checking that power and lights work.",
          "உங்களுக்கு உண்மையில் தெரிந்த சோதனைகளை மட்டும் சொல்லுங்கள். உதாரணமாக, தண்ணீர் அழுத்தச் சோதனை அல்லது மின்சாரமும் விளக்குகளும் வேலை செய்கின்றனவா எனச் சரிபார்த்தல்."),
        Q("mep-08",
          "Another team is late and your work is stopped. How do you handle it?",
          "மற்றொரு குழு தாமதமாக வருவதால் உங்கள் வேலை நின்றால், அதை எப்படிச் சமாளிப்பீர்கள்?",
          "Stay calm, tell your supervisor early, and do other ready work if there is any. Do not blame people.",
          "அமைதியாக இருங்கள், மேற்பார்வையாளரிடம் முன்கூட்டியே சொல்லுங்கள், தயாராக உள்ள வேறு வேலை இருந்தால் அதைச் செய்யுங்கள். யாரையும் குறை சொல்லாதீர்கள்."),
        Q("mep-09",
          "Which tools and software can you use in MEP work?",
          "MEP வேலையில் எந்தக் கருவிகளையும் மென்பொருளையும் உங்களால் பயன்படுத்த முடியும்?",
          "Name only tools and software you have really used, and say what you used each one for.",
          "நீங்கள் உண்மையில் பயன்படுத்திய கருவிகளையும் மென்பொருளையும் மட்டும் சொல்லுங்கள். ஒவ்வொன்றையும் எதற்குப் பயன்படுத்தினீர்கள் என்றும் சொல்லுங்கள்."),
        Q("mep-10",
          "Why should we hire you for this MEP job?",
          "இந்த MEP வேலைக்கு நாங்கள் ஏன் உங்களை எடுக்க வேண்டும்?",
          "Give two or three true points: your skill, careful work, safety, and being ready to learn. Give one real example.",
          "உண்மையான இரண்டு அல்லது மூன்று காரணங்களைச் சொல்லுங்கள்: உங்கள் திறமை, கவனமான வேலை, பாதுகாப்பு, கற்றுக்கொள்ளத் தயாராக இருத்தல். ஒரு உண்மையான உதாரணம் சொல்லுங்கள்."),
      ],
    },
    {
      id: "hvac",
      label: { en: "HVAC / Air Conditioning", ta: "HVAC / குளிரூட்டி (AC) வேலை" },
      questions: [
        Q("hvac-01",
          "Tell me about yourself and the AC work you have done.",
          "உங்களைப் பற்றியும், நீங்கள் செய்த AC வேலையைப் பற்றியும் சொல்லுங்கள்.",
          "Say your name, your real years of work, and the AC types you really worked on, like split or ducted units.",
          "உங்கள் பெயர், உண்மையான அனுபவ ஆண்டுகள், நீங்கள் உண்மையில் வேலை செய்த AC வகைகளைச் சொல்லுங்கள். உதாரணமாக, ஸ்பிளிட் அல்லது டக்ட் வகை."),
        Q("hvac-02",
          "An AC is running but the room is not cooling well. What do you check first?",
          "AC ஓடிக்கொண்டிருக்கிறது, ஆனால் அறை நன்றாகக் குளிரவில்லை. முதலில் என்ன சரிபார்ப்பீர்கள்?",
          "Go step by step: filter, air flow, outdoor unit, gas pressure, and any error code. Say the order you follow.",
          "படிப்படியாகச் சொல்லுங்கள்: வடிகட்டி, காற்று ஓட்டம், வெளிப்புற அலகு, கேஸ் அழுத்தம், பிழைக் குறியீடு ஏதாவது உள்ளதா என்பது. நீங்கள் பின்பற்றும் வரிசையைச் சொல்லுங்கள்."),
        Q("hvac-03",
          "What is the difference between a split AC and a ducted AC?",
          "ஸ்பிளிட் AC-க்கும் டக்ட் AC-க்கும் என்ன வித்தியாசம்?",
          "Keep it simple: where the indoor unit sits, how the cold air reaches the room, and where each one is used.",
          "எளிமையாகச் சொல்லுங்கள்: உள் அலகு எங்கே இருக்கும், குளிர் காற்று அறைக்கு எப்படிச் செல்லும், ஒவ்வொன்றும் எங்கே பயன்படும்."),
        Q("hvac-04",
          "How do you find a gas leak, and how do you repair it safely?",
          "கேஸ் கசிவை எப்படிக் கண்டுபிடிப்பீர்கள்? அதை எப்படிப் பாதுகாப்பாகச் சரி செய்வீர்கள்?",
          "Name your real method, like soap water or a leak detector. Say you remove the gas safely, repair, test, then refill.",
          "உங்கள் உண்மையான முறையைச் சொல்லுங்கள். உதாரணமாக, சோப்பு நீர் அல்லது கசிவு கண்டறியும் கருவி. கேஸைப் பாதுகாப்பாக எடுத்து, சரி செய்து, சோதித்து, பிறகு நிரப்புவதாகச் சொல்லுங்கள்."),
        Q("hvac-05",
          "Why is duct size important, and what happens if the duct is too small?",
          "டக்ட் அளவு ஏன் முக்கியம்? டக்ட் மிகச் சிறியதாக இருந்தால் என்ன ஆகும்?",
          "Explain in simple words: less air flow, more noise, weak cooling, and more load on the fan.",
          "எளிய வார்த்தைகளில் சொல்லுங்கள்: காற்று ஓட்டம் குறையும், சத்தம் அதிகமாகும், குளிர்ச்சி குறையும், விசிறிக்கு அதிக சுமை ஏற்படும்."),
        Q("hvac-06",
          "What do you do in regular AC maintenance service?",
          "வழக்கமான AC பராமரிப்புச் சேவையில் என்ன செய்வீர்கள்?",
          "List your real steps in order: clean filter and coil, check drain, check gas, check wires, and test cooling.",
          "உங்கள் உண்மையான படிகளை வரிசையாகச் சொல்லுங்கள்: வடிகட்டி மற்றும் சுருளைச் சுத்தம் செய்தல், வடிகாலைச் சரிபார்த்தல், கேஸைச் சரிபார்த்தல், கம்பிகளைச் சரிபார்த்தல், குளிர்ச்சியைச் சோதித்தல்."),
        Q("hvac-07",
          "The compressor is not starting. What do you check?",
          "கம்ப்ரசர் தொடங்கவில்லை. என்ன சரிபார்ப்பீர்கள்?",
          "Check power first, then capacitor, contactor, overload, and wires. Say you switch off power before touching wires.",
          "முதலில் மின்சாரத்தைச் சரிபாருங்கள். பிறகு கெபாசிட்டர், காண்டாக்டர், ஓவர்லோட், கம்பிகளைச் சரிபாருங்கள். கம்பிகளைத் தொடுவதற்கு முன் மின்சாரத்தை நிறுத்துவதாகச் சொல்லுங்கள்."),
        Q("hvac-08",
          "What does a thermostat do, and what if the room temperature reading is wrong?",
          "தெர்மோஸ்டாட் என்ன செய்கிறது? அறை வெப்பநிலை அளவு தவறாகக் காட்டினால் என்ன செய்வீர்கள்?",
          "Say it senses room temperature and starts or stops cooling. Then say how you check the sensor and its place.",
          "அது அறை வெப்பநிலையை உணர்ந்து குளிரூட்டலைத் தொடங்கும் அல்லது நிறுத்தும் என்று சொல்லுங்கள். பிறகு உணர்கருவியையும் அது உள்ள இடத்தையும் எப்படிச் சரிபார்ப்பீர்கள் என்று சொல்லுங்கள்."),
        Q("hvac-09",
          "Which HVAC tools can you use, for example gauges or a vacuum pump?",
          "எந்த HVAC கருவிகளை உங்களால் பயன்படுத்த முடியும்? உதாரணமாக, கேஜ்கள் அல்லது வெற்றிடப் பம்ப்.",
          "Name only tools you have really used, and say what job you used each tool for.",
          "நீங்கள் உண்மையில் பயன்படுத்திய கருவிகளை மட்டும் சொல்லுங்கள். ஒவ்வொரு கருவியையும் எந்த வேலைக்குப் பயன்படுத்தினீர்கள் என்றும் சொல்லுங்கள்."),
        Q("hvac-10",
          "What safety rules do you follow in HVAC work?",
          "HVAC வேலையில் என்ன பாதுகாப்பு விதிகளைப் பின்பற்றுவீர்கள்?",
          "Talk about power off before wire work, safe gas handling, ladder safety, and wearing gloves and eye protection.",
          "கம்பி வேலைக்கு முன் மின்சாரத்தை நிறுத்துதல், கேஸைப் பாதுகாப்பாகக் கையாளுதல், ஏணிப் பாதுகாப்பு, கையுறை மற்றும் கண் பாதுகாப்பு அணிதல் பற்றிச் சொல்லுங்கள்."),
      ],
    },
    {
      id: "civil",
      label: { en: "Civil / Construction", ta: "கட்டிட / சிவில் வேலை" },
      questions: [
        Q("civil-01",
          "Tell me about yourself and the civil work you have done.",
          "உங்களைப் பற்றியும், நீங்கள் செய்த சிவில் வேலையைப் பற்றியும் சொல்லுங்கள்.",
          "Say your name, your real years of work, and the type of buildings or site work you really did.",
          "உங்கள் பெயர், உண்மையான அனுபவ ஆண்டுகள், நீங்கள் உண்மையில் செய்த கட்டிட அல்லது வேலை இட வேலைகளைச் சொல்லுங்கள்."),
        Q("civil-02",
          "What is concrete grade, and why do we cure concrete with water?",
          "கான்கிரீட் தரம் என்றால் என்ன? கான்கிரீட்டிற்கு ஏன் தண்ணீர் ஊற்றிப் பராமரிக்கிறோம்?",
          "Explain simply: grade shows strength, and curing keeps concrete wet so it becomes strong and does not crack early.",
          "எளிமையாகச் சொல்லுங்கள்: தரம் வலிமையைக் காட்டும். தண்ணீர் ஊற்றிப் பராமரிப்பது கான்கிரீட்டை ஈரமாக வைத்து, அது வலிமையாகவும் சீக்கிரம் விரிசல் இல்லாமலும் இருக்க உதவும்."),
        Q("civil-03",
          "What do you check in steel reinforcement before pouring concrete?",
          "கான்கிரீட் ஊற்றுவதற்கு முன் இரும்புக் கம்பிகளில் என்ன சரிபார்ப்பீர்கள்?",
          "Say you check bar size, spacing, lap length, cover blocks, and that bars are clean and tied well, as per drawing.",
          "வரைபடத்தின்படி கம்பி அளவு, இடைவெளி, இணைப்பு நீளம், கவர் துண்டுகள், கம்பிகள் சுத்தமாகவும் நன்றாகக் கட்டப்பட்டும் உள்ளனவா எனச் சரிபார்ப்பதாகச் சொல்லுங்கள்."),
        Q("civil-04",
          "How do you check level on site, and which instruments can you use?",
          "வேலை இடத்தில் மட்டத்தை எப்படிச் சரிபார்ப்பீர்கள்? எந்தக் கருவிகளை உங்களால் பயன்படுத்த முடியும்?",
          "Name only instruments you really used, like a spirit level, auto level, or total station, and say for what work.",
          "நீங்கள் உண்மையில் பயன்படுத்திய கருவிகளை மட்டும் சொல்லுங்கள். உதாரணமாக, ஸ்பிரிட் லெவல், ஆட்டோ லெவல் அல்லது டோட்டல் ஸ்டேஷன். எந்த வேலைக்குப் பயன்படுத்தினீர்கள் என்றும் சொல்லுங்கள்."),
        Q("civil-05",
          "What do you check in shuttering or formwork before concrete work?",
          "கான்கிரீட் வேலைக்கு முன் ஷட்டரிங் அல்லது அச்சு வேலையில் என்ன சரிபார்ப்பீர்கள்?",
          "Talk about size, level, straight line, tight joints, strong supports, and oil or release agent if you use it.",
          "அளவு, மட்டம், நேர்கோடு, இறுக்கமான இணைப்புகள், வலிமையான தாங்கிகள், நீங்கள் பயன்படுத்தினால் எண்ணெய் பற்றிச் சொல்லுங்கள்."),
        Q("civil-06",
          "How do you find the quantity of concrete or bricks for a small work?",
          "ஒரு சிறிய வேலைக்குத் தேவையான கான்கிரீட் அல்லது செங்கல் அளவை எப்படிக் கண்டுபிடிப்பீர்கள்?",
          "Give the simple method: length into width into height for volume. Use one small real example if you can.",
          "எளிய முறையைச் சொல்லுங்கள்: கனஅளவிற்கு நீளம் × அகலம் × உயரம். முடிந்தால் ஒரு சிறிய உண்மையான உதாரணம் சொல்லுங்கள்."),
        Q("civil-07",
          "Why do cracks or honeycomb come in concrete, and how do you avoid them?",
          "கான்கிரீட்டில் ஏன் விரிசல் அல்லது தேன்கூடு போன்ற துளைகள் வருகின்றன? அவற்றை எப்படித் தவிர்ப்பீர்கள்?",
          "Name simple causes: less water curing, poor vibration, wrong mix, or removing shuttering too early. Then say the fix.",
          "எளிய காரணங்களைச் சொல்லுங்கள்: தண்ணீர் பராமரிப்பு குறைவு, சரியாக அதிர்வு செய்யாமை, தவறான கலவை, ஷட்டரிங்கைச் சீக்கிரம் எடுத்தல். பிறகு தீர்வைச் சொல்லுங்கள்."),
        Q("civil-08",
          "What safety rules do you follow for digging work and work at height?",
          "தோண்டும் வேலைக்கும் உயரத்தில் செய்யும் வேலைக்கும் என்ன பாதுகாப்பு விதிகளைப் பின்பற்றுவீர்கள்?",
          "Talk about safe sides for digging, barriers, helmet, safety belt and scaffold checks for height work.",
          "தோண்டும் இடத்தின் பாதுகாப்பான பக்கங்கள், தடுப்புகள், தலைக்கவசம், உயர வேலைக்குப் பாதுகாப்புப் பட்டை மற்றும் சாரக்கட்டுச் சோதனை பற்றிச் சொல்லுங்கள்."),
        Q("civil-09",
          "The drawing and the site do not match. What will you do?",
          "வரைபடமும் வேலை இடமும் பொருந்தவில்லை என்றால் என்ன செய்வீர்கள்?",
          "Do not guess. Stop that part, measure again, and ask the engineer or supervisor before you continue.",
          "ஊகிக்காதீர்கள். அந்தப் பகுதியை நிறுத்தி, மீண்டும் அளந்து, தொடர்வதற்கு முன் பொறியாளரிடமோ மேற்பார்வையாளரிடமோ கேளுங்கள்."),
        Q("civil-10",
          "How do you report daily work progress and delays?",
          "தினசரி வேலை முன்னேற்றத்தையும் தாமதங்களையும் எப்படித் தெரிவிப்பீர்கள்?",
          "Say what was done, how many workers came, what material is needed, and any problem, on the same day.",
          "என்ன வேலை முடிந்தது, எத்தனை தொழிலாளர்கள் வந்தார்கள், என்ன பொருள் தேவை, என்ன பிரச்சினை என்பதை அதே நாளில் சொல்வதாகச் சொல்லுங்கள்."),
      ],
    },
    {
      id: "draftsman",
      label: { en: "Draftsman / CAD", ta: "வரைபடம் வரைபவர் (Draftsman)" },
      questions: [
        Q("draftsman-01",
          "Tell me about yourself and the drawing work you have done.",
          "உங்களைப் பற்றியும், நீங்கள் செய்த வரைபட வேலையைப் பற்றியும் சொல்லுங்கள்.",
          "Say your name, your real years of work, your trade area, and the drawing types you really made.",
          "உங்கள் பெயர், உண்மையான அனுபவ ஆண்டுகள், உங்கள் வேலைப் பகுதி, நீங்கள் உண்மையில் செய்த வரைபட வகைகளைச் சொல்லுங்கள்."),
        Q("draftsman-02",
          "Which software can you use, and what do you use each one for?",
          "எந்த மென்பொருளை உங்களால் பயன்படுத்த முடியும்? ஒவ்வொன்றையும் எதற்குப் பயன்படுத்துவீர்கள்?",
          "Name only software you really know, like AutoCAD or Revit, and say your true level in each one.",
          "உங்களுக்கு உண்மையில் தெரிந்த மென்பொருளை மட்டும் சொல்லுங்கள். உதாரணமாக, AutoCAD அல்லது Revit. ஒவ்வொன்றிலும் உங்கள் உண்மையான நிலையைச் சொல்லுங்கள்."),
        Q("draftsman-03",
          "What is the difference between a design drawing and a shop drawing?",
          "வடிவமைப்பு வரைபடத்திற்கும் ஷாப் வரைபடத்திற்கும் என்ன வித்தியாசம்?",
          "Keep it simple: design drawing shows the plan, shop drawing shows exact sizes and details for making or fixing on site.",
          "எளிமையாகச் சொல்லுங்கள்: வடிவமைப்பு வரைபடம் திட்டத்தைக் காட்டும். ஷாப் வரைபடம் செய்வதற்கோ வேலை இடத்தில் பொருத்துவதற்கோ தேவையான சரியான அளவுகளையும் விவரங்களையும் காட்டும்."),
        Q("draftsman-04",
          "How do you use layers, scale, and dimensions in a drawing?",
          "வரைபடத்தில் லேயர்கள், அளவு, பரிமாணங்களை எப்படிப் பயன்படுத்துவீர்கள்?",
          "Give a simple example: one layer for walls, one for text, correct scale for print, and clear dimensions.",
          "ஒரு எளிய உதாரணம் சொல்லுங்கள்: சுவர்களுக்கு ஒரு லேயர், எழுத்துகளுக்கு ஒரு லேயர், அச்சுக்குச் சரியான அளவு, தெளிவான பரிமாணங்கள்."),
        Q("draftsman-05",
          "The engineer changes the drawing many times. How do you manage revisions?",
          "பொறியாளர் வரைபடத்தைப் பல முறை மாற்றினால், மாற்றங்களை எப்படிச் சமாளிப்பீர்கள்?",
          "Say you save each revision with a clear name and date, mark what changed, and never mix old and new files.",
          "ஒவ்வொரு மாற்றத்தையும் தெளிவான பெயர் மற்றும் தேதியுடன் சேமிப்பதாகவும், என்ன மாறியது என்று குறிப்பதாகவும், பழைய மற்றும் புதிய கோப்புகளைக் கலக்காமல் இருப்பதாகவும் சொல்லுங்கள்."),
        Q("draftsman-06",
          "How do you check that civil and MEP drawings do not clash with each other?",
          "சிவில் மற்றும் MEP வரைபடங்கள் ஒன்றோடொன்று மோதாமல் இருப்பதை எப்படிச் சரிபார்ப்பீர்கள்?",
          "Say you put drawings over each other, check levels and sizes, and tell the engineer early if you find a clash.",
          "வரைபடங்களை ஒன்றின் மேல் ஒன்று வைத்துப் பார்ப்பதாகவும், மட்டங்களையும் அளவுகளையும் சரிபார்ப்பதாகவும், மோதல் கண்டால் பொறியாளரிடம் முன்கூட்டியே சொல்வதாகவும் சொல்லுங்கள்."),
        Q("draftsman-07",
          "What is the difference between a plan, a section, and an elevation?",
          "பிளான், செக்ஷன், எலிவேஷன் ஆகியவற்றிற்கு என்ன வித்தியாசம்?",
          "Use simple words: plan is the top view, section is a cut view, elevation is the front or side view.",
          "எளிய வார்த்தைகளில் சொல்லுங்கள்: பிளான் என்பது மேலிருந்து பார்க்கும் காட்சி, செக்ஷன் என்பது வெட்டிப் பார்க்கும் காட்சி, எலிவேஷன் என்பது முன் அல்லது பக்கக் காட்சி."),
        Q("draftsman-08",
          "What do you check before printing or sending a drawing as PDF?",
          "வரைபடத்தை அச்சிடுவதற்கு அல்லது PDF ஆக அனுப்புவதற்கு முன் என்ன சரிபார்ப்பீர்கள்?",
          "Check title block, drawing number, scale, date, revision, and that all text and lines can be read clearly.",
          "தலைப்புத் தொகுதி, வரைபட எண், அளவு, தேதி, மாற்ற எண், எல்லா எழுத்துகளும் கோடுகளும் தெளிவாகப் படிக்க முடிகிறதா என்பதைச் சரிபாருங்கள்."),
        Q("draftsman-09",
          "Many drawings are needed urgently. How do you plan your work?",
          "பல வரைபடங்கள் அவசரமாகத் தேவைப்பட்டால், உங்கள் வேலையை எப்படித் திட்டமிடுவீர்கள்?",
          "Ask which drawing is needed first, finish one by one, and tell your senior early if time is not enough.",
          "எந்த வரைபடம் முதலில் தேவை என்று கேளுங்கள், ஒவ்வொன்றாக முடியுங்கள், நேரம் போதாது என்றால் உங்கள் மூத்தவரிடம் முன்கூட்டியே சொல்லுங்கள்."),
        Q("draftsman-10",
          "How do you check your own drawing before you send it?",
          "உங்கள் வரைபடத்தை அனுப்புவதற்கு முன் அதை எப்படிச் சரிபார்ப்பீர்கள்?",
          "Say you re-check sizes, names, notes, and missing details, and compare with the base drawing once more.",
          "அளவுகள், பெயர்கள், குறிப்புகள், விடுபட்ட விவரங்களை மீண்டும் சரிபார்ப்பதாகவும், அடிப்படை வரைபடத்துடன் இன்னொரு முறை ஒப்பிடுவதாகவும் சொல்லுங்கள்."),
      ],
    },
    {
      id: "electrical",
      label: { en: "Electrical", ta: "மின்சார வேலை" },
      questions: [
        Q("electrical-01",
          "Tell me about yourself and the electrical work you have done.",
          "உங்களைப் பற்றியும், நீங்கள் செய்த மின்சார வேலையைப் பற்றியும் சொல்லுங்கள்.",
          "Say your name, your real years of work, and the jobs you really did, like wiring, panels, or maintenance.",
          "உங்கள் பெயர், உண்மையான அனுபவ ஆண்டுகள், நீங்கள் உண்மையில் செய்த வேலைகளைச் சொல்லுங்கள். உதாரணமாக, வயரிங், பேனல் வேலை அல்லது பராமரிப்பு."),
        Q("electrical-02",
          "What is the difference between single phase and three phase power?",
          "ஒற்றைக் கட்ட மின்சாரத்திற்கும் மூன்று கட்ட மின்சாரத்திற்கும் என்ன வித்தியாசம்?",
          "Keep it simple: how many live wires, the usual voltage in your country, and where each one is used.",
          "எளிமையாகச் சொல்லுங்கள்: எத்தனை மின் கம்பிகள், உங்கள் நாட்டில் வழக்கமான மின்னழுத்தம், ஒவ்வொன்றும் எங்கே பயன்படும்."),
        Q("electrical-03",
          "How do you choose cable size and MCB size for a load?",
          "ஒரு சுமைக்குக் கேபிள் அளவையும் MCB அளவையும் எப்படித் தேர்ந்தெடுப்பீர்கள்?",
          "Say you first find the load current, then choose cable and MCB as per the drawing or standard table. Do not guess.",
          "முதலில் சுமை மின்னோட்டத்தைக் கண்டுபிடிப்பதாகவும், பிறகு வரைபடம் அல்லது நிலையான அட்டவணையின்படி கேபிள் மற்றும் MCB-ஐத் தேர்ந்தெடுப்பதாகவும் சொல்லுங்கள். ஊகிக்காதீர்கள்."),
        Q("electrical-04",
          "Why is earthing important, and how do you test it?",
          "பூமி இணைப்பு (எர்த்திங்) ஏன் முக்கியம்? அதை எப்படிச் சோதிப்பீர்கள்?",
          "Say earthing keeps people safe if a fault comes. Name only the test method and tool you really know.",
          "பிழை வந்தால் பூமி இணைப்பு மக்களைப் பாதுகாக்கும் என்று சொல்லுங்கள். உங்களுக்கு உண்மையில் தெரிந்த சோதனை முறையையும் கருவியையும் மட்டும் சொல்லுங்கள்."),
        Q("electrical-05",
          "A motor is not starting. What do you check, step by step?",
          "ஒரு மோட்டார் தொடங்கவில்லை. படிப்படியாக என்ன சரிபார்ப்பீர்கள்?",
          "Check power, fuse or MCB, starter, overload, and motor wires in order. Say you switch off power before opening parts.",
          "மின்சாரம், ஃபியூஸ் அல்லது MCB, ஸ்டார்டர், ஓவர்லோட், மோட்டார் கம்பிகளை வரிசையாகச் சரிபாருங்கள். பாகங்களைத் திறப்பதற்கு முன் மின்சாரத்தை நிறுத்துவதாகச் சொல்லுங்கள்."),
        Q("electrical-06",
          "What do you check when you wire a distribution board (DB)?",
          "விநியோகப் பலகை (DB) வயரிங் செய்யும்போது என்ன சரிபார்ப்பீர்கள்?",
          "Talk about tight terminals, correct MCB for each circuit, neutral and earth bars, and clear labels for every circuit.",
          "இறுக்கமான முனைகள், ஒவ்வொரு சுற்றுக்கும் சரியான MCB, நியூட்ரல் மற்றும் எர்த் பட்டைகள், ஒவ்வொரு சுற்றுக்கும் தெளிவான பெயர்க் குறிப்புகள் பற்றிச் சொல்லுங்கள்."),
        Q("electrical-07",
          "Which test tools can you use, for example a multimeter or megger?",
          "எந்தச் சோதனைக் கருவிகளை உங்களால் பயன்படுத்த முடியும்? உதாரணமாக, மல்டிமீட்டர் அல்லது மெக்கர்.",
          "Name only tools you have really used, and say what you tested with each tool.",
          "நீங்கள் உண்மையில் பயன்படுத்திய கருவிகளை மட்டும் சொல்லுங்கள். ஒவ்வொரு கருவியாலும் என்ன சோதித்தீர்கள் என்றும் சொல்லுங்கள்."),
        Q("electrical-08",
          "How do you make sure power is safely off before you start work?",
          "வேலையைத் தொடங்குவதற்கு முன் மின்சாரம் பாதுகாப்பாக நிறுத்தப்பட்டுள்ளது என்பதை எப்படி உறுதி செய்வீர்கள்?",
          "Say you switch off, lock or tag if your site uses it, then test with a tester before you touch any wire.",
          "மின்சாரத்தை நிறுத்துவதாகவும், உங்கள் இடத்தில் பூட்டு அல்லது குறிப்பு முறை இருந்தால் அதைப் பயன்படுத்துவதாகவும், கம்பியைத் தொடுவதற்கு முன் சோதனைக் கருவியால் சரிபார்ப்பதாகவும் சொல்லுங்கள்."),
        Q("electrical-09",
          "An MCB trips again and again. How do you find the fault?",
          "ஒரு MCB மீண்டும் மீண்டும் துண்டிக்கிறது. பிழையை எப்படிக் கண்டுபிடிப்பீர்கள்?",
          "Do not just switch it on again. Check for overload, short circuit, and damaged wire, one part at a time.",
          "அதை மீண்டும் மீண்டும் இயக்காதீர்கள். அதிக சுமை, குறுக்குச் சுற்று, சேதமடைந்த கம்பி உள்ளதா என ஒவ்வொரு பகுதியாகச் சரிபாருங்கள்."),
        Q("electrical-10",
          "How do you read a single line diagram (SLD)?",
          "ஒற்றைக் கோடு வரைபடத்தை (SLD) எப்படிப் படிப்பீர்கள்?",
          "Say you follow power from the main supply to each board and load, and check MCB sizes and cable sizes on the way.",
          "முக்கிய மின் விநியோகத்திலிருந்து ஒவ்வொரு பலகை மற்றும் சுமை வரை மின்சாரப் பாதையைப் பின்பற்றுவதாகவும், வழியில் MCB அளவுகளையும் கேபிள் அளவுகளையும் சரிபார்ப்பதாகவும் சொல்லுங்கள்."),
      ],
    },
    {
      id: "plumbing",
      label: { en: "Plumbing", ta: "குழாய் வேலை (Plumbing)" },
      questions: [
        Q("plumbing-01",
          "Tell me about yourself and the plumbing work you have done.",
          "உங்களைப் பற்றியும், நீங்கள் செய்த குழாய் வேலையைப் பற்றியும் சொல்லுங்கள்.",
          "Say your name, your real years of work, and the jobs you really did, like water lines, drainage, or fittings.",
          "உங்கள் பெயர், உண்மையான அனுபவ ஆண்டுகள், நீங்கள் உண்மையில் செய்த வேலைகளைச் சொல்லுங்கள். உதாரணமாக, தண்ணீர் குழாய்கள், வடிகால் அல்லது பொருத்துதல்கள்."),
        Q("plumbing-02",
          "What is the difference between water supply pipes and drainage pipes?",
          "தண்ணீர் விநியோகக் குழாய்களுக்கும் வடிகால் குழாய்களுக்கும் என்ன வித்தியாசம்?",
          "Keep it simple: supply brings clean water with pressure, drainage takes used water out by slope.",
          "எளிமையாகச் சொல்லுங்கள்: விநியோகக் குழாய் அழுத்தத்துடன் சுத்தமான தண்ணீரைக் கொண்டு வரும். வடிகால் குழாய் சாய்வின் மூலம் பயன்படுத்திய தண்ணீரை வெளியே கொண்டு செல்லும்."),
        Q("plumbing-03",
          "Which pipe materials do you know, for example PVC, PPR, or copper?",
          "எந்தக் குழாய்ப் பொருட்கள் உங்களுக்குத் தெரியும்? உதாரணமாக, PVC, PPR அல்லது செம்பு.",
          "Name only materials you have really worked with, and say where you used each one and how you joined it.",
          "நீங்கள் உண்மையில் வேலை செய்த பொருட்களை மட்டும் சொல்லுங்கள். ஒவ்வொன்றையும் எங்கே பயன்படுத்தினீர்கள், எப்படி இணைத்தீர்கள் என்றும் சொல்லுங்கள்."),
        Q("plumbing-04",
          "How do you find a water leak, and how do you repair it?",
          "தண்ணீர் கசிவை எப்படிக் கண்டுபிடிப்பீர்கள்? அதை எப்படிச் சரி செய்வீர்கள்?",
          "Say you close the valve, dry the area, find the exact point, repair or change the part, then test again.",
          "வால்வை மூடுவதாகவும், இடத்தை உலர வைப்பதாகவும், சரியான இடத்தைக் கண்டுபிடிப்பதாகவும், பாகத்தைச் சரி செய்வதாகவோ மாற்றுவதாகவோ, பிறகு மீண்டும் சோதிப்பதாகவும் சொல்லுங்கள்."),
        Q("plumbing-05",
          "How do you do a pressure test on new water pipes?",
          "புதிய தண்ணீர் குழாய்களில் அழுத்தச் சோதனையை எப்படிச் செய்வீர்கள்?",
          "Explain your real steps: close all ends, fill with water, raise pressure slowly, wait, and check every joint.",
          "உங்கள் உண்மையான படிகளைச் சொல்லுங்கள்: எல்லா முனைகளையும் மூடுதல், தண்ணீர் நிரப்புதல், அழுத்தத்தை மெதுவாக உயர்த்துதல், காத்திருத்தல், ஒவ்வொரு இணைப்பையும் சரிபார்த்தல்."),
        Q("plumbing-06",
          "Water pressure is very low in a flat. What do you check?",
          "ஒரு வீட்டில் தண்ணீர் அழுத்தம் மிகக் குறைவாக உள்ளது. என்ன சரிபார்ப்பீர்கள்?",
          "Go step by step: main valve, filter or strainer, pump, air lock, and any blocked or leaking pipe.",
          "படிப்படியாகச் சொல்லுங்கள்: முக்கிய வால்வு, வடிகட்டி, பம்ப், காற்று அடைப்பு, அடைபட்ட அல்லது கசியும் குழாய் ஏதாவது உள்ளதா என்பது."),
        Q("plumbing-07",
          "What do you check when you fix a wash basin, WC, or other sanitary fitting?",
          "வாஷ் பேசின், WC அல்லது வேறு கழிப்பறைப் பொருத்துதலைப் பொருத்தும்போது என்ன சரிபார்ப்பீர்கள்?",
          "Talk about correct level and height, tight fixing, water inlet, waste outlet, seal, and a final leak test.",
          "சரியான மட்டம் மற்றும் உயரம், இறுக்கமான பொருத்துதல், தண்ணீர் வரும் இடம், கழிவு நீர் செல்லும் இடம், மூடுதல், இறுதிக் கசிவுச் சோதனை பற்றிச் சொல்லுங்கள்."),
        Q("plumbing-08",
          "A drain is blocked. How do you clear it safely?",
          "ஒரு வடிகால் அடைபட்டுள்ளது. அதை எப்படிப் பாதுகாப்பாகச் சுத்தம் செய்வீர்கள்?",
          "Name your real method and tools, wear gloves, and say you test with water after clearing the block.",
          "உங்கள் உண்மையான முறையையும் கருவிகளையும் சொல்லுங்கள், கையுறை அணிவதாகச் சொல்லுங்கள், அடைப்பை நீக்கிய பிறகு தண்ணீர் ஊற்றிச் சோதிப்பதாகச் சொல்லுங்கள்."),
        Q("plumbing-09",
          "Why do we keep sleeves in concrete before pouring, for plumbing pipes?",
          "குழாய்களுக்காகக் கான்கிரீட் ஊற்றுவதற்கு முன் ஏன் ஸ்லீவ்கள் வைக்கிறோம்?",
          "Explain simply: the sleeve keeps a ready hole in the right place, so later we do not break the concrete.",
          "எளிமையாகச் சொல்லுங்கள்: ஸ்லீவ் சரியான இடத்தில் தயாரான துளையை வைக்கும். அதனால் பிறகு கான்கிரீட்டை உடைக்க வேண்டியதில்லை."),
        Q("plumbing-10",
          "What safety and cleanliness rules do you follow in plumbing work?",
          "குழாய் வேலையில் என்ன பாதுகாப்பு மற்றும் சுத்த விதிகளைப் பின்பற்றுவீர்கள்?",
          "Talk about gloves, eye protection when cutting, closing valves, cleaning the area, and washing hands after dirty work.",
          "கையுறை, வெட்டும்போது கண் பாதுகாப்பு, வால்வுகளை மூடுதல், இடத்தைச் சுத்தம் செய்தல், அழுக்கு வேலைக்குப் பிறகு கைகளைக் கழுவுதல் பற்றிச் சொல்லுங்கள்."),
      ],
    },
    {
      id: "general",
      label: { en: "General Questions", ta: "பொதுவான கேள்விகள்" },
      questions: [
        Q("general-01",
          "Tell me about yourself.",
          "உங்களைப் பற்றிச் சொல்லுங்கள்.",
          "Say your name, where you are from, your work or study, and your main skill. Keep it under one minute.",
          "உங்கள் பெயர், நீங்கள் எங்கிருந்து வருகிறீர்கள், உங்கள் வேலை அல்லது படிப்பு, உங்கள் முக்கியத் திறமையைச் சொல்லுங்கள். ஒரு நிமிடத்திற்குள் முடியுங்கள்."),
        Q("general-02",
          "Why do you want this job, and why this company?",
          "இந்த வேலை ஏன் வேண்டும்? இந்த நிறுவனம் ஏன்?",
          "Give a true, simple reason about the work itself. If you know something real about the company, say that too.",
          "வேலையைப் பற்றிய உண்மையான, எளிய காரணத்தைச் சொல்லுங்கள். நிறுவனத்தைப் பற்றி உண்மையாக ஏதாவது தெரிந்தால், அதையும் சொல்லுங்கள்."),
        Q("general-03",
          "What is your main strength in work?",
          "வேலையில் உங்கள் முக்கியப் பலம் என்ன?",
          "Pick one true strength and give one real example of how it helped in your work or study.",
          "உண்மையான ஒரு பலத்தைத் தேர்ந்தெடுத்து, அது உங்கள் வேலையில் அல்லது படிப்பில் எப்படி உதவியது என்பதற்கு ஒரு உண்மையான உதாரணம் சொல்லுங்கள்."),
        Q("general-04",
          "What is one thing you are still learning or improving?",
          "நீங்கள் இன்னும் கற்றுக்கொண்டிருக்கும் அல்லது மேம்படுத்திக் கொண்டிருக்கும் ஒரு விஷயம் என்ன?",
          "Be honest and calm. Name one small thing and say what you are doing to get better at it.",
          "நேர்மையாகவும் அமைதியாகவும் சொல்லுங்கள். ஒரு சிறிய விஷயத்தைச் சொல்லி, அதில் மேம்பட நீங்கள் என்ன செய்கிறீர்கள் என்றும் சொல்லுங்கள்."),
        Q("general-05",
          "Tell me about a difficult work problem and how you solved it.",
          "ஒரு கடினமான வேலைப் பிரச்சினையையும் அதை எப்படித் தீர்த்தீர்கள் என்பதையும் சொல்லுங்கள்.",
          "Use a real example only: what the problem was, what you did step by step, and what the result was.",
          "உண்மையான உதாரணத்தை மட்டும் பயன்படுத்துங்கள்: பிரச்சினை என்ன, நீங்கள் படிப்படியாக என்ன செய்தீர்கள், முடிவு என்ன."),
        Q("general-06",
          "If you and a team member do not agree, what will you do?",
          "நீங்களும் குழுவில் ஒருவரும் ஒத்துப்போகவில்லை என்றால் என்ன செய்வீர்கள்?",
          "Say you listen first, speak calmly, focus on the work, and ask the supervisor if you still cannot agree.",
          "முதலில் கேட்பதாகவும், அமைதியாகப் பேசுவதாகவும், வேலையில் கவனம் செலுத்துவதாகவும், இன்னும் ஒத்துப்போகவில்லை என்றால் மேற்பார்வையாளரிடம் கேட்பதாகவும் சொல்லுங்கள்."),
        Q("general-07",
          "What salary do you expect?",
          "எவ்வளவு சம்பளம் எதிர்பார்க்கிறீர்கள்?",
          "Give a fair range based on your real skill and the job, or politely say you are open to the company offer for this role.",
          "உங்கள் உண்மையான திறமை மற்றும் வேலையின் அடிப்படையில் நியாயமான வரம்பைச் சொல்லுங்கள். அல்லது இந்த வேலைக்கு நிறுவனம் தரும் சம்பளத்தைப் பற்றிப் பேசத் தயார் என்று பணிவாகச் சொல்லுங்கள்."),
        Q("general-08",
          "Can you work in shifts, do overtime, or move to another place for work?",
          "ஷிப்ட் வேலை, கூடுதல் நேர வேலை செய்ய முடியுமா? வேலைக்காக வேறு இடத்திற்குச் செல்ல முடியுமா?",
          "Answer honestly, only what is true for you. If there is a real limit, say it politely and clearly.",
          "உங்களுக்கு உண்மையானதை மட்டும் நேர்மையாகச் சொல்லுங்கள். உண்மையான வரம்பு இருந்தால், அதைப் பணிவாகவும் தெளிவாகவும் சொல்லுங்கள்."),
        Q("general-09",
          "Why did you leave your last job, or why is there a gap in your work?",
          "உங்கள் கடைசி வேலையை ஏன் விட்டீர்கள்? அல்லது உங்கள் வேலையில் ஏன் இடைவெளி உள்ளது?",
          "Give a short, true reason. Do not speak badly about your old company or boss.",
          "சுருக்கமான, உண்மையான காரணத்தைச் சொல்லுங்கள். உங்கள் பழைய நிறுவனத்தைப் பற்றியோ முதலாளியைப் பற்றியோ மோசமாகப் பேசாதீர்கள்."),
        Q("general-10",
          "Do you have any question for us?",
          "எங்களிடம் ஏதாவது கேள்வி உள்ளதா?",
          "Ask one simple, real question, for example about daily work, training, or the next step after this interview.",
          "ஒரு எளிய, உண்மையான கேள்வியைக் கேளுங்கள். உதாரணமாக, தினசரி வேலை, பயிற்சி அல்லது இந்த நேர்காணலுக்குப் பிறகு அடுத்த படி பற்றி."),
      ],
    },
  ];

  var LEVELS = [
    { id: "fresher", label: { en: "Fresher", ta: "புதியவர்" } },
    { id: "experienced", label: { en: "Experienced", ta: "அனுபவம் உள்ளவர்" } },
    { id: "senior", label: { en: "Senior", ta: "மூத்த நிலை" } },
  ];

  // Two extra general questions per level. questionsFor() appends these to
  // the chosen trade's 10 questions, so every trade+level pair has 12.
  var LEVEL_QUESTIONS = {
    fresher: [
      Q("level-fresher-01",
        "What did you learn in your course or training, and what practical work did you do there?",
        "உங்கள் படிப்பில் அல்லது பயிற்சியில் என்ன கற்றுக்கொண்டீர்கள்? அங்கே என்ன நடைமுறை வேலை செய்தீர்கள்?",
        "Name your real course or training and the practical tasks you really did with your own hands.",
        "உங்கள் உண்மையான படிப்பு அல்லது பயிற்சியையும், நீங்கள் சொந்தக் கைகளால் உண்மையில் செய்த நடைமுறை வேலைகளையும் சொல்லுங்கள்."),
      Q("level-fresher-02",
        "If you do not know how to do a task, what will you do?",
        "ஒரு வேலையை எப்படிச் செய்வது என்று தெரியவில்லை என்றால் என்ன செய்வீர்கள்?",
        "Say you will ask and learn first, watch once, then try carefully. Never guess on safety or costly work.",
        "முதலில் கேட்டுக் கற்றுக்கொள்வதாகவும், ஒரு முறை பார்ப்பதாகவும், பிறகு கவனமாக முயற்சி செய்வதாகவும் சொல்லுங்கள். பாதுகாப்பு அல்லது அதிக செலவு வேலையில் ஒருபோதும் ஊகிக்காதீர்கள்."),
    ],
    experienced: [
      Q("level-experienced-01",
        "Tell me about your biggest project: what was your role and what was the result?",
        "உங்கள் மிகப் பெரிய திட்டத்தைப் பற்றிச் சொல்லுங்கள்: உங்கள் பங்கு என்ன, முடிவு என்ன?",
        "Use a real project only: place type, your exact role, the work you did, and how it finished.",
        "உண்மையான திட்டத்தை மட்டும் பயன்படுத்துங்கள்: இடத்தின் வகை, உங்கள் சரியான பங்கு, நீங்கள் செய்த வேலை, அது எப்படி முடிந்தது."),
      Q("level-experienced-02",
        "Tell me about a mistake or problem in your work and what you learned from it.",
        "உங்கள் வேலையில் நடந்த ஒரு தவறு அல்லது பிரச்சினையையும், அதிலிருந்து நீங்கள் கற்றுக்கொண்டதையும் சொல்லுங்கள்.",
        "Be honest: what happened, how you fixed it, and what you do now so it does not happen again.",
        "நேர்மையாகச் சொல்லுங்கள்: என்ன நடந்தது, அதை எப்படிச் சரி செய்தீர்கள், அது மீண்டும் நடக்காமல் இருக்க இப்போது என்ன செய்கிறீர்கள்."),
    ],
    senior: [
      Q("level-senior-01",
        "How do you plan work for your team and teach junior workers?",
        "உங்கள் குழுவிற்கு வேலையை எப்படித் திட்டமிடுவீர்கள்? இளைய தொழிலாளர்களுக்கு எப்படிக் கற்றுத் தருவீர்கள்?",
        "Talk about daily planning, giving clear tasks, checking quality and safety, and teaching step by step.",
        "தினசரித் திட்டமிடல், தெளிவான வேலைகளைக் கொடுத்தல், தரம் மற்றும் பாதுகாப்பைச் சரிபார்த்தல், படிப்படியாகக் கற்றுத் தருதல் பற்றிச் சொல்லுங்கள்."),
      Q("level-senior-02",
        "How do you improve quality, save time, or save cost without cutting safety?",
        "பாதுகாப்பைக் குறைக்காமல் தரத்தை எப்படி மேம்படுத்துவீர்கள், நேரத்தை அல்லது செலவை எப்படிச் சேமிப்பீர்கள்?",
        "Give one real example from your work. Never suggest saving money by skipping safety or test steps.",
        "உங்கள் வேலையிலிருந்து ஒரு உண்மையான உதாரணம் சொல்லுங்கள். பாதுகாப்பு அல்லது சோதனைப் படிகளைத் தவிர்த்துப் பணம் சேமிக்க ஒருபோதும் சொல்லாதீர்கள்."),
    ],
  };

  function tradeById(tradeId) {
    for (var i = 0; i < TRADES.length; i++) {
      if (TRADES[i].id === tradeId) return TRADES[i];
    }
    return null;
  }

  function levelById(levelId) {
    for (var i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].id === levelId) return LEVELS[i];
    }
    return null;
  }

  // Returns the trade's 10 questions plus 2 level questions (12 total).
  // Unknown trade falls back to "general"; unknown/absent level returns
  // just the trade's 10 questions. Always returns a new array.
  function questionsFor(tradeId, level) {
    var trade = tradeById(tradeId) || tradeById("general");
    var list = trade.questions.slice();
    var extra = LEVEL_QUESTIONS[level];
    if (extra) list = list.concat(extra);
    return list;
  }

  // Stable, simple English strings. The parent UI translates these through
  // i18n keys, so do not reword them casually in a later version.
  function selfCheckList() {
    return [
      "Keep your CV and certificates ready.",
      "Keep your ID card ready.",
      "Reach the place 15 minutes early.",
      "Wear clean and neat clothes.",
      "Keep your phone silent.",
      "Learn a little about the company.",
      "Prepare your self introduction.",
      "Remember real examples from your work.",
      "Make a list of tools and software you know.",
      "Prepare one question to ask them.",
      "Listen carefully and answer slowly.",
      "Say thank you at the end.",
    ];
  }

  // --- buildInterviewPrompt helpers -------------------------------------
  // Accept an id string ("mep"), a TRADES/LEVELS entry, or a plain label.
  function labelOf(value, lookup) {
    if (!value) return "";
    if (typeof value === "string") {
      var found = lookup ? lookup(value) : null;
      return found ? found.label.en + " (" + found.id + ")" : value;
    }
    if (value.label && value.label.en) {
      return value.label.en + (value.id ? " (" + value.id + ")" : "");
    }
    if (value.id) return labelOf(String(value.id), lookup);
    return String(value);
  }

  // Accept a plain string or a bank question { q: { en, ta } } / { en, ta }.
  function questionText(question) {
    if (!question) return "";
    if (typeof question === "string") return question;
    if (question.q) return question.q.en || question.q.ta || "";
    return question.en || question.ta || "";
  }

  function factsText(facts) {
    if (!facts) return "(no facts given)";
    if (typeof facts === "string") return facts.trim() || "(no facts given)";
    var lines = [];
    Object.keys(facts).forEach(function (key) {
      if (key === "language") return; // handled as its own instruction
      var v = facts[key];
      if (v === null || v === undefined || v === "") return;
      lines.push(key + ": " + (Array.isArray(v) ? v.join(", ") : String(v)));
    });
    return lines.length ? lines.join("\n") : "(no facts given)";
  }

  // Facts-only coaching prompt. The AI may judge structure and clarity, but
  // must never invent candidate experience beyond facts + answer, and must
  // give a sample STRUCTURE only (headings / sentence starters with blanks),
  // never a filled-in sample answer the candidate could repeat as their own.
  function buildInterviewPrompt(input) {
    input = input || {};
    var facts = input.facts || {};
    var language = (facts && typeof facts === "object" && facts.language)
      ? String(facts.language) : "";
    var answer = input.answer ? String(input.answer).trim() : "";

    var lines = [
      "You are a kind interview coach for a job seeker. Help them improve",
      "their answer to one interview question. Use simple, everyday words.",
      "",
      "Trade: " + (labelOf(input.trade, tradeById) || "(not given)"),
      "Level: " + (labelOf(input.level, levelById) || "(not given)"),
      "",
      "Interview question:",
      questionText(input.question) || "(not given)",
      "",
      "Candidate facts (the ONLY facts you may use about this person):",
      factsText(facts),
      "",
      "Candidate answer:",
      answer || "(no answer given yet)",
      "",
      "Rules - follow every rule:",
      "1. Use ONLY the candidate facts and the candidate answer above.",
      "2. Never invent experience, years, companies, projects, tools,",
      "   software, certificates, numbers, or results for this candidate.",
      "3. If a useful point is missing, say it is missing and tell the",
      "   candidate what real detail they can add from their own work.",
      "   Do not fill the gap with a made-up detail.",
      "4. Do not give a score, a pass/fail result, or a hiring decision.",
      "5. Do not write a full sample answer for the candidate to copy.",
      "",
      "Reply with exactly these four parts:",
      "1. Strengths: what is already good in the answer.",
      "2. Missing points: important points that are not in the answer yet.",
      "3. Better structure: a simple order to say the answer in.",
      "4. Sample structure only: headings or sentence starters with blanks",
      "   like \"My name is ___ . I worked as ___ for ___ years.\"",
      "   Leave every blank empty for the candidate to fill with truth.",
    ];
    if (!answer) {
      lines.push(
        "",
        "The candidate gave no answer yet, so in part 1 say that clearly",
        "and use parts 2-4 to help them prepare their first answer."
      );
    }
    if (language) {
      lines.push("", "Reply in this language: " + language + ".");
    } else {
      lines.push(
        "",
        "Reply in the same language as the candidate answer if it is clear,",
        "otherwise reply in simple English."
      );
    }
    return lines.join("\n");
  }

  var api = {
    VERSION: VERSION,
    TRADES: TRADES,
    LEVELS: LEVELS,
    LEVEL_QUESTIONS: LEVEL_QUESTIONS,
    tradeById: tradeById,
    levelById: levelById,
    questionsFor: questionsFor,
    buildInterviewPrompt: buildInterviewPrompt,
    selfCheckList: selfCheckList,
  };
  global.AjuaInterview = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
