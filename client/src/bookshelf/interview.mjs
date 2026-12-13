export const questions = {
  js: {
    en: 'If the scores are -8 and -3, why start the running maximum with the first score instead of zero?',
    hi: 'Agar scores -8 aur -3 hain, toh sabse bada score dhoondhne ke liye zero ki jagah pehle score se shuru kyun karoge?',
  },
  py: {
    en: 'How would you merge SQL and sql into one skill while preserving the spelling and position of the first entry?',
    hi: 'SQL aur sql ko ek hi skill ginte waqt pehli entry ki spelling aur list mein uski jagah kaise bachaaoge?',
  },
  sql: {
    en: 'Two students called Noor both scored 80. How would you keep their order consistent each time you run the report?',
    hi: 'Noor naam ke do students ke 80 marks hain. Har baar report chalane par unka order same kaise rakhoge?',
  },
  'js-strings': {
    en: 'For parcel IDs DL-07-003 and DL-07-3, what information would you lose by converting the last part to a number?',
    hi: 'Parcel IDs DL-07-003 aur DL-07-3 ka aakhri hissa number mein badalne par kaunsa farq mit jaayega?',
  },
  'py-strings': {
    en: 'If a workshop title contains tabs and repeated spaces, why might splitting on a single space break the initials on a badge?',
    hi: 'Workshop ke naam mein tabs aur kai spaces hain. Sirf ek space par split karne se badge ke initials kaise bigad sakte hain?',
  },
  'sql-distinct': {
    en: 'One learner attends SQL twice and Python once. Why could adding the unique learner counts for each topic overstate reach?',
    hi: 'Ek student SQL mein do baar aur Python mein ek baar aaya. Har topic ke unique student counts jodne se total zyada kyun aa sakta hai?',
  },
  'js-arrays': {
    en: 'Payroll needs one result per shift. What goes wrong if you filter out shifts under six hours before deducting breaks?',
    hi: 'Payroll ko har shift ke paid hours chahiye. Break ghataane se pehle 6 ghante se chhoti shifts hata doge toh kya galat hoga?',
  },
  'py-lists': {
    en: 'Two readers named Ali are waiting. Why move the first entry by position instead of filtering out the name Ali?',
    hi: 'Queue mein do readers ka naam Ali hai. Pehle reader ko peeche bhejne ke liye naam se filter karne ke bajay position kyun loge?',
  },
  'sql-aggregates': {
    en: 'A topic has two 25-minute sessions. Why would filtering sessions below 40 minutes hide a topic that qualifies for help?',
    hi: 'Ek topic ke do sessions 25-25 minute ke hain. Agar 40 minute se chhote sessions hata diye toh ye topic report se kyun gayab hoga?',
  },
  'js-objects': {
    en: 'If no one orders poha, how would you keep a zero in the right place even when the first order is idli?',
    hi: 'Aaj poha kisi ne nahi liya aur pehla order idli ka tha. Counts ki list mein poha ka zero sahi jagah kaise rakhoge?',
  },
  'py-loops': {
    en: 'With batches of 60, 40 and 5 orders, when can you stop counting for the first 100 orders, and why is it safe to stop?',
    hi: '60, 40 aur 5 orders ke batches aaye. Pehli baar 100 orders tak pahunchne ka pata lagane ke liye kab ruk sakte ho aur kyun?',
  },
  'sql-joins': {
    en: 'How would you list students who have never tried SQL without losing students who have only tried Python?',
    hi: 'Jinhone kabhi SQL nahi kiya unki list kaise banaoge taaki sirf Python karne waale students bhi usmein aayein?',
  },
  'js-functions': {
    en: 'Two customers order one and three books. Why does calling the four-book box helper once on the total leave you short?',
    hi: 'Do customers ne 1 aur 3 kitaabein mangayi. Ek box mein 4 aati hain. Total par helper ek baar chalaane se boxes kyun kam padenge?',
  },
  'py-dictionaries': {
    en: 'For parcels arriving at A, B, A, how would you give each parcel its block’s running count without scanning earlier labels?',
    hi: 'Parcels A, B, A ke order mein aaye. Pichhle labels dobara padhe bina har parcel ko uske block ka ab tak ka count kaise doge?',
  },
  'sql-subqueries': {
    en: 'Three students tie for first. Why compare each score with the class maximum instead of taking the first sorted row?',
    hi: 'Teen students pehle number par hain. Sorted list ki pehli row lene ke bajay har score ko class ke maximum se kyun milaoge?',
  },
  'js-search': {
    en: 'You arrive at minute 12 and trains leave at 10, 15 and 20. Why keep 15 as a candidate while searching earlier departures?',
    hi: 'Tum minute 12 par aaye aur trains 10, 15 aur 20 par hain. Pehle ki departures check karte waqt 15 ko option kyun rakhoge?',
  },
  'py-pointers': {
    en: 'The lightest and heaviest parcels weigh 2 and 9 kg. Which one can you rule out for a 10 kg pair, and why?',
    hi: 'Sabse halka parcel 2 kg aur sabse bhaari 9 kg hai. 10 kg ki jodi dhoondhte waqt kaunsa parcel hata sakte ho aur kyun?',
  },
  'js-bike-pass': {
    en: 'Two rides cost ₹30 each before discounts. Why would applying the ₹50 cap to each ride separately overcharge the rider?',
    hi: 'Do rides ka kiraya ₹30-₹30 hai. Din ki ₹50 limit har ride par alag se lagaane par rider se zyada paise kyun liye jaayenge?',
  },
  'py-workshop-votes': {
    en: 'Votes arrive as SQL, Python, Python, SQL. How would you honour the first vote in a tie even though Python reached two first?',
    hi: 'Votes aaye SQL, Python, Python, SQL. Python ko do vote pehle mile, phir bhi tie mein sabse pehle aaye topic ko kaise jitaaoge?',
  },
  'sql-coaching-project': {
    en: 'A student scored 88 but has no sessions. How would you make sure the under-30-minute invitation list includes them?',
    hi: 'Ek student ka score 88 hai par koi session nahi hai. 30 minute se kam practice waalon ki invite list mein use kaise shaamil karoge?',
  },
  'js-ticket-bugs': {
    en: 'Seats were booked in the order 10, 2, 1. How would you display them in numeric order while keeping the booking history intact?',
    hi: 'Seats 10, 2, 1 ke order mein book hui. Booking history badle bina screen par seats chhote se bade number tak kaise dikhaaoge?',
  },
  'py-debug-streaks': {
    en: 'For daily pages 10, 4, 10, 12, why does updating the best streak only on a missed day give the wrong answer?',
    hi: 'Chaar din mein 10, 4, 10, 12 pages padhe. Sirf target miss hone par best streak update karoge toh jawaab galat kyun aayega?',
  },
  'sql-counting-bugs': {
    en: 'Two students scored 80 and one attended twice. Why would summing distinct scores undercount the total after the join?',
    hi: 'Do students ke 80-80 marks hain aur ek do baar aaya. Join ke baad sirf alag-alag scores jodne se total kam kyun aayega?',
  },
}
