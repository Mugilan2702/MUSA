// MUSA Music Database

// The 6 featured tracks with high-quality streaming URLs and official metadata
const featuredTracks = [
  {
    id: "feat-1",
    title: "Aaluma Doluma",
    artist: "Anirudh Ravichander, Badshah",
    album: "Vedalam",
    url: "https://res.cloudinary.com/dmvngwnn8/video/upload/v1780150776/Aaluma-Doluma_vbqzwl.mp3",
    cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&auto=format&fit=crop&q=80",
    duration: "4:20",
    featured: true
  },
  {
    id: "feat-2",
    title: "Adangaatha Asuran",
    artist: "Dhanush, A. R. Rahman",
    album: "Raayan",
    url: "https://res.cloudinary.com/dmvngwnn8/video/upload/v1780150781/Adangaatha_Asuran_rfe3k3.mp3",
    cover: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=300&auto=format&fit=crop&q=80",
    duration: "4:01",
    featured: true
  },
  {
    id: "feat-3",
    title: "Adheeraa",
    artist: "A. R. Rahman, Jonita Gandhi",
    album: "Cobra",
    url: "https://res.cloudinary.com/dmvngwnn8/video/upload/v1780150775/Adheeraa-MassTamilan.dev_ykyamg.mp3",
    cover: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=300&auto=format&fit=crop&q=80",
    duration: "4:00",
    featured: true
  },
  {
    id: "feat-4",
    title: "Adiye",
    artist: "A. R. Rahman, Sid Sriram",
    album: "Kadal",
    url: "https://res.cloudinary.com/dmvngwnn8/video/upload/v1780150773/Adiye-MassTamilan.fm_dzoi6e.mp3",
    cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&auto=format&fit=crop&q=80",
    duration: "5:02",
    featured: true
  },
  {
    id: "feat-5",
    title: "Agasatha",
    artist: "Santhosh Narayanan, Pradeep Kumar",
    album: "Cuckoo",
    url: "https://res.cloudinary.com/dmvngwnn8/video/upload/v1780150805/Agasatha_xqwxdz.mp3",
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&auto=format&fit=crop&q=80",
    duration: "4:12",
    featured: true
  },
  {
    id: "feat-6",
    title: "Appadi Podu",
    artist: "Vidyasagar, KK, Anuradha Sriram",
    album: "Ghilli",
    url: "https://res.cloudinary.com/dmvngwnn8/video/upload/v1780150808/Appadi-Podu_jaoens.mp3",
    cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&auto=format&fit=crop&q=80",
    duration: "5:33",
    featured: true
  }
];

// Full list of the 179 local filenames in c:\Users\saran\OneDrive\Desktop\MUSA\SONGS\
const localSongFilenames = [
  "Aaluma-Doluma.mp3",
  "Adangaatha Asuran.mp3",
  "Adheeraa-MassTamilan.dev.mp3",
  "Adiye-MassTamilan.fm.mp3",
  "Agasatha.mp3",
  "Ambikapathy.mp3",
  "Appadi-Podu.mp3",
  "Asai-Dhosai-MassTamilan.com.mp3",
  "Aval.mp3",
  "Azha-Thonudhe-MassTamilan.so.mp3",
  "Azhagha-Poranthuputa.mp3",
  "Azhagiye.mp3",
  "Badass-MassTamilan.dev.mp3",
  "Beast-Mode-MassTamilan.so.mp3",
  "Beep(PagalWorlld.Com).mp3",
  "Bloody-Sweet-MassTamilan.dev.mp3",
  "Bombay-Ponnu.mp3",
  "Chammak-Challo-(Muthada-Chammak-Challo)-MassTamilan.fm.mp3",
  "Champagini.mp3",
  "Chella-Kutti.mp3",
  "Chikitu-Vibe-MassTamilan.dev.mp3",
  "Chilla-Chilla-MassTamilan.dev.mp3",
  "Chola-Chola-MassTamilan.dev.mp3",
  "Daavudi (1).mp3",
  "Daddy Mummy.mp3",
  "En-Peru-Meenakumari-MassTamilan.io.mp3",
  "En-Rant-Ah-Konjam-Kelu-(feat.-Pranav-Muniraj-&-Judah)-MassTamilan.dev.mp3",
  "Enda-Ippadi.mp3",
  "Ennodu-Nee-Irundhal.mp3",
  "Ethana Saami.mp3",
  "Gaandu-Kannamma-MassTamilan.io.mp3",
  "Google-Google-MassTamilan.fm.mp3",
  "Hayyoda-MassTamilan.dev.mp3",
  "Hey-Sandakkara.mp3",
  "Hey-Suzhali.mp3",
  "Hi-Sonna-Pothum-MassTamilan.org.mp3",
  "His-Name-is-John-MassTamilan.dev.mp3",
  "Hukum---Thalaivar-Alappara-MassTamilan.dev.mp3",
  "I_Am_The_Danger.mp3",
  "Idhayam-Love-(Megamo-Aval)-MassTamilan.com.mp3",
  "Idhazhin-Oram.mp3",
  "Idhu-Naal.mp3",
  "Ilamai-Thirumbudhe-MassTamilan.org.mp3",
  "Inner-Peace-MassTamilan.dev.mp3",
  "Irukkana-Idupu-Irukkana-MassTamilan.fm.mp3",
  "Jaalakaari_-_SaiAbhyankkar_Sublahshini.mp3",
  "Jalsa-Remix.mp3",
  "K For Krishna.mp3",
  "Kaadhal-En-Kaviye-MassTamilan.dev.mp3",
  "Kaadhal-Yen-Kaadhal.mp3",
  "Kaadhalai-Solla-Mudiyatha-MassTamilan.fm.mp3",
  "Kaaka-Kadha-MassTamilan.dev.mp3",
  "Kaalaiyil-Dhinamum-MassTamilan.com.mp3",
  "Kaarkuzhal-Kadavaiye-MassTamilan.com.mp3",
  "Kaatrodu-Pattam-Pola-MassTamilan.dev.mp3",
  "Kaavaalaa-MassTamilan.dev.mp3",
  "Kadal-Raasa-Naan.mp3",
  "Kadavule-Kadavule.mp3",
  "Kadhal-Ara-Onnu-MassTamilan.com.mp3",
  "Kadhale-Kadhale.mp3",
  "Kadhalikathey-MassTamilan.com.mp3",
  "Kalapakkaara-MassTamilan.dev.mp3",
  "Kalasala-Kalasala.mp3",
  "Kallai-Mattum-Kandal.mp3",
  "Kalyaana Maalai.mp3",
  "Kangal-Edho-MassTamilan.dev.mp3",
  "Kannadi-Poovukku.mp3",
  "Kannana-Kanne.mp3",
  "Kannukulla-MassTamilan.dev.mp3",
  "Karuppa-Kooda-Va-MassTamilan.dev.mp3",
  "Kasethan-Kadavulada-MassTamilan.dev.mp3",
  "Katchi-Sera-Sai-Abhyankkar.mp3",
  "Kiliye-Malayalam.mp3",
  "Kodana-Kodi.mp3",
  "Kondadum-Manasu.mp3",
  "Konjam-I.mp3",
  "Kutty Kudiye.mp3",
  "Local-Boys.mp3",
  "Maacho-Ennacho-MassTamilan.com.mp3",
  "Maara-Theme-MassTamilan.io.mp3",
  "Machi-Open-The-Bottle.mp3",
  "Makkamishi.mp3",
  "Malare-Ninne.mp3",
  "Mallipoo-MassTamilan.dev.mp3",
  "Mamakutty-MassTamilan.dev.mp3",
  "Manasilaayo.mp3",
  "Manasula-Soora.mp3",
  "Mannurunda-MassTamilan.io.mp3",
  "Manogari.mp3",
  "Mascara-Pottu.mp3",
  "Matta.mp3",
  "Maya-Nadhi.mp3",
  "Mayakkama-Kalakkama-MassTamilan.dev.mp3",
  "Megham-Karukatha-MassTamilan.dev.mp3",
  "Mini Maharani.mp3",
  "Minnalvala.mp3",
  "Monica.mp3",
  "Naa-Ready-MassTamilan.dev.mp3",
  "Naan-Gaali-MassTamilan.dev.mp3",
  "Nallaru Po.mp3",
  "Nandooruthu.mp3",
  "Neduvaali (1).mp3",
  "Nee-Partha.mp3",
  "Nee-Singam-Dhan-MassTamilan.dev.mp3",
  "Neeyum-Naanum.mp3",
  "Nenjukkule.mp3",
  "Nira-MassTamilan.dev.mp3",
  "No-Money-No-Honey.mp3",
  "Oo-Solriya-Oo-Oo-Solriya-MassTamilan.fm.mp3",
  "Oorum-Blood-MassTamilan.dev.mp3",
  "Ordinary-Person-MassTamilan.dev.mp3",
  "Oru-Porambokku.mp3",
  "Oruthi-Maelae-MassTamilan.dev.mp3",
  "Osthi-Maamey.mp3",
  "Otha-Sollaala.mp3",
  "Paalam.mp3",
  "Pacha-Elai-MassTamilan.dev.mp3",
  "Pachigalam-Paravaigalam-MassTamilan.fm.mp3",
  "Padichu-Pathen.mp3",
  "Pagal-Iravai-MassTamilan.fm.mp3",
  "Pakkam-Vanthu.mp3",
  "Pasappukkalli-MassTamilan.org.mp3",
  "Paththavaikkum.mp3",
  "Pazhangalla-Vishamulla.mp3",
  "Pesavey-Pesatha-MassTamilan.dev.mp3",
  "Poi-Vazhva.mp3",
  "Potta-Pulla.mp3",
  "Pottadhu-Pathala.mp3",
  "Pottala Muttaye.mp3",
  "Powerhouse.mp3",
  "Raati-(Madras-Gig)-MassTamilan.fm.mp3",
  "Rail-Aaraaroo-MassTamilan.com.mp3",
  "Rendu-Raaja-MassTamilan.dev.mp3",
  "Saachitale-MassTamilan.dev.mp3",
  "Saroja-Saman-Nikalo.mp3",
  "Seena-Thana.mp3",
  "Selfie-Pulla.mp3",
  "Sevatha-Pulla-Manasukulla-MassTamilan.fm.mp3",
  "Sheila Ki Jawani Tees Maar Khan 128 Kbps.mp3",
  "Sidu Sidu.mp3",
  "Singari-MassTamilan.dev.mp3",
  "Sithira-Puthiri-MassTamilan.dev.mp3",
  "Sooravali-MassTamilan.io.mp3",
  "Stand-By-Me-(Poovulagamaa)-MassTamilan.fm.mp3",
  "Telangana Bommalu.mp3",
  "Tere Vaaste.mp3",
  "Thaai-Kelavi-MassTamilan.dev.mp3",
  "Thaen-Thaen-Thaen-MassTamilan.fm.mp3",
  "Thanga-Sela-MassTamilan.io.mp3",
  "Theekkoluthi.mp3",
  "Theethiriyaai-MassTamilan.dev.mp3",
  "Theeyaga-Thondri-MassTamilan.fm.mp3",
  "Thimiru-Kaattaadha-Di-MassTamilan.org.mp3",
  "Thunder-Kaaran-MassTamilan.dev.mp3",
  "Un-Mela-Aasadhaan.mp3",
  "Unakku-Thaan-MassTamilan.dev.mp3",
  "Vaa-Senthaazhini-MassTamilan.dev.mp3",
  "Vaada-Vaada.mp3",
  "Vaadi-Vaadi.mp3",
  "Vaale-Vaale.mp3",
  "Vaaya-En-Veera.mp3",
  "Vaayamoodi-Summa-Iru-Da-Strings-Version.mp3",
  "Vanganna-Vanakanganna.mp3",
  "Varriyaa---Night-Life.mp3",
  "Vazhkai-Oru.mp3",
  "Veera-Soora-MassTamilan.dev.mp3",
  "Veera-Vinayaka.mp3",
  "Venaam-Machan.mp3",
  "Venpani-Malare-Male.mp3",
  "Vethalaiya-Potendi-MassTamilan.fm.mp3",
  "Vilambara-Idaiveli-MassTamilan.com.mp3",
  "Vizhi Veekura.mp3",
  "Voda-Voda-Voda.mp3",
  "Welcome To Hyderabad.mp3",
  "What-a-Karavaad.mp3",
  "Where Is the Party.mp3",
  "Who-Am-I-_-MassTamilan.dev.mp3",
  "Yennai-Maatrum-Kadhale.mp3",
  "Yeya-En-Kottikkaaraa.mp3"
];

// Unsplash cover arts for music vibes
const coverArtPool = [
  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1487180142328-0c4e37023af5?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1516280440614-37939bbacd6a?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1482440308425-276ad0f28b19?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1447858268440-af36215a9c89?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1453090927415-5f45085b65c7?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=300&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300&auto=format&fit=crop&q=80"
];

// Famous South Indian composers & artists to assign dynamically
const composersPool = [
  "A. R. Rahman",
  "Anirudh Ravichander",
  "Yuvan Shankar Raja",
  "Harris Jayaraj",
  "Santhosh Narayanan",
  "G. V. Prakash Kumar",
  "D. Imman",
  "Hiphop Tamizha",
  "Vidyasagar",
  "Ilaiyaraaja",
  "Devi Sri Prasad"
];

// Helper to generate hash from string for stable pseudorandom seeding
function getStringHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

// Format filename into a beautiful title
function cleanSongTitle(filename) {
  let title = filename.replace(/\.[^/.]+$/, ""); // strip extension
  title = title.replace(/[-_]/g, " "); // replace dashes/underscores with spaces
  
  // Strip mass tamilan tags
  title = title.replace(/MassTamilan\.(com|org|dev|so|io|org|fm)/gi, "");
  title = title.replace(/PagalWorlld\.Com/gi, "");
  title = title.replace(/128 Kbps/gi, "");
  title = title.replace(/\(1\)/gi, "");
  
  // Clean multiple spaces and trim
  title = title.replace(/\s+/g, " ").trim();
  
  // Capitalize words
  return title.split(" ")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// Generate the complete song library
function buildMusicLibrary() {
  const library = [...featuredTracks];
  
  localSongFilenames.forEach((filename, index) => {
    const cleanTitle = cleanSongTitle(filename);
    
    // Check if this track is already in the featured list (to prevent duplication)
    const exists = featuredTracks.some(t => t.title.toLowerCase() === cleanTitle.toLowerCase());
    if (exists) return; // skip if featured already handles it
    
    const hash = getStringHash(filename);
    const artist = composersPool[hash % composersPool.length];
    const cover = coverArtPool[hash % coverArtPool.length];
    
    // Fake album name
    const albumSuffixes = [" Hits", " Experience", " Chronicles", " Reloaded", " Classics", " Soundtrack"];
    const album = cleanTitle + albumSuffixes[hash % albumSuffixes.length];
    
    // Pseudorandom song duration between 3:00 and 5:45
    const min = 3 + (hash % 3);
    const sec = String(hash % 60).padStart(2, "0");
    const duration = `${min}:${sec}`;
    
    library.push({
      id: `local-${index}`,
      title: cleanTitle,
      artist: artist,
      album: album,
      url: `SONGS/${encodeURIComponent(filename)}`,
      cover: cover,
      duration: duration,
      featured: false
    });
  });
  
  return library;
}

// Export database global for other scripts
const songsDatabase = buildMusicLibrary();
console.log(`Loaded MUSA library with ${songsDatabase.length} tracks.`);
