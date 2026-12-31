
const QURAN_DATA = {
  "Al-Fatihah":[
    {ar:"بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",id:"Dengan nama Allah Yang Maha Pengasih, Maha Penyayang."},
    {ar:"الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",id:"Segala puji bagi Allah, Tuhan seluruh alam."},
    {ar:"الرَّحْمَٰنِ الرَّحِيمِ",id:"Yang Maha Pengasih, Maha Penyayang."},
    {ar:"مَالِكِ يَوْمِ الدِّينِ",id:"Pemilik hari pembalasan."}
  ],
  "Al-Ikhlas":[
    {ar:"قُلْ هُوَ اللَّهُ أَحَدٌ",id:"Katakanlah, Dialah Allah Yang Maha Esa."},
    {ar:"اللَّهُ الصَّمَدُ",id:"Allah yang menjadi tumpuan."},
    {ar:"لَمْ يَلِدْ وَلَمْ يُولَدْ",id:"Tidak beranak dan tidak diperanakkan."},
    {ar:"وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ",id:"Tidak ada yang setara dengan Dia."}
  ],
  "An-Nas":[
    {ar:"قُلْ أَعُوذُ بِرَبِّ النَّاسِ",id:"Katakanlah, aku berlindung kepada Tuhan manusia."},
    {ar:"مَلِكِ النَّاسِ",id:"Raja manusia."},
    {ar:"إِلَٰهِ النَّاسِ",id:"Sembahan manusia."},
    {ar:"مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ",id:"Dari kejahatan bisikan setan yang bersembunyi."},
    {ar:"الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ",id:"Yang membisikkan kejahatan ke dalam dada manusia."},
    {ar:"مِنَ الْجِنَّةِ وَالنَّاسِ",id:"Dari jin dan manusia."}
  ],
  "Al-Kautsar":[
    {ar:"إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ",id:"Sungguh, Kami telah memberimu nikmat yang banyak."},
    {ar:"فَصَلِّ لِرَبِّكَ وَانْحَرْ",id:"Maka laksanakanlah salat untuk Tuhanmu dan berkurbanlah."},
    {ar:"إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ",id:"Sungguh, orang yang membencimu, dialah yang terputus."}
  ]
};

const ADZAN_STANDARD = ["Allāhu Akbar","Allāhu Akbar","Allāhu Akbar","Allāhu Akbar","Asyhadu an lā ilāha illallāh","Asyhadu an lā ilāha illallāh","Asyhadu anna Muḥammadar rasūlullāh","Asyhadu anna Muḥammadar rasūlullāh","Ḥayya 'alaṣ-ṣalāh","Ḥayya 'alaṣ-ṣalāh","Ḥayya 'alal falāḥ","Ḥayya 'alal falāḥ","Allāhu Akbar","Allāhu Akbar","Lā ilāha illallāh"];
const ADZAN_SUBUH = ["Allāhu Akbar","Allāhu Akbar","Allāhu Akbar","Allāhu Akbar","Asyhadu an lā ilāha illallāh","Asyhadu an lā ilāha illallāh","Asyhadu anna Muḥammadar rasūlullāh","Asyhadu anna Muḥammadar rasūlullāh","Ḥayya 'alaṣ-ṣalāh","Ḥayya 'alaṣ-ṣalāh","Ḥayya 'alal falāḥ","Ḥayya 'alal falāḥ","Ash-Shalātu khairum minan naum","Ash-Shalātu khairum minan naum","Allāhu Akbar","Allāhu Akbar","Lā ilāha illallāh"];

const PRAYER_SCHEDULE = [
  {name:'SUBUH',hour:4,minute:30,type:'subuh'},
  {name:'DHUHA',hour:7,minute:0,type:'standard'},
  {name:'DZUHUR',hour:12,minute:0,type:'standard'},
  {name:'ASHAR',hour:15,minute:15,type:'standard'},
  {name:'MAGHRIB',hour:18,minute:0,type:'standard'},
  {name:'ISYA',hour:19,minute:15,type:'standard'}
];

const TIME_CYCLES = { realtime: null, subuh: 4*60+30, dhuha: 7*60, dzuhur: 12*60, ashar: 15*60+15, maghrib: 18*60, isya: 19*60+15 };

const QUIZ_DATA = {
  ips: { label: "🌏 IPS", questions: [
    {q:"Ibu kota Indonesia adalah...", opts:["Jakarta","Bandung","Surabaya","Medan"], a:0},
    {q:"Benua terbesar di dunia adalah...", opts:["Afrika","Asia","Eropa","Amerika"], a:1},
    {q:"Gunung tertinggi di Indonesia adalah...", opts:["Merapi","Semeru","Jayawijaya","Rinjani"], a:2},
    {q:"Selat yang memisahkan Jawa dan Sumatera adalah...", opts:["Selat Malaka","Selat Sunda","Selat Bali","Selat Lombok"], a:1},
    {q:"Lagu kebangsaan Indonesia adalah...", opts:["Garuda Pancasila","Indonesia Raya","Tanah Airku","Rayuan Pulau Kelapa"], a:1},
    {q:"Sungai terpanjang di Indonesia adalah...", opts:["Musi","Kapuas","Barito","Mahakam"], a:1},
    {q:"Provinsi di Indonesia yang paling barat adalah...", opts:["Nanggroe Aceh Darussalam","Sumatera Utara","Bengkulu","Lampung"], a:0},
    {q:"Danau terluas di Indonesia adalah...", opts:["Toba","Singkarak","Sentani","Poso"], a:0}
  ]},
  ipa: { label: "🔬 IPA", questions: [
    {q:"Bagian tumbuhan yang berfungsi menyerap air adalah...", opts:["Daun","Batang","Akar","Bunga"], a:2},
    {q:"Planet terdekat dengan Matahari adalah...", opts:["Venus","Bumi","Merkurius","Mars"], a:2},
    {q:"Hewan yang bernapas dengan insang adalah...", opts:["Kucing","Ikan","Burung","Katak"], a:1},
    {q:"Gas yang dibutuhkan tumbuhan untuk fotosintesis adalah...", opts:["Oksigen","Nitrogen","Karbon dioksida","Hidrogen"], a:2},
    {q:"Satuan suhu adalah...", opts:["Meter","Kelvin","Kilogram","Newton"], a:1},
    {q:"Bagian sel yang berfungsi sebagai pusat kegiatan adalah...", opts:["Sitoplasma","Nukleus","Membran","Dinding sel"], a:1},
    {q:"Benda yang dapat menghantarkan listrik disebut...", opts:["Isolator","Konduktor","Semikonduktor","Dielektrik"], a:1},
    {q:"Alat untuk mengukur suhu tubuh adalah...", opts:["Barometer","Termometer","Higrometer","Anemometer"], a:1}
  ]},
  matematika: { label: "🔢 MATEMATIKA", questions: [
    {q:"Hasil dari 8 × 7 adalah...", opts:["54","56","48","64"], a:1},
    {q:"Hasil dari 144 ÷ 12 adalah...", opts:["10","11","12","13"], a:2},
    {q:"Rumus luas persegi panjang adalah...", opts:["s × s","p × l","½ × a × t","π × r²"], a:1},
    {q:"Bilangan prima di antara 10 dan 20 adalah...", opts:["11, 13, 17, 19","10, 12, 14, 16","11, 12, 13, 15","13, 15, 17, 18"], a:0},
    {q:"Hasil dari 5² + 3² adalah...", opts:["24","32","34","36"], a:2},
    {q:"Nilai π (pi) mendekati...", opts:["3.14","2.71","1.41","1.73"], a:0},
    {q:"Berapakah hasil dari 100 - 45 + 20?", opts:["65","70","75","80"], a:2},
    {q:"Jika x + 5 = 12, maka x = ...", opts:["5","6","7","8"], a:2}
  ]},
  pai: { label: "🕌 PAI", questions: [
    {q:"Rukun Islam ada berapa?", opts:["4","5","6","7"], a:1},
    {q:"Kitab suci umat Islam adalah...", opts:["Injil","Taurat","Zabur","Al-Qur'an"], a:3},
    {q:"Nabi terakhir adalah...", opts:["Nabi Isa","Nabi Musa","Nabi Muhammad ﷺ","Nabi Ibrahim"], a:2},
    {q:"Salat wajib sehari semalam ada berapa waktu?", opts:["3","4","5","6"], a:2},
    {q:"Bulan puasa umat Islam adalah bulan...", opts:["Syawal","Ramadhan","Rajab","Muharram"], a:1},
    {q:"Rukun Iman ada berapa?", opts:["4","5","6","7"], a:2},
    {q:"Ibadah haji dilaksanakan di kota...", opts:["Madinah","Mekkah","Jeddah","Taif"], a:1},
    {q:"Surah pertama dalam Al-Qur'an adalah...", opts:["An-Nas","Al-Baqarah","Al-Fatihah","Al-Ikhlas"], a:2}
  ]}
};
