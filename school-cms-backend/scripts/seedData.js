require('dotenv').config();
const mongoose = require('mongoose');
const Settings = require('../models/Settings');
const Content = require('../models/Content');
const Media = require('../models/Media');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Settings.findOneAndUpdate(
    { key: 'school-main' },
    {
      key: 'school-main',
      schoolName: { en: 'My School', ta: 'என் பள்ளி', si: 'මගේ පාසල' },
      primaryColor: '#173B6C',
      secondaryColor: '#F3B61F',
      address: { en: 'Fictional Learning Campus', ta: 'புனைகதை கற்றல் வளாகம்', si: 'ව්‍යාජ ඉගෙනුම් මණ්ඩපය' },
      phone: '000-000-0000',
      email: 'office@myschool.example',
      mapUrl: ''
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );

  const imageFiles = [
    ['campus','campus/campus-main.jpg','Demo campus exterior'],
    ['classroom','classrooms/classroom.jpg','Demo classroom'],
    ['students','academics/students-learning.jpg','Students learning'],
    ['library','academics/library.jpg','School library'],
    ['science','academics/science-lab.jpg','Science laboratory'],
    ['computer','academics/computer-lab.jpg','Computer laboratory'],
    ['sports','sports/sports-day.jpg','School sports activity'],
    ['football','sports/football.jpg','Football activity'],
    ['culture','events/cultural.jpg','Cultural activity'],
    ['reading','events/reading.jpg','Reading activity'],
    ['academic','achievements/achievement-academic.jpg','Academic illustration'],
    ['innovation','achievements/achievement-science.jpg','Science innovation illustration'],
    ['principal','staff/staff-principal.jpg','Fictional principal portrait'],
    ['teacher1','staff/staff-teacher-1.jpg','Fictional teacher portrait'],
    ['teacher2','staff/staff-teacher-2.jpg','Fictional teacher portrait'],
    ['teacher3','staff/staff-teacher-3.jpg','Fictional staff portrait']
  ];
  const mediaMap = {};
  for (const [key, relative, alt] of imageFiles) {
    const media = await Media.findOneAndUpdate(
      { storageId: `demo/local/${key}` },
      { storageId: `demo/local/${key}`, url: `/images/${relative}`, mimeType: 'image/jpeg', sizeBytes: 100000, altText: { en: alt, ta: alt, si: alt } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    mediaMap[key] = media._id;
  }

  const pdfFiles = [
    ['school-guide','school-information-guide.pdf','Sample School Information Guide'],
    ['admission-guide','admission-information-guide.pdf','Sample Admission Information Guide'],
    ['calendar','academic-calendar.pdf','Sample Academic Calendar'],
    ['activity-guide','activity-guidelines.pdf','Sample Activity Guidelines']
  ];
  const pdfMap = {};
  for (const [key, filename, title] of pdfFiles) {
    const media = await Media.findOneAndUpdate(
      { storageId: `demo/pdf/${key}` },
      { storageId: `demo/pdf/${key}`, url: `/documents/${filename}`, mimeType: 'application/pdf', sizeBytes: 250000, altText: { en: title, ta: title, si: title } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    pdfMap[key] = media._id;
  }

  const sample = [
    { type:'page', slug:'about-school', title:{en:'About My School',ta:'என் பள்ளியைப் பற்றி',si:'මගේ පාසල ගැන'}, body:{en:'<h2>Our fictional demo school</h2><p>My School is a fictional, reusable school CMS demonstration. This page provides sample information that an administrator can replace.</p>',ta:'<h2>எங்கள் புனைகதை பள்ளி</h2><p>My School என்பது நிர்வாகிகள் மாற்றக்கூடிய புனைகதை மாதிரி பள்ளி இணையதளம் ஆகும்.</p>',si:'<h2>අපගේ ව්‍යාජ නිරූපණ පාසල</h2><p>My School යනු පරිපාලකවරුන්ට ආදේශ කළ හැකි ව්‍යාජ පාසල් CMS නිරූපණයකි.</p>'}, mediaIds:[mediaMap.campus], status:'published' },
    { type:'page', slug:'principal-message', title:{en:"Principal's Message",ta:'முதல்வர் செய்தி',si:'විදුහල්පතිගේ පණිවිඩය'}, body:{en:'<p>Welcome to My School. This fictional message demonstrates how leadership information will appear on the public website.</p><p><strong>Sample Principal</strong></p>',ta:'<p>என் பள்ளிக்கு வரவேற்கிறோம். இந்த செய்தி நகல்மாதிரி முதல்வர் செய்தியாக வழங்கப்படுகிறது.</p>',si:'<p>My School වෙත සාදරයෙන් පිළිගනිමු. මෙය නිදර්ශන විදුහල්පති පණිවිඩයකි.</p>'}, mediaIds:[mediaMap.principal], status:'published' },
    { type:'page', slug:'academics', title:{en:'Academic Programmes',ta:'கல்வி திட்டங்கள்',si:'අධ්‍යාපන වැඩසටහන්'}, body:{en:'<h2>Balanced learning</h2><p>Explore language, mathematics, science, technology, arts and physical development through a balanced sample programme.</p>',ta:'<h2>சமச்சீர் கல்வி</h2><p>மொழி, கணிதம், அறிவியல், தொழில்நுட்பம், கலையும் உடல் வளர்ச்சியும் கொண்ட மாதிரி திட்டம்.</p>',si:'<h2>සමබර ඉගෙනීම</h2><p>භාෂා, ගණිතය, විද්‍යාව, තාක්ෂණය, කලාව සහ ශාරීරික සංවර්ධනය ඇතුළත් නිරූපණ වැඩසටහනකි.</p>'}, mediaIds:[mediaMap.students,mediaMap.science,mediaMap.computer], status:'published' },
    { type:'staff', slug:'fictional-principal', title:{en:'Sample Principal',ta:'மாதிரி முதல்வர்',si:'නිරූපණ විදුහල්පති'}, body:{en:'<p>A fictional leadership profile for demonstration purposes.</p>',ta:'<p>CMS விளக்கத்திற்கான புனைகதை தலைமைக் சுயவிவரம்.</p>',si:'<p>CMS නිරූපණය සඳහා ව්‍යාජ නායකත්ව පැතිකඩකි.</p>'}, staffRole:{en:'Principal',ta:'முதல்வர்',si:'විදුහල්පති'}, mediaIds:[mediaMap.principal], status:'published' },
    { type:'staff', slug:'fictional-language-teacher', title:{en:'Maya N. (Sample)',ta:'மாயா ந. (மாதிரி)',si:'මායා එන්. (නිරූපණ)'}, body:{en:'<p>Fictional language educator profile.</p>',ta:'<p>புனைகதை மொழி ஆசிரியர் சுயவிவரம்.</p>',si:'<p>ව්‍යාජ භාෂා ගුරුවරියාගේ පැතිකඩ.</p>'}, staffRole:{en:'Language Teacher',ta:'மொழி ஆசிரியர்',si:'භාෂා ගුරුතුමිය'}, mediaIds:[mediaMap.teacher1], status:'published' },
    { type:'staff', slug:'fictional-science-teacher', title:{en:'Arun S. (Sample)',ta:'அருண் சு. (மாதிரி)',si:'අරුණ් එස්. (නිරූපණ)'}, body:{en:'<p>Fictional science educator profile.</p>',ta:'<p>புனைகதை அறிவியல் ஆசிரியர் சுயவிவரம்.</p>',si:'<p>ව්‍යාජ විද්‍යා ගුරුවරයාගේ පැතිකඩ.</p>'}, staffRole:{en:'Science Teacher',ta:'அறிவியல் ஆசிரியர்',si:'විද්‍යා ගුරුතුමා'}, mediaIds:[mediaMap.teacher2], status:'published' },
    { type:'staff', slug:'fictional-sports-coordinator', title:{en:'Leela P. (Sample)',ta:'லீலா ப. (மாதிரி)',si:'ලීලා පී. (නිරූපණ)'}, body:{en:'<p>Fictional sports and wellbeing coordinator profile.</p>',ta:'<p>புனைகதை விளையாட்டு ஒருங்கிணைப்பாளர் சுயவிவரம்.</p>',si:'<p>ව්‍යාජ ක්‍රීඩා සහ සෞඛ්‍ය සම්බන්ධීකරණ පැතිකඩ.</p>'}, staffRole:{en:'Sports Coordinator',ta:'விளையாட்டு ஒருங்கிணைப்பாளர்',si:'ක්‍රීඩා සම්බන්ධීකරණ කණ්ඩායම'}, mediaIds:[mediaMap.teacher3], status:'published' },
    { type:'news', slug:'welcome-new-academic-year', title:{en:'Welcome to the New Academic Year',ta:'புதிய கல்வி ஆண்டிற்கு வரவேற்பு',si:'නව අධ්‍යයන වර්ෂයට පිළිගැනීම'}, body:{en:'<p>My School welcomes every learner to a year of curiosity, kindness and discovery. This is a clearly labelled fictional demonstration article.</p>',ta:'<p>புதிர்வு மற்றும் பரிசோதனை நிறைந்த ஆண்டிற்கு எல்லா மாணவர்களையும் வரவேற்கிறோம்.</p>',si:'<p>කුතුහලය සහ සොයාගැනීම් වලින් සපිරුණු වර්ෂයකට සියලු දෙනාට පිළිගැනීමක්.</p>'}, mediaIds:[mediaMap.campus], status:'published', publishedAt:new Date() },
    { type:'news', slug:'library-reading-week', title:{en:'Reading and Library Activities',ta:'நூலக வாசிப்பு நடவடிக்கைகள்',si:'පොත් තොග සහ කියවීමේ ක්‍රියාකාරකම්'}, body:{en:'<p>A fictional story highlighting reading routines, library curiosity and shared learning.</p>',ta:'<p>வாசிப்பு பழக்கங்கள் மற்றும் பகிர்ந்த கல்வியை முன்னிலைப்படுத்தும் மாதிரி செய்தி.</p>',si:'<p>කියවීමේ පුරුදු සහ පොත් තොග හැඳුනුම්කරණ නිරූපණ පුවතකි.</p>'}, mediaIds:[mediaMap.library], status:'published', publishedAt:new Date() },
    { type:'news', slug:'environment-tree-programme', title:{en:'Environmental Awareness Programme',ta:'சுற்றுச்சூழல் விழிப்புணர்வு',si:'පාරිසරික දැනුවත් කිරීම'}, body:{en:'<p>A fictional educational programme explores planting, waste awareness and responsible daily habits.</p>',ta:'<p>நடவு மற்றும் கழிவு விழிப்புணர்வு பற்றி எளிமையாக விளக்கும் மாதிரி திட்டம்.</p>',si:'<p>රුක්ගත කිරීම සහ අපද්‍රව්‍ය දැනුවත් කිරීම පිළිබඳ නිරූපණ වැඩසටහනකි.</p>'}, mediaIds:[mediaMap.campus], status:'published', publishedAt:new Date() },
    { type:'news', slug:'science-and-innovation-exhibition', title:{en:'Science and Innovation Exhibition',ta:'அறிவியல் கண்டுபிடிப்பு கண்காட்சி',si:'විද්‍යා සහ නවෝත්පාදන ප්‍රදර්ශනය'}, body:{en:'<p>A demonstration news article describing a fictional student innovation showcase.</p>',ta:'<p>மாணவர் கண்டுபிடிப்பு கண்காட்சியை விளக்கும் புனைகதை செய்தி.</p>',si:'<p>සිසු නවෝත්පාදන ප්‍රදර්ශනය පිළිබඳ ව්‍යාජ පුවත් ලිපියකි.</p>'}, mediaIds:[mediaMap.science], status:'published', publishedAt:new Date() },
    { type:'news', slug:'inter-house-sports', title:{en:'Inter-House Sports Activities',ta:'அணி இடை விளையாட்டு',si:'අංශ අතර ක්‍රීඩා'}, body:{en:'<p>A fictional sports feature promoting participation, teamwork and safe recreation.</p>',ta:'<p>குழுப்பணி மற்றும் பாதுகாப்பான விளையாட்டை ஊக்குவிக்கும் மாதிரி செய்தி.</p>',si:'<p>කණ්ඩායම් සහභාගීත්වය සහ සුරක්ෂිත ක්‍රීඩා නිරූපණ පුවතකි.</p>'}, mediaIds:[mediaMap.sports], status:'published', publishedAt:new Date() },
    { type:'news', slug:'cultural-language-celebration', title:{en:'Cultural and Language Celebration',ta:'கலாச்சார மொழி விழா',si:'සංස්කෘතික හා භාෂා උත්සවය'}, body:{en:'<p>A fictional celebration demonstrating student creativity and cultural learning.</p>',ta:'<p>கலாச்சாரமும் மொழியும் கொண்ட புனைகதை மாணவர் விழா.</p>',si:'<p>සංස්කෘතිය සහ භාෂාව නිරූපණ සිසු උත්සවයකි.</p>'}, mediaIds:[mediaMap.culture], status:'published', publishedAt:new Date() },
    { type:'announcement', slug:'academic-year-information', title:{en:'Academic Year Information',ta:'கல்வி ஆண்டு தகவல்',si:'අධ්‍යයන වර්ෂ තොරතුරු'}, body:{en:'<p><strong>Sample notice:</strong> this illustrative announcement should be replaced by approved school information.</p>',ta:'<p><strong>மாதிரி அறிவிப்பு:</strong> அங்கீகரிக்கப்பட்ட பள்ளித் தகவலால் மாற்றவும்.</p>',si:'<p><strong>නිරූපණ නිවේදනය:</strong> අනුමත පාසල් තොරතුරු සමඟ ආදේශ කරන්න.</p>'}, mediaIds:[mediaMap.campus], status:'published' },
    { type:'announcement', slug:'library-opening-information', title:{en:'Library Opening Information',ta:'நூலக திறப்பு தகவல்',si:'ග්‍රන්ථාල විවෘත තොරතුරු'}, body:{en:'<p>Sample library information notice. Confirm all dates with the school office.</p>',ta:'<p>மாதிரி நூலக அறிவிப்பு. தேதிகளை பள்ளி அலுவலகத்துடன் உறுதிப்படுத்தவும்.</p>',si:'<p>නිරූපණ ග්‍රන්ථාල නිවේදනයකි. දිනයන් සමාලෝචනය කරන්න.</p>'}, mediaIds:[mediaMap.library], status:'published' },
    { type:'announcement', slug:'parent-information-session', title:{en:'Parent Information Session',ta:'பெற்றோர் தகவல் அமர்வு',si:'දෙමාපිය තොරතුරු සැසිය'}, body:{en:'<p>Illustrative parent session notice. Schedule details are not confirmed.</p>',ta:'<p>மாதிரி பெற்றோர் அமர்வு; கால அட்டவணை உறுதிப்படுத்தப்படவில்லை.</p>',si:'<p>නිරූපණ දෙමාපිය සැසි නිවේදනයකි. කාලසටහන තහවුරු කර නැත.</p>'}, mediaIds:[mediaMap.students], status:'published' },
    { type:'announcement', slug:'activity-registration-notice', title:{en:'School Activity Registration',ta:'பள்ளி செயல்பாட்டு பதிவு',si:'පාසල් ක්‍රියාකාරකම් ලියාපදිංචිය'}, body:{en:'<p>Sample registration notice for safe and fictional extracurricular activities.</p>',ta:'<p>புனைகதை கூடுதல் செயல்பாடுகளுக்கான மாதிரி பதிவு அறிவிப்பு.</p>',si:'<p>ව්‍යාජ අතිරේක ක්‍රියාකාරකම් සඳහා නිරූපණ ලියාපදිංචි නිවේදනයකි.</p>'}, mediaIds:[mediaMap.sports], status:'published' },
    { type:'event', slug:'annual-sports-festival', title:{en:'Annual Sports Festival',ta:'வருடாந்த விளையாட்டு விழா',si:'වාර්ෂික ක්‍රීඩා උත්සවය'}, body:{en:'<p>Fictional sample sports festival. Date and programme are illustrative only.</p>',ta:'<p>புனைகதை மாதிரி விளையாட்டு விழா. தேதி மாதிரி மட்டுமே.</p>',si:'<p>ව්‍යාජ නිරූපණ ක්‍රීඩා උත්සවයක්. දිනය නිරූපණයකි.</p>'}, eventStartAt:new Date('2027-01-20T09:00:00'), mediaIds:[mediaMap.sports], status:'published' },
    { type:'event', slug:'science-innovation-exhibition', title:{en:'Science and Innovation Exhibition',ta:'அறிவியல் கண்டுபிடிப்பு கண்காட்சி',si:'විද්‍යා නවෝත්පාදන ප්‍රදර්ශනය'}, body:{en:'<p>Illustrative science showcase for safe, non-official demonstration.</p>',ta:'<p>அங்கீகரிக்கப்படாத மாதிரி அறிவியல் கண்காட்சி.</p>',si:'<p>අනිවාර්ය නොවන නිරූපණ විද්‍යා ප්‍රදර්ශනයකි.</p>'}, eventStartAt:new Date('2027-02-14T10:00:00'), mediaIds:[mediaMap.innovation], status:'published' },
    { type:'event', slug:'cultural-celebration', title:{en:'Cultural Celebration',ta:'கலாச்சார விழா',si:'සංස්කෘතික උත්සවය'}, body:{en:'<p>Fictional cultural programme demonstrating music and language activities.</p>',ta:'<p>இசை மற்றும் மொழி செயற்பாடுகளைக் காண்பிக்கும் புனைகதை விழா.</p>',si:'<p>සංගීත සහ භාෂා ක්‍රියාකාරකම් නිරූපණ සංස්කෘතික වැඩසටහනකි.</p>'}, eventStartAt:new Date('2027-03-12T14:00:00'), mediaIds:[mediaMap.culture], status:'published' },
    { type:'event', slug:'environment-awareness-programme', title:{en:'Environmental Awareness Programme',ta:'சுற்றுச்சூழல் விழிப்புணர்வு',si:'පාරිසරික දැනුවත් කිරීමේ වැඩසටහන'}, body:{en:'<p>Illustrative environmental learning activity with sample dates.</p>',ta:'<p>மாதிரி சுற்றுச்சூழல் கற்றல் செயற்பாடு.</p>',si:'<p>නිරූපණ පාරිසරික ඉගෙනුම් වැඩසටහනකි.</p>'}, eventStartAt:new Date('2027-04-22T09:30:00'), mediaIds:[mediaMap.campus], status:'published' },
    { type:'event', slug:'reading-literary-week', title:{en:'Reading and Literary Week',ta:'வாசிப்பு இலக்கிய வாரம்',si:'කියවීම් සහ සාහිත්‍ය සතිය'}, body:{en:'<p>Fictional literacy programme designed for demonstration.</p>',ta:'<p>மாதிரி வாசிப்பு இலக்கிய நிகழ்ச்சி.</p>',si:'<p>නිරූපණ සාහිත්‍ය වැඩසටහනකි.</p>'}, eventStartAt:new Date('2027-05-03T09:00:00'), mediaIds:[mediaMap.reading], status:'published' },
    { type:'achievement', slug:'sample-academic-learning', title:{en:'Illustrative Academic Progress',ta:'மாதிரி கல்வி முன்னேற்றம்',si:'නිරූපණ අධ්‍යයන ප්‍රගතිය'}, body:{en:'<p><strong>Demo achievement:</strong> this illustrates a positive learning programme and is not a real result or award.</p>',ta:'<p><strong>மாதிரி சாதனை:</strong> இது உண்மையான தேர்ச்சி அல்லது விருது அல்ல.</p>',si:'<p><strong>නිරූපණ ජයග්‍රහණය:</strong> මෙය සැබෑ ප්‍රතිඵලයක් හෝ සම්මානයක් නොවේ.</p>'}, mediaIds:[mediaMap.academic], status:'published' },
    { type:'achievement', slug:'sample-team-participation', title:{en:'Illustrative Team Participation',ta:'மாதிரி குழு பங்கேற்பு',si:'නිරූපණ කණ්ඩායම් සහභාගීත්වය'}, body:{en:'<p>Demo achievement celebrating participation rather than fabricated competition wins.</p>',ta:'<p>போட்டி வெற்றியை கூறாது பங்கேற்பை பாராட்டும் மாதிரி சாதனை.</p>',si:'<p>ව්‍යාජ තරඟ ජයග්‍රහණ නොව සහභාගීත්වය නිරූපණය කරන ලද ජයග්‍රහණයකි.</p>'}, mediaIds:[mediaMap.sports], status:'published' },
    { type:'achievement', slug:'sample-innovation-project', title:{en:'Illustrative Innovation Project',ta:'மாதிரி கண்டுபிடிப்பு திட்டம்',si:'නිරූපණ නවෝත්පාදන ව්‍යාපෘතිය'}, body:{en:'<p>Demo project showcase for science and collaborative learning.</p>',ta:'<p>அறிவியல் குழு கற்றலுக்கான மாதிரி திட்டம்.</p>',si:'<p>විද්‍යා සහ සහයෝගී ඉගෙනීම සඳහා නිරූපණ ව්‍යාපෘතියකි.</p>'}, mediaIds:[mediaMap.innovation], status:'published' },
    { type:'achievement', slug:'sample-cultural-expression', title:{en:'Illustrative Cultural Expression',ta:'மாதிரி கலாச்சார வெளிப்பாடு',si:'නිරූපණ සංස්කෘතික ප්‍රකාශනය'}, body:{en:'<p>Demo achievement recognizing creative participation in cultural education.</p>',ta:'<p>கலாச்சாரக் கற்றலில் பங்கேற்பை பாராட்டும் மாதிரி சாதனை.</p>',si:'<p>සංස්කෘතික ඉගෙනීමේ නිර්මාණශීලී සහභාගීත්වය නිරූපණය කරන ලද ජයග්‍රහණයකි.</p>'}, mediaIds:[mediaMap.culture], status:'published' },
    { type:'gallery', slug:'campus-life', title:{en:'Campus Life',ta:'பள்ளி வளாக வாழ்க்கை',si:'පාසල් පරිසර ජීවිතය'}, body:{en:'<p>Fictional campus life gallery category.</p>',ta:'<p>புனைகதை வளாக வாழ்க்கை படத்தொகுப்பு.</p>',si:'<p>ව්‍යාජ පාසල් පරිසර ජීවිත ගැලරිය.</p>'}, mediaIds:[mediaMap.campus,mediaMap.classroom,mediaMap.students], status:'published' },
    { type:'gallery', slug:'academic-activities', title:{en:'Academic Activities',ta:'கல்விசார் செயல்பாடுகள்',si:'අධ්‍යාපනික ක්‍රියාකාරකම්'}, body:{en:'<p>Illustrative classroom and laboratory gallery.</p>',ta:'<p>வகுப்பறை மற்றும் ஆய்வக மாதிரி படத்தொகுப்பு.</p>',si:'<p>පන්තිකාමර සහ විද්‍යාගාර නිරූපණ ගැලරිය.</p>'}, mediaIds:[mediaMap.classroom,mediaMap.library,mediaMap.science,mediaMap.computer], status:'published' },
    { type:'gallery', slug:'sports-recreation', title:{en:'Sports and Recreation',ta:'விளையாட்டு ஓய்வு',si:'ක්‍රීඩා සහ විනෝදය'}, body:{en:'<p>Illustrative sports and recreation gallery.</p>',ta:'<p>மாதிரி விளையாட்டு படத்தொகுப்பு.</p>',si:'<p>නිරූපණ ක්‍රීඩා ගැලරිය.</p>'}, mediaIds:[mediaMap.sports,mediaMap.football], status:'published' },
    { type:'gallery', slug:'cultural-activities', title:{en:'Cultural Activities',ta:'கலாச்சார செயல்பாடுகள்',si:'සංස්කෘතික ක්‍රියාකාරකම්'}, body:{en:'<p>Illustrative cultural and reading gallery.</p>',ta:'<p>மாதிரி கலாச்சார படத்தொகுப்பு.</p>',si:'<p>නිරූපණ සංස්කෘතික ගැලරිය.</p>'}, mediaIds:[mediaMap.culture,mediaMap.reading], status:'published' },
    { type:'document', slug:'school-information-guide', title:{en:'Sample School Information Guide',ta:'மாதிரி பள்ளி தகவல் வழிகாட்டி',si:'නිරූපණ පාසල් තොරතුරු මාර්ගෝපදේශය'}, body:{en:'<p><strong>Demo document:</strong> replace before official use.</p>',ta:'<p><strong>மாதிரி ஆவணம்:</strong> அதிகாரபூர்வ பயன்பாட்டிற்கு மாற்றவும்.</p>',si:'<p><strong>නිරූපණ ලේඛනය:</strong> නිල භාවිතයට පිරවීමෙන් පෙර ආදේශ කරන්න.</p>'}, mediaIds:[pdfMap['school-guide']], status:'published' },
    { type:'document', slug:'admission-information-guide', title:{en:'Sample Admission Information Guide',ta:'மாதிரி சேர்க்கை தகவல் வழிகாட்டி',si:'නිරූපණ ඇතුළත් වීමේ තොරතුරු මාර්ගෝපදේශය'}, body:{en:'<p><strong>Demo document:</strong> enquiries only, not an application.</p>',ta:'<p><strong>மாதிரி ஆவணம்:</strong> விண்ணப்பம் அல்ல, விசாரணை மட்டும்.</p>',si:'<p><strong>නිරූපණ ලේඛනය:</strong> අයදුම්පතක් නොවේ.</p>'}, mediaIds:[pdfMap['admission-guide']], status:'published' },
    { type:'document', slug:'academic-calendar', title:{en:'Sample Academic Calendar',ta:'மாதிரி கல்வி நாட்காட்டி',si:'නිරූපණ අධ්‍යයන දින දර්ශනය'}, body:{en:'<p><strong>Demo calendar:</strong> replace with approved dates.</p>',ta:'<p><strong>மாதிரி நாட்காட்டி:</strong> அங்கீகரிக்கப்பட்ட தேதிகளால் மாற்றவும்.</p>',si:'<p><strong>නිරූපණ දින දර්ශනය:</strong> අනුමත දිනයන් ආදේශ කරන්න.</p>'}, mediaIds:[pdfMap.calendar], status:'published' },
    { type:'document', slug:'activity-guidelines', title:{en:'Sample School Activity Guidelines',ta:'மாதிரி பள்ளி செயல்பாட்டு வழிகாட்டல்கள்',si:'නිරූපණ පාසල් ක්‍රියාකාරකම් මාර්ගෝපදේශ'}, body:{en:'<p><strong>Demo guidelines:</strong> not approved policy.</p>',ta:'<p><strong>மாதிரி வழிகாட்டல்:</strong> அங்கீகரிக்கப்பட்ட கொள்கை அல்ல.</p>',si:'<p><strong>නිරූපණ මාර්ගෝපදේශ:</strong> අනුමත ප්‍රතිපත්තියක් නොවේ.</p>'}, mediaIds:[pdfMap['activity-guide']], status:'published' }
  ];

  for (const item of sample) {
    await Content.findOneAndUpdate({ type: item.type, slug: item.slug }, item, { upsert: true, setDefaultsOnInsert: true, returnDocument: 'after' });
  }
  console.log('Seeded fictional school settings and sample published content.');
  await mongoose.disconnect();
}

seed().catch((error) => { console.error(error.message); process.exit(1); });
